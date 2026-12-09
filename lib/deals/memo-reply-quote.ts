// The quote PO gives of a counterpart's answer, snapped to the mail's own
// words (lot L5): receive_deal_memo_reply keeps PO's reading only when its
// quote is found character for character in the mail (strpos), so the code
// gives the database the passage as the mail writes it — or nothing. A model
// often changes a space, an apostrophe or the case of a first letter, or
// adds quotation marks: those are tolerated, never a word. Pure.

const APOSTROPHES = "'’ʼ";
const QUOTES = '"“”«»';
const MIN_LENGTH = 2;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function tokenPattern(token: string): string {
  return [...token]
    .map((c) =>
      APOSTROPHES.includes(c)
        ? `[${APOSTROPHES}]`
        : QUOTES.includes(c)
          ? `[${QUOTES}]`
          : escape(c),
    )
    .join("");
}

/** The passage of `body` that `quote` copies, as `body` writes it; null
 * when the mail does not say it. */
export function exactQuote(body: string, quote: string): string | null {
  const bare = quote
    .trim()
    .replace(new RegExp(`^[${QUOTES}\\s]+|[${QUOTES}\\s]+$`, "g"), "");
  if (bare.length < MIN_LENGTH) return null;
  if (body.includes(bare)) return bare;
  // The same words, the spaces and the punctuation marks above tolerated;
  // then without a final full stop the model may have added.
  for (const candidate of [bare, bare.replace(/[.!?…]+$/, "")]) {
    const tokens = candidate.split(/\s+/).filter(Boolean);
    if (tokens.join("").length < MIN_LENGTH) continue;
    const found = new RegExp(tokens.map(tokenPattern).join("\\s+"), "iu").exec(
      body,
    );
    if (found) return found[0];
  }
  return null;
}
