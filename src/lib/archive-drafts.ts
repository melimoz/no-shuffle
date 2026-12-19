import { AUTHOR } from "./author";
import type { Post } from "./content";

/**
 * Draft article starters pulled from the 2009-2012 archive.
 * All entries default to status: "draft" so they appear in /studio -> Articles
 * (ready to edit, preview, and publish) while staying hidden from the live site.
 */
export const ARCHIVE_DRAFTS: Post[] = [
  {
    slug: "revisiting-lana-del-rey-snl-2012",
    title: "Revisiting My 2012 Take: So Why Was Lana Del Rey on SNL?",
    dek: "In January 2012 I asked why she was on Saturday Night Live before her album even came out. Time to check how that aged.",
    category: "essays",
    date: "2026-12-19",
    artist: "Lana Del Rey",
    work: "SNL (2012)",
    tags: ["Essay", "Archive", "Lana Del Rey", "2012"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Back in January 2012, I wrote a whole post about being confused that Lana Del Rey was booked on Saturday Night Live before Born to Die was even out. You can read the original untouched here: [So why was Lana Del Rey on SNL...?](/archive/so-why-was-lana-del-ray-on-snl).",
      },
      {
        type: "quote",
        text: "No one knows any of her songs besides “Video Games,” not only because she’s not well-known here in the U.S., but also because she hasn’t even released a full album yet.",
      },
      {
        type: "p",
        text: "[Add your 2026 reaction here: how did that performance look in hindsight, when did Lana click for you (if she did), and do artists still get booked on SNL off one viral song?]",
      },
    ],
  },
  {
    slug: "revisiting-tegan-and-sara-im-not-your-hero",
    title: "Revisiting My 2012 Take: “I’m Not Your Hero”",
    dek: "I gave a Sara Quin Heartthrob track a 5/10 the day it dropped. Did the album grow on me?",
    category: "essays",
    date: "2026-12-19",
    artist: "Tegan and Sara",
    work: "I'm Not Your Hero",
    tags: ["Essay", "Archive", "Tegan and Sara", "2012"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "When Tegan and Sara put out “I’m Not Your Hero” ahead of Heartthrob in October 2012, I was not impressed. Original post: [New Tegan and Sara track “I’m Not Your Hero” disappoints](/archive/new-tegan-and-sara-track-im-not-your-hero-disappoints).",
      },
      {
        type: "quote",
        text: "It has a similar ’80s feel to “Closer” but is underwhelming in comparison, especially being a Sara-written song.",
      },
      {
        type: "p",
        text: "[Add your 2026 reaction here: do you still stand by the 5/10, or did Heartthrob as a whole change your mind?]",
      },
    ],
  },
  {
    slug: "revisiting-in-defense-of-friday",
    title: "Revisiting My 2011 Take: In Defense of “Friday”",
    dek: "In April 2011 I argued Rebecca Black wasn’t even the worst thing on the iTunes Top 100.",
    category: "opinion",
    date: "2026-12-19",
    artist: AUTHOR,
    work: "The Shizz Archive",
    tags: ["Opinion", "Archive", "2011"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Apparently in April 2011 I took a stand for Rebecca Black. Read the original time capsule here: [In Defense of “Friday”](/archive/in-defense-of-friday).",
      },
      {
        type: "quote",
        text: "You guys... “Friday” really isn’t that bad. Well, it is... but not in comparison to what I see on the iTunes top 100 chart.",
      },
      {
        type: "p",
        text: "[Add your 2026 reaction here: what aged funny, and is there a current viral song that gets way more hate than it deserves?]",
      },
    ],
  },
  {
    slug: "revisiting-google-cant-have-my-music",
    title: "Revisiting 2011: “Google Can’t Have My Music”",
    dek: "I tried Google Music Beta in July 2011 and didn’t trust cloud streaming. Look where we ended up.",
    category: "essays",
    date: "2026-12-19",
    artist: AUTHOR,
    work: "Streaming & Archive",
    tags: ["Essay", "Archive", "2011"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Reading this back in 2026 feels wild. In July 2011 I had just downloaded Google Music Beta and written about Amazon Cloud and Spotify like they were weird new experiments: [Google Can’t Have My Music](/archive/google-cant-have-my-music).",
      },
      {
        type: "quote",
        text: "I received an invitation to Google Music Beta two days ago. I excitedly downloaded the application.",
      },
      {
        type: "p",
        text: "[Add your 2026 reaction here: what do you miss about owning MP3s and burning monthly car CDs, and what’s better about streaming?]",
      },
    ],
  },
  {
    slug: "revisiting-fiona-apple-album-wait",
    title: "Revisiting the 2010-2012 Wait for Fiona Apple",
    dek: "Two archive posts capturing the very real, very patient experience of waiting for a new Fiona Apple record.",
    category: "essays",
    date: "2026-12-19",
    artist: "Fiona Apple",
    work: "Archive",
    tags: ["Essay", "Archive", "Fiona Apple"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Between [NEW Fiona Apple record! Next spring!](/archive/new-fiona-apple-record-next-spring) (Sept 2010) and [Fiona Apple’s new album is an actual thing with a title now!](/archive/fiona-apples-new-album-is-an-actual-thing-with-a-title-now) (March 2012), my old blog accidentally documented the full cycle of waiting for Fiona Apple.",
      },
      {
        type: "quote",
        text: "Fiona Apple’s last album, Extraordinary Machine, was released seven years ago. That’s why pretty much every Fiona Apple fan is freaking out right now.",
      },
      {
        type: "p",
        text: "[Add your 2026 reaction here: where The Idler Wheel and Fetch the Bolt Cutters sit for you now, and which artists are still worth waiting seven years for.]",
      },
    ],
  },
  {
    slug: "appreciation-st-vincent",
    title: "In Appreciation Of: St. Vincent",
    dek: "From ripping “Cruel” off YouTube in 2011 to watching Annie Clark stay one of the most interesting artists around.",
    category: "essays",
    date: "2026-12-19",
    artist: "St. Vincent",
    work: "Strange Mercy era & beyond",
    tags: ["Appreciation", "Essay", "St. Vincent", "Archive"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "I’ve been writing about St. Vincent since the Strange Mercy rollout in 2011: [Download New St. Vincent Single: “Surgeon”](/archive/download-new-st-vincent-single-surgeon) and [Obsessed with St. Vincent’s new video: “Cruel”](/archive/obsessed-with-st-vincents-new-video-cruel).",
      },
      {
        type: "quote",
        text: "It’s not the best quality because I ripped it from the video, but don’t you need another song to add to your “Best of St. Vincent” playlist?",
      },
      {
        type: "p",
        text: "[Add your love-letter notes here: favorite era, favorite live memory, and the 3-5 songs you’d hand to someone new.]",
      },
    ],
  },
  {
    slug: "appreciation-tegan-and-sara",
    title: "In Appreciation Of: Tegan and Sara",
    dek: "Over 6,000 scrobbles since 2010 and still my most-played band on the old ledger.",
    category: "essays",
    date: "2026-12-19",
    artist: "Tegan and Sara",
    work: "Get Along & beyond",
    tags: ["Appreciation", "Essay", "Tegan and Sara", "Archive"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "On my Last.fm ledger, Tegan and Sara sit at number one with 6,032 scrobbles. Back in November 2011 I reviewed their live album here: [Review: Get Along - Tegan and Sara’s Live Album](/archive/review-get-along-tegan-and-saras-live-album).",
      },
      {
        type: "quote",
        text: "If you’ve ever been to a Tegan and Sara concert, you know that they often strip down their songs and reinvent them.",
      },
      {
        type: "p",
        text: "[Add your love-letter notes here: favorite album, best live show story, and why they still matter to you.]",
      },
    ],
  },
  {
    slug: "appreciation-death-cab-for-cutie",
    title: "In Appreciation Of: Death Cab for Cutie",
    dek: "1,913 scrobbles and a 2010 “Weekly Obsession” post that still tracks.",
    category: "essays",
    date: "2026-12-19",
    artist: "Death Cab for Cutie",
    work: "Archive & beyond",
    tags: ["Appreciation", "Essay", "Death Cab for Cutie", "Archive"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Death Cab for Cutie sit right near the top of my all-time ledger (1,913 scrobbles), and in May 2010 I made them [Death Cab For Cutie: Weekly Obsession #2](/archive/death-cab-for-cutie-weekly-obsession-2).",
      },
      {
        type: "p",
        text: "[Add your love-letter notes here: the record that got you hooked, favorite Ben Gibbard lyric, and the songs you still go back to.]",
      },
    ],
  },
  {
    slug: "appreciation-fiona-apple",
    title: "In Appreciation Of: Fiona Apple",
    dek: "Number two on my all-time ledger, worth writing about even when there’s no album rollout in sight.",
    category: "essays",
    date: "2026-12-19",
    artist: "Fiona Apple",
    work: "All-time catalog",
    tags: ["Appreciation", "Essay", "Fiona Apple", "Archive"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "Fiona Apple is #2 on my all-time Last.fm chart (1,919 scrobbles). You don’t need a new album cycle to write about someone who writes songs like she does.",
      },
      {
        type: "p",
        text: "[Add your love-letter notes here: first song you heard, favorite deep cut, and your 2026 ranking of her albums.]",
      },
    ],
  },
  {
    slug: "best-of-portland-2012-vs-2026",
    title: "Best of Portland: 2012 vs. 2026",
    dek: "Revisiting my October 2012 Portland playlist and updating it with the bands I’m seeing now.",
    category: "opinion",
    date: "2026-12-19",
    artist: AUTHOR,
    work: "Portland Playlist",
    tags: ["Opinion", "Archive", "Portland", "Playlists"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "In October 2012 I put together [Playlist: Best of Portland](/archive/playlist-best-of-portland), running from Elliott Smith to YACHT.",
      },
      {
        type: "quote",
        text: "Portland has been named the #1 hipster mecca over and over. But does it have the music to back it up? Listen to this playlist and you will have no choice but to say yes.",
      },
      {
        type: "p",
        text: "[Add your updated 2026 Portland picks here, and drop a Spotify playlist link above if you rebuild it.]",
      },
    ],
  },
  {
    slug: "best-of-2011-retrospective",
    title: "Looking Back at My 50 Best Songs of 2011",
    dek: "All four parts of the 2011 countdown are back online alongside the Spotify playlist.",
    category: "essays",
    date: "2026-12-19",
    artist: AUTHOR,
    work: "Best of 2011",
    tags: ["Essay", "Archive", "2011", "Lists"],
    status: "draft",
    rating: { verdict: null, skips: null },
    blocks: [
      {
        type: "p",
        text: "All four parts of the 2011 list are back in the archive now: [40-31](/archive/50-best-songs-of-2011-40-31), [30-21](/archive/50-best-songs-of-2011-30-21), [20-11](/archive/50-best-songs-of-2011-20-11), and [10-1](/archive/50-best-songs-of-2011-10-1). You can also hear the whole thing on [Best of 2011](/listicles/best-of-2011).",
      },
      {
        type: "p",
        text: "[Add your 2026 thoughts here: which picks still hold up, which ones you’d move way up, and which 2011 favorites you completely forgot about.]",
      },
    ],
  },
];
