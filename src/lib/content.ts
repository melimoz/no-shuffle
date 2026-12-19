import raw from "@/data/melissa-playlists.json";
import { coverFor } from "./artwork";
import { AUTHOR } from "./author";
import { albumSkips, isoFromDayNumber, pacificDayNumber, utcDayNumber } from "./format";
import { mediaLinks, type Media, type ServiceLink } from "./embeds";
import type { Verdict } from "./verdicts";

export type { Verdict };

export type Category = "review" | "live" | "news" | "opinion" | "essays" | "listicles";
export type ReviewFormat = "album" | "ep" | "song";
export type PieceTone = "album" | "song" | "live" | "news" | "essay";
export type PieceMark = { label: string; tone: PieceTone; record: boolean };

export type LiveShow = {
  venue: string;
  city: string;
  showDate: string;
  opener: string;
  image: string;
  imageCredit?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imagePage?: string;
};

export type NewsDetails = {
  keyDate: string;
  labelOrTour: string;
  actionUrl: string;
  actionLabel: string;
  youtubeId: string;
  image: string;
  imageCredit?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imagePage?: string;
};

export type Block =
  | { type: "p"; text: string }
  | { type: "quote"; text: string };

export type Rating = { verdict: Verdict | null; skips: string | null; sideTags?: string[] };

export type Post = {
  slug: string;
  title: string;
  dek: string;
  category: Category;
  date: string;
  artist: string;
  work: string;
  tags: string[];
  rating: Rating;
  blocks: Block[];
  media?: Media;
  live?: LiveShow;
  news?: NewsDetails;
  format?: ReviewFormat;
  cover?: string;
};

export type FeedEntry = {
  slug: string;
  href?: string;
  title: string;
  dek: string;
  category: Category;
  date: string;
  artist: string;
  work: string;
  rating: Rating;
  cover?: string | null;
  live?: LiveShow;
  news?: NewsDetails;
  format?: ReviewFormat;
};

export type Song = {
  title: string;
  artist: string;
  year: "2025" | "2026";
  list: string;
  tags: string[];
  commentary: [string, string];
  spotifyId: string;
  kind?: "track" | "album";
  appleUrl?: string;
  bandcampUrl?: string;
  youtubeId?: string;
  cover?: string;
};

type RawLists = {
  best_of_2026: { tracks: { uri: string }[] };
  best_of_2025: { tracks: { uri: string }[] };
};

const LISTS = raw as RawLists;

function idsFor(key: keyof RawLists) {
  return new Set(LISTS[key].tracks.map((track) => track.uri.split(":").pop() ?? ""));
}

const IDS_2026 = idsFor("best_of_2026");
const IDS_2025 = idsFor("best_of_2025");

function spotifyTrack(title: string, spotifyId: string, year: "2025" | "2026"): Media {
  const ids = year === "2026" ? IDS_2026 : IDS_2025;
  if (!ids.has(spotifyId)) throw new Error(`${title} is not on Best of ${year}`);
  return { kind: "track", title, spotifyId };
}

function songMedia(song: Song): Media {
  if (song.kind === "album") return { kind: "album", title: song.title, spotifyId: song.spotifyId };
  return spotifyTrack(song.title, song.spotifyId, song.year);
}

export const CATEGORIES: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "review", label: "Reviews" },
  { id: "live", label: "Live" },
  { id: "news", label: "News" },
  { id: "opinion", label: "Opinion" },
  { id: "essays", label: "Essays" },
  { id: "listicles", label: "Best Of" },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  review: "Review",
  live: "Live",
  news: "News",
  opinion: "Opinion",
  essays: "Essay",
  listicles: "Best Of",
};

export function postCover(post: Pick<Post, "category" | "live" | "news" | "media" | "cover">) {
  if (post.category === "live" && post.live?.image) return post.live.image;
  if (post.category === "news") {
    if (post.news?.image) return post.news.image;
    const art = post.cover || coverFor(post.media?.spotifyId);
    if (art) return art;
    if (post.news?.youtubeId) return `https://i.ytimg.com/vi/${post.news.youtubeId}/hqdefault.jpg`;
    return null;
  }
  return post.cover || coverFor(post.media?.spotifyId);
}

export function reviewFormat(post: {
  category?: string;
  format?: string | null;
  media?: { kind?: string } | null;
}): ReviewFormat | null {
  if (post.category && post.category !== "review") return null;
  if (post.format === "album" || post.format === "ep" || post.format === "song") return post.format;
  return post.media?.kind === "album" ? "album" : "song";
}

export function pieceMark(post: {
  category: Category;
  format?: string | null;
  media?: { kind?: string } | null;
}): PieceMark {
  if (post.category === "live") return { label: "Live", tone: "live", record: false };
  if (post.category === "news") return { label: "News", tone: "news", record: false };
  if (post.category === "essays") return { label: "Essay", tone: "essay", record: false };
  if (post.category === "opinion") return { label: "Opinion", tone: "essay", record: false };
  if (post.category === "listicles") return { label: "Best Of", tone: "essay", record: false };
  const format = reviewFormat(post);
  if (format === "ep") return { label: "EP", tone: "album", record: true };
  if (format === "album") return { label: "Album", tone: "album", record: true };
  return { label: "Song", tone: "song", record: false };
}

export function visibleRating(post: Pick<Post, "category" | "rating" | "media" | "format">): Rating | null {
  if (post.category === "live") {
    return post.rating.verdict ? { verdict: post.rating.verdict, skips: null, sideTags: [] } : null;
  }
  if (post.category !== "review") return null;
  const format = reviewFormat(post);
  const record = format === "album" || format === "ep";
  return { ...post.rating, skips: record ? albumSkips("album", post.rating.skips) : null };
}

export const POSTS: Post[] = [
  {
    slug: "the-singer-in-my-band",
    title: "REVIEW: This Is Lorelei - The Singer in My Band",
    dek: "Eleven tracks from Nate Amos on Matador. I’m keeping the singles and glad I saw him at the Aladdin, but the album as a whole doesn’t quite get there for me.",
    category: "review",
    date: "2026-12-18",
    artist: "This Is Lorelei",
    work: "The Singer in My Band",
    tags: ["2026", "Album Review", "This Is Lorelei", "Matador"],
    rating: { verdict: "BACKGROUND", skips: "7 of 11", sideTags: ["Live Favorite"] },
    media: { kind: "album", title: "The Singer in My Band", spotifyId: "24cxezS5U9YTFapgKpYG16" },
    blocks: [
      {
        type: "p",
        text: "I went into The Singer in My Band expecting it to stay on all fall. Holo Boy and Box for Buddy, Box for Star set a high bar, and a couple of the early singles made it seem like Nate Amos was right back in that pocket: “The Kid With the Crown” still made my Best of 2026 list for a reason.",
      },
      {
        type: "p",
        text: "As an album, though, most of it let me down. You can hear what he was reaching for across these eleven tracks, and I respect the swing, especially on a first record for Matador. It just rarely grabs me the way the last two did.",
      },
      {
        type: "p",
        text: "Seeing him at the Aladdin in Portland this October helped. A few of the songs opened up live in a way that made me appreciate them more than I had on headphones. Still, going back to the recording, it doesn’t quite get there for me as a whole. I’m glad I caught the show, and I’m keeping the singles, but the album itself lands at BACKGROUND.",
      },
    ],
  },
  {
    slug: "lost-weekend",
    title: "REVIEW: Phoebe Bridgers - Lost Weekend",
    dek: "The production is great and “Bobby” is a keeper, but I haven’t wanted to play the album again.",
    category: "review",
    date: "2026-12-18",
    artist: "Phoebe Bridgers",
    work: "Lost Weekend",
    tags: ["2026", "Album Review", "Phoebe Bridgers", "Dead Oceans"],
    rating: { verdict: "BACKGROUND", skips: "1 of 16" },
    media: { kind: "album", title: "Lost Weekend", spotifyId: "2NSzwyYvQvdOQAoEjrlw9c" },
    blocks: [
      {
        type: "p",
        text: "Everyone else seems ready to hand Lost Weekend the year, and on paper I should be right there with them. There is a lot to like about how this record sounds: the production choices across these sixteen tracks are genuinely great, and “Bobby” is a standout song I’m glad exists.",
      },
      {
        type: "p",
        text: "The problem is simpler than any grand critique: I just haven’t wanted to go back to it. “Lost Boys” actively annoys me and I still can’t quite put my finger on why, and the rest of the album mostly drifts past without pulling me back in for another listen. One of the house rules here is second play or it doesn’t count, and Lost Weekend never made me reach for it again.",
      },
      {
        type: "p",
        text: "Well made, one real keeper in “Bobby,” and no urge to go back. BACKGROUND.",
      },
    ],
  },
  {
    slug: "dance-with-me",
    title: "Grace Ives - Dance With Me",
    dek: "The top of my 2026 playlist, because I keep restarting it before the next song starts.",
    category: "review",
    date: "2026-12-18",
    artist: "Grace Ives",
    work: "Dance With Me",
    tags: ["2026", "No. 1", "Grace Ives", "Girlfriend"],
    rating: { verdict: "ON REPEAT", skips: null },
    media: spotifyTrack("Dance With Me", "5CtlTs95X94cWRqbY1nLuM", "2026"),
    blocks: [
      {
        type: "p",
        text: "There is no complicated formula behind putting Grace Ives at the top of my 2026 list: I hit restart on “Dance With Me” before it even finishes. Pulled from Girlfriend (out March 20, 2026), it builds its whole hook around a dead-simple invitation to come outside. Very sweet without ever turning sugary.",
      },
      {
        type: "quote",
        text: "Why don’t you come out and dance with me?",
      },
      {
        type: "p",
        text: "A plain ask like that is way harder to pull off than a clever one-liner. Underneath her close, unfussy vocal, piano, synths, pump organ, and guitars lock together with real punch (Dave Fridmann mixed it and Emily Lazar mastered it, and you can feel that finish in every beat). If your 2026 has a different number one, [send it in](/submit).",
      },
    ],
  },
  {
    slug: "cant-see",
    title: "Westside Cowboy - Can't See",
    dek: "Two minutes, a conga breakdown, and then it's over.",
    category: "review",
    date: "2026-12-17",
    artist: "Westside Cowboy",
    work: "Can't See",
    tags: ["2026", "No. 2", "Westside Cowboy", "Guitar"],
    rating: { verdict: "PLAYLISTED", skips: null },
    media: spotifyTrack("Can't See", "1dI95ZNJzyCa3CMOkTjsSx", "2026"),
    blocks: [
      {
        type: "p",
        text: "Westside Cowboy tore “Can't See” apart and stitched it back together on day one in the studio, and you can hear that restless energy in every bar: a snappy riff, taut verses, a sudden conga breakdown, and a chorus that sprints straight past the finish line.",
      },
      {
        type: "quote",
        text: "This one’s definitely a runner.",
      },
      {
        type: "p",
        text: "Taken from their January EP So Much Country ‘Till We Get There, it follows up their 2025 standout “Don't Throw Rocks” by tightening everything down to two crisp minutes. Peppy indie guitars with a slacker lean and a post-punk spine, gone before the momentum ever dips.",
      },
    ],
  },
  {
    slug: "light-night-mountains-all-that",
    title: "Ratboys - Light Night Mountains All That",
    dek: "Almost six minutes with Chris Walla on piano, and I wouldn't cut any of it.",
    category: "review",
    date: "2026-12-16",
    artist: "Ratboys",
    work: "Light Night Mountains All That",
    tags: ["2026", "No. 6", "Ratboys", "Chicago"],
    rating: { verdict: "PLAYLISTED", skips: null, sideTags: ["Headphones"] },
    media: spotifyTrack("Light Night Mountains All That", "7uuisfl3OQhIIL7uT9jr65", "2026"),
    blocks: [
      {
        type: "p",
        text: "Julia Steiner called “Light Night Mountains All That” Ratboys’ wormhole jam, and tucked third on Singin’ to an Empty Chair, it earns the nickname. Chris Walla sits in on piano, and it runs almost six minutes without feeling padded.",
      },
      {
        type: "quote",
        text: "Almost six minutes, and I still don’t want the shorter version.",
      },
      {
        type: "p",
        text: "Most of my favorite songs this year hit fast and get out quick. This one opens a side door and lets the guitars and piano breathe. On an album about somebody missing, it's the track that feels like a window opening. Play it with headphones when you have six minutes.",
      },
    ],
  },
  {
    slug: "one-thing-at-a-time",
    title: "Courtney Barnett - One Thing At A Time",
    dek: "A chorus that sounds like something she'd say to you at a bar, and she says it deadpan.",
    category: "review",
    date: "2026-12-15",
    artist: "Courtney Barnett",
    work: "One Thing At A Time",
    tags: ["2026", "No. 8", "Courtney Barnett"],
    rating: { verdict: "WORTH A SPIN", skips: null },
    media: spotifyTrack("One Thing At A Time", "0De0E4C9D2wU46wW8D38kx", "2026"),
    blocks: [
      {
        type: "p",
        text: "Sitting right in the middle of Creature of Habit after “Site Unseen,” “One Thing At A Time” does what Courtney Barnett has always done best: it takes a boring piece of advice and makes it funny.",
      },
      {
        type: "p",
        text: "Compared to the louder guitar tracks crowding my 2026 playlist, this one doesn't get loud, and it doesn't need to. The rhythm is loose, the phrasing is sharp, and whenever it comes up I let it play all the way through.",
      },
    ],
  },
  {
    slug: "coats",
    title: "Aldous Harding - Coats",
    dek: "One lyric about dogs in coats that I can't stop thinking about.",
    category: "review",
    date: "2026-12-14",
    artist: "Aldous Harding",
    work: "Coats",
    tags: ["2026", "No. 9", "Aldous Harding"],
    rating: { verdict: "WORTH A SPIN", skips: null, sideTags: ["Grower"] },
    media: spotifyTrack("Coats", "2ck5LysJdg1BbMqaLzr0XT", "2026"),
    blocks: [
      {
        type: "p",
        text: "Aldous Harding always writes like the room is slightly the wrong temperature on purpose. On “Coats,” she drops one throwaway image about people trying to help and getting it a little wrong.",
      },
      {
        type: "quote",
        text: "Big thick coats on the dogs of people just trying to help.",
      },
      {
        type: "p",
        text: "Nothing on the first listen. By the third I was stuck on it, and I still haven't worked out the whole thing. That sad, funny image follows me around.",
      },
    ],
  },
  {
    slug: "persona",
    title: "Charli xcx - Persona",
    dek: "Two and a half minutes of pop in a year that's mostly guitars.",
    category: "review",
    date: "2026-12-13",
    artist: "Charli xcx",
    work: "Persona",
    tags: ["2026", "No. 13", "Charli xcx"],
    rating: { verdict: "PLAYLISTED", skips: null },
    media: spotifyTrack("Persona", "4HQMNDSYtXgZvsCHIsuWTS", "2026"),
    blocks: [
      {
        type: "p",
        text: "Track nine on Music, Fashion, Film, “Persona” runs two minutes and thirty-seven seconds and doesn't explain the joke in its title. Charli xcx has been writing about being watched for years, and this is the short version.",
      },
      {
        type: "quote",
        text: "A list that is only guitars is me pretending.",
      },
      {
        type: "p",
        text: "It sits right in the middle of a run of loud guitar bands on my 2026 list (alongside “Out of Myself” further down), and it perks the whole list up every time it comes on.",
      },
    ],
  },
  {
    slug: "sledge",
    title: "Sylvan Esso - Sledge",
    dek: "Anxious synth-pop from a rough year, best heard walking home at night.",
    category: "review",
    date: "2026-12-12",
    artist: "Sylvan Esso",
    work: "Sledge",
    tags: ["2026", "No. 14", "Sylvan Esso"],
    rating: { verdict: "WORTH A SPIN", skips: null, sideTags: ["Late Night"] },
    media: spotifyTrack("Sledge", "4fhHaH8D7lebSr9rBBxthF", "2026"),
    blocks: [
      {
        type: "p",
        text: "Pulled from Ow ∞ on their own label Psychic Hotline, “Sledge” came out of a heavy stretch shaped by Hurricane Helene and the Los Angeles fires. Sylvan Esso turn that dread into a groove you can still dance to.",
      },
      {
        type: "p",
        text: "Amelia Meath’s vocal cuts clean over Nick Sanborn’s low-end thump, It works in headphones on the walk home and it works loud.",
      },
    ],
  },
  {
    slug: "dior",
    title: "feeble little horse - Dior",
    dek: "Blown-out guitars and a deadpan punchline.",
    category: "review",
    date: "2026-12-11",
    artist: "feeble little horse",
    work: "Dior",
    tags: ["2026", "No. 15", "feeble little horse", "bitknot"],
    rating: { verdict: "ON REPEAT", skips: null },
    media: spotifyTrack("Dior", "3qvJiQOb5Qa0jO7MdLoBp3", "2026"),
    blocks: [
      {
        type: "p",
        text: "The band themselves described “Dior” (off May’s bitknot) as catchy as hell and loud as hell, and I can't improve on that. The guitars sound like they're leaning on a blown speaker, and the melody sticks anyway.",
      },
      {
        type: "quote",
        text: "This lipstick is Dior. I pulled it out my pocket.",
      },
      {
        type: "p",
        text: "Across bitknot, feeble little horse poke at shopping, feeds, and the small embarrassment of wanting nice things. “Dior” is the joke and the fuzz at once, and when it ends I start it again.",
      },
    ],
  },
  {
    slug: "nosedive",
    title: "Man/Woman/Chainsaw - Nosedive",
    dek: "Two songs on my 2026 list, and I don't double-list a band by accident.",
    category: "review",
    date: "2026-12-10",
    artist: "Man/Woman/Chainsaw",
    work: "Nosedive",
    tags: ["2026", "No. 18", "Man/Woman/Chainsaw"],
    rating: { verdict: "WORTH A SPIN", skips: null },
    media: spotifyTrack("Nosedive", "0TbUriU2INQ0wqNubRpFTX", "2026"),
    blocks: [
      {
        type: "p",
        text: "Man/Woman/Chainsaw ended up on my 2026 playlist twice, first with “Nosedive” and again further down with “Only Girl.” That only happens when a band is this good from the first song on.",
      },
      {
        type: "quote",
        text: "I do not double-list a band by accident.",
      },
      {
        type: "p",
        text: "“Nosedive” is sharp, a little feral, and keeps changing direction on you. Start here, and if it clicks, jump straight to “Only Girl” next.",
      },
    ],
  },
  {
    slug: "the-kid-with-the-crown",
    title: "This Is Lorelei - The Kid With the Crown",
    dek: "The loose, rough early single, still my favorite thing on The Singer in My Band.",
    category: "review",
    date: "2026-12-09",
    artist: "This Is Lorelei",
    work: "The Kid With the Crown",
    tags: ["2026", "No. 22", "This Is Lorelei", "Matador"],
    rating: { verdict: "PLAYLISTED", skips: null, sideTags: ["Headphones"] },
    media: spotifyTrack("The Kid With the Crown", "67mmg6cNrlhAzJVQpP7NYc", "2026"),
    blocks: [
      {
        type: "p",
        text: "Nate Amos called “The Kid With the Crown” the untied shoelace The Singer in My Band needed, choosing to keep an early take instead of polishing the charm out of it. Paired with a demolition derby video, it's the lightest hook on his Matador debut.",
      },
      {
        type: "quote",
        text: "The album needed an untied shoelace and this is what I came up with.",
      },
      {
        type: "p",
        text: "Even though the full record didn’t land for me the way Holo Boy or Box for Buddy, Box for Star did, this single never left my rotation (right alongside 2025 favorite “Mouth Man”). You can hear immediately why he left the edges rough.",
      },
    ],
  },
  {
    slug: "ill-change-for-you",
    title: "Mitski - I'll Change for You",
    dek: "Strings, flute, and vibraphone around one of the plainest, saddest lines Mitski has written.",
    category: "review",
    date: "2026-12-08",
    artist: "Mitski",
    work: "I'll Change for You",
    tags: ["2026", "No. 29", "Mitski"],
    rating: { verdict: "WORTH A SPIN", skips: null, sideTags: ["Grower"] },
    media: spotifyTrack("I'll Change for You", "1VVlFu2NkLFMRBznBITlho", "2026"),
    blocks: [
      {
        type: "p",
        text: "Released ahead of Nothing’s About to Happen to Me, “I'll Change for You” puts a painful confession in warm strings, piano, flute, and vibraphone. It all sounds soft and nostalgic until the main line shows up.",
      },
      {
        type: "quote",
        text: "If you don’t like me now, I will change for you.",
      },
      {
        type: "p",
        text: "In a year full of noisy guitars and fast pop singles, Mitski slows everything down to say one plain, scary thing. It gets heavier, and better, every time it comes back around.",
      },
    ],
  },
  {
    slug: "the-guitars-came-back",
    title: "The Guitars Are Still Running the List",
    dek: "2026 has a lot of good guitar bands, from Manchester post-punk to six-minute Chicago jams, and they sound nothing alike.",
    category: "opinion",
    date: "2026-12-07",
    artist: AUTHOR,
    work: "Best of 2026",
    tags: ["2026", "Opinion", "Guitars", "The list"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "Every couple of years somebody declares guitar music finished, and every time my year-end playlist disagrees. Look down Best of 2026 and guitars are half of it: Westside Cowboy’s “Can't See,” Ratboys’ sprawling “Light Night Mountains All That,” Courtney Barnett’s “One Thing At A Time,” feeble little horse’s blown-out “Dior,” two cuts from Man/Woman/Chainsaw, and Friko’s “Necessary.”",
      },
      {
        type: "quote",
        text: "A riff is still the fastest way to win an argument.",
      },
      {
        type: "p",
        text: "None of these bands belong to one tidy scene. Westside Cowboy are a young Manchester band cutting two-minute sprints, Ratboys are six albums deep in Chicago with Chris Walla on piano, and feeble little horse are doing noise-pop with a wink. Grace Ives and Charli xcx keep the pop in the mix, and the loud guitar songs sound better next to them.",
      },
    ],
  },
  {
    slug: "remix-night",
    title: "The Night Edit Has a Playlist",
    dek: "Indie Remix and Turn Up are where I go late at night when a song deserves a second life.",
    category: "opinion",
    date: "2026-12-06",
    artist: AUTHOR,
    work: "Indie Remix & Turn Up",
    tags: ["Opinion", "Indie Remix", "Turn Up", "Night"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "A great remix shouldn’t just stretch a song out by two minutes; it should answer it back. That is the whole idea behind Indie Remix: eighty tracks opening with Tom Sharkett’s take on Nation of Language’s “Inept Apollo,” straight into the RAC remix of Tegan and Sara’s “Back in Your Head,” Soulwax’s Nite Version of Gossip’s “Standing in the Way of Control,” and Rex The Dog reshaping The Knife’s “Heartbeats.”",
      },
      {
        type: "quote",
        text: "A remix has to answer the song.",
      },
      {
        type: "p",
        text: "Turn Up is the companion mix for the part of the night when nobody's talking anymore. It kicks off with Azealia Banks’ “212,” rolls through Disclosure, Four Tet, and CSS’s “Let's Make Love and Listen to Death From Above,” and gives Hot Chip two slots because “Over And Over” and “Ready For The Floor” are two very different songs.",
      },
      {
        type: "p",
        text: "Both mixes live over on [Playlists](/playlists). Press play, and if I missed an essential remix or floor-filler, [nominate a track](/submit).",
      },
    ],
  },
  {
    slug: "ranking-while-its-still-2026",
    title: "Why I Rank the Year While It’s Still Happening",
    dek: "Waiting until December to sort out what I loved never worked. Keeping a live list does.",
    category: "essays",
    date: "2026-12-05",
    artist: AUTHOR,
    work: "No Shuffle",
    tags: ["Essay", "2026", "Lists", "The Shizz"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz: Song of the Day, album reviews, year-end lists, and the occasional rant. No Shuffle is that same obsession updated for now, with one change in how I listen: I don’t wait until New Year’s Eve to figure out what the year sounded like. I rank songs while they are still hitting, and let the list change when something new beats an old favorite.",
      },
      {
        type: "p",
        text: "Keeping the playlist live lets weird pairings sit right next to each other. Grace Ives’ “Dance With Me,” Westside Cowboy’s “Can't See,” Fine’s “Sometimes I rush,” @, and Tinashe’s “Cloud 9” all live in the same top five because that is what my actual listening week looks like. Once a year closes, I lock it down (Wednesday at the top of 2025, Charli xcx leading 2024) and start fresh.",
      },
      {
        type: "quote",
        text: "A year-so-far list should lead with the song you actually replay.",
      },
      {
        type: "p",
        text: "Everything on the site follows that same rule. Song reviews get a verdict stamp; full albums and EPs also get a keeper count so you can see how much of the record stuck. If you think I missed something obvious, [send it in](/submit).",
      },
    ],
  },
];

const SONG_ANCHOR = utcDayNumber(new Date(Date.UTC(2026, 11, 18)));

const SONGS: Song[] = [
  {
    title: "Dance With Me",
    artist: "Grace Ives",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 1", "Grace Ives"],
    commentary: [
      "Grace Ives’ “Dance With Me” (from Girlfriend) earned the top spot on my 2026 list the simplest way possible: I keep hitting restart before it ends.",
      "Piano, synths, pump organ, and a chorus that is just an open invitation to come outside. Four minutes well spent.",
    ],
    spotifyId: "5CtlTs95X94cWRqbY1nLuM",
  },
  {
    title: "speculations",
    artist: "Chanpan",
    year: "2026",
    list: "EQT Recordings",
    tags: ["2026", "Chanpan", "EQT Recordings"],
    commentary: [
      "New York trio Chanpan (Grace Dumdaw with twins Lance and Matthew Tran) open “speculations” on acoustic guitar before Oscar Scheller snaps it straight into a four-on-the-floor pulse.",
      "They shot the video on VHS at Coney Island, and the track has that exact late-summer glow once the beat locks in.",
    ],
    spotifyId: "6au7l5zjiOMZkoEZYjLqId",
    kind: "album",
    youtubeId: "c_tJtpXd6ew",
  },
  {
    title: "Light Night Mountains All That",
    artist: "Ratboys",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 6", "Ratboys"],
    commentary: [
      "Julia Steiner called this one Ratboys’ wormhole jam, and tucked onto Singin’ to an Empty Chair with Chris Walla on piano, it earns every bit of its six-minute stretch.",
      "Most daily picks hit fast and wrap up quick, so this is the exception: put on headphones and let the piano and guitars open up.",
    ],
    spotifyId: "7uuisfl3OQhIIL7uT9jr65",
  },
  {
    title: "Wound Up Here (By Holdin On)",
    artist: "Wednesday",
    year: "2025",
    list: "Best of 2025",
    tags: ["2025", "No. 1", "Wednesday"],
    commentary: [
      "The track that took number one on my 2025 list and still hits just as hard a year later. Wednesday lean all the way into the fuzz and never blink.",
      "Even with a whole new year of music piled up, this one still refuses to leave heavy rotation.",
    ],
    spotifyId: "5b7XNPJbJV5ncuFGoh9ZJy",
  },
  {
    title: "Islands of Men",
    artist: "Geese",
    year: "2025",
    list: "Best of 2025",
    tags: ["2025", "No. 2", "Geese"],
    commentary: [
      "Geese landed right behind Wednesday on my 2025 list with “Islands of Men,” all swagger, jagged rhythm, and restless energy.",
      "Play it back-to-back with Wednesday if you want to hear the two halves of my favorite guitar year in recent memory.",
    ],
    spotifyId: "75DUBuQSZ5fXbp7GHbTmTV",
  },
  {
    title: "Picture Window",
    artist: "Japanese Breakfast",
    year: "2025",
    list: "Best of 2025",
    tags: ["2025", "No. 3", "Japanese Breakfast"],
    commentary: [
      "From For Melancholy Brunettes (& sad women), “Picture Window” is Michelle Zauner at her sharpest: “All of my ghosts are real,” sung like she means every word.",
      "A quieter pick than most of my top five, and somehow one of the loudest emotionally.",
    ],
    spotifyId: "02olsPYJypEE0IyuaGS4K4",
  },
  {
    title: "Mouth Man",
    artist: "This Is Lorelei",
    year: "2025",
    list: "Best of 2025",
    tags: ["2025", "No. 4", "This Is Lorelei"],
    commentary: [
      "Before “The Kid With the Crown” arrived in 2026, “Mouth Man” was the This Is Lorelei track I could not stop replaying all through 2025.",
      "Hooky, slightly sideways, and proof of how effortlessly Nate Amos writes earworms when he’s in the pocket.",
    ],
    spotifyId: "3SMjpCRt2hBDIPtaccOtLH",
  },
  {
    title: "One Thing At A Time",
    artist: "Courtney Barnett",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 8", "Courtney Barnett"],
    commentary: [
      "Off Creature of Habit, Courtney Barnett turns a simple piece of advice into both a joke and a mantra, delivered with her trademark deadpan ease.",
      "Unfussy guitars, zero clutter, and one of the easiest tracks to leave on repeat all afternoon.",
    ],
    spotifyId: "0De0E4C9D2wU46wW8D38kx",
  },
  {
    title: "Coats",
    artist: "Aldous Harding",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 9", "Aldous Harding"],
    commentary: [
      "Built around one unforgettable line about dogs in big thick coats belonging to people just trying to help, “Coats” is pure Aldous Harding: funny, eerie, and strangely moving.",
      "It rewards a second and third listen more than almost anything else in my 2026 rotation.",
    ],
    spotifyId: "2ck5LysJdg1BbMqaLzr0XT",
  },
  {
    title: "Necessary",
    artist: "Friko",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 40", "Friko"],
    commentary: [
      "Niko Kapetan described “Necessary” as an ode to imposter syndrome and trying to talk yourself out of it, and it was the first new song Friko debuted live as a four-piece.",
      "Tucked down in the back half of my 2026 list, it still hits with that unmistakable Chicago indie-rock catharsis.",
    ],
    spotifyId: "2wDn0894MxF8YSfDuE595j",
  },
  {
    title: "Can't See",
    artist: "Westside Cowboy",
    year: "2026",
    list: "Best of 2026 So Far",
    tags: ["2026", "No. 2", "Westside Cowboy"],
    commentary: [
      "Two minutes of peppy guitars, post-punk snap, and a surprise conga breakdown off Westside Cowboy’s EP So Much Country ‘Till We Get There.",
      "If Grace Ives is the song I restart, this is the one that wakes up the rest of the afternoon.",
    ],
    spotifyId: "1dI95ZNJzyCa3CMOkTjsSx",
  },
];

for (const song of SONGS) {
  if (song.kind === "album") continue;
  const ids = song.year === "2026" ? IDS_2026 : IDS_2025;
  if (!ids.has(song.spotifyId)) throw new Error(`${song.title} is not on Best of ${song.year}`);
}

export type PresentedSong = Omit<Song, "cover"> & {
  iso: string;
  spotify: ServiceLink;
  apple: ServiceLink | null;
  bandcamp: string | null;
  cover: string | null;
};

function looseMedia(song: Song): Media {
  const extra = { appleUrl: song.appleUrl, bandcampUrl: song.bandcampUrl };
  if (song.kind === "album") return { kind: "album", title: song.title, spotifyId: song.spotifyId, ...extra };
  const ids = song.year === "2026" ? IDS_2026 : IDS_2025;
  if (!ids.has(song.spotifyId)) return { kind: "track", title: song.title, spotifyId: song.spotifyId, ...extra };
  return { ...spotifyTrack(song.title, song.spotifyId, song.year), ...extra };
}

export function presentSong(song: Song, day: number): PresentedSong {
  const links = mediaLinks(looseMedia(song));
  return {
    ...song,
    kind: song.kind ?? "track",
    iso: isoFromDayNumber(day),
    spotify: links.spotify ?? {
      embed: "",
      open: "",
      credit: "Spotify",
    },
    apple: links.apple,
    bandcamp: links.bandcamp,
    cover: song.cover || coverFor(song.spotifyId),
  };
}

export function seedSongs(): Song[] {
  return SONGS.map((song) => ({
    ...song,
    tags: [...song.tags],
    commentary: [song.commentary[0], song.commentary[1]],
  }));
}

export function rotationSong(songs: Song[], day: number) {
  const index = ((SONG_ANCHOR - day) % songs.length + songs.length) % songs.length;
  return songs[index];
}

export function songOnDay(day = pacificDayNumber()) {
  return presentSong(rotationSong(SONGS, day), day);
}

export function recentSongs(count = 10, day = pacificDayNumber()) {
  return Array.from({ length: count }, (_, index) => songOnDay(day - index));
}

export function getPost(slug: string) {
  return POSTS.find((post) => post.slug === slug) ?? null;
}

export function neighbors(slug: string) {
  const index = POSTS.findIndex((post) => post.slug === slug);
  if (index < 0) return { newer: null, older: null };
  return {
    newer: POSTS[index - 1] ?? null,
    older: POSTS[index + 1] ?? null,
  };
}

export function readingMinutes(post: Post) {
  const words = post.blocks
    .map((block) => block.text)
    .join(" ")
    .trim()
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
}

export const YEAR_SO_FAR: { artist: string; title: string; note: string; href: string }[] = [
  { artist: "Grace Ives", title: "Dance With Me", note: "The one I keep restarting.", href: "/reviews/dance-with-me" },
  { artist: "Westside Cowboy", title: "Can't See", note: "Two-minute guitar sprint.", href: "/reviews/cant-see" },
  { artist: "Ratboys", title: "Light Night Mountains All That", note: "Six-minute wormhole jam.", href: "/reviews/light-night-mountains-all-that" },
  { artist: "Courtney Barnett", title: "One Thing At A Time", note: "Dry wit, zero clutter.", href: "/reviews/one-thing-at-a-time" },
  { artist: "Charli xcx", title: "Persona", note: "Sleek pop jolt mid-list.", href: "/reviews/persona" },
  { artist: "This Is Lorelei", title: "The Kid With the Crown", note: "The scuffed early take.", href: "/reviews/the-kid-with-the-crown" },
];
