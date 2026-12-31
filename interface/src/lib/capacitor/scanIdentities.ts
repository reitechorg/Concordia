import { BarcodeFormat, BarcodeScanner, Resolution } from '@capacitor-mlkit/barcode-scanning';

export type ScanProgress = { scanned: number; total: number };

function createCollector() {
	let current = '';
	let parts: string[] = [];

	return (code: string) => {
		const match = /^(\d{1,3})\/(\d{1,3}):([0-9A-Z]{4}):(.+)$/.exec(code);
		if (!match) return null; // some other QR code

		const [, part, total, id, data] = match;
		const key = `${id}/${total}`;
		const index = Number(part) - 1;
		if (index < 0 || index >= Number(total)) return null;

		if (key !== current) {
			current = key;
			parts = Array<string>(Number(total)).fill('');
		}
		parts[index] = data;

		return {
			scanned: parts.filter(Boolean).length,
			total: parts.length,
			content: parts.every(Boolean) ? parts.join('') : null,
		};
	};
}

export async function startIdentityScan(onProgress: (progress: ScanProgress) => void, onDone: (content: string) => void) {
	const { camera } = await BarcodeScanner.requestPermissions();
	if (camera !== 'granted') throw new Error('Camera permission denied');

	const collect = createCollector();
	let done = false;

	await BarcodeScanner.addListener('barcodesScanned', ({ barcodes }) => {
		for (const { rawValue } of barcodes) {
			const result = rawValue ? collect(rawValue) : null;
			if (done || !result) continue;

			onProgress({ scanned: result.scanned, total: result.total });
			if (result.content) {
				done = true;
				onDone(result.content);
			}
		}
	});

	try {
		await BarcodeScanner.startScan({
			formats: [BarcodeFormat.QrCode],
			resolution: Resolution['1920x1080'],
		});
	} catch (e) {
		await BarcodeScanner.removeAllListeners();
		throw e;
	}
}

export async function stopIdentityScan() {
	await BarcodeScanner.removeAllListeners();
	await BarcodeScanner.stopScan();
}
