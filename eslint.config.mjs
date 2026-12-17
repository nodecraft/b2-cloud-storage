import base from '@nodecraft/eslint-config/base';
import json from '@nodecraft/eslint-config/json';
import typescript from '@nodecraft/eslint-config/typescript';
import globals from 'globals';

// Base JS rules have no files filter, so keep them off JSON files.
const jsonIgnore = ['**/*.json'];
const typescriptFiles = ['**/*.ts', '**/*.mts'];

export default [
	{
		ignores: ['build/', 'coverage/', 'store/', '.nyc_output/'],
	},
	...base.map((config) => {
		return { ...config, ignores: jsonIgnore };
	}),
	...json,
	// The TypeScript config also has no files filter, and its parser must not run on JS files.
	...typescript.map((config) => {
		return { ...config, files: typescriptFiles };
	}),
	{
		files: typescriptFiles,
		rules: {
			// `import x = require()` is how TypeScript imports an `export =` module
			'@typescript-eslint/no-require-imports': ['error', { allowAsImport: true }],
		},
	},
	{
		files: ['**/*.mjs'],
		languageOptions: {
			sourceType: 'module',
		},
	},
	{
		files: ['test/**/*.js'],
		languageOptions: {
			globals: globals.mocha,
		},
	},
];
