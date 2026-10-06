/**
 * Ranking race results.
 *
 * Finishers are ordered by time; athletes with the same time share a place
 * (1, 2, 2, 4 ...). Non-finishers come last, unranked, in the order
 * DNF, DSQ, DNS.
 */

export type ResultStatus = "FIN" | "DNF" | "DSQ" | "DNS";

export interface RawResult {
  entryId: string;
  status: ResultStatus;
  /** Time in seconds. Required when status is "FIN". */
  time?: number;
}

export interface RankedResult extends RawResult {
  /** Finishing place, or null for non-finishers. */
  place: number | null;
  /** Seconds behind the winner, or null for the winner and non-finishers. */
  gap: number | null;
}

const NON_FINISH_ORDER: Record<Exclude<ResultStatus, "FIN">, number> = {
  DNF: 0,
  DSQ: 1,
  DNS: 2,
};

export function rankResults(results: RawResult[]): RankedResult[] {
  const finishers = results.filter((r) => r.status === "FIN");
  for (const r of finishers) {
    if (r.time === undefined || !Number.isFinite(r.time) || r.time <= 0) {
      throw new Error(`Finisher ${r.entryId} needs a positive time`);
    }
  }

  const sorted = [...finishers].sort((a, b) => a.time! - b.time!);
  const winningTime = sorted[0]?.time;

  const ranked: RankedResult[] = sorted.map((r, i) => {
    // Shared place: same time as the previous athlete means same place.
    const place =
      i > 0 && sameTime(r.time!, sorted[i - 1].time!) ? null : i + 1;
    const gap = round2(r.time! - winningTime!);
    return { ...r, place, gap: gap === 0 ? null : gap };
  });
  // Fill in shared places from the athlete ahead.
  for (let i = 1; i < ranked.length; i++) {
    if (ranked[i].place === null) ranked[i].place = ranked[i - 1].place;
  }

  const nonFinishers = results
    .filter((r): r is RawResult & { status: Exclude<ResultStatus, "FIN"> } => r.status !== "FIN")
    .sort((a, b) => NON_FINISH_ORDER[a.status] - NON_FINISH_ORDER[b.status])
    .map((r) => ({ ...r, place: null, gap: null }));

  return [...ranked, ...nonFinishers];
}

/** Times are recorded to the hundredth, so compare at that precision. */
function sameTime(a: number, b: number): boolean {
  return Math.round(a * 100) === Math.round(b * 100);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
