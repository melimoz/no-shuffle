export const RECORD_VERDICTS = [
  "ON REPEAT",
  "PLAYLISTED",
  "WORTH A SPIN",
  "BACKGROUND",
  "SKIP IT",
] as const;

export const LIVE_VERDICTS = [
  "BOOK THE FLIGHT",
  "DON'T MISS",
  "WORTH THE TICKET",
  "JUST OK",
  "COULD'VE SKIPPED",
] as const;

export const VERDICTS = [...RECORD_VERDICTS, ...LIVE_VERDICTS] as const;

export type RecordVerdict = (typeof RECORD_VERDICTS)[number];
export type LiveVerdict = (typeof LIVE_VERDICTS)[number];
export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_NOTES: Record<Verdict, string> = {
  "ON REPEAT": "Top tier. I keep coming back to it.",
  PLAYLISTED: "I love it. It made the playlist.",
  "WORTH A SPIN": "Solid. Glad I heard it.",
  BACKGROUND: "Pleasant enough. I won’t go looking for it.",
  "SKIP IT": "Pass.",
  "BOOK THE FLIGHT": "Worth traveling for.",
  "DON'T MISS": "If they’re in your city, go.",
  "WORTH THE TICKET": "Great show, glad I went.",
  "JUST OK": "Glad to see them, wouldn’t rush back.",
  "COULD'VE SKIPPED": "Off night or didn’t land.",
};

export const SIDE_TAG_PRESETS = ["Crank It", "Grower", "Headphones", "Late Night", "Live Favorite", "Deep Cut"] as const;

const VERDICT_SET = new Set<string>(VERDICTS);
const LIVE_VERDICT_SET = new Set<string>(LIVE_VERDICTS);

export function isVerdict(value: string): value is Verdict {
  return VERDICT_SET.has(value);
}

export function isLiveVerdict(value: string): value is LiveVerdict {
  return LIVE_VERDICT_SET.has(value);
}

/** Return the right stamp list for a post category. */
export function verdictsForCategory(category: string): readonly Verdict[] {
  return category === "live" ? LIVE_VERDICTS : RECORD_VERDICTS;
}

/** Swap an uppercase tier name in prose. Word boundaries keep “ON REPEAT” from nicking a longer word. */
export function replaceVerdictInProse(text: string, previous: string, next: string) {
  if (!isVerdict(previous) || !isVerdict(next) || previous === next) return text;
  const escaped = previous.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`\\b${escaped}\\b`, "g"), next);
}

/** Map legacy uppercase tier names inside body prose. */
export function legacyVerdictProse(verdict: string, paragraphs: string[]) {
  const trimmed = verdict.trim();
  if (trimmed === "CRANK IT") {
    return paragraphs.map((paragraph) => paragraph.replace(/\bCRANK IT\b/g, "PLAYLISTED"));
  }
  if (trimmed === "NO SKIPS") {
    return paragraphs.map((paragraph) => paragraph.replace(/\bNO SKIPS\b/g, "ON REPEAT"));
  }
  return paragraphs;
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
  } else if (next === "NO SKIPS") {
    next = "ON REPEAT";
  }
  return {
    verdict: (VERDICT_SET.has(next) ? next : "WORTH A SPIN") as Verdict,
    skips: skips?.trim() ? skips.trim() : null,
    sideTags: tags.slice(0, 7),
  };
}
