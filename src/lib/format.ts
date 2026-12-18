const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function formatStamp(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[(month ?? 1) - 1]} ${day}, ${year}`;
}

export function formatKeepers(value: string | null | undefined, detail = false) {
  const raw = value?.trim() ?? "";
  if (!raw) return null;
  const leading = /^(\d+)\b/.exec(raw);
  const counted = /keeper/i.test(raw) ? raw : `${raw} ${leading?.[1] === "1" ? "KEEPER" : "KEEPERS"}`;
  if (!detail || /playlist verdict/i.test(counted)) return counted;
  return `PLAYLIST VERDICT: ${counted}`;
}

export function albumSkips(kind: string | undefined, skips: string | null | undefined) {
  return kind === "album" ? skips ?? null : null;
}

export function utcDayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
}

export function pacificDayNumber(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function isoFromDayNumber(day: number) {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

export function percentages(counts: number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0) return counts.map(() => 0);
  const raw = counts.map((count) => (count / total) * 100);
  const floors = raw.map((value) => Math.floor(value));
  let left = 100 - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, frac: value - Math.floor(value) }))
    .sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < left; i += 1) floors[order[i].index] += 1;
  return floors;
}
