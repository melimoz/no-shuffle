export type GridTrack = {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  genre: string;
  durationMs: number;
  explicit: boolean;
  artworkUrl: string;
  previewUrl: string | null;
};

export type GridRuleId =
  | "decade_1990s"
  | "decade_2000s"
  | "decade_2010s"
  | "decade_2020s"
  | "year_2026"
  | "under_3_min"
  | "over_5_min"
  | "one_word_title"
  | "starts_with_the"
  | "contains_color"
  | "contains_number"
  | "is_question"
  | "genre_indie_alt"
  | "genre_pop"
  | "genre_rock"
  | "explicit";

export type GridRule = {
  id: GridRuleId;
  label: string;
  hint: string;
  check: (track: GridTrack) => boolean;
};

const COLORS = [
  "black",
  "white",
  "red",
  "blue",
  "green",
  "yellow",
  "pink",
  "purple",
  "orange",
  "gold",
  "silver",
  "gray",
  "grey",
  "brown",
  "violet",
  "indigo",
  "crimson",
  "scarlet",
  "amber",
  "teal",
  "cyan",
  "magenta",
  "rose",
  "jade",
];

const COLOR_REGEX = new RegExp(`\\b(${COLORS.join("|")})\\b`, "i");

function cleanTitleForPattern(title: string): string {
  return title
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/\s+-\s+.*$/, "")
    .trim();
}

export const GRID_RULES: Record<GridRuleId, GridRule> = {
  decade_1990s: {
    id: "decade_1990s",
    label: "1990s",
    hint: "Released 1990 to 1999",
    check: (t) => t.year >= 1990 && t.year <= 1999,
  },
  decade_2000s: {
    id: "decade_2000s",
    label: "2000s",
    hint: "Released 2000 to 2009",
    check: (t) => t.year >= 2000 && t.year <= 2009,
  },
  decade_2010s: {
    id: "decade_2010s",
    label: "2010s",
    hint: "Released 2010 to 2019",
    check: (t) => t.year >= 2010 && t.year <= 2019,
  },
  decade_2020s: {
    id: "decade_2020s",
    label: "2020s",
    hint: "Released 2020 to present",
    check: (t) => t.year >= 2020,
  },
  year_2026: {
    id: "year_2026",
    label: "2026",
    hint: "Released in 2026",
    check: (t) => t.year === 2026,
  },
  under_3_min: {
    id: "under_3_min",
    label: "Under 3 min",
    hint: "Track length under 3:00",
    check: (t) => t.durationMs > 0 && t.durationMs < 180000,
  },
  over_5_min: {
    id: "over_5_min",
    label: "Over 5 min",
    hint: "Track length 5:00 or longer",
    check: (t) => t.durationMs >= 300000,
  },
  one_word_title: {
    id: "one_word_title",
    label: "One-word title",
    hint: "Ignores featured/remaster tags",
    check: (t) => {
      const cleaned = cleanTitleForPattern(t.title);
      return cleaned.length > 0 && !/\s/.test(cleaned);
    },
  },
  starts_with_the: {
    id: "starts_with_the",
    label: "Starts with “The”",
    hint: "Title begins with The",
    check: (t) => /^the\s+/i.test(cleanTitleForPattern(t.title)),
  },
  contains_color: {
    id: "contains_color",
    label: "Color in title",
    hint: "e.g. red, blue, gold, black",
    check: (t) => COLOR_REGEX.test(cleanTitleForPattern(t.title)),
  },
  contains_number: {
    id: "contains_number",
    label: "Number in title",
    hint: "Contains a digit (0-9)",
    check: (t) => /\d/.test(cleanTitleForPattern(t.title)),
  },
  is_question: {
    id: "is_question",
    label: "Title is a question",
    hint: "Ends with or contains ?",
    check: (t) => t.title.includes("?"),
  },
  genre_indie_alt: {
    id: "genre_indie_alt",
    label: "Indie / Alternative",
    hint: "Tagged Alternative or Indie",
    check: (t) => /alternative|indie/i.test(t.genre),
  },
  genre_pop: {
    id: "genre_pop",
    label: "Pop",
    hint: "Tagged Pop",
    check: (t) => /pop/i.test(t.genre),
  },
  genre_rock: {
    id: "genre_rock",
    label: "Rock",
    hint: "Tagged Rock",
    check: (t) => /rock/i.test(t.genre),
  },
  explicit: {
    id: "explicit",
    label: "Explicit",
    hint: "Marked explicit on iTunes",
    check: (t) => t.explicit,
  },
};

export type ShuffleGridBoard = {
  id: string;
  number: number;
  title: string;
  rows: [GridRuleId, GridRuleId, GridRuleId];
  cols: [GridRuleId, GridRuleId, GridRuleId];
};

export function validateGridCell(
  track: GridTrack,
  rowRuleId: GridRuleId,
  colRuleId: GridRuleId,
): { valid: boolean; rowMatch: boolean; colMatch: boolean } {
  const rowRule = GRID_RULES[rowRuleId];
  const colRule = GRID_RULES[colRuleId];
  const rowMatch = rowRule ? rowRule.check(track) : false;
  const colMatch = colRule ? colRule.check(track) : false;
  return { valid: rowMatch && colMatch, rowMatch, colMatch };
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export const STARTER_BOARD: ShuffleGridBoard = {
  id: "grid-001",
  number: 1,
  title: "Shuffle Grid #1",
  rows: ["decade_2000s", "decade_2020s", "genre_indie_alt"],
  cols: ["one_word_title", "under_3_min", "contains_color"],
};
