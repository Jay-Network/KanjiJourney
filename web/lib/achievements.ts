import { playerLevel } from "./player";

// The Android app's achievements (AchievementsViewModel), counted on the web from what the browser already keeps:
// the album (XP, levels), the days played and the quiz record. No coins and nothing to claim: progress only.

export type Measures = { xp: number; mastered: number; bestStreak: number; quizzes: number; perfectQuizzes: number };
export type Kind = keyof Measures | "level";
export type AchievementDef = { id: string; title: string; description: string; target: number; kind: Kind };

/** A kanji counts as mastered on the web at Level 5 in the album. */
export const MASTERED_LEVEL = 5;

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "xp_100", title: "Getting Started", description: "Earn 100 total XP", target: 100, kind: "xp" },
  { id: "xp_500", title: "Dedicated Learner", description: "Earn 500 total XP", target: 500, kind: "xp" },
  { id: "xp_1000", title: "XP Master", description: "Earn 1,000 total XP", target: 1000, kind: "xp" },
  { id: "xp_5000", title: "XP Legend", description: "Earn 5,000 total XP", target: 5000, kind: "xp" },
  { id: "level_5", title: "Level 5", description: "Reach level 5", target: 5, kind: "level" },
  { id: "level_10", title: "Level 10", description: "Reach level 10", target: 10, kind: "level" },
  { id: "level_20", title: "Level 20", description: "Reach level 20", target: 20, kind: "level" },
  { id: "kanji_10", title: "First Ten", description: "Master 10 kanji (Level 5 in your album)", target: 10, kind: "mastered" },
  { id: "kanji_50", title: "Half Century", description: "Master 50 kanji", target: 50, kind: "mastered" },
  { id: "kanji_100", title: "Centurion", description: "Master 100 kanji", target: 100, kind: "mastered" },
  { id: "streak_3", title: "Three Day Streak", description: "Study for 3 days in a row", target: 3, kind: "bestStreak" },
  { id: "streak_7", title: "Week Warrior", description: "Study for 7 days in a row", target: 7, kind: "bestStreak" },
  { id: "streak_30", title: "Month Master", description: "Study for 30 days in a row", target: 30, kind: "bestStreak" },
  { id: "streak_100", title: "Unstoppable", description: "Study for 100 days in a row", target: 100, kind: "bestStreak" },
  { id: "games_10", title: "Quiz Regular", description: "Finish 10 Kanji Quizzes", target: 10, kind: "quizzes" },
  { id: "games_50", title: "Frequent Player", description: "Finish 50 Kanji Quizzes", target: 50, kind: "quizzes" },
  { id: "games_100", title: "Game Master", description: "Finish 100 Kanji Quizzes", target: 100, kind: "quizzes" },
  { id: "perfect_score", title: "Perfect Score", description: "Answer every quiz question right", target: 1, kind: "perfectQuizzes" },
  { id: "perfect_5", title: "Perfectionist", description: "Answer every question right in 5 quizzes", target: 5, kind: "perfectQuizzes" },
];

export type AchievementState = AchievementDef & { progress: number; done: boolean };

export function measureAll(m: Measures): AchievementState[] {
  return ACHIEVEMENTS.map(a => {
    const value = a.kind === "level" ? playerLevel(m.xp) : m[a.kind];
    const progress = Math.max(0, Math.min(a.target, Math.floor(value)));
    return { ...a, progress, done: progress >= a.target };
  });
}
