import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      // Claude Code checks branches out into .claude/worktrees, which are
      // full copies of this repo. Without this, every suite runs once per
      // worktree -- 16 files instead of 4 -- against stale code.
      exclude: [...configDefaults.exclude, '**/.claude/**'],
      css: false,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
      },
    },
  })
);
