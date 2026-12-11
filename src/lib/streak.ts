/** Number of consecutive UTC days (ending today, or yesterday if you have not practised yet today) with activity. */
export function computeStreak(timestamps: string[], now: Date = new Date()): number {
  const days = new Set(timestamps.map((t) => t.slice(0, 10)));
  const key = (d: Date) => d.toISOString().slice(0, 10);
  const cur = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (!days.has(key(cur))) cur.setUTCDate(cur.getUTCDate() - 1);
  let n = 0;
  while (days.has(key(cur))) {
    n += 1;
    cur.setUTCDate(cur.getUTCDate() - 1);
  }
  return n;
}
