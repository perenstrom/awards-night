import js from '@eslint/js';
import next from 'eslint-config-next';
import { flatConfigs as importConfigs } from 'eslint-plugin-import';
import { configs, parser } from 'typescript-eslint';

const config = [
  js.configs.recommended,
  ...next,
  {
    rules: importConfigs.recommended.rules
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: importConfigs.typescript.rules
  },
  ...configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: parser,
      parserOptions: {
        project: './tsconfig.json',
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    settings: {
      ...importConfigs.typescript.settings,
      'import/resolver': {
        typescript: true,
        node: true
      }
    },
    rules: {
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index'
          ]
        }
      ],
      'react/prop-types': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: false }
      ],
      '@next/next/no-img-element': 'off',
      '@next/next/no-html-link-for-pages': 'off'
    }
  },
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'dist/**',
      'next-env.d.ts'
    ]
  }
];

export default config;
