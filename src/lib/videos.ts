export const VIDEO_PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLEx4q7SrmQ9U";

export type MusicVideo = {
  id: string;
  artist: string;
  title: string;
  note: string;
};

export const VIDEOS: MusicVideo[] = [
  {
    id: "VVgG5ODNjrY",
    artist: "Grace Ives",
    title: "Stupid Bitches",
    note: "Grace Ives, first, because of course. Dance With Me is still the song I restart. This is the other one, the title that dares you. I wanted the face that goes with it.",
  },
  {
    id: "4725lHevbBQ",
    artist: "Grace Ives",
    title: "Trouble",
    note: "Two Grace Ives videos in a row is me being obvious. Trouble is the second one. If you only watch one of hers, watch both and then tell me which one you trust. I already know what I’ll say.",
  },
  {
    id: "Hdx0uQR_Sro",
    artist: "Westside Cowboy",
    title: "Kick Stones (The Boys)",
    note: "Not “Can't See,” which is the runner at number two. This is the other Westside Cowboy, the one with the boys in the title. Same band, different errand. The guitars still won’t sit down.",
  },
  {
    id: "RRI0tuDiyy4",
    artist: "Westside Cowboy",
    title: "Pin Up Boys",
    note: "Another Westside Cowboy, another title that sounds like a dare. Pin Up Boys. I don’t have a speech. I kept it because the riff showed up and I didn’t skip it.",
  },
  {
    id: "uNdeSB80W-c",
    artist: "Fine",
    title: "Sometimes I rush",
    note: "This is also number three on Best of 2026 So Far. The title already apologizes and doesn’t mean it. I ranked the song. The video is just so I can watch the rush happen.",
  },
  {
    id: "pzf2JWCMYes",
    artist: "@",
    title: "I Know You Are (But What Am I Thinking)",
    note: "The artist is a punctuation mark and the title is a whole argument. Number four on the 2026 list. I still think that’s funny, and I still play it. The parentheses are doing the most.",
  },
  {
    id: "RUkIRiSQtK8",
    artist: "@",
    title: "Autosmile",
    note: "@ again, because one video didn’t cover it. Autosmile is a smile you do on purpose, which is already a suspicious and correct song title. I clicked.",
  },
  {
    id: "Zh4t2TaeA38",
    artist: "Tinashe",
    title: "Melatonin",
    note: "Cloud 9 is the Tinashe at number five. This one is Melatonin. The title is very honest about the assignment. Sleep, or the opposite of sleep. You’ll hear which.",
  },
  {
    id: "TZCE6PfaUWA",
    artist: "Slayyyter",
    title: "CRANK",
    note: "All caps, three y’s, no apology. CRANK. I put it here because the title is a volume knob and I wanted to see if the video agreed with it.",
  },
  {
    id: "rPgaP3SJZKU",
    artist: "Courtney Barnett",
    title: "One Thing At A Time",
    note: "Number eight, from Creature of Habit. The title is the instruction and the joke, and she has always been good at landing both in the same line. The video gets one job: let her say it, then leave it on.",
  },
  {
    id: "g1DiJEEpulE",
    artist: "Aldous Harding",
    title: "Venus in the Zinnia",
    note: "Not Coats, which is the grower I already wrote about. Venus in the Zinnia sounds like a planet and a flower got assigned the same song. I wanted to see which one she meant.",
  },
  {
    id: "vyKaSM1FJ8w",
    artist: "Aldous Harding",
    title: "One Stop",
    note: "The other Aldous Harding. One Stop. A short title, which is rare for her in my head, and that’s the whole reason I clicked. Coats is the one I come back to. This is the one I didn’t want stuck in a tab.",
  },
  {
    id: "SgF8ugvCbr0",
    artist: "Ratboys",
    title: "Light Night Mountains All That",
    note: "Julia Steiner called it the wormhole jam. Almost six minutes, Chris Walla on piano, and then they made a video for the whole room. Give it the runtime. The title already told you it doesn’t shrink.",
  },
  {
    id: "KYUMoL9FrIA",
    artist: "Ratboys",
    title: "Anywhere",
    note: "Ratboys again, the shorter title. Anywhere is what you call the other one after Light Night Mountains All That already used up the long name. I kept both. Obviously.",
  },
  {
    id: "lkA9hWpqNKw",
    artist: "Swapmeet",
    title: "I Know!",
    note: "Last on the video list, exclamation point included, because the song insists. Did I miss the video you wanted? I probably did. Sorry!",
  },
];

export function videoThumb(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function videoEmbed(id: string) {
  return `https://www.youtube.com/embed/${id}?autoplay=1`;
}
