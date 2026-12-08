export type Lang = "en" | "hi";

export const languages: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
];

const dict = {
  en: {
    home: "Home", discover: "Discover", myYatras: "My Yatras", more: "More",
    hello: "Hare Krishna", firstTitle: "Begin your first yatra", planningTitle: "Your yatra is taking shape",
    liveTitle: "Your yatra is live", postTitle: "Yatra completed", openYatra: "Open Yatra",
    discoverSub: "Get inspired and find what you need", mySub: "All your yatras in one place",
  },
  hi: {
    home: "होम", discover: "खोजें", myYatras: "मेरी यात्राएँ", more: "और",
    hello: "हरे कृष्ण", firstTitle: "अपनी पहली यात्रा शुरू करें", planningTitle: "आपकी यात्रा आकार ले रही है",
    liveTitle: "आपकी यात्रा चल रही है", postTitle: "यात्रा सम्पन्न", openYatra: "यात्रा खोलें",
    discoverSub: "प्रेरणा लें और जो चाहिए वह खोजें", mySub: "आपकी सभी यात्राएँ एक जगह",
  },
};

export type Key = keyof typeof dict.en;
export const translate = (lang: Lang, k: Key) => dict[lang][k];
