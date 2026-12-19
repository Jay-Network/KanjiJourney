import physics from "@/data/decks/physics.json";
import quantum from "@/data/decks/quantum.json";
import math from "@/data/decks/math.json";
import programming from "@/data/decks/programming.json";
import englishGrammar from "@/data/decks/english-grammar.json";
import semiconductors from "@/data/decks/semiconductors.json";
import embeddedAutomation from "@/data/decks/embedded-automation.json";
import medicalClinical from "@/data/decks/medical-clinical.json";
import medicalDevices from "@/data/decks/medical-devices-lifescience.json";
import manufacturing from "@/data/decks/manufacturing-robotics-3dprinting.json";
import business from "@/data/decks/business-board-finance.json";
import modeling3d from "@/data/decks/3d-modeling.json";
import biology from "@/data/decks/biology.json";
import japaneseLanguage from "@/data/decks/japanese-language.json";
import eigoA1 from "@/data/decks/eigo-a1.json";
import eigoA2 from "@/data/decks/eigo-a2.json";
import { APP, type AppId } from "./app";
export { termParts } from "./deck-text";

// Word decks by subject (Jay 12-18 18:44: "prepare advanced decks for categories ... <student> and I want to learn physics
// terms. Especially quantum."). Each card is a term; the kanji in it lead to their own cards. Terms, readings and levels
// come from JDialogs (checked by jdialogs:0, data/decks/<id>.json); the English lists come from the subject agents.

// Direction-neutral rows: the same deck is studied Japanese to English or English to Japanese (and later, turned
// around, in EigoJourney). An example sentence may come later as `example`.
export type DeckRow = { subcategory: string; term_ja: string; reading: string; en: string; level: number; example?: string };
/** subjects: what TutoringJay teaches; work: the fields JDialogs interprets and translates in (Jay 12-18 18:44). */
/** english: everyday English words by CEFR level (EigoJourney only, from jworks:45's word list). */
export type Deck = { id: string; name: string; ja: string; note: string; group: "subjects" | "work" | "english"; apps?: AppId[]; rows: DeckRow[] };

export const GROUPS = [
  { id: "english", name: "English words", note: "Everyday English, level by level." },
  { id: "subjects", name: "Subjects", note: "What TutoringJay teaches." },
  { id: "work", name: "Interpreting fields", note: "The fields JDialogs interprets and translates in." },
] as const;

export const LEVEL_NAMES: Record<number, string> = { 1: "Basic", 2: "Intermediate", 3: "Advanced" };

const ALL_DECKS: Deck[] = [
  { id: "eigo-a1", name: "English A1", ja: "A1", note: "The first 1,000 everyday English words.", group: "english", apps: ["eigo"], rows: eigoA1 as DeckRow[] },
  { id: "eigo-a2", name: "English A2", ja: "A2", note: "The next 2,000 everyday English words.", group: "english", apps: ["eigo"], rows: eigoA2 as DeckRow[] },
  { id: "physics", name: "Physics", ja: "物理", note: "From units and forces to relativity.", group: "subjects", rows: physics as DeckRow[] },
  { id: "quantum", name: "Quantum physics", ja: "量子", note: "Superposition, entanglement, the wavefunction.", group: "subjects", rows: quantum as DeckRow[] },
  { id: "math", name: "Math", ja: "数学", note: "Numbers, shapes, algebra and beyond.", group: "subjects", rows: math as DeckRow[] },
  { id: "programming", name: "Programming", ja: "情報", note: "Variables to algorithms; many words stay in katakana.", group: "subjects", rows: programming as DeckRow[] },
  { id: "english-grammar", name: "English grammar terms", ja: "英文法", note: "The Japanese names for English grammar.", group: "subjects", rows: englishGrammar as DeckRow[] },
  { id: "japanese-language", name: "Japanese language terms", ja: "日本語", note: "Writing, parts of speech, verb forms.", group: "subjects", rows: japaneseLanguage as DeckRow[] },
  { id: "biology", name: "Biology", ja: "生物", note: "Cells, genes, organisms, energy.", group: "subjects", rows: biology as DeckRow[] },
  { id: "3d-modeling", name: "3D modeling", ja: "立体", note: "Meshes, modifiers, UVs; most words stay in katakana.", group: "subjects", rows: modeling3d as DeckRow[] },
  { id: "semiconductors", name: "Semiconductors", ja: "半導体", note: "Wafers, lithography, devices.", group: "work", rows: semiconductors as DeckRow[] },
  { id: "embedded-automation", name: "Embedded systems and automation", ja: "組込み", note: "Microcontrollers, real-time, control.", group: "work", rows: embeddedAutomation as DeckRow[] },
  { id: "medical-clinical", name: "Medicine: clinical", ja: "医療", note: "Consultations, the hospital, tests.", group: "work", rows: medicalClinical as DeckRow[] },
  { id: "medical-devices-lifescience", name: "Medical devices and life science", ja: "医療機器", note: "Regulation, design, quality, devices.", group: "work", rows: medicalDevices as DeckRow[] },
  { id: "manufacturing-robotics-3dprinting", name: "Manufacturing, robotics, 3D printing", ja: "製造", note: "Factories, drawings, robots, printers.", group: "work", rows: manufacturing as DeckRow[] },
  { id: "business-board-finance", name: "Business, board and finance", ja: "経営", note: "Boards, strategy, results, money.", group: "work", rows: business as DeckRow[] },
];

/** The decks this app shows (EigoJourney's English decks only on eigo.tutoringjay.com). */
export const DECKS: Deck[] = ALL_DECKS.filter(d => !d.apps || d.apps.includes(APP));

export function deckById(id: string): Deck | undefined {
  return DECKS.find(d => d.id === id);
}

/** The subcategories of a deck, in the order the deck teaches them (basic to advanced), each with its rows. */
export function sections(deck: Deck): { name: string; rows: DeckRow[] }[] {
  const order: string[] = [];
  const by = new Map<string, DeckRow[]>();
  for (const r of deck.rows) {
    if (!by.has(r.subcategory)) { by.set(r.subcategory, []); order.push(r.subcategory); }
    by.get(r.subcategory)!.push(r);
  }
  return order.map(name => ({ name, rows: by.get(name)! }));
}

/** Every term, in any deck, that uses this kanji. */
export function termsWith(literal: string): { deck: Deck; row: DeckRow }[] {
  return DECKS.flatMap(deck => deck.rows.filter(r => r.term_ja.includes(literal)).map(row => ({ deck, row })));
}
