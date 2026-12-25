import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default tseslint.config(
  // .claude/worktrees holds full repo copies; linting them means linting
  // stale duplicates (115 of 153 files, before this).
  { ignores: ['dist', 'coverage', 'node_modules', '.claude', '.scratch'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      // eslint-plugin-react-hooks 7 moved its flat presets under `configs.flat`;
      // the top-level `configs.recommended` is now the legacy eslintrc preset and
      // throws under flat config ("plugins" as an array of strings).
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  }
);
