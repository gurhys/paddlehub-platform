/**
 * Race time helpers. Times are stored as a number of seconds (e.g. 102.35)
 * and shown to people as "m:ss.cc" (e.g. "1:42.35").
 */

/** Format seconds as a race time: "38.21", "1:42.35" or "1:02:03.40". */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new RangeError(`Invalid race time: ${seconds}`);
  }
  // Work in whole hundredths to avoid floating point drift (e.g. 59.999 -> "1:00.00").
  const totalHundredths = Math.round(seconds * 100);
  const hundredths = totalHundredths % 100;
  const totalSeconds = Math.floor(totalHundredths / 100);
  const secs = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mins = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const cc = String(hundredths).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${cc}`;
  }
  if (mins > 0) {
    return `${mins}:${String(secs).padStart(2, "0")}.${cc}`;
  }
  return `${secs}.${cc}`;
}

const TIME_PATTERN = /^(?:(\d+):)?(?:(\d+):)?(\d+)(?:\.(\d{1,3}))?$/;

/**
 * Parse a time typed by an official, e.g. "42.1", "1:42.35", "1:02:03.4".
 * Returns seconds, or null if the text is not a valid time.
 */
export function parseTime(text: string): number | null {
  const match = TIME_PATTERN.exec(text.trim());
  if (!match) return null;

  const [, first, second, secsText, fraction = ""] = match;
  // With two colon groups the first is hours; with one it is minutes.
  const hours = second !== undefined ? Number(first) : 0;
  const mins = second !== undefined ? Number(second) : first !== undefined ? Number(first) : 0;
  const secs = Number(secsText);

  // Seconds (and minutes, when hours are given) must be below 60 unless they lead.
  const hasMinutes = first !== undefined;
  if (hasMinutes && secs >= 60) return null;
  if (second !== undefined && mins >= 60) return null;

  const fractional = fraction ? Number(`0.${fraction}`) : 0;
  return Math.round((hours * 3600 + mins * 60 + secs + fractional) * 1000) / 1000;
}
