import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const versions = JSON.parse(fs.readFileSync(new URL('versions.json', root), 'utf-8'));
const targets = { desktop: 'client', interface: 'client', mobile: 'client', server: 'server' };
const check = process.argv.includes('--check');

for (const [dir, key] of Object.entries(targets)) {
	const file = new URL(`${dir}/package.json`, root);
	const content = fs.readFileSync(file, 'utf-8');
	const current = JSON.parse(content).version;
	if (current === versions[key]) continue;

	if (check) {
		console.error(`${dir} is ${current}, expected ${versions[key]}. Run: task version-sync`);
		process.exitCode = 1;
		continue;
	}

	// Only replaces the version, so the formatting stays the same
	fs.writeFileSync(file, content.replace(/"version": "[^"]*"/, `"version": "${versions[key]}"`));
	console.log(`${dir}: ${current} -> ${versions[key]}`);
}

// In CI, make sure the release tag matches too
const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : undefined;
if (check && tag) {
	const expected = tag.startsWith('server-') ? `server-v${versions.server}` : `v${versions.client}`;
	if (tag !== expected) {
		console.error(`Tag is ${tag}, expected ${expected}`);
		process.exitCode = 1;
	}
}
