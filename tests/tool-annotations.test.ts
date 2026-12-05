// Fleet annotation meta-test: reads the annotations each tool PUBLISHES from
// the built bundle's tools/list (what a host sees), not a hand-kept list. The
// shared rules (mcp-utils annotationProblems) pin that every tool declares
// readOnlyHint and openWorldHint, that every write CHOOSES its destructiveHint,
// and that no read claims to be destructive.
import { join } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';
import { annotationProblems, listBundleTools, type ListedTool } from '@chrischall/mcp-utils/test';

let tools: ListedTool[];
beforeAll(async () => {
  tools = await listBundleTools({ root: join(import.meta.dirname, '..') });
}, 120_000);

describe('every tool is annotated truthfully', () => {
  it('covers the full surface (a meta-test that silently shrinks is worse than none)', () => {
    expect(tools).toHaveLength(8);
  });

  it('meets the fleet annotation rules', () => {
    expect(annotationProblems(tools)).toEqual([]);
  });

  it('marks every tool openWorld (each one reaches book.easytable.com via the bridge)', () => {
    expect(tools.filter((t) => t.annotations?.openWorldHint !== true).map((t) => t.name)).toEqual([]);
  });

  it('keeps the three booking writes destructive (each reaches the restaurant)', () => {
    // create/modify/cancel all land on a real restaurant's books; cancel is not
    // an inverse of create because the restaurant has already seen the booking.
    const destructive = tools
      .filter((t) => t.annotations?.readOnlyHint === false && t.annotations?.destructiveHint === true)
      .map((t) => t.name)
      .sort();
    expect(destructive).toEqual(['easytable_cancel_booking', 'easytable_create_booking', 'easytable_modify_booking']);
  });
});
