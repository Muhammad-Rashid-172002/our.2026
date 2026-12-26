/**
 * ============================================================
 *  OUR 2026 — A YEAR OF US
 *  ✏️  THIS IS THE ONLY FILE YOU NEED TO EDIT TO PERSONALIZE.
 * ============================================================
 *
 *  • Every text on the website lives here.
 *  • Photos live in /public/images/... — put your real photo there and
 *    write its path below (paths start with "/images/...").
 *  • width/height only need the photo's rough proportions
 *    (e.g. portrait 4:5 → 1200×1500). The real photo's shape is always kept.
 *  • Anything written as [PLACEHOLDER] is a reminder to replace it.
 */

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Memory = {
  id: string;
  date: string; // free text, e.g. "14 February 2026"
  title: string;
  caption: string; // short line shown on the card
  story?: string; // optional longer text shown when opened
  photo: Photo;
};

export type GalleryItem = Photo & {
  id: string;
  caption: string;
  date?: string;
  category: string;
};

export type Reason = {
  title: string;
  message: string;
  photo?: Photo; // optional
};

const portrait = (src: string, alt: string): Photo => ({ src, alt, width: 960, height: 1200 });
const landscape = (src: string, alt: string): Photo => ({ src, alt, width: 1350, height: 900 });

export const loveStory = {
  names: {
    me: "Rashid",
    wife: "Sabawoon",
  },

  site: {
    title: "Our 2026 — A Year of Us ❤️",
    subtitle: "Every moment with you became a memory worth keeping forever.",
  },

  // ✏️ Texts on the login page. (The username/password live in src/content/login.ts)
  login: {
    eyebrow: "A private world for two",
    title: "Only For You",
    subtitle: "This little universe was made for one heart only. Whisper our secret to enter.",
    usernameLabel: "Your name",
    passwordLabel: "Our secret",
    button: "Open Our World ❤️",
    hint: "Hint: our secret is your own beautiful name ♥",
    error: "Hmm… that's not our secret, my love. Try again ♥",
    welcome: "Welcome home, my love…",
  },

  intro: {
    greeting: "To My Beautiful Wife",
    line: "Before 2026 becomes a memory, I want to show you something special.",
    button: "Enter Our Story ❤️",
    skip: "Skip intro",
  },

  hero: {
    heading: "Our 2026",
    subtitle: "A Year of Us",
    text: "365 days, countless memories, and one love that means everything to me.",
    scrollHint: "Scroll gently",
  },

  timeline: {
    eyebrow: "Chapter One",
    heading: "Our Story",
    intro: "A few of the moments from 2026 that I will carry with me forever.",
    // ✏️ Add a date ("14 February 2026") and a longer `story` to any memory whenever you like.
    memories: [
      {
        id: "m1",
        date: "",
        title: "The Moments That Made Me Smile",
        caption: "Your head on my shoulder — my favourite place for you to be.",
        photo: { src: "/images/memories/us-01.jpg", alt: "Rashid and Sabawoon smiling together in a selfie", width: 1200, height: 1600 },
      },
      {
        id: "m2",
        date: "",
        title: "Our Beautiful Days",
        caption: "That smile of yours lights up every room.",
        photo: { src: "/images/memories/us-02.jpg", alt: "Sabawoon smiling in an embroidered black outfit", width: 901, height: 1600 },
      },
      {
        id: "m3",
        date: "",
        title: "Little Things I Will Never Forget",
        caption: "Even your quiet moments are beautiful to me.",
        photo: { src: "/images/memories/us-03.jpg", alt: "Sabawoon sitting thoughtfully in warm lamplight", width: 900, height: 1600 },
      },
      {
        id: "m4",
        date: "",
        title: "The Days I Felt Lucky to Have You",
        caption: "Every picture with you becomes my favourite picture.",
        photo: { src: "/images/memories/us-04.jpg", alt: "Rashid and Sabawoon close together, smiling", width: 1200, height: 1600 },
      },
      {
        id: "m5",
        date: "",
        title: "My Favorite Memories of 2026",
        caption: "Shy, sweet and completely you.",
        photo: { src: "/images/memories/us-05.jpg", alt: "Sabawoon shyly covering her face beside a motorbike", width: 953, height: 1599 },
      },
      {
        id: "m6",
        date: "",
        title: "You, In Every Colour",
        caption: "Wrapped in red — my favourite colour on you.",
        photo: { src: "/images/memories/us-06.jpg", alt: "Sabawoon in a red scarf", width: 899, height: 1599 },
      },
    ] as Memory[],
  },

  gallery: {
    eyebrow: "Chapter Two",
    heading: "Our Memory Wall",
    intro: "Every photo is a little piece of us.",
    // ✏️ Categories shown as filter buttons. "All" is added automatically.
    categories: ["Us", "Special Moments", "Everyday Joy"],
    photos: [
      { id: "g1", src: "/images/gallery/us-01.jpg", alt: "Rashid and Sabawoon, a selfie together", width: 1200, height: 1600, caption: "Us", category: "Us" },
      { id: "g2", src: "/images/gallery/us-02.jpg", alt: "Sabawoon seated on an ornate sofa", width: 899, height: 1599, caption: "My queen", category: "Special Moments" },
      { id: "g3", src: "/images/gallery/us-03.jpg", alt: "Sabawoon sitting with her face covered by a mask", width: 899, height: 1599, caption: "Sweet & shy", category: "Everyday Joy" },
      { id: "g4", src: "/images/gallery/us-04.jpg", alt: "Rashid and Sabawoon side by side", width: 1200, height: 1600, caption: "Side by side", category: "Us" },
      { id: "g5", src: "/images/gallery/us-05.jpg", alt: "Sabawoon resting her chin on her hand", width: 899, height: 1599, caption: "Lost in thought", category: "Special Moments" },
      { id: "g6", src: "/images/gallery/us-06.jpg", alt: "Sabawoon taking a mirror selfie in a red dress", width: 899, height: 1599, caption: "Mirror moments", category: "Everyday Joy" },
      { id: "g7", src: "/images/gallery/us-07.jpg", alt: "Rashid and Sabawoon smiling together", width: 1200, height: 1600, caption: "My favourite person", category: "Us" },
      { id: "g8", src: "/images/gallery/us-08.jpg", alt: "Sabawoon in green, looking at her phone", width: 900, height: 1600, caption: "Lovely in green", category: "Special Moments" },
      { id: "g9", src: "/images/gallery/us-09.jpg", alt: "Sabawoon in black, chin on her hand", width: 977, height: 1600, caption: "Simply beautiful", category: "Everyday Joy" },
      { id: "g10", src: "/images/gallery/us-10.jpg", alt: "Sabawoon in a black and white outfit with a mask", width: 720, height: 1280, caption: "Those eyes", category: "Everyday Joy" },
      { id: "g11", src: "/images/gallery/us-11.jpg", alt: "Sabawoon taking a mirror selfie in black", width: 768, height: 1364, caption: "Selfie queen", category: "Everyday Joy" },
      { id: "g12", src: "/images/gallery/us-12.jpg", alt: "Sabawoon sitting gracefully on a bench", width: 953, height: 1599, caption: "Graceful, always", category: "Special Moments" },
    ] as GalleryItem[],
  },

  roseGarden: {
    eyebrow: "Chapter Three",
    message: "Every beautiful thing in my life became more beautiful when you became a part of it.",
    button: "One More Beautiful Memory",
    // ✏️ Each click reveals the next message (it loops).
    revealMessages: [
      "Sabawoon, you are the most beautiful thing that ever happened to me.",
      "Every ordinary day turns special the moment you smile.",
      "If I had to choose again, I would choose you — every single time.",
    ],
  },

  reasons: {
    eyebrow: "Chapter Four",
    heading: "Little Things I Love About You",
    intro: "Tap a card to read what's written inside.",
    items: [
      { title: "Your Beautiful Smile", message: "One smile from you and my whole day becomes lighter." },
      { title: "The Way You Make Me Happy", message: "With you, happiness feels easy and real." },
      { title: "Your Kind Heart", message: "Your heart is softer and kinder than you even know." },
      { title: "The Peace I Feel With You", message: "Next to you, everything in my mind becomes calm." },
      { title: "The Little Things Only You Do", message: "Your little habits are my favourite things in the world." },
      { title: "The Way You Make Ordinary Days Special", message: "Any day with you in it is a good day." },
    ] as Reason[],
  },

  letter: {
    eyebrow: "Chapter Five",
    heading: "A Letter For You",
    hint: "Tap the envelope to open it",
    // ✏️ Replace the whole letter with your own words. Blank lines = new paragraph.
    body: `My Love,

As I look back at 2026, I realize that some of my most beautiful memories are the moments I shared with you.

You are a beautiful part of my life, and every moment with you means more than words can express.

I may not always find the perfect words to tell you how much you mean to me, but I hope this little surprise reminds you that you are deeply loved.

As we welcome 2027, I wish for more happiness, more beautiful memories, more laughter, and more moments together.

Whatever the future brings, I hope we keep creating beautiful memories together.

Happy New Year, My Love.`,
    signature: "Forever Yours ❤️",
    voice: {
      // ✏️ BEST: record yourself reading the letter (phone voice memo → mp3),
      // put it in public/audio/ and write its path here, e.g. "/audio/letter-voice.mp3".
      // Leave empty ("") to use the device's most natural built-in voice instead.
      src: "",
      autoplay: true, // start reading as soon as the letter opens
      listen: "Listen to this letter",
      pause: "Pause",
      resume: "Continue",
    },
  },

  future: {
    eyebrow: "Chapter Six",
    heading: "Our Story Is Just Beginning",
    text: "2026 gave us memories. 2027 gives us another beautiful chapter to write together.",
    promises: [
      "More beautiful memories",
      "More laughter",
      "More happiness",
      "More love",
      "More moments together",
    ],
  },

  finale: {
    question: "Are You Ready For One Last Surprise?",
    button: "Yes, My Love ❤️",
    heading: "Happy New Year 2027, My Beautiful Wife ❤️",
    message: `Another year begins, but my favorite part of every year will always be you.

Thank you for being a beautiful part of my life.

Here's to our memories, our love, and all the beautiful moments waiting for us.

I love you. Today, tomorrow, and every day after that.`,
    // ✏️ Your favourite photo of the two of you.
    photo: { src: "/images/couple/rashid-sabawoon.jpg", alt: "Rashid and Sabawoon together in front of snowy mountains", width: 1086, height: 1448 },
    replay: "Watch the fireworks again",
  },

  music: {
    // ✏️ Replace with any song you have the right to use (mp3 works everywhere).
    src: "/audio/our-song.mp3",
    title: "Our Song",
    volume: 0.55,
    sfx: {
      envelope: "/audio/envelope-open.mp3",
      chime: "/audio/chime.mp3",
    },
  },
} as const;

export type LoveStory = typeof loveStory;
