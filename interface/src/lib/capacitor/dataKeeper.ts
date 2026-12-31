import storeCapacitor from './storePlugin';

export async function SetExisting() {
	const data = await storeCapacitor.get({ key: 'data' });

	const parsed = JSON.parse(data.value) as { identities: string; servers: string };

	localStorage.setItem('identities', parsed.identities);
	localStorage.setItem('servers', parsed.servers);
}

export function UpdateExisting() {
	const data = {
		identities: localStorage.getItem('identities'),
		servers: localStorage.getItem('servers'),
	};

	void storeCapacitor.set({ key: 'data', value: JSON.stringify(data) });
}
