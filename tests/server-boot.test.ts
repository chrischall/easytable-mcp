// End-to-end boot guard (the shared mcp-utils suite): spawns the REAL built
// artifacts and confirms they answer tools/list — exactly what an MCP host does
// at install time. Catches an eager-import crash in the bundle (booted with NO
// node_modules, the .mcpb runtime) and a wrong `bin` path — neither of which
// the mocked unit tests see. The bridge binds lazily on the first request, so
// booting never touches the 37149 port.
import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  // A floor, never the exact count: index.test.ts owns the exact roster.
  minTools: 8,
  mustInclude: ['easytable_healthcheck', 'easytable_list_times'],
});
