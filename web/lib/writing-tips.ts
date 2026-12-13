import type { Direction, Finding } from "./freehand";

const DIRECTIONS: Direction[] = ["left to right", "right to left", "top to bottom", "bottom to top"];
const integer = (v: unknown) => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 80;

export function readTipInput(value: unknown): { kanji: string; findings: Finding[] } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (Object.keys(input).some(k => k !== "kanji" && k !== "findings") ||
    typeof input.kanji !== "string" || !/^\p{Script=Han}$/u.test(input.kanji) ||
    !Array.isArray(input.findings) || input.findings.length > 64) return null;
  const findings: Finding[] = [];
  for (const raw of input.findings) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const f = raw as Record<string, unknown>;
    const keys = Object.keys(f).sort().join(",");
    if ((f.type === "missing" || f.type === "extra") && keys === "count,type" && integer(f.count)) {
      findings.push({ type: f.type, count: Number(f.count) });
    } else if (f.type === "reversed" && keys === "expected,stroke,type" && integer(f.stroke) && DIRECTIONS.includes(f.expected as Direction)) {
      findings.push({ type: f.type, stroke: Number(f.stroke), expected: f.expected as Direction });
    } else if (f.type === "order" && keys === "drawnAs,stroke,type" && integer(f.stroke) && integer(f.drawnAs)) {
      findings.push({ type: f.type, stroke: Number(f.stroke), drawnAs: Number(f.drawnAs) });
    } else if (f.type === "shape" && keys === "issue,stroke,type" && integer(f.stroke) &&
      (f.issue === "too short" || f.issue === "too long" || f.issue === "misplaced")) {
      findings.push({ type: f.type, stroke: Number(f.stroke), issue: f.issue });
    } else return null;
  }
  return { kanji: input.kanji, findings };
}

export function templateTip(findings: Finding[]): string {
  const f = findings[0];
  if (!f) return "Your strokes look good. Keep that steady hand!";
  if (f.type === "missing") return `Add ${f.count === 1 ? "the missing stroke" : "the missing strokes"}, then try once more.`;
  if (f.type === "extra") return `There ${f.count === 1 ? "is an extra stroke" : "are extra strokes"}. Try once more with fewer strokes.`;
  if (f.type === "reversed") return `Stroke ${f.stroke} goes ${f.expected}. Try it once more.`;
  if (f.type === "order") return `Write stroke ${f.stroke} in its place in the order. Guided practice can help.`;
  return f.issue === "too short" ? `Make stroke ${f.stroke} a little longer. Try once more.`
    : f.issue === "too long" ? `Make stroke ${f.stroke} a little shorter. Try once more.`
    : `Check the shape and position of stroke ${f.stroke}. Guided practice can help.`;
}

// The model may rephrase a finding, but cannot add a claim. A deliberately small
// grammar makes grounding checkable by code on both server and browser.
export function validModelTip(value: unknown, findings: Finding[]): value is string {
  if (typeof value !== "string" || !value.trim() || value.length > 200 || !/^[A-Za-z0-9 .,!?'-]+$/.test(value)) return false;
  if (value.trim().split(/\s+/).length > 30) return false;
  const sentences = value.toLowerCase().split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  if (!sentences.length || sentences.length > 2) return false;
  let grounded = 0;
  const encouragement = /^(?:try (?:it |that |once )?(?:again|more)|give it another try|keep practising|you can do it|keep going|nice effort|good effort|great effort)$/;
  for (const sentence of sentences) {
    if (encouragement.test(sentence)) continue;
    const plain = sentence.replace(/^please /, "");
    const matched = findings.some(f => {
      if (f.type === "missing") return /^(?:add|include) (?:the |a |your )?missing strokes?(?:,? then try (?:again|once more))?$/.test(plain);
      if (f.type === "extra") return /^(?:remove (?:the |an? )?extra strokes?|try (?:again )?with fewer strokes)$/.test(plain);
      const n = f.stroke;
      if (f.type === "reversed") return new RegExp(`^(?:stroke ${n} (?:goes|should go|needs to go|must go) |(?:try (?:drawing|writing)|draw|write) stroke ${n} (?:from )?)${f.expected}$`).test(plain);
      if (f.type === "order") return new RegExp(`^(?:write stroke ${n} in (?:its|the correct) (?:place in the )?order|check the order of stroke ${n})$`).test(plain);
      if (f.issue === "misplaced") return new RegExp(`^(?:check|adjust) the (?:shape|position|shape and position) of stroke ${n}$`).test(plain);
      const change = f.issue === "too short" ? "longer" : "shorter";
      return new RegExp(`^(?:make stroke ${n} (?:a little )?${change}|stroke ${n} (?:should|needs to) be (?:a little )?${change})$`).test(plain);
    });
    if (!matched) return false;
    grounded++;
  }
  return grounded > 0;
}

export function modelPrompt(input: { kanji: string; findings: Finding[] }): string {
  const fixes = input.findings.slice(0, 2).map((f, i) => {
    const text = f.type === "missing" ? "add the missing strokes"
      : f.type === "extra" ? "remove the extra strokes"
      : f.type === "reversed" ? `stroke ${f.stroke} goes ${f.expected}`
      : f.type === "order" ? `check the order of stroke ${f.stroke}`
      : f.issue === "misplaced" ? `check the shape and position of stroke ${f.stroke}`
      : `make stroke ${f.stroke} ${f.issue === "too short" ? "longer" : "shorter"}`;
    return `FIX ${i + 1}: ${text}.`;
  });
  return `Kanji: ${input.kanji}. ${fixes.join(" ")}`;
}
