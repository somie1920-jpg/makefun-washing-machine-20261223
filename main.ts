import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Exactly one line, in the washing machine's own voice: a petty,
// six-year grudge (lint in the filter, plus the "spinny cupboard"
// insult) that pays off in the back half with "I collected rent."
const entry =
  "I ate your left sock because it spent six years stuffing lint in my filter and calling me the spinny cupboard, so I collected rent.";

function validateEntry(entry: string): string[] {
  const problems: string[] = [];

  // The brief: exactly one line of English, at most 160 characters,
  // no title, no quotes, no explanation.
  if (entry.length < 1 || entry.length > 160) {
    problems.push(`expected the entry to be 1-160 characters, got ${entry.length}`);
  }
  if (/[\r\n\t]/.test(entry)) {
    problems.push("expected exactly one line with no tabs");
  }
  if (entry !== entry.trim() || / {2,}/.test(entry)) {
    problems.push("expected no surrounding whitespace or double spaces");
  }
  if (/["'“”‘’`]/.test(entry)) {
    problems.push("expected no quotes or backticks");
  }
  if (/https?:\/\/|www\.|#|@/.test(entry)) {
    problems.push("expected no URLs, hashtags, or mentions");
  }
  if (/[^\x20-\x7E]/.test(entry)) {
    problems.push("expected plain English printable ASCII text only");
  }
  if (/\p{Extended_Pictographic}/u.test(entry)) {
    problems.push("expected no emojis or pictographs");
  }
  if (/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/.test(entry)) {
    problems.push("expected no control or invisible formatting characters");
  }

  // First-person washing machine, owning the crime up front: the
  // excuse must open with the machine admitting it ate one sock.
  if (!/^I ate your left sock\b/.test(entry)) {
    problems.push("expected the entry to open 'I ate your left sock'");
  }
  if ((entry.match(/\bsock\b/g) ?? []).length !== 1) {
    problems.push("expected exactly one sock to be eaten");
  }
  if (!/\bbecause\b/.test(entry)) {
    problems.push("expected an excuse introduced by 'because'");
  }

  // Reject generic excuses outright: a shrug, an accident, or hunger
  // is not a grudge, however the rest of the line is dressed up.
  const genericExcuses: Array<[RegExp, string]> = [
    [/\b(sorry|apolog\w*|my bad|oops|accident\w*|mistake)\b/i, "an apology or accident"],
    [/\b(hungry|tasty|delicious|snack|ate it because I could)\b/i, "hunger or taste"],
    [/\b(lost|disappeared|vanished|fell|dropped|misplaced)\b/i, "the sock simply going missing"],
    [/\b(just because|no reason|for fun|whatever|I do not know|who knows)\b/i, "a reason-free shrug"],
    [/\b(because it was there|because I felt like it|because I wanted to)\b/i, "an empty because-clause"],
  ];
  for (const [pattern, label] of genericExcuses) {
    if (pattern.test(entry)) {
      problems.push(`expected no generic excuse (${label})`);
    }
  }

  // Sock-plus-grudge detail, in that order: the named sock, then a
  // because-clause carrying both the physical offence (lint stuffed
  // in the filter) and the personal insult, before the punchline.
  // Detail dumped before "because" or after the punchline does not
  // count as the machine's reason for eating this sock.
  const becauseAt = entry.indexOf(" because ");
  const punchlineAt = entry.indexOf(", so I collected rent.");
  const grudgeClause =
    becauseAt >= 0 && punchlineAt > becauseAt
      ? entry.slice(becauseAt + " because ".length, punchlineAt)
      : "";
  if (!/^I ate your left sock because \S/.test(entry)) {
    problems.push("expected the sock to be named before its grudge is explained");
  }
  if (!/\bstuffing lint in my filter\b/.test(grudgeClause)) {
    problems.push("expected the grudge clause to detail lint stuffed in the filter");
  }
  if (!/\bcalling me the spinny cupboard\b/.test(grudgeClause)) {
    problems.push("expected the grudge clause to detail the spinny cupboard insult");
  }
  if (!/\b(stuffing|calling)\b.*\band\b.*\b(stuffing|calling)\b/.test(grudgeClause)) {
    problems.push("expected two distinct grudge offences joined by 'and'");
  }

  // Concrete petty detail and grudge, not a generic apology: years of
  // lint in the filter and the "spinny cupboard" insult.
  for (const [pattern, label] of [
    [/\bsix years\b/, "the six-year grudge"],
    [/\blint\b/, "the lint detail"],
    [/\bmy filter\b/, "the machine's own filter"],
    [/\bspinny cupboard\b/, "the spinny cupboard insult"],
  ] as Array<[RegExp, string]>) {
    if (!pattern.test(entry)) {
      problems.push(`expected a comedy marker for ${label}`);
    }
  }

  // Punchline in the back half: the rent collection must land after
  // the midpoint, as the final clause.
  const punchline = "so I collected rent.";
  if (!entry.endsWith(`, ${punchline}`)) {
    problems.push(`expected the entry to end with ', ${punchline}'`);
  }
  if (entry.indexOf(punchline) < entry.length / 2) {
    problems.push("expected the punchline in the back half of the line");
  }

  // Presentation must be exact: one sentence, one terminal period,
  // capital start, no title-like colon or explanatory asides.
  if (!/^[A-Z]/.test(entry)) {
    problems.push("expected the entry to start with a capital letter");
  }
  if (!/\.$/.test(entry) || (entry.match(/\./g) ?? []).length !== 1) {
    problems.push("expected a single sentence ending with one period");
  }
  if (/[!?;:()]/.test(entry)) {
    problems.push("expected no exclamation, question, colon, semicolon, or parentheses");
  }
  if ((entry.match(/,/g) ?? []).length !== 1) {
    problems.push("expected exactly one comma, before the punchline");
  }

  return problems;
}

const problems = validateEntry(entry);
if (problems.length > 0) {
  throw new Error(`Invalid entry: ${problems.join("; ")}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");

console.log(entry);
console.log(`Entry: ${entry.length} of 160 characters`);
