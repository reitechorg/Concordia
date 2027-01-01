import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
	{
		ignores: [
			'**/node_modules',
			'client/dist',
			'core/dist',
			'server/build',
			'interface/.svelte-kit',
			'interface/src/generated',
			'server/src/generated',
			'scripts/*'
		],
	},

	js.configs.recommended,
	...tseslint.configs.recommendedTypeChecked,
	{
		rules: {
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
				},
			],
		},
	},
	{
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.svelte'],
			},
		},
	},

	// Node packages
	{ files: ['server/**', 'client/**', 'core/**'], languageOptions: { globals: globals.node } },

	// Svelte frontend
	...svelte.configs.recommended,
	{
		rules: {
			'svelte/no-navigation-without-resolve': 'off',
		},
	},
	{
		files: ['interface/**'],
		languageOptions: { globals: globals.browser },
	},
	{
		files: ['interface/**/*.svelte', 'interface/**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: tseslint.parser } },
	},

	// Plain JS config files (vite.config.js, prettier.config.js) – skip typed rules
	{ files: ['**/*.js'], ...tseslint.configs.disableTypeChecked },

	prettier,
	...svelte.configs.prettier,
);
