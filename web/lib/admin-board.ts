// What Jay sees on /admin. Kept here so the app's agent (jworks:47) updates it with each release.
// No student names (this repository is public; the pre-commit hook refuses them).

export type TestItem = { title: string; how: string };
export type Todo = { date: string; text: string; state: "in progress" | "waiting" | "idea" | "bug" };

export const TEST_ITEMS: TestItem[] = [
  { title: "Say it, with your real microphone", how: "On a caught card tap Say & read, then Say it, and say the word. On the Z Flip and on an iPhone." },
  { title: "Free hand", how: "Write a caught kanji with Write and no red corrections; then Try free hand appears. Write it without guides and tap Done." },
  { title: "Challenges and the draw", how: "Album: Start a challenge, play rounds until the bar is full, then Draw a new kanji." },
  { title: "Sign in on your phone", how: "Header: Sign in with Google. You should land here, on this page." },
];

export const TODOS: Todo[] = [
  { date: "12-13", state: "waiting", text: "Saved todos, test results and albums across phones: wait for three database tables on the Auth Hub (set up through jayhub:131)." },
  { date: "12-13", state: "in progress", text: "In-house AI wording for free-hand tips: runs in shadow behind a code check; switches on by itself once its blind record is live." },
  { date: "12-13", state: "idea", text: "Look-alike kanji questions in challenges (日 / 目 / 白): needs shape data the app does not have yet." },
  { date: "12-13", state: "bug", text: "Some vocabulary levels are wrong in the word data (e.g. 日本 marked N2); correct through JDialogs." },
  { date: "12-18", state: "waiting", text: "Read a story: Beginner stories join when JDialogs' set lands on Books." },
];
