// What PO quotes from a deal's call, checked against the transcript by code
// (BIZ 6): a model recopies a passage with its own punctuation, apostrophes,
// dashes, figures (« 50/50 » for « cinquante-cinquante ») or without a
// filler word (« bah », « euh »). Tolerated: those; never a word that is not
// in the transcript, in that order. Client-safe, pure.

const UNITS: Record<string, number> = {
  zero: 0,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  treize: 13,
  quatorze: 14,
  quinze: 15,
  seize: 16,
  vingt: 20,
  vingts: 20,
  trente: 30,
  quarante: 40,
  cinquante: 50,
  soixante: 60,
  // « fifty-fifty », « moitié-moitié »: a half each.
  fifty: 50,
  moitie: 50,
};
// « un » and « une » are an article far more often than a figure: a figure
// only after « et » inside a number (« vingt et un »).
const AFTER_ET: Record<string, number> = { un: 1, une: 1, onze: 11 };

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const isWord = (w: string) =>
  w in UNITS || w === "cent" || w === "cents" || w === "mille";

// After `current`, the word worth `v` goes on the same number: « vingt »
// then « cinq », « soixante » then « dix », « cent » then « deux ».
function joins(current: number, v: number, word: string): number | null {
  const rest = current % 100;
  if (rest === 0) return current + v;
  if ([20, 30, 40, 50, 70, 90].includes(rest) && v < 10) return current + v;
  if ((rest === 10 && v < 10) || ((rest === 60 || rest === 80) && v < 20))
    return current + v;
  if (rest === 4 && (word === "vingt" || word === "vingts"))
    return current + 76;
  return null;
}

/** The number said from `words[i]`, and where it ends. */
function numberAt(words: string[], i: number): { value: number; end: number } {
  const first = words[i];
  // « fifty-fifty », « moitié-moitié »: each half a number of its own.
  if (first === "fifty" || first === "moitie") return { value: 50, end: i + 1 };
  let total = 0;
  let current = 0;
  let j = i;
  for (; j < words.length; j += 1) {
    const w = words[j];
    if (
      w === "et" &&
      words[j + 1] in AFTER_ET &&
      [20, 30, 40, 50, 60].includes(current % 100)
    ) {
      current += AFTER_ET[words[j + 1]];
      j += 1;
    } else if (w === "cent" || w === "cents") {
      if (current >= 100) break;
      current = (current || 1) * 100;
    } else if (w === "mille") {
      total += (current || 1) * 1000;
      current = 0;
    } else if (w in UNITS && w !== "fifty" && w !== "moitie") {
      const joined = j === i ? UNITS[w] : joins(current, UNITS[w], w);
      if (joined === null) break;
      current = joined;
    } else break;
  }
  return { value: total + current, end: j };
}

/** The words of `text`, folded, each French number said in words turned
 * into its figures (« vingt-cinq » → « 25 », « deux mille » → « 2000 »). */
export function saidWords(text: string): string[] {
  const words = fold(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < words.length;) {
    // « pour cent » is a sign, not a hundred.
    if (words[i] === "cent" && out.at(-1) === "pour") {
      out[out.length - 1] = "pourcent";
      i += 1;
      continue;
    }
    if (!isWord(words[i])) {
      out.push(words[i]);
      i += 1;
      continue;
    }
    const { value, end } = numberAt(words, i);
    out.push(String(value));
    i = end;
  }
  return out;
}

/** Every figure of `text`, read as said (« 2 000 » is one, « 50-50 » two). */
export function saidFigures(text: string): string[] {
  const glued = fold(text).replace(/(\d)[\s  .](?=\d{3}\b)/g, "$1");
  return (
    saidWords(glued)
      .join(" ")
      .match(/\d+(?:[.,]\d+)?/g)
      ?.map((n) => n.replace(",", ".")) ?? []
  );
}

/** Every figure of `value` is in `quote`: the model adds none of its own. */
export function figuresFrom(value: string, quote: string): boolean {
  const known = new Set(saidFigures(quote));
  return saidFigures(value).every((n) => known.has(n));
}

// Between two words of the quote, at most this many words of the transcript
// left out (« bah », « euh », « tu vois »), and a few in all.
const GAP = 2;
const gapsAllowed = (words: number) => Math.max(2, Math.floor(words / 4));

/** The quote is in the transcript: every one of its words, in that order,
 * a filler word or two of the transcript left out at most. */
export function quoteInText(quote: string, text: string): boolean {
  const q = saidWords(quote);
  const all = saidWords(text);
  if (q.length === 0) return false;
  const allowed = gapsAllowed(q.length);
  for (let start = 0; start < all.length; start += 1) {
    if (all[start] !== q[0]) continue;
    let at = start;
    let skipped = 0;
    let k = 1;
    for (; k < q.length; k += 1) {
      let next = -1;
      for (let g = 0; g <= GAP && at + 1 + g < all.length; g += 1)
        if (all[at + 1 + g] === q[k]) {
          next = at + 1 + g;
          break;
        }
      if (next === -1) break;
      skipped += next - at - 1;
      if (skipped > allowed) break;
      at = next;
    }
    if (k === q.length && skipped <= allowed) return true;
  }
  return false;
}
