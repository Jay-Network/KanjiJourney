// One engine, two apps (Jay 12-18 20:2x: "Create eigo.tutoringjay.com"; tutoringjay:0's plan, rung 3): the same build
// becomes EigoJourney, English words for Japanese speakers, when NEXT_PUBLIC_APP=eigo (eigo.tutoringjay.com). Same
// Google sign-in through the hub, same game name and friends; the word decks turned around (Japanese first).

export type AppId = "kanji" | "eigo";

export const APP: AppId = process.env.NEXT_PUBLIC_APP === "eigo" ? "eigo" : "kanji";

export const BRAND = APP === "eigo"
  ? {
      first: "Eigo", second: "Journey",
      title: "EigoJourney — English words for Japanese speakers",
      description: "English words by subject for Japanese speakers: physics, quantum, math, programming and more. Free.",
      lang: "ja",
    }
  : {
      first: "Kanji", second: "Journey",
      title: "KanjiJourney — Learn Kanji",
      description: "Practice kanji with quizzes, flashcards, vocabulary and kana. Free, no account needed.",
      lang: "en",
    };
