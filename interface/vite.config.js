import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import Icons from 'unplugin-icons/vite';
import tailwindcss from '@tailwindcss/vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import adapter from '@sveltejs/adapter-static';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const file = fileURLToPath(new URL('package.json', import.meta.url));
const json = readFileSync(file, 'utf8');
const pkg = JSON.parse(json);

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			adapter: adapter({
				fallback: 'index.html',
				pages: '../client/dist/build',
				assets: '../client/dist/build',
			}),
			version: {
				name: pkg.version,
			},
			alias: {
				$lib: 'src/lib',
			},
			compilerOptions: {
				warningFilter: warning => {
					const ignore = [
						'a11y_media_has_caption',
						'a11y_no_redundant_roles',
						'a11y_consider_explicit_label',
						'a11y_no_noninteractive_tabindex',
						'a11y_click_events_have_key_events',
						'a11y_no_static_element_interactions',
						'a11y_no_noninteractive_element_interactions',
						'a11y_label_has_associated_control',
					];
					return !ignore.includes(warning.code);
				},
			},
		}),
		Icons({
			compiler: 'svelte',
			autoInstall: true,
		}),
		viteStaticCopy({
			targets: [
				{
					src: 'node_modules/@discordapp/twemoji/dist/svg/*.svg',
					dest: 'emoji/svg',
					rename: { stripBase: true },
				},
			],
		}),
	],

	clearScreen: false,
	server: {
		port: 1420,
		strictPort: true,
	},
});
