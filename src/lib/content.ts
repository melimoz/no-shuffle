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
    dek: "Great production choices and one real standout in “Bobby,” but I just haven’t wanted to revisit the album.",
    category: "review",
    date: "2026-12-18",
    artist: "Phoebe Bridgers",
    work: "Lost Weekend",
    tags: ["2026", "Album Review", "Phoebe Bridgers", "Dead Oceans"],
    rating: { verdict: "BACKGROUND", skips: "11 of 16" },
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
        text: "Great craft, one real keeper in “Bobby,” and zero urge to revisit the whole thing. BACKGROUND.",
      },
    ],
  },
  {
    slug: "dance-with-me",
    title: "Dance With Me Is the Song I Restart",
    dek: "Grace Ives, number one on Best of 2026 So Far. I hit play again before I got through the other forty-five.",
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
        text: "Best of 2026 So Far opens on Grace Ives, “Dance With Me,” because I restart it. That’s really the only rule I used. It also lives on Girlfriend, which came out March 20, 2026, but I’m writing about the song. The chorus is just her asking you to come outside. Very nice. Not cheesy nice, you know?",
      },
      {
        type: "quote",
        text: "Why don’t you come out and dance with me?",
      },
      {
        type: "p",
        text: "That’s the chorus, and it’s a plain ask, which is harder to pull off than a clever one. You can hear piano, synths, pump organ, and guitars, and her voice stays close, like she’s in the room. Dave Fridmann mixed it and Emily Lazar mastered it. I’m mentioning the credits because the song sounds finished, not like a demo that wandered onto a playlist. Westside Cowboy sits at number two with “Can't See,” which moves in a different way. Dance With Me gets the top line because I play it again before I start arguing with the rest of the list.",
      },
      {
        type: "p",
        text: "One track, so the stamp is the whole verdict. ON REPEAT. If your 2026 has a different number one, nominate it. Bring the song.",
      },
    ],
  },
  {
    slug: "cant-see",
    title: "Can't See, the Short Song at Number Two",
    dek: "Westside Cowboy called “Can't See” a runner. I put it under Grace Ives because I keep playing it.",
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
        text: "Westside Cowboy’s “Can't See” is number two. They described day one in the studio as ripped apart and put back together: a riff, some verses, some choruses, a conga breakdown, and a song that feels like it is going somewhere. Their word was runner. They left it open whether it runs toward you or with you. I ranked it directly under Grace Ives because I reach for it, not because the number two slot needed a guitar song sitting there.",
      },
      {
        type: "quote",
        text: "This one’s definitely a runner.",
      },
      {
        type: "p",
        text: "The EP is So Much Country ‘Till We Get There, out January 16, 2026. “Don't Throw Rocks” already made the 2025 list, and “Can't See” is the one that made the 2026 top two. It’s a peppy guitar song with a slacker lean and a post-punk spine, short enough that the thought actually finishes. Two minutes is plenty when the riff and the conga breakdown are both doing their jobs.",
      },
      {
        type: "p",
        text: "The stamp is PLAYLISTED. I play it through, and then the next song has to earn the rest of the afternoon.",
      },
    ],
  },
  {
    slug: "light-night-mountains-all-that",
    title: "Light Night Mountains All That Takes Its Time",
    dek: "Ratboys, number six. Julia Steiner called it their wormhole jam, and it really does take almost six minutes.",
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
        text: "Julia Steiner called “Light Night Mountains All That” the band’s wormhole jam, and Ratboys put it third on Singin’ to an Empty Chair, out February 6, 2026. Chris Walla plays piano on it. It’s almost six minutes, from Chicago, and I ranked it number six on Best of 2026 So Far. That’s high for a song I still can’t summarize without leaving half of it out.",
      },
      {
        type: "quote",
        text: "Almost six minutes, and I still don’t want the shorter version.",
      },
      {
        type: "p",
        text: "The title dumps a landscape on the table. Light, night, mountains, all that. “All that” is doing a lot of work, and so is the song. A year with tight pop at the top still needs one track that opens a side door and does not apologize for the size of the room. This is the side door. The album around it is eleven songs about somebody missing. I am reviewing this one, because this is the one I pulled onto the list.",
      },
      {
        type: "p",
        text: "The stamp is PLAYLISTED. Come back when you have six minutes. A gap between errands is not going to be enough.",
      },
    ],
  },
  {
    slug: "one-thing-at-a-time",
    title: "One Thing at a Time, Which Is the Whole Trick",
    dek: "Courtney Barnett, number eight on the 2026 list. The title already did the second verse’s job.",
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
        text: "Courtney Barnett, “One Thing At A Time,” number eight. It is the fifth song on Creature of Habit, the 2026 album, sitting right after “Site Unseen.” I am not going to pretend the title is an accident. A Barnett song that tells you to do one thing at a time is either a joke or a survival guide, and she has always been good at landing both in the same line.",
      },
      {
        type: "p",
        text: "A spot in the top ten of a year-so-far list isn’t a lifetime award. It means I played it again this year on purpose. The louder guitar songs are on this same list: Westside Cowboy at two, Ratboys at six, feeble little horse a little further down. Barnett is the one that stays conversational and still holds the room. The stamp is WORTH A SPIN. I put it on, and then I leave it on.",
      },
      {
        type: "p",
        text: "The player under the headline is the actual track, not a substitute I found later.",
      },
    ],
  },
  {
    slug: "coats",
    title: "Coats, and the Dogs in Them",
    dek: "Aldous Harding at number nine. One line does the work of a short story, and it does not raise its voice.",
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
        text: "Number nine. Aldous Harding, “Coats.” I am reviewing the song that is on the playlist, not pinning a tidy album title onto a release that the writeups still describe two different ways. The song is enough. The line I cannot shake is the one she sings: big thick coats on the dogs of people just trying to help. That is a whole short story about care that misses.",
      },
      {
        type: "quote",
        text: "Big thick coats on the dogs of people just trying to help.",
      },
      {
        type: "p",
        text: "Harding writes like the room is the wrong temperature on purpose. A year-so-far list needs a song you do not skip and also do not fully solve on a Tuesday. This is that song. The stamp is WORTH A SPIN. Come back to it. The coats are still on the dogs, and the people are still trying, which is the sad funny part.",
      },
    ],
  },
  {
    slug: "persona",
    title: "Persona Doesn’t Hang Around",
    dek: "Charli xcx, number thirteen. A short one from Music, Fashion, Film, parked under a pile of guitar songs on purpose.",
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
        text: "Charli xcx, “Persona,” is track nine on Music, Fashion, Film, out July 24, 2026. It’s two minutes and thirty-seven seconds, and she doesn’t stick around to explain the title. I ranked it thirteen, under a run of guitar songs, because a list that is only guitars would be me pretending I don’t also want this.",
      },
      {
        type: "p",
        text: "The title is doing a lot of work and also winking. Persona. She has been writing about being looked at for a while, and this one doesn’t hang around to explain the bit. Thirteen means I still wanted it after the obvious number ones took the good chairs. “Out of Myself” is further down the same list, at thirty-two, so the album got a second vote. This one’s about “Persona.”",
      },
      {
        type: "quote",
        text: "A list that is only guitars is me pretending.",
      },
      {
        type: "p",
        text: "PLAYLISTED. The stamp, not a score out of anything. Press play. It will be over before you finish deciding whether you are too cool for it.",
      },
    ],
  },
  {
    slug: "sledge",
    title: "Sledge, After the Weather",
    dek: "Sylvan Esso, number fourteen. A dance song that knows what the weather did.",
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
        text: "Sylvan Esso put “Sledge” on Ow ∞, out September 11, 2026, on their own label, Psychic Hotline. Seventh song on that record. They wrote it in the shadow of Hurricane Helene and the Los Angeles fires, and they described it as apocalyptic anxiety turned into destruction, control, and surrender. I ranked it fourteen. A dance duo telling the truth about the weather still counts as a song I want in the year.",
      },
      {
        type: "p",
        text: "Best of 2026 So Far isn’t sorted by genre. Grace Ives is at one and this is at fourteen, and both stay. If you only press play on the top ten, you miss this one, which is why the list runs past ten.",
      },
      {
        type: "p",
        text: "The stamp is WORTH A SPIN. I play the song all the way through.",
      },
    ],
  },
  {
    slug: "dior",
    title: "Dior, Lipstick and a Blown Speaker",
    dek: "feeble little horse, number fifteen. Catchy, loud, and holding a lipstick like evidence.",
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
        text: "feeble little horse, “Dior,” from bitknot, out May 26, 2026. Their note on the album calls “Dior” one of the songs that is catchy as fuck and loud as fuck, which is a better review than most magazines will allow themselves. The lipstick line is right there in the song. I ranked it fifteen.",
      },
      {
        type: "quote",
        text: "This lipstick is Dior. I pulled it out my pocket.",
      },
      {
        type: "p",
        text: "bitknot is a guitar record that knows about shopping, feeds, and the embarrassment of wanting the nicer thing. “Dior” puts the joke and the volume in the same hand. The stamp is ON REPEAT. I play it to the end and then I am annoyed that it ended. There is a whole 2026 guitar pile on this list. This is the one with the lipstick.",
      },
    ],
  },
  {
    slug: "nosedive",
    title: "Nosedive, and Then They Show Up Again",
    dek: "Man/Woman/Chainsaw land twice on the 2026 list. “Nosedive” is the first chair.",
    category: "review",
    date: "2026-12-10",
    artist: "Man/Woman/Chainsaw",
    work: "Nosedive",
    tags: ["2026", "No. 18", "Man/Woman/Chainsaw"],
    rating: { verdict: "BACKGROUND", skips: null },
    media: spotifyTrack("Nosedive", "0TbUriU2INQ0wqNubRpFTX", "2026"),
    blocks: [
      {
        type: "p",
        text: "Man/Woman/Chainsaw have two songs on Best of 2026 So Far. “Nosedive” is eighteen. “Only Girl” is thirty-seven. I do not double-list a band by accident. Eighteen means the first one already earned a chair. Thirty-seven means I was not done with them.",
      },
      {
        type: "p",
        text: "I’m writing about “Nosedive,” the song under this headline. I don’t have a record title I’m willing to swear to, and I’m not going to make one up so the piece looks fancier. The band name is already a whole sentence. Press play. If you want the other one, “Only Girl” is further down the same list.",
      },
      {
        type: "quote",
        text: "I do not double-list a band by accident.",
      },
      {
        type: "p",
        text: "The stamp is BACKGROUND. I kept this one, and I play it through when it comes up.",
      },
    ],
  },
  {
    slug: "the-kid-with-the-crown",
    title: "The Kid With the Crown Left a Shoelace Untied",
    dek: "This Is Lorelei, number twenty-two. Nate Amos kept the early version because the album needed one.",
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
        text: "This Is Lorelei, “The Kid With the Crown,” is number twenty-two. Nate Amos called it the untied shoelace the album needed, the opposite of a song he fussed over. He plucked it early and kept it. The album is The Singer in My Band, out September 11, 2026, on Matador. The video is a demolition derby, and the song itself is the light one. I like that the same year can hold that derby and a Ratboys song that takes six minutes.",
      },
      {
        type: "quote",
        text: "The album needed an untied shoelace and this is what I came up with.",
      },
      {
        type: "p",
        text: "Twenty-two is not a demotion. Forty-six songs made the sheet. This one made it because the year needed a track that sounds like it might trip and then doesn’t. “Mouth Man” was the 2025 Lorelei song, number four on that list. The kid with the crown is the 2026 one. Different years, same habit: rank the song you actually replay.",
      },
      {
        type: "p",
        text: "The stamp is PLAYLISTED. Nate kept the early take, and you can hear that he didn’t sand it down.",
      },
    ],
  },
  {
    slug: "ill-change-for-you",
    title: "I'll Change for You, Said Out Loud",
    dek: "Mitski, number twenty-nine. The frightening sentence, kept on the list so the riffs would not bury it.",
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
        text: "Mitski, “I'll Change for You,” is number twenty-nine. The single arrived February 3, 2026, ahead of Nothing’s About to Happen to Me on February 27. The line is not subtle, and I don’t think she wanted it to be. You can hear strings, drums, piano, flute, and vibraphone. The label called it nostalgic and mid-tempo. I believe the arrangement note, and I believe the sentence more.",
      },
      {
        type: "quote",
        text: "If you don’t like me now, I will change for you.",
      },
      {
        type: "p",
        text: "A best-of list can get drunk on the new guitar bands and forget the singer who will just say the frightening thing. Twenty-nine is where I put that sentence so I would not lose it under the riffs. The stamp is WORTH A SPIN. The offer in the title gets worse, and better, the second time through. One track. The stamp is the verdict.",
      },
    ],
  },
  {
    slug: "the-guitars-came-back",
    title: "The Guitars Are Still on the List",
    dek: "Best of 2026 So Far is crowded with bands who still think a riff is an argument.",
    category: "opinion",
    date: "2026-12-07",
    artist: AUTHOR,
    work: "Best of 2026 So Far",
    tags: ["2026", "Opinion", "Guitars", "The list"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "Somebody keeps saying the guitar year is over. Best of 2026 So Far doesn’t look like that to me. Number two is Westside Cowboy, “Can't See,” short, with a riff and a conga breakdown. Number six is Ratboys, “Light Night Mountains All That,” the long one Julia Steiner calls their wormhole jam. Number eight is Courtney Barnett, “One Thing At A Time.” Number fifteen is feeble little horse, “Dior,” loud on purpose. Man/Woman/Chainsaw show up twice, with “Nosedive” and “Only Girl.” Friko’s “Necessary” is sitting at forty. That isn’t a nostalgia shelf. Those songs are holding a lot of the list up.",
      },
      {
        type: "quote",
        text: "A riff can be the argument, as long as I can point at the actual song.",
      },
      {
        type: "p",
        text: "Please don’t make me call it a scene. Westside Cowboy are a Manchester band who put an EP out in January. Ratboys are a Chicago band on their sixth album, with Chris Walla back on piano. feeble little horse called their own songs catchy and loud and meant both, and I think that’s fair. It’s a lot of guitar songs I wanted to hear again. The reviews are here, and the ranking is the playlist. If you hate the order, bring a song.",
      },
      {
        type: "p",
        text: "Grace Ives is still number one, and she isn’t a guitar band. Charli xcx is at thirteen. The guitars didn’t take the year over. They just didn’t leave.",
      },
    ],
  },
  {
    slug: "remix-night",
    title: "The Night Edit Has a Playlist",
    dek: "Indie Remix and Turn Up are the argument. Old songs, new hands, and a room that should be louder.",
    category: "opinion",
    date: "2026-12-06",
    artist: AUTHOR,
    work: "Indie Remix & Turn Up",
    tags: ["Opinion", "Indie Remix", "Turn Up", "Night"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "I don’t need a revival with better photos. I need a remix that does something. Indie Remix is eighty tracks. It opens with Nation of Language and Tom Sharkett, “Inept Apollo (Tom Sharkett Remix).” Second is Tegan and Sara, “Back in Your Head,” the RAC mix, which is an old song I already loved getting a new drum situation. Nine is Gossip and Soulwax, “Standing in the Way of Control,” the Nite Version. Twelve is The Knife, “Heartbeats,” Rex The Dog’s remix. A remix has to answer the song. These do.",
      },
      {
        type: "quote",
        text: "A remix has to answer the song.",
      },
      {
        type: "p",
        text: "Turn Up is the other drawer, fifty-nine songs, for the part of the night when talking is optional. It starts where it should, Azealia Banks and Lazy Jay, “212.” Then Disclosure, Four Tet, and CSS, “Let's Make Love and Listen to Death From Above,” which is a title that already knows the dress code. Hot Chip show up twice, “Over And Over” and “Ready For The Floor,” because those are two different sentences. A dance floor with a blogroll’s memory. I ranked the entrance. The rest is the party.",
      },
      {
        type: "p",
        text: "If you want the 2026 songs, they have their own list and their own reviews. If you want the night edit of the older catalog, Indie Remix and Turn Up are the pieces. Both players are on the site. I am not going to summarize eighty remixes and call it curation. Press play, then come vote on which cut wins.",
      },
    ],
  },
  {
    slug: "ranking-while-its-still-2026",
    title: "Rank It While the Year Is Still Open",
    dek: "Best of 2026 So Far is forty-six songs and a moving target. Number one, today, is still Grace Ives.",
    category: "essays",
    date: "2026-12-05",
    artist: AUTHOR,
    work: "The year, still open",
    tags: ["Essay", "2026", "Lists", "The Shizz"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. Song of the Day, reviews, year-end lists, polls, and an essay when I needed to explain myself. No Shuffle is that habit in 2026. The job changed shape. I do not wait for December 31 to decide what the year was. I rank it while it is still happening, and I let the list embarrass me if a better song shows up in two weeks.",
      },
      {
        type: "p",
        text: "Best of 2026 So Far is forty-six tracks. Number one is Grace Ives, “Dance With Me,” and number two is Westside Cowboy, “Can't See.” The top five also holds Fine, “Sometimes I rush,” @, “I Know You Are (But What Am I Thinking),” and Tinashe, “Cloud 9.” I like that a list I’m still editing can hold a guitar song and a pop song without making me pick a lane. The 2025 list is closed: Wednesday, “Wound Up Here (By Holdin On),” then Geese, Japanese Breakfast, and This Is Lorelei. The 2024 list is closed on Charli xcx, “Sympathy is a knife.” 2026 is the one I am still changing.",
      },
      {
        type: "quote",
        text: "A year-so-far list should lead with the song you actually replay.",
      },
      {
        type: "p",
        text: "The reviews are the songs, not albums I made up so the page would look official. The stamp is the verdict. On a full album or EP I also write the keeper count, like 7 of 11 keepers, because that’s when leaving a song off means something. If you were here for the old blog, the opinions did not calm down. They just got a playlist with a rank on every line, and you can nominate the song you think should be number one before the year closes.",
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
      "Today is “Dance With Me,” which is also number one, because I restart it. It lives on Girlfriend, out March 20, 2026. I’m picking the song.",
      "The chorus is just “come out and dance.” If you only have four minutes, spend them here, then go argue with the other forty-five. The player is the song.",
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
      "Today is Chanpan, “speculations.” It opens on an acoustic guitar, and then Oscar Scheller snaps it into a four-on-the-floor. Grace Dumdaw and the twins, Lance and Matthew Tran. New York. The single came out October 21, 2026, on EQT Recordings.",
      "They shot the video on VHS at Coney Island. The guitar is the first thing you hear, and then the beat takes over. I leave it on.",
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
      "Number six on the 2026 list, and the one that needs six minutes. Julia Steiner called “Light Night Mountains All That” the wormhole jam. It is track three on Singin’ to an Empty Chair, out February 2026, with Chris Walla on piano.",
      "A daily song is usually a short one. I keep this exception because a year of tight pop still needs one track that takes its time. Chris Walla’s piano has room in there, so give it the six minutes.",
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
      "This is the song that opens Best of 2025. Wednesday, “Wound Up Here (By Holdin On).” That list is closed, and this is still number one. I’m not bumping it just because 2026 has a new top of the pile.",
      "If you came from the 2026 reviews, stay for the year before. Geese are right behind this one. The player is the track I ranked, in the order I ranked it.",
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
      "Number two on Best of 2025. Geese, “Islands of Men.” I’m not hiding it under the newer playlist and pretending 2025 was homework.",
      "The 2026 list is still open. This one is not. Play it next to Wednesday if you want the argument those two lists are having. Play it alone if you just want the song.",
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
      "Number three on Best of 2025. “Picture Window,” from For Melancholy Brunettes (& sad women), out March 21, 2025. Michelle Zauner sings “All of my ghosts are real,” and the song means it.",
      "A daily pick can be a quiet one. This is the quiet one that still made the top three, which is louder than it looks.",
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
      "Number four on Best of 2025. This Is Lorelei, “Mouth Man.” The 2026 Lorelei song is “The Kid With the Crown,” further down that newer list. Both made the sheet. This is the 2025 one.",
      "I like a project that can hand me a different favorite a year later without making the first one a lie. Play this, then go see what the kid with the crown is doing.",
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
      "Number eight on Best of 2026 So Far. Courtney Barnett, “One Thing At A Time,” from Creature of Habit. The title is the instruction and the joke.",
      "There’s a longer review if you want the ranking and the rest of the record. Today you can just press play.",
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
      "Number nine. Aldous Harding, “Coats.” The line that stays is the dogs in big thick coats, belonging to people who are just trying to help. A grower, which is why it makes a good daily: you are not done with it when the song ends.",
      "The review is next to the other 2026 tracks. This page is just today’s excuse to put it on.",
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
      "Number forty on Best of 2026 So Far, which is still the list. Friko, “Necessary.” Niko Kapetan called it an ode to imposter syndrome and the attempt to talk yourself out of that feeling. It was the first new song they played live as a four-piece.",
      "Forty means I did not stop ranking when the top ten got crowded. A daily song from the back half of the list is the point of keeping a back half.",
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
      "Number two on Best of 2026 So Far. Westside Cowboy, “Can't See.” They called it a runner: short, rebuilt on day one in the studio, a riff and a chorus and a conga breakdown. The EP So Much Country ‘Till We Get There came out in January 2026.",
      "If Dance With Me is the song I start over, this is the one that keeps the day moving. There is a review. There is also the track, right here.",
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
  return Math.max(2, Math.round(words / 180));
}

export const YEAR_SO_FAR: { artist: string; title: string; note: string; href: string }[] = [
  { artist: "Grace Ives", title: "Dance With Me", note: "Number one, 2026.", href: "/reviews/dance-with-me" },
  { artist: "Westside Cowboy", title: "Can't See", note: "Number two. The short one.", href: "/reviews/cant-see" },
  { artist: "Ratboys", title: "Light Night Mountains All That", note: "Almost six minutes.", href: "/reviews/light-night-mountains-all-that" },
  { artist: "Courtney Barnett", title: "One Thing At A Time", note: "Number eight.", href: "/reviews/one-thing-at-a-time" },
  { artist: "Charli xcx", title: "Persona", note: "Two minutes, number thirteen.", href: "/reviews/persona" },
  { artist: "This Is Lorelei", title: "The Kid With the Crown", note: "The early take he kept.", href: "/reviews/the-kid-with-the-crown" },
];
