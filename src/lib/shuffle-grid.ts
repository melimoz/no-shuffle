export type GridTrack = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year: number;
  durationMs: number;
  genre: string;
  explicit: boolean;
  artworkUrl: string;
  trackNumber?: number;
};

export type GridRuleDef = {
  id: string;
  label: string;
  hint: string;
  match: (track: GridTrack) => boolean;
};

function cleanTitle(title: string) {
  return title
    .replace(/\s*\((?:feat\.?|ft\.?|with|remaster(?:ed)?|radio edit|single version|bonus track|deluxe)[^)]*\)/gi, "")
    .replace(/\s*-\s*(?:remaster(?:ed)?|radio edit|single version|live|demo|acoustic).*$/gi, "")
    .trim();
}

function titleWords(title: string) {
  return cleanTitle(title)
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""))
    .filter(Boolean);
}

function hasAnyWord(title: string, words: string[]) {
  const regex = new RegExp(`\\b(?:${words.join("|")})\\b`, "i");
  return regex.test(cleanTitle(title));
}

export const GRID_RULES = {
  // Decades & Eras
  decade_pre_1990: {
    id: "decade_pre_1990",
    label: "Pre-1990",
    hint: "Released before 1990",
    match: (t) => t.year > 0 && t.year < 1990,
  },
  decade_1990s: {
    id: "decade_1990s",
    label: "1990s",
    hint: "Released 1990 to 1999",
    match: (t) => t.year >= 1990 && t.year <= 1999,
  },
  decade_2000s: {
    id: "decade_2000s",
    label: "2000s",
    hint: "Released 2000 to 2009",
    match: (t) => t.year >= 2000 && t.year <= 2009,
  },
  decade_2010s: {
    id: "decade_2010s",
    label: "2010s",
    hint: "Released 2010 to 2019",
    match: (t) => t.year >= 2010 && t.year <= 2019,
  },
  decade_2020s: {
    id: "decade_2020s",
    label: "2020s",
    hint: "Released 2020 to present",
    match: (t) => t.year >= 2020,
  },

  // Exact Years
  year_1997: {
    id: "year_1997",
    label: "1997",
    hint: "Released in 1997",
    match: (t) => t.year === 1997,
  },
  year_2007: {
    id: "year_2007",
    label: "2007",
    hint: "Released in 2007",
    match: (t) => t.year === 2007,
  },
  year_2017: {
    id: "year_2017",
    label: "2017",
    hint: "Released in 2017",
    match: (t) => t.year === 2017,
  },
  year_2024: {
    id: "year_2024",
    label: "2024",
    hint: "Released in 2024",
    match: (t) => t.year === 2024,
  },
  year_2025: {
    id: "year_2025",
    label: "2025",
    hint: "Released in 2025",
    match: (t) => t.year === 2025,
  },
  year_2026: {
    id: "year_2026",
    label: "2026",
    hint: "Released in 2026",
    match: (t) => t.year === 2026,
  },

  // Genres
  genre_alt_indie: {
    id: "genre_alt_indie",
    label: "Indie / Alternative",
    hint: "Tagged Alternative or Indie",
    match: (t) => /alternative|indie/i.test(t.genre),
  },
  genre_rock: {
    id: "genre_rock",
    label: "Rock",
    hint: "Tagged Rock",
    match: (t) => /\brock\b/i.test(t.genre),
  },
  genre_pop: {
    id: "genre_pop",
    label: "Pop",
    hint: "Tagged Pop",
    match: (t) => /\bpop\b/i.test(t.genre),
  },
  genre_hiphop: {
    id: "genre_hiphop",
    label: "Hip-Hop / Rap",
    hint: "Tagged Hip-Hop or Rap",
    match: (t) => /hip[\s-]?hop|\brap\b/i.test(t.genre),
  },
  genre_rnb: {
    id: "genre_rnb",
    label: "R&B / Soul",
    hint: "Tagged R&B or Soul",
    match: (t) => /r&b|soul/i.test(t.genre),
  },
  genre_electronic: {
    id: "genre_electronic",
    label: "Electronic / Dance",
    hint: "Tagged Electronic or Dance",
    match: (t) => /electronic|dance|house|techno/i.test(t.genre),
  },
  genre_country_folk: {
    id: "genre_country_folk",
    label: "Country / Folk",
    hint: "Tagged Country, Folk, or Singer/Songwriter",
    match: (t) => /country|folk|singer\/songwriter|americana/i.test(t.genre),
  },

  // Track Length
  under_2_30: {
    id: "under_2_30",
    label: "Under 2:30",
    hint: "Track length under 2:30",
    match: (t) => t.durationMs > 0 && t.durationMs < 150000,
  },
  under_3_min: {
    id: "under_3_min",
    label: "Under 3 min",
    hint: "Track length under 3:00",
    match: (t) => t.durationMs > 0 && t.durationMs < 180000,
  },
  between_3_and_4: {
    id: "between_3_and_4",
    label: "3:00 to 4:00",
    hint: "Track length between 3:00 and 4:00",
    match: (t) => t.durationMs >= 180000 && t.durationMs <= 240000,
  },
  over_4_min: {
    id: "over_4_min",
    label: "Over 4 min",
    hint: "Track length 4:00 or longer",
    match: (t) => t.durationMs >= 240000,
  },
  over_5_min: {
    id: "over_5_min",
    label: "Over 5 min",
    hint: "Track length 5:00 or longer",
    match: (t) => t.durationMs >= 300000,
  },
  over_6_min: {
    id: "over_6_min",
    label: "Over 6 min",
    hint: "Track length 6:00 or longer",
    match: (t) => t.durationMs >= 360000,
  },

  // Rating / Advisory
  explicit: {
    id: "explicit",
    label: "Explicit",
    hint: "Marked explicit on iTunes",
    match: (t) => t.explicit,
  },
  clean: {
    id: "clean",
    label: "Not explicit",
    hint: "Clean / unflagged on iTunes",
    match: (t) => !t.explicit,
  },

  // Word Counts
  one_word_title: {
    id: "one_word_title",
    label: "One-word title",
    hint: "Ignores featured/remaster tags",
    match: (t) => titleWords(t.title).length === 1,
  },
  two_word_title: {
    id: "two_word_title",
    label: "Two-word title",
    hint: "Ignores featured/remaster tags",
    match: (t) => titleWords(t.title).length === 2,
  },
  three_word_title: {
    id: "three_word_title",
    label: "Three-word title",
    hint: "Ignores featured/remaster tags",
    match: (t) => titleWords(t.title).length === 3,
  },
  four_plus_words: {
    id: "four_plus_words",
    label: "4+ word title",
    hint: "Four or more words in title",
    match: (t) => titleWords(t.title).length >= 4,
  },

  // Starting Letters & Patterns
  starts_with_the: {
    id: "starts_with_the",
    label: 'Starts with "The"',
    hint: "Title begins with The",
    match: (t) => /^the\s+/i.test(cleanTitle(t.title)),
  },
  starts_with_vowel: {
    id: "starts_with_vowel",
    label: "Starts with a vowel",
    hint: "Title starts with A, E, I, O, or U",
    match: (t) => /^[aeiou]/i.test(cleanTitle(t.title)),
  },
  starts_with_a: {
    id: "starts_with_a",
    label: "Starts with A",
    hint: "Title begins with A",
    match: (t) => /^a/i.test(cleanTitle(t.title)),
  },
  starts_with_b: {
    id: "starts_with_b",
    label: "Starts with B",
    hint: "Title begins with B",
    match: (t) => /^b/i.test(cleanTitle(t.title)),
  },
  starts_with_m: {
    id: "starts_with_m",
    label: "Starts with M",
    hint: "Title begins with M",
    match: (t) => /^m/i.test(cleanTitle(t.title)),
  },
  starts_with_s: {
    id: "starts_with_s",
    label: "Starts with S",
    hint: "Title begins with S",
    match: (t) => /^s/i.test(cleanTitle(t.title)),
  },
  alliteration: {
    id: "alliteration",
    label: "Alliteration",
    hint: "Two words start with same letter",
    match: (t) => {
      const words = titleWords(t.title).map((w) => w[0]?.toLowerCase()).filter(Boolean);
      for (let i = 0; i < words.length - 1; i++) {
        if (words[i] === words[i + 1]) return true;
      }
      return false;
    },
  },

  // Punctuation & Styling
  contains_number: {
    id: "contains_number",
    label: "Number in title",
    hint: "Contains a digit (0-9)",
    match: (t) => /\d/.test(cleanTitle(t.title)),
  },
  is_question: {
    id: "is_question",
    label: "Title is a question",
    hint: "Ends with or contains ?",
    match: (t) => /\?/.test(t.title),
  },
  has_parentheses: {
    id: "has_parentheses",
    label: "Has parentheses",
    hint: "Title includes ( )",
    match: (t) => /\(.*\)/.test(t.title),
  },
  has_apostrophe: {
    id: "has_apostrophe",
    label: "Has an apostrophe",
    hint: "Title includes ' or ’",
    match: (t) => /['’]/.test(cleanTitle(t.title)),
  },
  has_comma: {
    id: "has_comma",
    label: "Has a comma",
    hint: "Title includes ,",
    match: (t) => /,/.test(cleanTitle(t.title)),
  },
  all_lowercase: {
    id: "all_lowercase",
    label: "All lowercase title",
    hint: "Stylized in all lowercase",
    match: (t) => {
      const cleaned = cleanTitle(t.title);
      return /[a-z]/.test(cleaned) && cleaned === cleaned.toLowerCase();
    },
  },
  all_caps: {
    id: "all_caps",
    label: "ALL CAPS title",
    hint: "Stylized in all caps",
    match: (t) => {
      const cleaned = cleanTitle(t.title);
      return /[A-Z]/.test(cleaned) && cleaned === cleaned.toUpperCase();
    },
  },

  // Artist & Album Clues
  artist_starts_the: {
    id: "artist_starts_the",
    label: 'Artist starts "The"',
    hint: "e.g. The National, The Walkmen",
    match: (t) => /^the\s+/i.test(t.artist.trim()),
  },
  one_word_artist: {
    id: "one_word_artist",
    label: "One-word artist",
    hint: "Artist name is a single word",
    match: (t) => t.artist.trim().split(/\s+/).filter(Boolean).length === 1,
  },
  artist_has_and: {
    id: "artist_has_and",
    label: 'Artist has "& / and"',
    hint: "e.g. Tegan and Sara, Iron & Wine",
    match: (t) => /\s(&|and)\s/i.test(t.artist),
  },
  title_track: {
    id: "title_track",
    label: "Title track",
    hint: "Song matches the album name",
    match: (t) =>
      Boolean(t.album) &&
      cleanTitle(t.title).toLowerCase() === cleanTitle(t.album ?? "").toLowerCase(),
  },
  self_titled_album: {
    id: "self_titled_album",
    label: "Self-titled album",
    hint: "Album name matches artist",
    match: (t) =>
      Boolean(t.album) &&
      cleanTitle(t.album ?? "").toLowerCase() === t.artist.trim().toLowerCase(),
  },

  // Thematic Word Clues
  color_in_title: {
    id: "color_in_title",
    label: "Color in title",
    hint: "e.g. red, blue, gold, black",
    match: (t) =>
      hasAnyWord(t.title, [
        "red", "blue", "green", "yellow", "black", "white", "gold", "golden",
        "silver", "pink", "purple", "orange", "grey", "gray", "brown", "violet",
      ]),
  },
  time_of_day: {
    id: "time_of_day",
    label: "Time of day in title",
    hint: "night, morning, midnight, dawn, etc.",
    match: (t) =>
      hasAnyWord(t.title, [
        "morning", "noon", "afternoon", "evening", "night", "midnight",
        "dawn", "dusk", "day", "tonight", "sunrise", "sunset", "twilight",
      ]),
  },
  weather_in_title: {
    id: "weather_in_title",
    label: "Weather in title",
    hint: "rain, sun, snow, storm, wind, etc.",
    match: (t) =>
      hasAnyWord(t.title, [
        "rain", "sun", "sunny", "snow", "storm", "wind", "cloud", "clouds",
        "fog", "thunder", "lightning", "hail", "ice", "heat", "cold",
      ]),
  },
  season_in_title: {
    id: "season_in_title",
    label: "Season in title",
    hint: "spring, summer, fall, autumn, winter",
    match: (t) => hasAnyWord(t.title, ["spring", "summer", "fall", "autumn", "winter"]),
  },
  animal_in_title: {
    id: "animal_in_title",
    label: "Animal in title",
    hint: "dog, cat, bird, wolf, bear, etc.",
    match: (t) =>
      hasAnyWord(t.title, [
        "dog", "dogs", "cat", "cats", "bird", "birds", "wolf", "wolves",
        "bear", "horse", "horses", "fish", "crow", "owl", "fox", "lion",
        "tiger", "rabbit", "deer", "snake", "spider", "bee", "butterfly",
      ]),
  },
  body_part: {
    id: "body_part",
    label: "Body part in title",
    hint: "heart, eye, hand, head, bone, etc.",
    match: (t) =>
      hasAnyWord(t.title, [
        "heart", "hearts", "eye", "eyes", "hand", "hands", "head", "bone",
        "bones", "skin", "blood", "mouth", "lips", "face", "teeth", "arms",
      ]),
  },
  love_or_heart: {
    id: "love_or_heart",
    label: "Love / Heart in title",
    hint: "Contains love, loving, or heart",
    match: (t) => hasAnyWord(t.title, ["love", "loving", "loved", "lover", "heart", "hearts", "heartbreak"]),
  },
  direction_in_title: {
    id: "direction_in_title",
    label: "Direction in title",
    hint: "north, south, east, west, up, down",
    match: (t) => hasAnyWord(t.title, ["north", "south", "east", "west", "up", "down", "left", "right"]),
  },
  pronoun_you: {
    id: "pronoun_you",
    label: 'Contains "You"',
    hint: "Includes you, your, or you're",
    match: (t) => hasAnyWord(t.title, ["you", "your", "yours", "you're", "you'll", "you've"]),
  },
  pronoun_i_me: {
    id: "pronoun_i_me",
    label: 'Contains "I / Me"',
    hint: "Includes I, me, my, or mine",
    match: (t) => hasAnyWord(t.title, ["i", "me", "my", "mine", "i'm", "i'll", "i've"]),
  },
} satisfies Record<string, GridRuleDef>;

export type GridRuleId = keyof typeof GRID_RULES;

export type ShuffleGridBoard = {
  id: string;
  number: number;
  title: string;
  rows: [GridRuleId, GridRuleId, GridRuleId];
  cols: [GridRuleId, GridRuleId, GridRuleId];
};

export const STARTER_BOARD: ShuffleGridBoard = {
  id: "grid-001",
  number: 1,
  title: "Shuffle Grid #1",
  rows: ["decade_2000s", "decade_2020s", "genre_alt_indie"],
  cols: ["one_word_title", "under_3_min", "color_in_title"],
};

export function validateGridCell(
  track: GridTrack,
  rowRuleId: GridRuleId,
  colRuleId: GridRuleId,
) {
  const rowMatch = GRID_RULES[rowRuleId].match(track);
  const colMatch = GRID_RULES[colRuleId].match(track);
  return {
    valid: rowMatch && colMatch,
    rowMatch,
    colMatch,
  };
}

export function formatDuration(ms: number) {
  if (!ms || ms < 1000) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
