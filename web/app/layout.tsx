import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import SiteHeader from "@/components/site-header";
import { AuthProvider } from "@/components/auth-provider";
import StudyClock from "@/components/study-clock";
import "./globals.css";

const version = readFileSync(path.join(process.cwd(), "VERSION"), "utf8").trim();

export const metadata: Metadata = {
  title: "KanjiJourney — Learn Kanji",
  description:
    "Practice kanji with quizzes, flashcards, vocabulary and kana. Free, no account needed.",
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <SiteHeader version={version} />
          <StudyClock />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
