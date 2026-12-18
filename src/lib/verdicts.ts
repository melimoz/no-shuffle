export const VERDICTS = ["ON REPEAT", "NO SKIPS", "CRANK IT", "WORTH A SPIN", "BACKGROUND", "SKIP IT"] as const;

export type Verdict = (typeof VERDICTS)[number];

export const SIDE_TAG_PRESETS = ["Grower", "Headphones", "Late Night", "Live Favorite", "Deep Cut"] as const;

const VERDICT_SET = new Set<string>(VERDICTS);

export function cleanSideTags(value: unknown) {
  const source = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const item of source) {
    if (typeof item !== "string") continue;
    const tag = item.replace(/\u0000/g, "").trim().slice(0, 32);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
    if (tags.length === 6) break;
  }
  return tags;
}

export function ratingFrom(verdict: string, skips: string | null | undefined, sideTags: unknown) {
  const tags = cleanSideTags(sideTags);
  let next = verdict.trim();
  if (next === "GROWER") {
    next = "WORTH A SPIN";
    if (!tags.some((tag) => tag.toLowerCase() === "grower")) tags.unshift("Grower");
  } else if (next === "PASS") {
    next = "SKIP IT";
  }
  return {
    verdict: (VERDICT_SET.has(next) ? next : "WORTH A SPIN") as Verdict,
    skips: skips?.trim() ? skips.trim() : null,
    sideTags: tags.slice(0, 6),
  };
}
