/**
 * Dynamic date helpers so demo analytics, monitoring events, and quota windows
 * stay fresh relative to the visitor's current clock.
 */

export function nowMs(): number {
  return Date.now();
}

export function isoAgo(msAgo: number, baseMs: number = Date.now()): string {
  return new Date(baseMs - msAgo).toISOString();
}

export function isoAhead(msAhead: number, baseMs: number = Date.now()): string {
  return new Date(baseMs + msAhead).toISOString();
}

export function minutesAgoIso(minutes: number, baseMs: number = Date.now()): string {
  return isoAgo(minutes * 60_000, baseMs);
}

export function hoursAgoIso(hours: number, baseMs: number = Date.now()): string {
  return isoAgo(hours * 3_600_000, baseMs);
}

export function daysAgoIso(days: number, baseMs: number = Date.now()): string {
  return isoAgo(days * 86_400_000, baseMs);
}

export function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recentDateKeys(days: number, baseMs: number = Date.now()): string[] {
  const out: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    out.push(formatLocalDate(new Date(baseMs - i * 86_400_000)));
  }
  return out;
}

export function recentHourLabels(hours: number, baseMs: number = Date.now()): string[] {
  const out: string[] = [];
  for (let i = hours - 1; i >= 0; i -= 1) {
    const dt = new Date(baseMs - i * 3_600_000);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    out.push(`${mm}-${dd} ${hh}:00`);
  }
  return out;
}

/** Deterministic PRNG (Mulberry32) so synthetic series look organic yet repeatable. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
