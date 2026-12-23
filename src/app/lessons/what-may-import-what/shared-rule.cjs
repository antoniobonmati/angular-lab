// eslint.config.js: nothing in shared/ may import from a feature.
const tseslint = require('typescript-eslint');

module.exports = [
  {
    files: ['src/app/shared/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/cart/**', '**/catalogue/**', '**/orders/**'],
              message: 'shared/ must not import a feature.',
            },
          ],
        },
      ],
    },
  },
];
