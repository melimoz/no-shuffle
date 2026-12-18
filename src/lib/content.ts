import { isoFromDayNumber, utcDayNumber } from "./format";
import { mediaLinks, type Media, type ServiceLink } from "./embeds";

export type Category = "review" | "opinion" | "throwback" | "essays" | "listicles";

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
};

export type Song = {
  title: string;
  artist: string;
  album: string;
  year: string;
  tags: string[];
  commentary: [string, string];
  media: Media;
};

export const CATEGORIES: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "review", label: "Reviews" },
  { id: "opinion", label: "Opinion" },
  { id: "throwback", label: "Throwbacks" },
  { id: "essays", label: "Essays" },
  { id: "listicles", label: "Listicles" },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  review: "Review",
  opinion: "Opinion",
  throwback: "Throwback",
  essays: "Essay",
  listicles: "Listicle",
};

export const POSTS: Post[] = [
  {
    slug: "right-back-to-it",
    title: "Right Back to It, and the Group Chat Goes Quiet",
    dek: "Waxahatchee’s Tigers Blood is the current record I trust with a long drive and a group chat that has opinions.",
    category: "review",
    date: "2026-12-16",
    artist: "Waxahatchee",
    work: "Tigers Blood",
    tags: ["Current", "Katie Crutchfield", "MJ Lenderman", "2024"],
    rating: { verdict: "ON REPEAT", skips: "1 SKIP" },
    media: {
      kind: "track",
      title: "Right Back to It",
      spotifyId: "0W91suREEhlmcBriVOKbmb",
      appleKind: "song",
      appleId: "1721222337",
      appleSlug: "right-back-to-it",
    },
    blocks: [
      {
        type: "p",
        text: "Katie Crutchfield has always written like she’s telling you the truth in the parking lot after everyone else went back inside. Tigers Blood is that voice with better light. “Right Back to It,” with MJ Lenderman sliding in like a friend who actually brought the other guitar, is the song I send people who say they don’t know where to start with new indie. Start here. It’s warm, it’s specific, and it does not beg.",
      },
      {
        type: "p",
        text: "The record is full of rooms you recognize: a kitchen, a highway, a friendship that survived being honest. I don’t need a fresh genre name for it. I need songs that sound like somebody meant them. This one does. Lenderman’s harmony is the useful kind of shadow, the one that makes the lead vocal feel less alone without stealing the sentence.",
      },
      {
        type: "quote",
        text: "I don’t need a fresh genre name for it. I need songs that sound like somebody meant them.",
      },
      {
        type: "p",
        text: "If your old blogroll was all sharp elbows, this is the update that still has elbows and also knows how to sit down. File it next to the records you play when you’re driving home the long way on purpose. I’ll be over here sending it to the group chat and then watching the chat go quiet, which is the highest compliment a phone can give a song.",
      },
    ],
  },
  {
    slug: "indie-sleaze-is-not-a-costume",
    title: "Indie Sleaze Is Not a Costume",
    dek: "The eyeliner can come back. The songs still have to earn the night.",
    category: "opinion",
    date: "2026-12-14",
    artist: "Various artists",
    work: "2002–2012, roughly, and loudly",
    tags: ["Indie sleaze", "Opinion", "Yeah Yeah Yeahs", "LCD Soundsystem"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "It’s 2026 and the eyeliner is back in the photos, which is fine. The eyeliner was never the problem. The problem is treating 2007 like a closet you can rent for a weekend. Indie sleaze, the actual years, was messy because the songs were messy: too loud, a little cheap, thrilled with themselves, sometimes embarrassing on purpose. CSS, the Yeah Yeah Yeahs, LCD in a room that was too small, M.I.A. grinning like she’d already won the argument. You can hear the decision in those records.",
      },
      {
        type: "quote",
        text: "If it moves you, it counts. If it only photographs well, it doesn’t.",
      },
      {
        type: "p",
        text: "A revival that only borrows the flash photos is a costume. A revival that remembers why the music felt like sneaking out is a playlist worth burning. I want the second one. I want guitars that sound a little blown-out and choruses people will still yell when the irony wears off. There is a poll on this site for exactly that argument. Use it.",
      },
      {
        type: "p",
        text: "This blog can hold the Dig Me Out faithful and the people who lost a shoe at a dance night in 2009. Those were often the same person. The rule is the one I used on The Shizz: if it moves you, it counts. If it only photographs well, leave it in the camera roll.",
      },
    ],
  },
  {
    slug: "fetch-the-bolt-cutters",
    title: "Fetch the Bolt Cutters Still Sounds Like a Door Coming Off",
    dek: "Fiona Apple did not sand the take down. I’m still not interested in pretending that’s a niche opinion.",
    category: "review",
    date: "2026-12-11",
    artist: "Fiona Apple",
    work: "Fetch the Bolt Cutters",
    tags: ["Fiona Apple", "2020", "Opener", "Piano"],
    rating: { verdict: "NO SKIPS", skips: "0 SKIPS" },
    media: {
      kind: "track",
      title: "I Want You To Love Me",
      spotifyId: "73SBAGI4fPFm4VkB3NjXq8",
      appleKind: "song",
      appleId: "1507811644",
      appleSlug: "i-want-you-to-love-me",
    },
    blocks: [
      {
        type: "p",
        text: "There are records you review and records you get out of the way of. Fetch the Bolt Cutters is the second kind, and I am still not interested in pretending I discovered it. The opener, “I Want You To Love Me,” arrives already in the middle of a thought. Piano, then that voice, then the feeling that the room has agreed to tell the truth for a few minutes. The rest of the album keeps the agreement. Dogs. Percussion that might be the house itself. Jokes that stop being jokes if you rewind them.",
      },
      {
        type: "quote",
        text: "There are records you review and records you get out of the way of.",
      },
      {
        type: "p",
        text: "What I loved on the old blog, whenever a record refused to sand itself down, is how physical this one is. You can hear chairs. You can hear a person deciding not to smooth the take. In 2009 I would have posted three songs and a run-on sentence. The run-on sentence still stands: this is what it sounds like when a writer trusts the listener to keep up.",
      },
      {
        type: "p",
        text: "Play it loud enough that the kitchen objects get a vote. Then play “Criminal” after, as proof the nerve was always there. The nerve just got more room. Hand it to the person who says they only know the ’90s single. They are about to have a weekend.",
      },
    ],
  },
  {
    slug: "dig-me-out",
    title: "Dig Me Out Is Still the Assignment",
    dek: "Sleater-Kinney already wrote the mission statement. I just put it on the masthead.",
    category: "throwback",
    date: "2026-12-09",
    artist: "Sleater-Kinney",
    work: "Dig Me Out",
    tags: ["Sleater-Kinney", "1997", "Janet Weiss", "Namesake"],
    rating: { verdict: "NO SKIPS", skips: "0 SKIPS" },
    media: {
      kind: "album",
      title: "Dig Me Out (Remastered)",
      spotifyId: "3tshnNFNhHrO6NUQ0BHw42",
      appleKind: "album",
      appleId: "906136610",
      appleSlug: "dig-me-out-2014-remastered-version",
    },
    blocks: [
      {
        type: "p",
        text: "I named the site after “Words and Guitar” because I got tired of introductions. Sleater-Kinney already wrote the mission statement, and they put it on a record that still feels like it might leave a mark on the table. Dig Me Out is what I hand people who ask what I mean by zero pretension. Not a lecture. A band leaning forward. Corin Tucker singing like the feeling is too big for the take. Carrie Brownstein answering from a step to the left. Janet Weiss playing drums like an editor who likes you and will not spare you.",
      },
      {
        type: "p",
        text: "“One More Hour” is the breakup song that taught a lot of us that a riff can be a position. “Little Babies” is funny and furious at the same time, which is harder than either. The title track kicks the door and does not apologize to the paint. I have heard newer bands borrow the urgency and forget the songs. Dig Me Out does not forget the songs. They are short, melodic, and sharp in the exact places a song should be sharp.",
      },
      {
        type: "quote",
        text: "Not a lecture. A band leaning forward.",
      },
      {
        type: "p",
        text: "If you only play one 1997 record this month, play this one all the way through. The 2014 remaster is in the player above, which is the copy I reach for when I want the snare to feel like a stapler. Then start writing. That’s the assignment.",
      },
    ],
  },
  {
    slug: "the-con",
    title: "The Con Was a Blueprint, Not a Phase",
    dek: "Tegan and Sara, precise and uncool on purpose. Cool was always the cheaper option.",
    category: "review",
    date: "2026-12-07",
    artist: "Tegan and Sara",
    work: "The Con",
    tags: ["Tegan and Sara", "2007", "Harmony", "The Shizz years"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    blocks: [
      {
        type: "p",
        text: "People love to sort Tegan and Sara into eras, as if the sharp one and the pop one had a custody arrangement. The Con is where I get off that bus. It’s a tight, gleaming, emotionally specific record. “Walking with a Ghost” isn’t even on it, which tells you how deep the bench was around those years. The title track clicks into place like a lock. The harmonies are the point. Two voices that know each other too well to fake a vague feeling.",
      },
      {
        type: "quote",
        text: "Cool is cheap. A melody you can sing while you’re mad at someone is a craft.",
      },
      {
        type: "p",
        text: "I played So Jealous and The Con in the years I was writing The Shizz the way other people drink coffee: daily, and with opinions. What holds up is the writing. These are songs about panic, devotion, and the social life of a feeling, and they do not hide inside a wall of cool. Cool is cheap. A melody you can sing while you’re mad at someone is a craft.",
      },
      {
        type: "p",
        text: "Put The Con on when you want indie rock to remember it can be precise. Then argue with me about Heartthrob. I have been ready since the blog had a comments box and a shoebox of CDs under the desk. The person who claims they “grew out of” this record did not. They got self-conscious.",
      },
    ],
  },
  {
    slug: "halcyon-digest",
    title: "Halcyon Digest, Haze with a Spine",
    dek: "Deerhunter in 2010, still the record I play when I want atmosphere that remembers to have a tune.",
    category: "review",
    date: "2026-12-05",
    artist: "Deerhunter",
    work: "Halcyon Digest",
    tags: ["Deerhunter", "2010", "Helicopter", "4AD"],
    rating: { verdict: "GROWER", skips: "1 SKIP" },
    media: {
      kind: "track",
      title: "Helicopter",
      spotifyId: "1hqOqF2CFZoKri1bpqGT1U",
      appleKind: "song",
      appleId: "1544226831",
      appleSlug: "helicopter",
    },
    blocks: [
      {
        type: "p",
        text: "Halcyon Digest is the record I put on when I want atmosphere that still has a skeleton. Bradford Cox can wander, and on this album the wandering keeps finding hooks. “Helicopter” is the one I return to: beautiful, uneasy, useless as background unless you enjoy being gently haunted in the produce aisle. “Desire Lines” lets the guitars stay out late. “Earthquake” opens the door with a low light on. None of it is a stunt.",
      },
      {
        type: "quote",
        text: "You can hum these songs in a grocery store and only feel a little haunted, which is the correct amount.",
      },
      {
        type: "p",
        text: "I loved this in the blog years and I love it now for the same unfashionable reason: the melodies. A lot of texture-first writing gets praised for the fog and let off the hook for the tune. Deerhunter, here, do both. You can hum this in a grocery store and only feel a little haunted. That is the correct amount of haunted.",
      },
      {
        type: "p",
        text: "If you missed it because 2010 was busy, this is the permission slip. Play “Helicopter” on the way home. If you don’t rewind it once, we can talk, but I will be annoying about it. One skip on the whole record, and it is not that song.",
      },
    ],
  },
  {
    slug: "stop-apologizing-for-guster",
    title: "Stop Apologizing for Guster",
    dek: "A library card is not a scandal. “Amsterdam” is a good song. We can all go home.",
    category: "opinion",
    date: "2026-12-03",
    artist: "Guster",
    work: "Keep It Together, and the hill I live on",
    tags: ["Guster", "Defense", "No guilty pleasures", "Harmony"],
    rating: { verdict: "ON REPEAT", skips: null },
    media: {
      kind: "track",
      title: "Amsterdam",
      spotifyId: "3fv9cBtpMOaFaIAO4uVRBV",
      appleKind: "song",
      appleId: "1607652668",
      appleSlug: "amsterdam",
    },
    blocks: [
      {
        type: "p",
        text: "There is a kind of music person who says “Guster” with a wince, like they were caught with a library card. I am the other kind. I will play “Amsterdam” at a volume that makes the wince irrelevant. Keep It Together is full of songs that know what they’re doing: harmony, momentum, a chorus that arrives because it was built, not because a meeting got nervous.",
      },
      {
        type: "p",
        text: "“Satellite,” from Ganging Up on the Sun, is the other hill, smaller and just as sturdy. It sounds like looking out a window you actually like. That is not a crime against indie rock. Indie rock is allowed to be pleasurable. The guilty-pleasure label is how people smuggle shame into a hobby that does not require it. I retired that phrase on The Shizz and I am not bringing it back for a reunion tour.",
      },
      {
        type: "quote",
        text: "The guilty-pleasure label is how people smuggle shame into a hobby that does not require it.",
      },
      {
        type: "p",
        text: "If you want edge, the rest of this site has Sleater-Kinney and Wednesday and a poll you can fight in. If you want a song that makes a Tuesday feel drafted instead of accidental, put Guster on. You don’t have to announce it. You also don’t have to apologize. Filed under: defense.",
      },
    ],
  },
  {
    slug: "this-must-be-the-place",
    title: "This Must Be the Place Is a Home, Not a Vibe",
    dek: "Talking Heads, Speaking in Tongues, and the song that still changes the temperature of a room.",
    category: "throwback",
    date: "2026-12-01",
    artist: "Talking Heads",
    work: "Speaking in Tongues",
    tags: ["Talking Heads", "1983", "Classic", "Home"],
    rating: { verdict: "ON REPEAT", skips: "0 SKIPS" },
    media: {
      kind: "track",
      title: "This Must Be the Place (Naive Melody)",
      spotifyId: "5FAN3M34V4lID5m39SIYDZ",
      appleKind: "song",
      appleId: "20833681",
      appleSlug: "this-must-be-the-place",
    },
    blocks: [
      {
        type: "p",
        text: "“This Must Be the Place (Naive Melody)” is the rare song that survived being everywhere and still feels like it was written to you this afternoon. The melody is called naive in the title and then it invents a whole idea of home out of a groove. David Byrne sounds tender without sanding off the oddness. The band plays like the room is bouncing a pencil. I have heard this in kitchens, in cars, and in the background of people trying not to cry, and it holds.",
      },
      {
        type: "quote",
        text: "If it still changes the temperature of the room, it’s current.",
      },
      {
        type: "p",
        text: "Remain in Light is the record people name when they want to be correct, and they are correct. Speaking in Tongues is the one I reach for when I want joy with a brain. “Burning Down the House” grabs you by the collar, which is a whole other argument and currently a poll. Don’t skip ahead and miss the song that explains why any of this was worth keeping.",
      },
      {
        type: "p",
        text: "Classic rock, in this house, is not a museum. If it still changes the temperature of the room, it’s current. This one did that in 1983, it did it when I was posting mp3s with ridiculous filenames, and it does it now. It stays in the car so the aux cord has a personality.",
      },
    ],
  },
  {
    slug: "good-news",
    title: "Good News for People Who Still Yell the Words",
    dek: "Modest Mouse, the album people think they know because of one chorus. The rest still has teeth.",
    category: "review",
    date: "2026-11-28",
    artist: "Modest Mouse",
    work: "Good News for People Who Love Bad News",
    tags: ["Modest Mouse", "2004", "Float On", "Car stereo"],
    rating: { verdict: "WORTH A SPIN", skips: "THE SINGLE IS THE DECOY" },
    media: {
      kind: "track",
      title: "Float On",
      spotifyId: "48wJz7kzwo65LtHcrNHzvo",
      appleKind: "song",
      appleId: "201257515",
      appleSlug: "float-on",
    },
    blocks: [
      {
        type: "p",
        text: "“Float On” is the Modest Mouse song that escaped the building, and I’m glad it did. A lot of people needed a chorus that admitted things were bad and then kept moving. The album around it is stranger than the single’s reputation, and better. Isaac Brock writes like a guy narrating the week from the passenger seat, funny and rattled, and the band makes it swing. This record lived in cars that also had a burned CD of something “cooler” under the seat. Both discs were sincere. I am done ranking sincerity.",
      },
      {
        type: "quote",
        text: "They know one song. The rest still has teeth.",
      },
      {
        type: "p",
        text: "The Moon & Antarctica is the other planet, and “3rd Planet” might be the best opening minute in their catalog, which is also a poll, because I believe in letting the room decide and then arguing anyway. Good News is the one I want here because people think they already know it. They know one song. The rest still has teeth.",
      },
      {
        type: "p",
        text: "Play it when the week has been ridiculous. Yell the words. That is a valid form of criticism, and it is cheaper than a comments section. The single is the decoy. The rest of the record still has teeth.",
      },
    ],
  },
  {
    slug: "rat-saw-god",
    title: "Rat Saw God and the Case for the Long Song",
    dek: "Wednesday let “Bull Believer” run past eight minutes. Stay. The skip button can wait in the car.",
    category: "review",
    date: "2026-11-22",
    artist: "Wednesday",
    work: "Rat Saw God",
    tags: ["Wednesday", "2023", "Karly Hartzman", "Long song"],
    rating: { verdict: "NO SKIPS", skips: "0 SKIPS" },
    media: {
      kind: "track",
      title: "Bull Believer",
      spotifyId: "47fRWtsk10BVyogmVjecRe",
      appleKind: "song",
      appleId: "1660028580",
      appleSlug: "bull-believer",
    },
    blocks: [
      {
        type: "p",
        text: "“Bull Believer” is eight and a half minutes, and I can already hear the skip-button coalition warming up. Stay. Wednesday make country-noise-rock that feels like a parking lot at 1 a.m. with the details still in focus: the specific town, the specific damage, Karly Hartzman’s voice going from a speak-sing to a flare. Rat Saw God is the album. “Bull Believer” is the song that proves they trust you with a long one.",
      },
      {
        type: "quote",
        text: "Stay for the part where the joke stops being the point.",
      },
      {
        type: "p",
        text: "I like a two-minute Sleater-Kinney song as much as anyone. I also like a band that lets a riff get ugly and then uglier and then, somehow, melodic again. That’s the current lane I want to keep up with. Not a mood. A place. You can hear asphalt on this record. You can hear the radio from another car.",
      },
      {
        type: "p",
        text: "If you clicked because the title sounds like a joke, good. Stay for the part where the joke stops being the point. Then put Waxahatchee on after, so the night has somewhere to land. The long one stays. People need the instruction.",
      },
    ],
  },
  {
    slug: "album-openers",
    title: "Album Openers That Grab Your Collar",
    dek: "A good first song is a thesis with a pulse. Here are five, and a poll if you disagree.",
    category: "opinion",
    date: "2026-11-18",
    artist: "Various artists",
    work: "Track one, side one",
    tags: ["Openers", "Opinion", "Poll bait", "Track one"],
    rating: { verdict: "WORTH A SPIN", skips: null },
    blocks: [
      {
        type: "p",
        text: "A good opener is a thesis with a pulse. It does not warm up. It does not clear its throat. It tells you what kind of attention the next forty minutes expects. I have a short list I will defend in a poll and also in a kitchen, which is the more serious venue.",
      },
      {
        type: "p",
        text: "Sleater-Kinney start Dig Me Out by kicking the door. Fiona Apple starts Fetch the Bolt Cutters already mid-sentence, which is its own kind of grab. Talking Heads open Speaking in Tongues with “Burning Down the House,” a song that has never once eased into a room. Modest Mouse open The Moon & Antarctica with “3rd Planet,” quiet and enormous. Deerhunter open Halcyon Digest with “Earthquake,” a low light and a warning. None of these are waiting to see if you’re in the mood. The mood is theirs to make.",
      },
      {
        type: "quote",
        text: "A good opener is a thesis with a pulse.",
      },
      {
        type: "p",
        text: "The poll is live. Vote, then come back and tell me I forgot your favorite, which I might have, because a blog that can’t be argued with is a brochure. I did not revive a brochure.",
      },
    ],
  },
  {
    slug: "why-the-blog-came-back",
    title: "Why the Blog Came Back",
    dek: "From The Shizz w/ MMbizz, 2009–2013, to this. Same job. Louder type. The opinions did not calm down.",
    category: "essays",
    date: "2026-11-12",
    artist: "Melissa",
    work: "Words and Guitar",
    tags: ["Essay", "The Shizz", "2009", "2026"],
    rating: { verdict: "ON REPEAT", skips: null },
    blocks: [
      {
        type: "p",
        text: "From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. It was conversational on purpose. Song of the Day, album reviews, track reviews, year-end lists, polls, and an essay when I needed to explain myself. The voice was sharp, it was funny, and it refused the pretension that makes people talk about records like they’re applying for a grant. I stopped. People do. The records did not stop being good.",
      },
      {
        type: "p",
        text: "Words and Guitar is the 2026 revival. Same job, better type, no custom domain yet, which feels correct for a zine. I still want to tell you what I played and whether it was worth the time. Indie, alt, and classic rock belong in the same conversation when the songs earn it. Sleater-Kinney, Tegan and Sara, Fiona Apple, Deerhunter, Talking Heads, Guster, Modest Mouse, and whoever is making the good noisy record this year. That’s the beat.",
      },
      {
        type: "quote",
        text: "The opinions did not calm down.",
      },
      {
        type: "p",
        text: "If you’re new: start with today’s song, vote in a poll, and argue. If you were here when the blog was a slightly chaotic page and a lot of opinions, welcome back. The comments box is a poll now. The opinions did not calm down.",
      },
    ],
  },
];

const SONGS: Song[] = [
  {
    title: "Amsterdam",
    artist: "Guster",
    album: "Keep It Together",
    year: "2003",
    tags: ["Guster", "Harmony", "No apology"],
    commentary: [
      "A chorus that arrives because somebody built it, not because a meeting got nervous. “Amsterdam” is the song I play when a person winces at the name Guster. The wince does not survive the second chorus.",
      "Keep It Together is full of this kind of craft: harmony stacked like it matters, momentum that doesn’t apologize for being pleasant. Pleasant is not the same thing as empty. File this under defense, and also under songs that make a Tuesday feel drafted.",
    ],
    media: {
      kind: "track",
      title: "Amsterdam",
      spotifyId: "3fv9cBtpMOaFaIAO4uVRBV",
      appleKind: "song",
      appleId: "1607652668",
      appleSlug: "amsterdam",
    },
  },
  {
    title: "This Must Be the Place (Naive Melody)",
    artist: "Talking Heads",
    album: "Speaking in Tongues",
    year: "1983",
    tags: ["Talking Heads", "Classic", "Home"],
    commentary: [
      "The melody calls itself naive and then invents a whole idea of home. David Byrne sounds tender without becoming vague. The groove is a kitchen that decided to be a dance floor for four minutes and fifty-five seconds.",
      "I will not call this a vibe. It’s a song with a job: change the temperature of the room. It still does that. If your “classic rock” folder is only guitars that sound like a driveway, make room.",
    ],
    media: {
      kind: "track",
      title: "This Must Be the Place (Naive Melody)",
      spotifyId: "5FAN3M34V4lID5m39SIYDZ",
      appleKind: "song",
      appleId: "20833681",
      appleSlug: "this-must-be-the-place",
    },
  },
  {
    title: "Helicopter",
    artist: "Deerhunter",
    album: "Halcyon Digest",
    year: "2010",
    tags: ["Deerhunter", "Haze", "Rewind it"],
    commentary: [
      "Beautiful, uneasy, and a terrible choice if you wanted background music for email. “Helicopter” is the Halcyon Digest song I rewind in the car and then pretend I didn’t, as if the stereo has feelings.",
      "Deerhunter get filed under atmosphere, which is half right. The other half is a melody you can hum in a grocery store while feeling only the correct amount of haunted. That balance is the whole record.",
    ],
    media: {
      kind: "track",
      title: "Helicopter",
      spotifyId: "1hqOqF2CFZoKri1bpqGT1U",
      appleKind: "song",
      appleId: "1544226831",
      appleSlug: "helicopter",
    },
  },
  {
    title: "Walking with a Ghost",
    artist: "Tegan and Sara",
    album: "So Jealous",
    year: "2004",
    tags: ["Tegan and Sara", "Hook", "Two minutes"],
    commentary: [
      "Two and a half minutes, a hook that will not leave, and a title that does exactly what it says. “Walking with a Ghost” is the Tegan and Sara song I use as a doorway. If you like this, The Con is the house.",
      "The Shizz years were full of songs like this: short, sharp, emotionally specific, zero interest in sounding bored. Bored was the pose. This is the antidote, and it still fits on a commute.",
    ],
    media: {
      kind: "track",
      title: "Walking with a Ghost",
      spotifyId: "3aSjlsHzj8jaMt4iqGmkEw",
      appleKind: "song",
      appleId: "1111762192",
      appleSlug: "walking-with-a-ghost",
    },
  },
  {
    title: "I Want You To Love Me",
    artist: "Fiona Apple",
    album: "Fetch the Bolt Cutters",
    year: "2020",
    tags: ["Fiona Apple", "Opener", "Piano"],
    commentary: [
      "The song starts mid-thought, which is rude and correct. Fiona Apple does not warm the room up for you. She assumes you can hang, and then she makes hanging feel like the privilege it is.",
      "I keep this as a Song of the Day whenever the site needs a reminder that “experimental” and “a tune” are allowed to share a kitchen. The dogs are in the other songs. This one is the thesis, already in progress.",
    ],
    media: {
      kind: "track",
      title: "I Want You To Love Me",
      spotifyId: "73SBAGI4fPFm4VkB3NjXq8",
      appleKind: "song",
      appleId: "1507811644",
      appleSlug: "i-want-you-to-love-me",
    },
  },
  {
    title: "Words and Guitar",
    artist: "Sleater-Kinney",
    album: "Dig Me Out",
    year: "1997",
    tags: ["Sleater-Kinney", "Namesake", "Play loud"],
    commentary: [
      "This is the whole blog in two minutes and twenty-one seconds. Corin Tucker aims at the back wall, Carrie Brownstein answers from the side, and the chorus is not a metaphor I am willing to get cute about. Words. And guitar. That’s the job.",
      "I kept a blog called The Shizz w/ MMbizz from 2009 to 2013, and I brought the habit back without the pretension that flattened a lot of music writing. If a song makes you sit up, write it down. Today’s song is why the site has this name. Play it loud enough to scuff the table.",
    ],
    media: {
      kind: "track",
      title: "Words and Guitar",
      spotifyId: "7b6wCOUbe9nugBfiTrekTH",
      appleKind: "song",
      appleId: "906136618",
      appleSlug: "words-and-guitar",
    },
  },
  {
    title: "Right Back to It",
    artist: "Waxahatchee",
    album: "Tigers Blood",
    year: "2024",
    tags: ["Waxahatchee", "MJ Lenderman", "Current"],
    commentary: [
      "The current song I trust. Katie Crutchfield writes like the parking-lot conversation after the show, and MJ Lenderman’s harmony shows up like he was invited, because he was. Nothing here is trying to go viral. It’s trying to be true, which ages better.",
      "If the rest of today’s internet is shouting, this is the record that talks at a human volume and still gets the last word. Start with this one. The album can have your evening.",
    ],
    media: {
      kind: "track",
      title: "Right Back to It",
      spotifyId: "0W91suREEhlmcBriVOKbmb",
      appleKind: "song",
      appleId: "1721222337",
      appleSlug: "right-back-to-it",
    },
  },
  {
    title: "Float On",
    artist: "Modest Mouse",
    album: "Good News for People Who Love Bad News",
    year: "2004",
    tags: ["Modest Mouse", "Chorus", "Car"],
    commentary: [
      "Yes, the one everybody knows. Knowing it is not the same as hearing it on purpose. “Float On” is a chorus that admits the week and then refuses to sit in it. Isaac Brock sounds rattled and funny, which is a complete personality.",
      "The album around it is weirder than the single’s reputation. Come for the yell-along, stay for the teeth. There is a review on the site if you want the longer argument, and a poll if you think a different opener should have won the morning.",
    ],
    media: {
      kind: "track",
      title: "Float On",
      spotifyId: "48wJz7kzwo65LtHcrNHzvo",
      appleKind: "song",
      appleId: "201257515",
      appleSlug: "float-on",
    },
  },
];

export type PresentedSong = Song & {
  iso: string;
  spotify: ServiceLink;
  apple: ServiceLink;
};

export function songOnDay(day = utcDayNumber()) {
  const song = SONGS[((day % SONGS.length) + SONGS.length) % SONGS.length];
  const links = mediaLinks(song.media);
  const presented: PresentedSong = {
    ...song,
    iso: isoFromDayNumber(day),
    spotify: links.spotify,
    apple: links.apple,
  };
  return presented;
}

export function recentSongs(count = 8, day = utcDayNumber()) {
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

export type TrackNote = { artist: string; title: string; note: string };

export type PlaylistSide = {
  credit: string;
  kind: "track" | "album" | "playlist";
  spotifyId?: string;
  appleKind?: "song" | "album" | "playlist";
  appleId?: string;
  appleSlug?: string;
  media?: Media;
  tracks: TrackNote[];
  footnote: string;
};

export type Playlist = {
  id: string;
  kicker: string;
  title: string;
  dek: string;
  spotify: PlaylistSide;
  apple: PlaylistSide;
};

export const PLAYLISTS: Playlist[] = [
  {
    id: "dig-me-out",
    kicker: "The record is the playlist",
    title: "Dig Me Out, Front to Back",
    dek: "If I could only hand you one stack, it would be this album. Same sequence on Spotify and Apple Music. The notes are mine. The order is theirs, and it’s the right order.",
    spotify: {
      credit: "Spotify · Dig Me Out (Remastered)",
      kind: "album",
      media: {
        kind: "album",
        title: "Dig Me Out (Remastered)",
        spotifyId: "3tshnNFNhHrO6NUQ0BHw42",
        appleKind: "album",
        appleId: "906136610",
        appleSlug: "dig-me-out-2014-remastered-version",
      },
      tracks: [
        { artist: "Sleater-Kinney", title: "Dig Me Out", note: "The door. Kick it." },
        { artist: "Sleater-Kinney", title: "One More Hour", note: "A riff as a position." },
        { artist: "Sleater-Kinney", title: "Turn It On", note: "Hook, no small talk." },
        { artist: "Sleater-Kinney", title: "The Drama You've Been Craving", note: "Title keeps its promise." },
        { artist: "Sleater-Kinney", title: "Heart Factory", note: "Sharp about the soft-focus lie." },
        { artist: "Sleater-Kinney", title: "Words and Guitar", note: "The site’s whole job." },
        { artist: "Sleater-Kinney", title: "It's Enough", note: "Short and not sorry." },
        { artist: "Sleater-Kinney", title: "Little Babies", note: "Funny and furious, both." },
      ],
      footnote: "First eight of thirteen. The player has the rest, including “Jenny,” which you should not skip just because you’re late.",
    },
    apple: {
      credit: "Apple Music · Dig Me Out (2014 Remaster)",
      kind: "album",
      media: {
        kind: "album",
        title: "Dig Me Out (2014 Remaster)",
        spotifyId: "3tshnNFNhHrO6NUQ0BHw42",
        appleKind: "album",
        appleId: "906136610",
        appleSlug: "dig-me-out-2014-remastered-version",
      },
      tracks: [
        { artist: "Sleater-Kinney", title: "Dig Me Out", note: "The door. Kick it." },
        { artist: "Sleater-Kinney", title: "One More Hour", note: "A riff as a position." },
        { artist: "Sleater-Kinney", title: "Turn It On", note: "Hook, no small talk." },
        { artist: "Sleater-Kinney", title: "The Drama You've Been Craving", note: "Title keeps its promise." },
        { artist: "Sleater-Kinney", title: "Heart Factory", note: "Sharp about the soft-focus lie." },
        { artist: "Sleater-Kinney", title: "Words and Guitar", note: "The site’s whole job." },
        { artist: "Sleater-Kinney", title: "It's Enough", note: "Short and not sorry." },
        { artist: "Sleater-Kinney", title: "Little Babies", note: "Funny and furious, both." },
      ],
      footnote: "Same album, Apple’s 2014 remaster. Preview listeners get a clip. The sequence does not change.",
    },
  },
  {
    id: "sleaze-drawer",
    kicker: "Public stack · 2002–2008",
    title: "This Was Indie Sleaze",
    dek: "Matthew Perpetua’s public playlist, the historically fussy one, which is the compliment. Spotify plays that list. Apple Music, on the toggle, is a different public stack in the same loud neighborhood. The notes change with the player so I’m not pretending they’re the same xerox.",
    spotify: {
      credit: "Spotify · This Was Indie Sleaze 2002–2008, by Matthew Perpetua",
      kind: "playlist",
      media: {
        kind: "playlist",
        title: "This Was Indie Sleaze 2002–2008",
        spotifyId: "5W7FBFZhnPPD6V8PSS79Lh",
        appleKind: "playlist",
        appleId: "pl.15715388d59545aca206a966842392df",
        appleSlug: "indie-rock-essentials",
      },
      tracks: [
        { artist: "The Rapture", title: "Whoo! Alright - Yeah...Uh Huh.", note: "The room starts here." },
        { artist: "CSS", title: "Let's Make Love and Listen to Death From Above", note: "The title is the dress code." },
        { artist: "The Kills", title: "Sour Cherry", note: "Cool, but with a pulse." },
        { artist: "Peaches", title: "Boys Wanna Be Her", note: "No, you keep up." },
        { artist: "Scissor Sisters", title: "Tits On The Radio", note: "Pop that knows it’s in a club." },
        { artist: "Gossip", title: "Standing in the Way of Control", note: "Beth Ditto, full volume, correct." },
        { artist: "Death From Above 1979", title: "Sexy Results", note: "Bass as a personality." },
        { artist: "Wolfmother", title: "Woman (MSTRKRFT Remix)", note: "The remix is the point." },
      ],
      footnote: "Opening eight of Matthew Perpetua’s playlist. The player is the source of truth after that. It’s long. Pack a water.",
    },
    apple: {
      credit: "Apple Music Rock · Indie Rock Essentials",
      kind: "playlist",
      media: {
        kind: "playlist",
        title: "Indie Rock Essentials",
        spotifyId: "5W7FBFZhnPPD6V8PSS79Lh",
        appleKind: "playlist",
        appleId: "pl.15715388d59545aca206a966842392df",
        appleSlug: "indie-rock-essentials",
      },
      tracks: [
        { artist: "Featured", title: "The Breeders", note: "Named on Apple’s own marquee, not a guessed track order." },
        { artist: "Featured", title: "The Flaming Lips", note: "A long public stack. Press play and wander." },
        { artist: "Featured", title: "Nirvana", note: "You knew they’d be in the room." },
        { artist: "Featured", title: "Dinosaur Jr.", note: "Volume as a family value." },
        { artist: "Featured", title: "Pavement", note: "Slack that is actually tight." },
        { artist: "Featured", title: "Interpol", note: "Suits, bass, night bus." },
        { artist: "Featured", title: "Sonic Youth", note: "The hallway this site walks down." },
        { artist: "Featured", title: "TV on the Radio", note: "Leave this tab open and argue later." },
      ],
      footnote: "I am not retyping Apple’s sequence and calling it scripture. These are artists they put on the cover of the playlist. The embed is the list.",
    },
  },
  {
    id: "call-the-doctor",
    kicker: "Guitars, bulletin board",
    title: "Call the Doctor",
    dek: "A public 90s pile on Spotify that actually includes Sleater-Kinney, and Apple Music’s Sleater-Kinney Essentials on the other toggle. Two drawers. One mood: somebody meant the vocal.",
    spotify: {
      credit: "Spotify · 90s Female Fronted Alt Rock… by moo.adams",
      kind: "playlist",
      media: {
        kind: "playlist",
        title: "90s Female Fronted Alt Rock and the rest of the bulletin board",
        spotifyId: "1ChaVrWIK5Nv5WAE3Zoowi",
        appleKind: "playlist",
        appleId: "pl.2c686a1a46d74c488672a8b401ae8d70",
        appleSlug: "sleater-kinney-essentials",
      },
      tracks: [
        { artist: "Garbage", title: "Vow", note: "Opens like a fuse." },
        { artist: "L7", title: "Wargasm", note: "No, softer is not available." },
        { artist: "PJ Harvey", title: "Sheela-Na-Gig", note: "The standard, still." },
        { artist: "Sleater-Kinney", title: "Call the Doctor", note: "There it is. The title of the stack." },
        { artist: "Portishead", title: "Wandering Star", note: "A left turn that earns it." },
        { artist: "The Cardigans", title: "Erase / Rewind", note: "Pop with a raised eyebrow." },
        { artist: "Daisy Chainsaw", title: "I Feel Insane", note: "Deep cut energy. Good." },
        { artist: "The Breeders", title: "No Aloha", note: "Last Splash, still sticky." },
      ],
      footnote: "Opening eight of a very long public playlist. I did not pretend to curate all 691 songs. I did press play, and I trust the top of it.",
    },
    apple: {
      credit: "Apple Music Indie · Sleater-Kinney Essentials",
      kind: "playlist",
      media: {
        kind: "playlist",
        title: "Sleater-Kinney Essentials",
        spotifyId: "1ChaVrWIK5Nv5WAE3Zoowi",
        appleKind: "playlist",
        appleId: "pl.2c686a1a46d74c488672a8b401ae8d70",
        appleSlug: "sleater-kinney-essentials",
      },
      tracks: [
        { artist: "Sleater-Kinney", title: "Words and Guitar", note: "My sequence, not Apple’s. Start here anyway." },
        { artist: "Sleater-Kinney", title: "Dig Me Out", note: "If the essentials miss the door-kick, complain." },
        { artist: "Sleater-Kinney", title: "One More Hour", note: "The riff I measure other riffs against." },
        { artist: "Sleater-Kinney", title: "Call the Doctor", note: "Earlier, wiry, necessary." },
        { artist: "Sleater-Kinney", title: "I Wanna Be Your Joey Ramone", note: "A thesis in a leather jacket." },
        { artist: "Sleater-Kinney", title: "Modern Girl", note: "The one that wandered into the car radios." },
        { artist: "Sleater-Kinney", title: "Jumpers", note: "The one you don’t talk through." },
        { artist: "Sleater-Kinney", title: "Entertain", note: "The Woods, volume up, neighbors alerted." },
      ],
      footnote: "Apple Music Indie built a 28-song essentials list. These eight are my margin notes, the songs I want in a first sitting. The player is their playlist. If the orders disagree, believe the player and argue with me later.",
    },
  },
];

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
    id: "sleaze-throwback",
    kicker: "Throwback jar",
    question: "Which indie-sleaze record still works on a sober morning?",
    dek: "Flash photos optional. The songs are not. One vote per browser. You can move it.",
    options: [
      { id: "fever", label: "Yeah Yeah Yeahs — Fever to Tell", detail: "Maps is the soft one. The rest bites." },
      { id: "silver", label: "LCD Soundsystem — Sound of Silver", detail: "All My Friends, and a dance floor with a memory." },
      { id: "oracular", label: "MGMT — Oracular Spectacular", detail: "The one that escaped the blog and lived in cars." },
      { id: "kala", label: "M.I.A. — Kala", detail: "Paper planes, sure. Also a whole argument." },
      { id: "crystals", label: "Crystal Castles — Crystal Castles", detail: "Blown-out on purpose. Bring earplugs and a stance." },
    ],
  },
  {
    id: "album-openers",
    kicker: "Track one",
    question: "Best album opener in this house?",
    dek: "A thesis with a pulse. Vote for the song that grabs the collar and keeps it.",
    options: [
      { id: "dig", label: "Sleater-Kinney — “Dig Me Out”", detail: "The door does not survive track one." },
      { id: "bolt", label: "Fiona Apple — “I Want You To Love Me”", detail: "Already mid-sentence. Keep up." },
      { id: "burning", label: "Talking Heads — “Burning Down the House”", detail: "Speaking in Tongues starts at a sprint." },
      { id: "planet", label: "Modest Mouse — “3rd Planet”", detail: "Quiet, enormous, The Moon & Antarctica." },
      { id: "quake", label: "Deerhunter — “Earthquake”", detail: "Halcyon Digest, low light, no throat-clearing." },
    ],
  },
  {
    id: "next-playlist",
    kicker: "You pick, I stack",
    question: "What should the next playlist actually be?",
    dek: "I will build the next stack from the winner. Vote like you have to hear it on a long drive.",
    options: [
      { id: "rain", label: "Rain on the bus window", detail: "Indie that looks outside on purpose." },
      { id: "twins", label: "Twin guitars, no apologies", detail: "Sleater-Kinney’s children and their cousins." },
      { id: "dare", label: "Songs that sound like a dare", detail: "If you turn it down, you lost." },
      { id: "blogroll", label: "2009 blogroll, deep cuts only", detail: "The Shizz years, minus the obvious singles." },
      { id: "yell", label: "Yell-singing in the kitchen", detail: "Choruses you can do while the pasta boils." },
    ],
  },
];

export const YEAR_SO_FAR: { artist: string; title: string; note: string; href: string }[] = [
  { artist: "Sleater-Kinney", title: "Words and Guitar", note: "Still the assignment.", href: "/song-of-the-day" },
  { artist: "Fiona Apple", title: "I Want You To Love Me", note: "The opener with the door off.", href: "/reviews/fetch-the-bolt-cutters" },
  { artist: "Waxahatchee", title: "Right Back to It", note: "The current one I trust.", href: "/reviews/right-back-to-it" },
  { artist: "Deerhunter", title: "Helicopter", note: "Correct amount of haunted.", href: "/reviews/halcyon-digest" },
  { artist: "Guster", title: "Amsterdam", note: "No apology, no wince.", href: "/reviews/stop-apologizing-for-guster" },
  { artist: "Wednesday", title: "Bull Believer", note: "Stay for the long one.", href: "/reviews/rat-saw-god" },
];

export const BANDS = [
  "Sleater-Kinney",
  "Tegan and Sara",
  "Fiona Apple",
  "Deerhunter",
  "Talking Heads",
  "Guster",
  "Modest Mouse",
  "Waxahatchee",
  "Wednesday",
  "Yeah Yeah Yeahs",
  "Big Thief",
  "Alvvays",
];
