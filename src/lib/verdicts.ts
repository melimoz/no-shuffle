export const VERDICTS = ["ON REPEAT", "NO SKIPS", "PLAYLISTED", "WORTH A SPIN", "BACKGROUND", "SKIP IT"] as const;

export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_NOTES: Record<Verdict, string> = {
  "ON REPEAT": "Top for a song. I restart it before it’s over.",
  "NO SKIPS": "The same tier, for a full album or EP.",
  PLAYLISTED: "I love it. It made the playlist.",
  "WORTH A SPIN": "Solid. Glad I heard it.",
  BACKGROUND: "Pleasant enough. I won’t go looking for it.",
  "SKIP IT": "Pass.",
};

export const SIDE_TAG_PRESETS = ["Crank It", "Grower", "Headphones", "Late Night", "Live Favorite", "Deep Cut"] as const;

const VERDICT_SET = new Set<string>(VERDICTS);

export function isVerdict(value: string): value is Verdict {
  return VERDICT_SET.has(value);
}

/** Swap an uppercase tier name in prose. Word boundaries keep “ON REPEAT” from nicking a longer word. */
export function replaceVerdictInProse(text: string, previous: string, next: string) {
  if (!isVerdict(previous) || !isVerdict(next) || previous === next) return text;
  const escaped = previous.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`\\b${escaped}\\b`, "g"), next);
}

/** Old reviews stamped CRANK IT. The tier is PLAYLISTED now, including the name inside the body. */
export function legacyVerdictProse(verdict: string, paragraphs: string[]) {
  if (verdict.trim() !== "CRANK IT") return paragraphs;
  return paragraphs.map((paragraph) => paragraph.replace(/\bCRANK IT\b/g, "PLAYLISTED"));
}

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
    if (tags.length === 7) break;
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
  } else if (next === "CRANK IT") {
    next = "PLAYLISTED";
  }
  return {
    verdict: (VERDICT_SET.has(next) ? next : "WORTH A SPIN") as Verdict,
    skips: skips?.trim() ? skips.trim() : null,
    sideTags: tags.slice(0, 7),
  };
}
