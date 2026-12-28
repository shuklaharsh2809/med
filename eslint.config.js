const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const NO_CLOCK = 'The engine must not read the clock. Pass `now` in as a parameter.';

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'coverage/*', 'ios/*', 'android/*'] },
  {
    files: ['**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    files: ['src/app/**/*.tsx', 'src/components/**/*.tsx'],
    rules: {
      'react/jsx-no-literals': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]', message: 'Use a colour from src/theme/colors.ts.' },
      ],
    },
  },
  {
    // The reminder engine stays pure so every timing rule can be tested.
    files: ['src/engine/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-native', 'react-native-*', 'expo', 'expo-*', '@/data/*', '@/services/*', '@/components/*'],
              message: 'src/engine must stay pure: no React, Expo, storage or UI imports.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: NO_CLOCK },
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: NO_CLOCK },
      ],
    },
  },
]);
