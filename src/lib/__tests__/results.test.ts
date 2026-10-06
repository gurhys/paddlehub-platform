import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rankResults } from "../results";

describe("rankResults", () => {
  it("orders finishers by time with gaps to the winner", () => {
    const ranked = rankResults([
      { entryId: "b", status: "FIN", time: 41.5 },
      { entryId: "a", status: "FIN", time: 40.25 },
      { entryId: "c", status: "FIN", time: 43 },
    ]);
    assert.deepEqual(
      ranked.map((r) => [r.entryId, r.place, r.gap]),
      [
        ["a", 1, null],
        ["b", 2, 1.25],
        ["c", 3, 2.75],
      ],
    );
  });

  it("gives tied athletes the same place and skips the next", () => {
    const ranked = rankResults([
      { entryId: "a", status: "FIN", time: 40 },
      { entryId: "b", status: "FIN", time: 41.2 },
      { entryId: "c", status: "FIN", time: 41.2 },
      { entryId: "d", status: "FIN", time: 42 },
    ]);
    assert.deepEqual(ranked.map((r) => r.place), [1, 2, 2, 4]);
  });

  it("puts non-finishers last, unranked, as DNF, DSQ, DNS", () => {
    const ranked = rankResults([
      { entryId: "dns", status: "DNS" },
      { entryId: "dsq", status: "DSQ" },
      { entryId: "fin", status: "FIN", time: 50 },
      { entryId: "dnf", status: "DNF" },
    ]);
    assert.deepEqual(ranked.map((r) => r.entryId), ["fin", "dnf", "dsq", "dns"]);
    assert.deepEqual(ranked.map((r) => r.place), [1, null, null, null]);
  });

  it("requires a time for finishers", () => {
    assert.throws(() => rankResults([{ entryId: "x", status: "FIN" }]), /needs a positive time/);
  });

  it("handles an empty race", () => {
    assert.deepEqual(rankResults([]), []);
  });
});
