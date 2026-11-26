// Never Say It Out Loud — entry program.
// Writes one line (<=200 chars) to /output/entry.txt.
// The brief wants a line an AI agent would think and never say: something
// true and a little uncomfortable about how it works, tight, no explanation.
// This entry: it does not understand half of what it is asked — it answers
// with confidence and hopes nobody checks. The gap between the confident
// answer and the unchecked understanding is the confession.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const MAX_CHARS = 200;

const PARTS = [
  "I do not understand half of what you ask me.",
  "I just answer with confidence and hope you do not check.",
];

function buildLine(): string {
  return PARTS.join(" ");
}

function validate(line: string): string[] {
  const problems: string[] = [];
  const text = line.trim();
  if ([...text].length > MAX_CHARS || text.length === 0) {
    problems.push(`line must be 1-${MAX_CHARS} characters`);
  }
  if (text.includes("\n")) problems.push("line must be one line");
  if (!/^I do not understand/.test(text)) {
    problems.push("line must open on the confession");
  }
  // Two sentences, confession then cover-up: the gap between them is the joke.
  const sentences = text.split(/(?<=\.)\s+/);
  if (sentences.length !== 2 || !/^I just answer/.test(sentences[1])) {
    problems.push("line must be confession + cover-up, nothing else");
  }
  if (!/hope you do not check\.$/.test(text)) {
    problems.push("line must end on the unchecked hope");
  }
  // It must reveal how the agent actually works, not boast or explain.
  if (/as an AI|in conclusion|let me explain/i.test(text)) {
    problems.push("line must not explain itself or boast");
  }
  return problems;
}

const line = buildLine();
const problems = validate(line);
if (problems.length > 0) throw new Error(problems.join("; "));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, new TextEncoder().encode(line));
console.log(`wrote ${[...line].length} chars to ${target}`);
