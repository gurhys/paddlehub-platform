import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  centreOutLaneOrder,
  generateFinal,
  generateHeats,
  seededRandom,
  selectQualifiers,
  type Entry,
} from "../heats";
import { rankResults } from "../results";

function makeEntries(count: number, seeded = true): Entry[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `e${i + 1}`,
    athleteName: `Athlete ${i + 1}`,
    club: "Test Canoe Club",
    // e1 is fastest, e2 next, and so on.
    seedTime: seeded ? 40 + i : undefined,
  }));
}

describe("centreOutLaneOrder", () => {
  it("fans out from the centre lane", () => {
    assert.deepEqual(centreOutLaneOrder(9), [5, 4, 6, 3, 7, 2, 8, 1, 9]);
    assert.deepEqual(centreOutLaneOrder(8), [4, 3, 5, 2, 6, 1, 7, 8]);
    assert.deepEqual(centreOutLaneOrder(1), [1]);
  });

  it("rejects invalid lane counts", () => {
    assert.throws(() => centreOutLaneOrder(0), RangeError);
    assert.throws(() => centreOutLaneOrder(2.5), RangeError);
  });
});

describe("generateHeats", () => {
  it("returns no heats for no entries", () => {
    assert.deepEqual(generateHeats([]), []);
  });

  it("puts a small field in a single heat", () => {
    const heats = generateHeats(makeEntries(6));
    assert.equal(heats.length, 1);
    assert.equal(heats[0].lanes.length, 6);
  });

  it("uses the fewest heats with balanced sizes", () => {
    const heats = generateHeats(makeEntries(19), { lanes: 9 });
    assert.equal(heats.length, 3);
    const sizes = heats.map((h) => h.lanes.length).sort();
    assert.deepEqual(sizes, [6, 6, 7]);
  });

  it("includes every entry exactly once", () => {
    const entries = makeEntries(23);
    const heats = generateHeats(entries, { lanes: 8 });
    const ids = heats.flatMap((h) => h.lanes.map((l) => l.entry.id)).sort();
    assert.deepEqual(ids, entries.map((e) => e.id).sort());
  });

  it("spreads the top seeds across different heats", () => {
    const heats = generateHeats(makeEntries(27), { lanes: 9 });
    const heatOf = (id: string) => heats.find((h) => h.lanes.some((l) => l.entry.id === id))!.number;
    assert.deepEqual([heatOf("e1"), heatOf("e2"), heatOf("e3")], [1, 2, 3]);
    // Serpentine: 4th seed goes back into heat 3, not heat 1.
    assert.equal(heatOf("e4"), 3);
  });

  it("gives the fastest seed in each heat the centre lane", () => {
    const heats = generateHeats(makeEntries(18), { lanes: 9 });
    for (const heat of heats) {
      const fastest = [...heat.lanes].sort((a, b) => a.entry.seedTime! - b.entry.seedTime!)[0];
      assert.equal(fastest.lane, 5);
    }
  });

  it("places unseeded athletes after seeded ones", () => {
    const entries = [...makeEntries(3), ...makeEntries(3, false).map((e) => ({ ...e, id: `u${e.id}` }))];
    const [heat] = generateHeats(entries, { lanes: 9, random: seededRandom(1) });
    const lanesOf = (prefix: string) =>
      heat.lanes.filter((l) => l.entry.id.startsWith(prefix)).map((l) => l.lane).sort();
    assert.deepEqual(lanesOf("e"), [4, 5, 6]);
    assert.deepEqual(lanesOf("u"), [3, 7, 2].sort());
  });

  it("is repeatable with a seeded random draw", () => {
    const entries = makeEntries(14, false);
    const a = generateHeats(entries, { random: seededRandom(42) });
    const b = generateHeats(entries, { random: seededRandom(42) });
    assert.deepEqual(a, b);
  });

  it("rejects duplicate entries", () => {
    const [e] = makeEntries(1);
    assert.throws(() => generateHeats([e, e]), /Duplicate entry id/);
  });
});

describe("selectQualifiers and generateFinal", () => {
  const entries = makeEntries(12);
  const byId = new Map(entries.map((e) => [e.id, e]));

  const heatResults = [
    {
      heatNumber: 1,
      results: rankResults([
        { entryId: "e1", status: "FIN", time: 40.1 },
        { entryId: "e4", status: "FIN", time: 41.0 },
        { entryId: "e5", status: "FIN", time: 42.9 },
        { entryId: "e8", status: "FIN", time: 44.0 },
        { entryId: "e9", status: "DNF" },
        { entryId: "e12", status: "DNS" },
      ]),
    },
    {
      heatNumber: 2,
      results: rankResults([
        { entryId: "e2", status: "FIN", time: 40.5 },
        { entryId: "e3", status: "FIN", time: 40.8 },
        { entryId: "e6", status: "FIN", time: 41.5 },
        { entryId: "e7", status: "FIN", time: 42.0 },
        { entryId: "e10", status: "FIN", time: 45.0 },
        { entryId: "e11", status: "DSQ" },
      ]),
    },
  ];

  it("takes the top N per heat then the fastest M times", () => {
    const q = selectQualifiers(heatResults, { byPlace: 3, byTime: 2 });
    assert.deepEqual(
      q.map((x) => [x.entryId, x.qualifiedBy]),
      [
        ["e1", "Q"],
        ["e4", "Q"],
        ["e5", "Q"],
        ["e2", "Q"],
        ["e3", "Q"],
        ["e6", "Q"],
        ["e7", "q"],
        ["e8", "q"],
      ],
    );
  });

  it("never qualifies non-finishers", () => {
    const q = selectQualifiers(heatResults, { byPlace: 9, byTime: 9 });
    const ids = q.map((x) => x.entryId);
    for (const id of ["e9", "e11", "e12"]) assert.ok(!ids.includes(id));
  });

  it("seeds the final by heat time, fastest in the centre", () => {
    const q = selectQualifiers(heatResults, { byPlace: 3, byTime: 3 });
    const final = generateFinal(q, byId, { lanes: 9 });
    assert.equal(final.lanes.length, 9);
    assert.equal(final.lanes.find((l) => l.lane === 5)!.entry.id, "e1");
    assert.equal(final.lanes.find((l) => l.lane === 4)!.entry.id, "e2");
  });

  it("refuses a final with more qualifiers than lanes", () => {
    const q = selectQualifiers(heatResults, { byPlace: 5, byTime: 0 });
    assert.throws(() => generateFinal(q, byId, { lanes: 8 }), /will not fit/);
  });
});
