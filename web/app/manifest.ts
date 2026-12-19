import type { MetadataRoute } from "next";

// Home-screen and install icon: 旅路 (tabiji), jworks:81's kit approved by Jay 2026-12-18.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KanjiJourney",
    short_name: "KanjiJourney",
    description: "Practice kanji with quizzes, flashcards, vocabulary and kana.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F4EC",
    theme_color: "#F7F4EC",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
