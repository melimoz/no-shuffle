import raw from "@/data/melissa-playlists.json";
import { coverFor } from "./artwork";
import { AUTHOR } from "./author";
import { isoFromDayNumber, pacificDayNumber, utcDayNumber } from "./format";
import { mediaLinks, type Media, type ServiceLink } from "./embeds";

export type Category = "review" | "opinion" | "essays" | "listicles";

export type Block =
  | { type: "p"; text: string }
  | { type: "quote"; text: string };

export type Verdict = "ON REPEAT" | "NO SKIPS" | "WORTH A SPIN" | "GROWER" | "PASS";

export type Rating = { verdict: Verdict; skips: string | null };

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
  youtubeId?: string;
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
  { id: "opinion", label: "Opinion" },
  { id: "essays", label: "Essays" },
  { id: "listicles", label: "Listicles" },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  review: "Review",
  opinion: "Opinion",
  essays: "Essay",
  listicles: "Listicle",
};

export const POSTS: Post[] = [
  {
    slug: "dance-with-me",
    title: "Dance With Me Is the Whole Top of the List",
    dek: "Grace Ives, number one on Best of 2026 So Far. The year can keep going. I already hit play again.",
    category: "review",
    date: "2026-12-18",
    artist: "Grace Ives",
    work: "Dance With Me",
    tags: ["2026", "No. 1", "Grace Ives", "Girlfriend"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: spotifyTrack("Dance With Me", "5CtlTs95X94cWRqbY1nLuM", "2026"),
    blocks: [
      {
        type: "p",
        text: "Best of 2026 So Far opens on Grace Ives, “Dance With Me,” because I restart it. That’s the whole criteria, honestly. It also lives on Girlfriend, which came out March 20, 2026, but I’m writing about the song. The chorus is just her asking you to come outside. Very nice. Not cheesy nice, you know?",
      },
      {
        type: "quote",
        text: "Why don’t you come out and dance with me?",
      },
      {
        type: "p",
        text: "That is the chorus, and it is a plain ask, which is harder than a clever one. Piano, synths, pump organ, guitars, a vocal that stays in the room. Dave Fridmann mixed it. Emily Lazar mastered it. I am telling you the credits so you know the song is a real object, not a mood board. Westside Cowboy is parked at number two with “Can't See,” a different kind of motion. Dance With Me gets the top line because I play it again before I go negotiate with the other forty-five.",
      },
      {
        type: "p",
        text: "One track, so the stamp is the whole verdict. ON REPEAT. If your 2026 has a different number one, the poll is open. Bring the song.",
      },
    ],
  },
  {
    slug: "cant-see",
    title: "Can't See Is a Short Song With a Full Tank",
    dek: "Westside Cowboy at number two. They called it a runner. The list agreed.",
    category: "review",
    date: "2026-12-17",
    artist: "Westside Cowboy",
    work: "Can't See",
    tags: ["2026", "No. 2", "Westside Cowboy", "Guitar"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: spotifyTrack("Can't See", "1dI95ZNJzyCa3CMOkTjsSx", "2026"),
    blocks: [
      {
        type: "p",
        text: "Number two. Westside Cowboy, “Can't See.” They described it as day one in the studio: ripped apart, put back together, a riff, some verses, some choruses, a conga breakdown, and a song that feels like it is going somewhere. Their word was runner. Whether it runs toward you or with you, they left that part to the listener. I ranked it directly under Grace Ives. That is not a courtesy placement.",
      },
      {
        type: "quote",
        text: "This one’s definitely a runner.",
      },
      {
        type: "p",
        text: "The EP is So Much Country ‘Till We Get There, out January 16, 2026. “Don't Throw Rocks” already made the 2025 list. “Can't See” is the one that made the 2026 top two. A peppy guitar jam with a slacker lean and a post-punk spine, short enough to feel like a complete thought. Two minutes can be the whole argument. This one is.",
      },
      {
        type: "p",
        text: "The stamp is ON REPEAT. Skip count is zero, because I play the whole thing and then the year has to deal with what comes after it.",
      },
    ],
  },
  {
    slug: "light-night-mountains-all-that",
    title: "Light Night Mountains All That, the Wormhole Jam",
    dek: "Ratboys, number six. Julia Steiner’s name for it was wormhole jam. Six minutes, and the door stays open.",
    category: "review",
    date: "2026-12-16",
    artist: "Ratboys",
    work: "Light Night Mountains All That",
    tags: ["2026", "No. 6", "Ratboys", "Chicago"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: spotifyTrack("Light Night Mountains All That", "7uuisfl3OQhIIL7uT9jr65", "2026"),
    blocks: [
      {
        type: "p",
        text: "Julia Steiner called “Light Night Mountains All That” the band’s wormhole jam, and then Ratboys put it third on Singin’ to an Empty Chair, out February 6, 2026. Chris Walla plays piano on this one. Almost six minutes. Chicago. I ranked it number six on Best of 2026 So Far, which is high for a song that refuses to shrink into a story you can tell in a sentence.",
      },
      {
        type: "quote",
        text: "The wormhole jam.",
      },
      {
        type: "p",
        text: "The title dumps a landscape on the table. Light, night, mountains, all that. “All that” is doing a lot of work, and so is the song. A year with tight pop at the top still needs one track that opens a side door and does not apologize for the size of the room. This is the side door. The album around it is eleven songs about somebody missing. I am reviewing this one, because this is the one I pulled onto the list.",
      },
      {
        type: "p",
        text: "ON REPEAT. Come back when you have six minutes, not when you have a gap between errands. The gap will lose.",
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
    rating: { verdict: "WORTH A SPIN", skips: "0 SKIPS" },
    media: spotifyTrack("One Thing At A Time", "0De0E4C9D2wU46wW8D38kx", "2026"),
    blocks: [
      {
        type: "p",
        text: "Courtney Barnett, “One Thing At A Time,” number eight. It is the fifth song on Creature of Habit, the 2026 album, sitting right after “Site Unseen.” I am not going to pretend the title is an accident. A Barnett song that tells you to do one thing at a time is either a joke or a survival guide, and she has always been good at landing both in the same line.",
      },
      {
        type: "p",
        text: "Top ten on a year-so-far list is not a lifetime award. It means I played it again this year on purpose. The louder 2026 guitar argument is also on this stack: Westside Cowboy at two, Ratboys at six, feeble little horse a little further down. Barnett is the one that keeps the temperature human and still wins the room. WORTH A SPIN is the stamp. Spin it, then leave it on.",
      },
      {
        type: "p",
        text: "One song. Zero skips. The player under the headline is the actual track, not a stand-in I found later.",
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
    rating: { verdict: "GROWER", skips: "0 SKIPS" },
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
        text: "Harding writes like the room is the wrong temperature on purpose. A year-so-far list needs a song you do not skip and also do not fully solve on a Tuesday. This is that song. The stamp is GROWER. Come back to it. The coats are still on the dogs, and the people are still trying, which is the sad funny part.",
      },
    ],
  },
  {
    slug: "persona",
    title: "Persona Is Two Minutes and a Raised Eyebrow",
    dek: "Charli xcx, number thirteen. A short one from Music, Fashion, Film, parked under a pile of guitar songs on purpose.",
    category: "review",
    date: "2026-12-13",
    artist: "Charli xcx",
    work: "Persona",
    tags: ["2026", "No. 13", "Charli xcx"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: spotifyTrack("Persona", "4HQMNDSYtXgZvsCHIsuWTS", "2026"),
    blocks: [
      {
        type: "p",
        text: "Charli xcx, “Persona,” track nine on Music, Fashion, Film, out July 24, 2026. Two minutes and thirty-seven seconds, which is rude in a way I respect. I ranked it thirteen, under a run of guitar songs. A list that is only guitars is just me pretending I don’t also want this.",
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
        text: "ON REPEAT. The stamp, not a score out of anything. Press play. It will be over before you finish deciding whether you are too cool for it.",
      },
    ],
  },
  {
    slug: "sledge",
    title: "Sledge, Swung at the Year",
    dek: "Sylvan Esso, number fourteen. A dance song that knows what the weather did.",
    category: "review",
    date: "2026-12-12",
    artist: "Sylvan Esso",
    work: "Sledge",
    tags: ["2026", "No. 14", "Sylvan Esso"],
    rating: { verdict: "WORTH A SPIN", skips: "0 SKIPS" },
    media: spotifyTrack("Sledge", "4fhHaH8D7lebSr9rBBxthF", "2026"),
    blocks: [
      {
        type: "p",
        text: "Sylvan Esso put “Sledge” on Ow ∞, out September 11, 2026, on their own label, Psychic Hotline. Seventh song on that record. They wrote it in the shadow of Hurricane Helene and the Los Angeles fires, and they described it as apocalyptic anxiety turned into destruction, control, and surrender. I ranked it fourteen. A dance duo telling the truth about the weather still counts as a song I want in the year.",
      },
      {
        type: "p",
        text: "Best of 2026 So Far is not a genre folder. Grace Ives is at one. This is at fourteen. Both stay. If you only press play on the top ten, you miss the sledge, and you miss the point of keeping a list that runs past the obvious.",
      },
      {
        type: "p",
        text: "WORTH A SPIN. Zero skips. The song is the whole card.",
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
    rating: { verdict: "NO SKIPS", skips: "0 SKIPS" },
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
        text: "bitknot is a guitar record that knows about shopping, feeds, and the embarrassment of wanting the nicer thing. “Dior” puts the joke and the volume in the same hand. The stamp is NO SKIPS, which on one track means I play it to the end and then I am annoyed that it ended. There is a whole 2026 guitar pile on this list. This is the one with the lipstick.",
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
    rating: { verdict: "WORTH A SPIN", skips: "0 SKIPS" },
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
        text: "WORTH A SPIN. Zero skips. I have this song, and I kept it.",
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
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: spotifyTrack("The Kid With the Crown", "67mmg6cNrlhAzJVQpP7NYc", "2026"),
    blocks: [
      {
        type: "p",
        text: "This Is Lorelei, “The Kid With the Crown,” number twenty-two. Nate Amos called it the untied shoelace the album needed, the opposite of a song he fussed over, plucked early and kept. The album is The Singer in My Band, out September 11, 2026, on Matador. The video is a demolition derby. The song is the sprightly one. I love a list that can hold a derby and a Ratboys wormhole in the same year.",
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
        text: "ON REPEAT. One song, stamp only. The shoelace is the point.",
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
    rating: { verdict: "GROWER", skips: "0 SKIPS" },
    media: spotifyTrack("I'll Change for You", "1VVlFu2NkLFMRBznBITlho", "2026"),
    blocks: [
      {
        type: "p",
        text: "Mitski, “I'll Change for You,” number twenty-nine. The single arrived February 3, 2026, ahead of Nothing’s About to Happen to Me on February 27. The line is not subtle, which is the point. Strings, drums, piano, flute, vibraphone. The label called it nostalgic and mid-tempo. I believe the arrangement note, and I believe the sentence more.",
      },
      {
        type: "quote",
        text: "If you don’t like me now, I will change for you.",
      },
      {
        type: "p",
        text: "A best-of list can get drunk on the new guitar bands and forget the singer who will just say the frightening thing. Twenty-nine is where I put that sentence so I would not lose it under the riffs. The stamp is GROWER. The offer in the title gets worse, and better, the second time through. One track. The stamp is the verdict.",
      },
    ],
  },
  {
    slug: "the-guitars-came-back",
    title: "The Guitars Did Not Get the Memo",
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
        text: "Somebody keeps announcing that the guitar year is over. Best of 2026 So Far did not get the email. Number two is Westside Cowboy, “Can't See,” a short runner with a riff and a conga breakdown. Number six is Ratboys, “Light Night Mountains All That,” the wormhole jam. Number eight is Courtney Barnett, “One Thing At A Time.” Number fifteen is feeble little horse, “Dior,” loud on purpose. Man/Woman/Chainsaw show up twice, “Nosedive” and “Only Girl.” Friko’s “Necessary” is sitting at forty. That is not a nostalgia corner. That is the spine of the list.",
      },
      {
        type: "quote",
        text: "A riff is an argument. The list is the minutes.",
      },
      {
        type: "p",
        text: "Please don’t make me call it a scene. Westside Cowboy are a Manchester band who put an EP out in January. Ratboys are a Chicago band on their sixth album, with Chris Walla back on piano. feeble little horse called their own songs catchy and loud and meant both, which is the correct review. It’s just a lot of guitar songs I wanted to hear again. The reviews are here. The ranking is the playlist. If you hate the order, bring a song.",
      },
      {
        type: "p",
        text: "Grace Ives is still number one, and she is not a guitar-band press release. Charli xcx is at thirteen. The guitars did not take the year hostage. They just refused to leave, which is ruder, and better.",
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
        text: "Best of 2026 So Far is forty-six tracks. Number one is Grace Ives, “Dance With Me.” Number two is Westside Cowboy, “Can't See.” The top five also holds Fine, “Sometimes I rush,” @, “I Know You Are (But What Am I Thinking),” and Tinashe, “Cloud 9.” That spread is the point. A live ranking is allowed to love a guitar jam and a pop song in the same breath. The 2025 list is closed: Wednesday, “Wound Up Here (By Holdin On),” then Geese, Japanese Breakfast, This Is Lorelei. The 2024 list is closed on Charli xcx, “Sympathy is a knife.” 2026 is the one I am still editing.",
      },
      {
        type: "quote",
        text: "A year-so-far list should lead with the song you actually replay.",
      },
      {
        type: "p",
        text: "The reviews are the songs, not albums I made up so the page would look official. The stamp is the verdict. The skip count is me being literal, and on these singles it is zero, because I already decided to keep them. If you were here for the old blog, the opinions did not calm down. They just got a playlist with a rank on every line, and a poll where you can try to unseat number one before the year closes.",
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
      "They shot the video on VHS at Coney Island, which is the right amount of homemade for a song that already knows the dance floor. I’m not shuffling past the guitar. Press play and let it turn.",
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
      "A daily song is usually a tight one. This is the exception I keep, because a year of short pop still needs a side door. Give it the whole runtime. The title already told you the room is bigger than the single.",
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
      "The 2026 list is still open. This one is not. Play it next to Wednesday if you want the argument the poll is having. Play it alone if you just want the song.",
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
      "There’s a longer review if you want it. Today you only have to press play and do, famously, one thing.",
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

export type PresentedSong = Song & {
  iso: string;
  spotify: ServiceLink;
  apple: ServiceLink | null;
  cover: string | null;
};

export function songOnDay(day = pacificDayNumber()) {
  const index = ((SONG_ANCHOR - day) % SONGS.length + SONGS.length) % SONGS.length;
  const song = SONGS[index];
  const links = mediaLinks(songMedia(song));
  const presented: PresentedSong = {
    ...song,
    kind: song.kind ?? "track",
    iso: isoFromDayNumber(day),
    spotify: links.spotify,
    apple: links.apple,
    cover: coverFor(song.spotifyId),
  };
  return presented;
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

export type PollOption = { id: string; label: string; detail: string };

export type PollDef = {
  id: string;
  kicker: string;
  question: string;
  dek: string;
  options: PollOption[];
};

export const POLLS: PollDef[] = [
  {
    id: "top-five-2026",
    kicker: "2026, still open",
    question: "Which of these is the 2026 song so far?",
    dek: "The actual top five on Best of 2026 So Far, in list order. One vote per browser. You can move it.",
    options: [
      { id: "grace", label: "Grace Ives — “Dance With Me”", detail: "Number one. The song the list starts over for." },
      { id: "westside", label: "Westside Cowboy — “Can't See”", detail: "Number two. The short one they called a runner." },
      { id: "fine", label: "Fine — “Sometimes I rush”", detail: "Number three. On the list under that exact title." },
      { id: "at", label: "@ — “I Know You Are (But What Am I Thinking)”", detail: "Number four. The punctuation is the artist." },
      { id: "tinashe", label: "Tinashe — “Cloud 9”", detail: "Number five. Pop is allowed in the top five." },
    ],
  },
  {
    id: "best-2025-track",
    kicker: "2025, closed",
    question: "Best 2025 track in this jar?",
    dek: "The top four on Best of 2025. Wednesday, Geese, Japanese Breakfast, This Is Lorelei. Same songs, your order.",
    options: [
      { id: "wednesday", label: "Wednesday — “Wound Up Here (By Holdin On)”", detail: "Number one on the 2025 list." },
      { id: "geese", label: "Geese — “Islands of Men”", detail: "Number two. Right behind Wednesday." },
      { id: "jbrekkie", label: "Japanese Breakfast — “Picture Window”", detail: "Number three. All of my ghosts are real." },
      { id: "lorelei", label: "This Is Lorelei — “Mouth Man”", detail: "Number four. The 2025 Lorelei song." },
    ],
  },
  {
    id: "indie-remix-cut",
    kicker: "Night edit",
    question: "Best cut on Indie Remix?",
    dek: "Four songs that are actually on Indie Remix. The player has all eighty if you want to check my work.",
    options: [
      { id: "inept", label: "Nation of Language — “Inept Apollo (Tom Sharkett Remix)”", detail: "Number one on Indie Remix." },
      { id: "rac", label: "Tegan and Sara — “Back in Your Head - RAC Mix”", detail: "Number two. An old favorite with a new drum situation." },
      { id: "soulwax", label: "Gossip — “Standing in the Way of Control - Soulwax Nite Version”", detail: "Number nine. Still the one I go looking for." },
      { id: "heartbeats", label: "The Knife — “Heartbeats - Rex The Dog Remix”", detail: "Number twelve. The night edit of a song you already know." },
    ],
  },
];

export const YEAR_SO_FAR: { artist: string; title: string; note: string; href: string }[] = [
  { artist: "Grace Ives", title: "Dance With Me", note: "Number one, 2026.", href: "/reviews/dance-with-me" },
  { artist: "Westside Cowboy", title: "Can't See", note: "Number two. The runner.", href: "/reviews/cant-see" },
  { artist: "Ratboys", title: "Light Night Mountains All That", note: "The wormhole jam.", href: "/reviews/light-night-mountains-all-that" },
  { artist: "Courtney Barnett", title: "One Thing At A Time", note: "Number eight.", href: "/reviews/one-thing-at-a-time" },
  { artist: "Charli xcx", title: "Persona", note: "Two minutes, number thirteen.", href: "/reviews/persona" },
  { artist: "This Is Lorelei", title: "The Kid With the Crown", note: "The untied shoelace.", href: "/reviews/the-kid-with-the-crown" },
];
