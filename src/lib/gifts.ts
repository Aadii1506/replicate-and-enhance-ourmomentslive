export type OccasionId =
  | "birthday"
  | "best-friend"
  | "girlfriend"
  | "boyfriend"
  | "anniversary"
  | "proposal"
  | "apology"
  | "puzzle"
  | "family"
  | "thank-you";

export type GiftScene = "birthday" | "museum" | "proposal" | "apology" | "puzzle";

export type ThemeId = "rose" | "gold" | "midnight" | "sky" | "sage" | "lilac";

export interface GiftPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  story: string;
}

export interface GiftContent {
  photos: GiftPhoto[];
  memories: MemoryItem[];
  reasons: string[];
  promises: string[];
  letterTitle: string;
  letterBody: string;
  voiceNoteUrl?: string;
  songUrl?: string;
  sealEmoji: string;
  question: string;
  yesLabel: string;
  noLabel: string;
  coverMessage: string;
  specialDate?: string;
  puzzlePhotoId?: string;
  futureNote?: string;
}

export interface GiftRecord {
  id: string;
  slug: string;
  occasion: OccasionId;
  recipientName: string;
  senderName: string;
  headline: string;
  theme: ThemeId;
  isPublished: boolean;
  accessCode: string | null;
  unlockAt: string | null;
  views: number;
  content: GiftContent;
  createdAt: string;
  updatedAt: string;
}

export interface OccasionMeta {
  id: OccasionId;
  label: string;
  eyebrow: string;
  shortDescription: string;
  image: string;
  scene: GiftScene;
  badge?: string;
  sampleRecipient: string;
  sampleSender: string;
  sampleHeadline: string;
  experiences: string[];
}

export const OCCASIONS: OccasionMeta[] = [
  {
    id: "birthday",
    label: "Birthday",
    eyebrow: "Make a wish",
    shortDescription: "A ribbon to unwrap, candles to blow out, balloons to pop, and a letter to keep.",
    image: "/images/birthday-editorial.png",
    scene: "birthday",
    badge: "Most loved",
    sampleRecipient: "Ananya",
    sampleSender: "Rahul",
    sampleHeadline: "It's officially your day",
    experiences: ["Interactive candle cake", "Pop-the-balloon reasons", "Fairy-light photo wall", "Wax-sealed letter"],
  },
  {
    id: "best-friend",
    label: "Best Friend",
    eyebrow: "The museum of us",
    shortDescription: "Knock three times to enter a private museum of inside jokes, memories, and secrets.",
    image: "/images/bestfriend-editorial.png",
    scene: "museum",
    badge: "Fan favorite",
    sampleRecipient: "Maya",
    sampleSender: "Zoya",
    sampleHeadline: "The Museum of Us",
    experiences: ["Knock-to-enter doors", "Friendship memory rooms", "Secret note wall", "Keepsake card"],
  },
  {
    id: "girlfriend",
    label: "Girlfriend / Wife",
    eyebrow: "A little universe for two",
    shortDescription: "Ten intimate rooms of your favorite moments, little reasons, promises, and your voice.",
    image: "/images/romance-editorial.png",
    scene: "museum",
    sampleRecipient: "Ava",
    sampleSender: "Noah",
    sampleHeadline: "Every room leads back to you",
    experiences: ["Days-together counter", "Room-by-room story", "Voice note envelope", "Promise vault"],
  },
  {
    id: "boyfriend",
    label: "Boyfriend / Husband",
    eyebrow: "Made just for him",
    shortDescription: "A personal interactive keepsake with your photos, favorite memories, and an honest letter.",
    image: "/images/romance-editorial.png",
    scene: "museum",
    sampleRecipient: "Leo",
    sampleSender: "Mia",
    sampleHeadline: "My favorite person, in every chapter",
    experiences: ["Story timeline", "Photo gallery wall", "Reason cards", "Sealed love letter"],
  },
  {
    id: "anniversary",
    label: "Anniversary",
    eyebrow: "Forever, measured",
    shortDescription: "A live counter of every day together, a golden memory timeline, and a toast to you two.",
    image: "/images/anniversary-editorial.png",
    scene: "museum",
    badge: "Live counter",
    sampleRecipient: "Sophia",
    sampleSender: "Arjun",
    sampleHeadline: "Every second with you counts",
    experiences: ["Live love counter", "Golden milestones", "Interactive toast", "Next-year note"],
  },
  {
    id: "proposal",
    label: "Proposal",
    eyebrow: "The big question",
    shortDescription: "A starlit reveal, your story, a virtual ring box, and one unforgettable question.",
    image: "/images/proposal-editorial.png",
    scene: "proposal",
    badge: "Big moment",
    sampleRecipient: "Emma",
    sampleSender: "Liam",
    sampleHeadline: "Will you make every day mine?",
    experiences: ["Starlit ring reveal", "Interactive yes moment", "Photo memories", "Confetti celebration"],
  },
  {
    id: "apology",
    label: "Apology",
    eyebrow: "From the heart",
    shortDescription: "Mend a broken heart piece by piece, say sorry in your own words, and make a promise.",
    image: "/images/apology-editorial.png",
    scene: "apology",
    sampleRecipient: "Nina",
    sampleSender: "Kabir",
    sampleHeadline: "I'm sorry, truly",
    experiences: ["Mend-the-heart ritual", "Genuine apology letter", "Real promises", "Forgiveness moment"],
  },
  {
    id: "puzzle",
    label: "Photo Puzzle",
    eyebrow: "Piece by piece",
    shortDescription: "Your favorite photo becomes a playful 9-piece puzzle that unlocks a hidden message.",
    image: "/images/puzzle-editorial.png",
    scene: "puzzle",
    sampleRecipient: "Riya",
    sampleSender: "Sam",
    sampleHeadline: "Put the pieces together",
    experiences: ["3×3 sliding photo puzzle", "Hint & skip options", "Hidden love note", "Photo keepsakes"],
  },
  {
    id: "family",
    label: "Family",
    eyebrow: "Home is people",
    shortDescription: "A warm digital scrapbook for parents, siblings, grandparents, or chosen family.",
    image: "/images/family-editorial.png",
    scene: "museum",
    sampleRecipient: "Mom",
    sampleSender: "Aarav",
    sampleHeadline: "A home full of little moments",
    experiences: ["Family memory rooms", "Gratitude notes", "Photo heirloom", "Family guestbook"],
  },
  {
    id: "thank-you",
    label: "Thank You",
    eyebrow: "Gratitude, wrapped",
    shortDescription: "For mentors, teachers, neighbors, or anyone who made a difference in your life.",
    image: "/images/family-editorial.png",
    scene: "museum",
    sampleRecipient: "Ms. Clara",
    sampleSender: "Daniel",
    sampleHeadline: "Thank you for being you",
    experiences: ["Gratitude museum", "Impact timeline", "Personal letter", "Shareable keepsake"],
  },
];

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  bg: string;
  surface: string;
  elevated: string;
  ink: string;
  muted: string;
  accent: string;
  accentDark: string;
  border: string;
  glow: string;
  isDark?: boolean;
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  rose: {
    id: "rose", label: "Blush & Burgundy", bg: "#FBF4F1", surface: "#FFFDFB", elevated: "#F8E8E7",
    ink: "#311C24", muted: "#7B626A", accent: "#C74D6B", accentDark: "#862C48", border: "#EAD4D4", glow: "rgba(199, 77, 107, 0.16)",
  },
  gold: {
    id: "gold", label: "Champagne Gold", bg: "#FAF6EB", surface: "#FFFDF8", elevated: "#F3E9D3",
    ink: "#34281A", muted: "#7C6A54", accent: "#B0803D", accentDark: "#785322", border: "#E8D8B8", glow: "rgba(176, 128, 61, 0.18)",
  },
  midnight: {
    id: "midnight", label: "Starlit Plum", bg: "#1C1425", surface: "#2A1F36", elevated: "#392847",
    ink: "#FDF4F1", muted: "#C9B8CE", accent: "#F39BB3", accentDark: "#E47398", border: "#503C5F", glow: "rgba(243, 155, 179, 0.22)", isDark: true,
  },
  sky: {
    id: "sky", label: "Cloud Blue", bg: "#F1F6FB", surface: "#FFFFFF", elevated: "#E1ECF7",
    ink: "#1C3247", muted: "#60778D", accent: "#487EB3", accentDark: "#295782", border: "#CEDFEF", glow: "rgba(72, 126, 179, 0.16)",
  },
  sage: {
    id: "sage", label: "Garden Sage", bg: "#F2F5EF", surface: "#FDFEFB", elevated: "#E2EBDD",
    ink: "#253627", muted: "#627664", accent: "#5B8762", accentDark: "#355B3A", border: "#CFDEC9", glow: "rgba(91, 135, 98, 0.16)",
  },
  lilac: {
    id: "lilac", label: "Lavender Mist", bg: "#F5F1FA", surface: "#FFFDFF", elevated: "#E9DFF4",
    ink: "#2F2240", muted: "#77658A", accent: "#855EB0", accentDark: "#5D3C85", border: "#DACCEB", glow: "rgba(133, 94, 176, 0.16)",
  },
};

export function getOccasion(id: string): OccasionMeta {
  return OCCASIONS.find((item) => item.id === id) ?? OCCASIONS[0];
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36).slice(-4)}`;
}

export function buildDefaultContent(
  occasion: OccasionId,
  recipient = "someone special",
  sender = "someone who adores you",
  custom?: Partial<GiftContent>
): GiftContent {
  const base: Record<OccasionId, Omit<GiftContent, "photos">> = {
    birthday: {
      memories: [
        { id: uid("mem"), title: "The day we met", date: "A moment to remember", story: `I still remember the exact feeling of meeting you, ${recipient}. Somehow the world got a little brighter that day.` },
        { id: uid("mem"), title: "Our favorite chaos", date: "One of many good days", story: "The laughs that hurt our stomachs, the spontaneous plans, and all the tiny moments I never want to forget." },
        { id: uid("mem"), title: "Here's to your next chapter", date: "Today & always", story: "I hope this new year brings you the kind of joy that sneaks up on you and stays for a long time." },
      ],
      reasons: [
        `The way you make ordinary days feel like a celebration, ${recipient}.`,
        "Your laugh is my favorite sound in the whole world.",
        "You make everyone around you feel seen and valued.",
        "Your kindness and strength inspire me every single day.",
        "Because simply being your friend/partner is one of my greatest gifts.",
        "You turn little plans into core memories.",
      ],
      promises: ["More spontaneous adventures together", "Always being in your corner", "Cheering loudest for every dream of yours", "Making birthdays feel magical every year"],
      letterTitle: "A little birthday note, just for you",
      letterBody: `Dear ${recipient},\n\nHappy birthday! I wanted to make you something that feels a little bit like opening a handwritten gift from me — full of the little things I love about you and all the moments we've shared.\n\nYou deserve a year filled with soft mornings, big laughs, unexpected adventures, and every dream you've been quietly wishing for. Thank you for being such a wonderful part of my life.\n\nMake the biggest wish today. I'll be right here cheering for you,\n${sender}`,
      sealEmoji: "🎂",
      question: "Ready for another year of making memories?",
      yesLabel: "Always! 🎉",
      noLabel: "Give me a minute",
      coverMessage: "A little birthday magic, made just for you.",
      futureNote: "P.S. Open this again whenever you need a reminder of how loved you are.",
    },
    "best-friend": {
      memories: [
        { id: uid("mem"), title: "How it all started", date: "Chapter 01", story: `Neither of us knew that meeting ${recipient} would become one of the best things to ever happen. I'm so glad our paths crossed.` },
        { id: uid("mem"), title: "The inside-joke era", date: "Chapter 02", story: "One look across the room and we're already laughing. No explanation needed — that's our kind of magic." },
        { id: uid("mem"), title: "Every version of us", date: "Chapter 03", story: "From messy hair and late-night talks to celebrating big wins, I wouldn't want to do life without my favorite person by my side." },
      ],
      reasons: [
        `You're the person I can call at 2 AM without overthinking, ${recipient}.`,
        "You know my story and still choose to show up.",
        "Our inside jokes deserve their own museum.",
        "You celebrate my wins louder than I do.",
        "You make even the most ordinary day unforgettable.",
        "Thank you for being my safe place and my favorite adventure.",
      ],
      promises: ["Never running out of inside jokes", "Showing up for every big and small moment", "Always keeping the snack queue strictly two-person", "Being your loudest cheerleader, forever"],
      letterTitle: "To my favorite human",
      letterBody: `Dear ${recipient},\n\nIf our friendship were a museum, every room would be filled with laughter, late-night conversations, chaotic road trips, and the kind of memories you can't put into words.\n\nThank you for being the person I can be completely, unapologetically myself around. Life feels lighter, funnier, and infinitely better with you in it.\n\nNo matter where life takes us, I'll always be right here — your biggest fan, your phone call at any hour, and your best friend.\n\nAlways,\n${sender}`,
      sealEmoji: "💙",
      question: "Official best-friend promise?",
      yesLabel: "Locked in forever 🤝",
      noLabel: "Negotiation time",
      coverMessage: "Every room in this museum is a little piece of our friendship.",
      futureNote: "P.S. You are the VIP guest of this museum, today and always.",
    },
    girlfriend: {
      memories: [
        { id: uid("mem"), title: "The moment everything changed", date: "Our beginning", story: `I didn't know it then, ${recipient}, but meeting you was the beginning of my favorite chapter.` },
        { id: uid("mem"), title: "Little everyday magic", date: "Our favorite days", story: "Coffee runs, long walks, shared playlists, and conversations that make time disappear." },
        { id: uid("mem"), title: "Still falling for you", date: "Right now", story: "Every day with you gives me a new reason to be grateful that our paths crossed." },
      ],
      reasons: [
        `The way you light up every room I walk into, ${recipient}.`,
        "Your smile is still my absolute favorite sight.",
        "How you turn ordinary moments into memories I never want to lose.",
        "Your gentle heart and the courage you carry.",
        "The comfort of knowing I always have you in my corner.",
        "Simply because you are you.",
      ],
      promises: ["Choosing you in every little moment", "Listening to all your stories, big and small", "Being your safest place to land", "Never stopping the effort, even after all these days"],
      letterTitle: "A love letter, sealed just for you",
      letterBody: `My dearest ${recipient},\n\nIf I could bottle up a thousand tiny moments with you, this little corner of the internet would still never be enough. From our earliest conversations to the quiet comfort of simply being next to you, loving you has been the greatest gift.\n\nThank you for your warmth, your laughter, your honesty, and every ordinary day you've made extraordinary just by being in it.\n\nWherever the road ahead leads, I want to walk it hand in hand with you. Always.\n\nYours, always,\n${sender}`,
      sealEmoji: "💗",
      question: "Will you keep making memories with me?",
      yesLabel: "With all my heart 💕",
      noLabel: "Tease me again",
      coverMessage: "A little house of all the ways I love you.",
      futureNote: "P.S. My favorite place in the world is next to you.",
    },
    boyfriend: {
      memories: [
        { id: uid("mem"), title: "The spark", date: "Day one", story: `From the very first conversation, I knew there was something special about you, ${recipient}.` },
        { id: uid("mem"), title: "Our kind of adventure", date: "Somewhere along the way", story: "Late-night talks, shared songs, goofy dares, and a bond that just keeps getting stronger." },
        { id: uid("mem"), title: "My favorite constant", date: "Today", story: "Through every high and low, you've been the person I'm happiest to come home to." },
      ],
      reasons: [
        `Your laugh instantly makes every day better, ${recipient}.`,
        "How calm and safe I feel when I'm with you.",
        "Your ambition and the way you care so deeply.",
        "The little habits of yours I secretly adore.",
        "Because you make me want to be a better person.",
        "Because you're simply the best.",
      ],
      promises: ["Always hyping you up", "Never taking our time together for granted", "More trips, more dinners, more laughter", "Being your teammate through everything"],
      letterTitle: "Hey you, this one is yours",
      letterBody: `Dear ${recipient},\n\nI made this little surprise because you deserve more than a quick text to know how much you mean to me. You're my favorite person to laugh with, talk to, and share the quiet moments with.\n\nThank you for showing up as you are, for making me feel understood, and for making even the simplest days feel special.\n\nI'm so lucky to have you in my life, and I'll keep choosing you every single day.\n\nAll my love,\n${sender}`,
      sealEmoji: "❤️",
      question: "Ready for many more chapters together?",
      yesLabel: "Always, love 💕",
      noLabel: "Keep bribing me",
      coverMessage: "Built with love, memories, and all my favorite reasons for you.",
    },
    anniversary: {
      memories: [
        { id: uid("mem"), title: "Where it all began", date: "The first day", story: `The day our story started with ${recipient}. I still wouldn't change a single thing.` },
        { id: uid("mem"), title: "The moments that shaped us", date: "Every chapter since", story: "Every trip, every hard conversation we worked through, every milestone, every ordinary Tuesday." },
        { id: uid("mem"), title: "And still, my favorite is you", date: "Today", story: "No matter how much time passes, being by your side still feels like the luckiest thing in the world." },
      ],
      reasons: [
        `Every second spent with you is a memory I cherish, ${recipient}.`,
        "The way we keep growing together, year after year.",
        "Your laugh, your heart, and the life we are building.",
        "Even the quiet nights with you are my favorite.",
        "You make the future feel exciting and safe.",
      ],
      promises: ["Celebrating every small win together", "Growing through every new season side by side", "Keeping romance alive in the everyday", "Building a lifetime of stories worth remembering"],
      letterTitle: "Here's to us, and all our tomorrows",
      letterBody: `My love ${recipient},\n\nAnother anniversary, and somehow I find myself falling in love with you all over again. Looking back at every chapter we've written together, I'm overwhelmed by how lucky I am that our lives intertwined.\n\nThank you for the patience, laughter, tenderness, and partnership you bring into my world every single day. Here's to every adventure still waiting for us.\n\nForever yours,\n${sender}`,
      sealEmoji: "🥂",
      question: "Here's to another incredible year?",
      yesLabel: "Cheers to forever 🥂",
      noLabel: "One more toast first",
      coverMessage: "A living timeline of every second we've had together.",
      futureNote: "A little note for our next anniversary — keep this safe until then.",
    },
    proposal: {
      memories: [
        { id: uid("mem"), title: "The first hello", date: "The beginning of everything", story: `The moment I met ${recipient}, I had no idea my life was about to become so much brighter.` },
        { id: uid("mem"), title: "All the little signs", date: "Somewhere in the middle", story: "The conversations that ran all night, the effortless laughter, the feeling of home whenever you were near." },
        { id: uid("mem"), title: "The day I knew", date: "A turning point", story: "I realized I didn't just want a moment with you — I wanted every ordinary day for the rest of my life." },
      ],
      reasons: [
        `You make my world feel like home, ${recipient}.`,
        "I love who I am when I'm with you.",
        "Your kindness, your courage, and your beautiful heart.",
        "I can't imagine a single future without you in it.",
        "You are my favorite person and my greatest adventure.",
      ],
      promises: ["Being your partner in every season of life", "Celebrating your dreams as if they were my own", "Choosing kindness, patience, and honesty always", "Building a home full of laughter and love"],
      letterTitle: "Before I ask you the biggest question...",
      letterBody: `My dearest ${recipient},\n\nI've been thinking about how to say everything I feel for you, and I realized no card could ever hold it all. Since the day we met, you've turned ordinary moments into my favorite memories and given me a glimpse of a future I can't wait to live.\n\nI want to be there for every celebration, every quiet morning, every challenge, and every dream we haven't even imagined yet. You are my favorite person in this world.\n\nWith all my love,\n${sender}`,
      sealEmoji: "💍",
      question: `Will you marry me, ${recipient}?`,
      yesLabel: "YES, A THOUSAND TIMES! 💍",
      noLabel: "Ask me again 😉",
      coverMessage: "A little universe built around one very big question.",
    },
    apology: {
      memories: [
        { id: uid("mem"), title: "What I cherish about us", date: "Always true", story: `The connection we share means more to me than any mistake I've made, ${recipient}.` },
        { id: uid("mem"), title: "The good days we've shared", date: "In my heart", story: "All the laughter and warmth we've created together remind me how precious you are." },
        { id: uid("mem"), title: "A fresh start", date: "I hope, soon", story: "I want to learn, grow, and show you through actions how much you mean to me." },
      ],
      reasons: [
        `You matter to me more than my pride ever could, ${recipient}.`,
        "I'm truly sorry for hurting you.",
        "You deserve honesty, patience, and care from me.",
        "Our relationship is worth the effort to make things right.",
        "I'm willing to listen and do better.",
      ],
      promises: ["Listening without interrupting", "Owning my mistakes and learning from them", "Communicating with kindness and honesty", "Showing you through actions, not just words"],
      letterTitle: "An honest apology from my heart",
      letterBody: `Dear ${recipient},\n\nI made this for you because I want you to know how genuinely sorry I am. I've had time to think about what happened and how my actions affected you, and I don't want to brush it aside or make excuses.\n\nYou deserve to feel respected, heard, and cherished. I care about you deeply, and I want to do better — not just promise it for today, but prove it in the days ahead.\n\nWhenever you're ready to talk, I'm here with an open heart and listening ears.\n\nWith love and humility,\n${sender}`,
      sealEmoji: "🕊️",
      question: "Can we start healing together?",
      yesLabel: "I forgive you 💛",
      noLabel: "I need a little time",
      coverMessage: "A small, honest space to say I'm sorry.",
    },
    puzzle: {
      memories: [
        { id: uid("mem"), title: "A puzzle worth solving", date: "Our story", story: `Some things take a little patience to uncover — like all the ways you make my life brighter, ${recipient}.` },
        { id: uid("mem"), title: "The bigger picture", date: "Us", story: "Every piece of our story fits together into something truly special." },
        { id: uid("mem"), title: "Surprise at the end", date: "Yours to find", story: "Solve the photo puzzle to reveal a secret note written just for you." },
      ],
      reasons: [
        `You're the missing piece that made my life complete, ${recipient}.`,
        "Every memory with you is a favorite.",
        "The way you make my heart skip a beat.",
        "Your energy, your smile, your stories.",
        "I'm so lucky to know you.",
      ],
      promises: ["More photos together", "More moments worth framing", "Never letting the fun stop here"],
      letterTitle: "You solved it! Here's your hidden note",
      letterBody: `Dear ${recipient},\n\nSurprise! You put all the pieces together — and I hope you had as much fun playing as I had making this for you.\n\nThis little puzzle is a reminder that every moment we've shared fits together to make something wonderful. Thank you for being such a bright, unforgettable part of my life.\n\nWith love,\n${sender}`,
      sealEmoji: "🧩",
      question: "Did you enjoy the little surprise?",
      yesLabel: "Loved every piece 🧩",
      noLabel: "Give me a hint",
      coverMessage: "Move the pieces, reveal the memory, unlock the message.",
    },
    family: {
      memories: [
        { id: uid("mem"), title: "The place we call home", date: "Every day", story: `No matter how far I go, ${recipient}, being around you always feels like coming home.` },
        { id: uid("mem"), title: "Stories passed down", date: "Through the years", story: "The traditions, the recipes, the laughter around the table — these are the treasures I carry with me." },
        { id: uid("mem"), title: "All the love", date: "Forever", story: "Every quiet act of care and every big sacrifice has shaped who I am." },
      ],
      reasons: [
        `The warmth and unconditional love you bring into our lives, ${recipient}.`,
        "The way our home always feels brighter when you're there.",
        "Every story, lesson, and laugh you've shared.",
        "Your generosity and strength.",
        "Because our family is my greatest treasure.",
      ],
      promises: ["Calling more often", "Sharing more stories and photos", "Gathering around the table soon", "Always making time for family"],
      letterTitle: "From my heart to our family",
      letterBody: `Dear ${recipient},\n\nI wanted to make something you can open again whenever you want a smile. Our family has given me so much love, support, and laughter, and I don't ever want you to forget how deeply appreciated you are.\n\nThank you for being our anchor, our biggest cheerleader, and my favorite team. I love you more than words can say.\n\nWith all my love,\n${sender}`,
      sealEmoji: "🏡",
      question: "Let's make more family memories soon?",
      yesLabel: "Count me in 🏡",
      noLabel: "You owe me a call",
      coverMessage: "A digital scrapbook for the people who feel like home.",
    },
    "thank-you": {
      memories: [
        { id: uid("mem"), title: "A moment I'll never forget", date: "Grateful forever", story: `I wanted to create something special to say thank you, ${recipient}, for the difference you've made in my life.` },
        { id: uid("mem"), title: "The ripple effect", date: "Every day", story: "Small acts of kindness can change someone's whole path. Yours certainly changed mine." },
        { id: uid("mem"), title: "Paying it forward", date: "Going forward", story: "I hope to carry your generosity into everything I do." },
      ],
      reasons: [
        `Your kindness has meant the world to me, ${recipient}.`,
        "You always make time when it matters most.",
        "Your encouragement gave me confidence.",
        "You lead with generosity and grace.",
        "I am genuinely better because I know you.",
      ],
      promises: ["Staying in touch and sharing updates", "Paying your kindness forward", "Always being grateful for your support"],
      letterTitle: "A heartfelt thank you",
      letterBody: `Dear ${recipient},\n\nSometimes 'thank you' in a quick message doesn't feel like enough for everything you've done. I hope this little surprise expresses just how grateful I am.\n\nYour kindness and support have stayed with me, and I will always remember the difference you made. Thank you for being such a wonderful person.\n\nWith deepest gratitude,\n${sender}`,
      sealEmoji: "✨",
      question: "Will you let me treat you to coffee soon?",
      yesLabel: "Yes please ☕",
      noLabel: "My treat instead!",
      coverMessage: "A little universe of gratitude, made just for you.",
    },
  };

  const definedCustom = Object.fromEntries(
    Object.entries(custom ?? {}).filter(([, value]) => value !== undefined)
  ) as Partial<GiftContent>;

  return {
    photos: [],
    ...base[occasion],
    ...definedCustom,
  };
}

export function slugify(text: string): string {
  const clean = text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return clean.slice(0, 38) || "a-little-gift";
}

export function generateSlug(recipient: string, occasion: string): string {
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${slugify(recipient)}-${occasion.split("-")[0]}-${suffix}`;
}

export function formatGiftDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function themeStyle(themeId: ThemeId): React.CSSProperties {
  const t = THEMES[themeId] ?? THEMES.rose;
  return {
    "--g-bg": t.bg,
    "--g-surface": t.surface,
    "--g-elevated": t.elevated,
    "--g-ink": t.ink,
    "--g-muted": t.muted,
    "--g-accent": t.accent,
    "--g-accent-dark": t.accentDark,
    "--g-border": t.border,
    "--g-glow": t.glow,
  } as React.CSSProperties;
}
