import { defineFleetConfig } from '@chrischall/mcp-utils/test/vitest';

// The fleet preset: vitest defaults plus the .claude/** agent-worktree exclude.
export default defineFleetConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
