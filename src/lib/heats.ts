/**
 * Heat generation and progression for sprint-style races.
 *
 * - Entries are split into the fewest heats that fit the course's lanes,
 *   with heat sizes differing by at most one.
 * - Seeded athletes (those with a previous time) are spread across heats in
 *   a "serpentine" pattern so no heat is stacked with the fastest paddlers.
 * - Within a heat, the fastest seed gets the centre lane, then lanes fan out
 *   (for 9 lanes: 5, 4, 6, 3, 7, 2, 8, 1, 9), as in ICF sprint racing.
 */

import type { RankedResult } from "./results";

export interface Entry {
  id: string;
  athleteName: string;
  club: string;
  /** Best previous time in seconds, used for seeding. */
  seedTime?: number;
}

export interface LaneAssignment {
  lane: number;
  entry: Entry;
}

export interface Heat {
  number: number;
  lanes: LaneAssignment[];
}

export interface HeatOptions {
  /** Lanes available on the course. Default 9. */
  lanes?: number;
  /** Random number source in [0, 1). Pass `seededRandom(n)` for repeatable draws. */
  random?: () => number;
}

/** Lane order from the centre outwards, e.g. 9 lanes -> [5, 4, 6, 3, 7, 2, 8, 1, 9]. */
export function centreOutLaneOrder(laneCount: number): number[] {
  if (!Number.isInteger(laneCount) || laneCount < 1) {
    throw new RangeError(`Lane count must be a positive whole number, got ${laneCount}`);
  }
  const centre = Math.ceil(laneCount / 2);
  const order = [centre];
  for (let step = 1; order.length < laneCount; step++) {
    if (centre - step >= 1) order.push(centre - step);
    if (centre + step <= laneCount) order.push(centre + step);
  }
  return order;
}

export function generateHeats(entries: Entry[], options: HeatOptions = {}): Heat[] {
  const laneCount = options.lanes ?? 9;
  const random = options.random ?? Math.random;
  const laneOrder = centreOutLaneOrder(laneCount);

  if (entries.length === 0) return [];
  assertUniqueIds(entries);

  // Fastest seeds first; unseeded athletes after them in a random draw.
  const seeded = entries
    .filter((e) => e.seedTime !== undefined)
    .sort((a, b) => a.seedTime! - b.seedTime!);
  const unseeded = shuffle(
    entries.filter((e) => e.seedTime === undefined),
    random,
  );
  const ordered = [...seeded, ...unseeded];

  const heatCount = Math.ceil(ordered.length / laneCount);
  const buckets: Entry[][] = Array.from({ length: heatCount }, () => []);

  // Serpentine: 1,2,3,3,2,1,1,2,3 ... keeps heats balanced in strength and size.
  ordered.forEach((entry, i) => {
    const round = Math.floor(i / heatCount);
    const pos = i % heatCount;
    const heatIndex = round % 2 === 0 ? pos : heatCount - 1 - pos;
    buckets[heatIndex].push(entry);
  });

  return buckets.map((bucket, i) => ({
    number: i + 1,
    lanes: bucket
      .map((entry, rank) => ({ lane: laneOrder[rank], entry }))
      .sort((a, b) => a.lane - b.lane),
  }));
}

export interface HeatResult {
  heatNumber: number;
  results: RankedResult[];
}

export interface Qualifier {
  entryId: string;
  heatNumber: number;
  time: number;
  /** "Q" = qualified by place in heat, "q" = qualified as a fastest non-automatic finisher. */
  qualifiedBy: "Q" | "q";
}

export interface ProgressionRule {
  /** Top N finishers in each heat qualify automatically. */
  byPlace: number;
  /** Then the next M fastest times across all heats. */
  byTime: number;
}

/**
 * Pick who goes through to the final, using the common
 * "top N per heat plus the next fastest M times" rule.
 */
export function selectQualifiers(heats: HeatResult[], rule: ProgressionRule): Qualifier[] {
  const automatic: Qualifier[] = [];
  const remaining: Qualifier[] = [];

  for (const heat of heats) {
    for (const r of heat.results) {
      if (r.status !== "FIN" || r.place === null || r.time === undefined) continue;
      const q = { entryId: r.entryId, heatNumber: heat.heatNumber, time: r.time };
      if (r.place <= rule.byPlace) automatic.push({ ...q, qualifiedBy: "Q" });
      else remaining.push({ ...q, qualifiedBy: "q" });
    }
  }

  const fastestLosers = remaining.sort((a, b) => a.time - b.time).slice(0, rule.byTime);
  return [...automatic, ...fastestLosers];
}

/** Build the final's lane draw, seeding qualifiers by their heat times. */
export function generateFinal(
  qualifiers: Qualifier[],
  entriesById: Map<string, Entry>,
  options: HeatOptions = {},
): Heat {
  const laneCount = options.lanes ?? 9;
  if (qualifiers.length > laneCount) {
    throw new Error(
      `${qualifiers.length} qualifiers will not fit a ${laneCount}-lane final; tighten the progression rule`,
    );
  }
  const finalists = qualifiers.map((q) => {
    const entry = entriesById.get(q.entryId);
    if (!entry) throw new Error(`Unknown entry ${q.entryId}`);
    return { ...entry, seedTime: q.time };
  });
  const [final] = generateHeats(finalists, options);
  return final ?? { number: 1, lanes: [] };
}

/** Small deterministic random generator (mulberry32) for repeatable draws. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function assertUniqueIds(entries: Entry[]): void {
  const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.id)) throw new Error(`Duplicate entry id: ${e.id}`);
    seen.add(e.id);
  }
}
