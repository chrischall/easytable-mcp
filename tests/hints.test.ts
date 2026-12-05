// Context-group hints (`_meta.mint`, the mcp-host context-groups contract),
// read off the tool list the built bundle SERVES — what a host sees — and
// checked against the shared contract (mcp-utils expectMintHintContract).
//
// easyTable has no account and no listable set of subjects: every read needs a
// restaurant id plus (for bookings) the guest's mobile, and none takes a date
// range a host could fill. So nothing here answers a what's-new / what's-due /
// what's-on question on its own, and the surface ships lookup + write hints
// only.
import { join } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';
import { expectMintHintContract, listBundleTools, mintHintReport, type ListedTool } from '@chrischall/mcp-utils/test';

/** The intent every tool declares — this table is the decision. */
const EXPECTED_BY_INTENT = {
  lookup: ['easytable_find_bookings', 'easytable_list_dates', 'easytable_list_times', 'easytable_list_types'],
  change: ['easytable_cancel_booking', 'easytable_create_booking', 'easytable_modify_booking'],
};

type Mint = { canonical?: true; subject?: string; when?: unknown; aliases?: string[] };
const mintOf = (t: ListedTool) => (t._meta as { mint?: Mint } | undefined)?.mint;

let tools: ListedTool[];
beforeAll(async () => {
  tools = await listBundleTools({ root: join(import.meta.dirname, '..') });
}, 120_000);

describe('_meta.mint on every served tool', () => {
  it('meets the mcp-host hint contract, all in the food group', () => {
    expectMintHintContract(tools, { prefix: 'easytable', domain: 'food' });
  });

  it('gives every tool but the healthcheck the intent in the table', () => {
    const { byIntent } = mintHintReport(tools, { prefix: 'easytable' });
    const sorted = Object.fromEntries(Object.entries(byIntent).map(([k, v]) => [k, [...v].sort()]));
    expect(sorted).toEqual(EXPECTED_BY_INTENT);
  });

  it('declares no canonical read and no subject: nothing here is listable or answers a what’s-new/due/on ask', () => {
    for (const t of tools) {
      const m = mintOf(t);
      if (!m) continue;
      expect(m.canonical, t.name).toBeUndefined();
      expect(m.subject, t.name).toBeUndefined();
      expect(m.when, t.name).toBeUndefined();
    }
  });

  it('carries the everyday words for booking a table', () => {
    const byName = (n: string) => mintOf(tools.find((t) => t.name === n)!)!;
    expect(byName('easytable_create_booking').aliases).toEqual(expect.arrayContaining(['book a table', 'reservation']));
    expect(byName('easytable_cancel_booking').aliases).toEqual(expect.arrayContaining(['cancel my reservation']));
  });
});
