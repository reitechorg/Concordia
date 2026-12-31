const port = 1420;

async function checkPort(port: number) {
	try {
		const response = await fetch(`http://localhost:${port}/`, {
			method: 'GET',
		});

		return response.ok;
	} catch {
		return false;
	}
}

async function delay(ms: number) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
	let isPortOpen = await checkPort(port);
	while (!isPortOpen) {
		await delay(2000);
		console.log(`Waiting for server to start on port ${port}...`);
		isPortOpen = await checkPort(port);
	}
	console.log(`Server detected on port ${port}`);

	process.exit(0);
}

void main();
