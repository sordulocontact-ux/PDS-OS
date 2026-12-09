// An imposed deadline of the Cadrage said in words (Sacha, 03/12/2026, on
// « Ces échéances sont-elles justes ? »): a short name, and when, read by
// code: « Tournage · Avant le ven. 08/01/2027 · ferme », « Pitch Spotify ·
// J-21 de chaque sortie ». The same words in the list, the Brief and the
// conflicts. Client-safe.

import { findSaidWhen } from "@/lib/assistant/said-date";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { formatDay } from "@/lib/utils/day";

type DeadlineLike = {
  kind: string;
  label: string | null;
  due_date: string | null;
  release_offset_days: number | null;
  confidence: string;
  source_quote: string | null;
  created_at: string;
};

const t = framingIntel.guide.deadlines;
const kinds = framingIntel.deadlineKinds as Record<string, string>;

/** « Tournage », or the kind's name when PO gave none (« Master final »). */
export const deadlineName = (d: Pick<DeadlineLike, "kind" | "label">) =>
  d.label?.trim() || kinds[d.kind] || kinds.other;

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A release offset in words: « J-21 de chaque sortie ». */
export const releaseOffsetText = (days: number) =>
  days === 0 ? t.onRelease : t.offset(days < 0 ? `J-${-days}` : `J+${days}`);

// A date is a limit unless the sentence said otherwise; a release or a
// promotion falls on its day (no sentence: a deadline added by a person).
function saidBefore(d: DeadlineLike): boolean {
  if (d.source_quote && d.due_date) {
    const said = findSaidWhen(d.source_quote, d.created_at.slice(0, 10));
    if (said?.kind === "date" && said.date === d.due_date) return said.before;
  }
  return d.kind !== "release" && d.kind !== "promotion";
}

/** When the deadline falls, in one phrase: « Avant le ven. 08/01/2027 ·
 * ferme », « J-21 de chaque sortie », « Fin janvier · date à choisir ».
 * « ferme » or « souple » only with a date. */
export function deadlineWhenText(
  d: DeadlineLike,
  // Inside a sentence (« Tournage : avant le … » in the Brief).
  { inline = false }: { inline?: boolean } = {},
): string {
  const text = whenText(d);
  return inline && !text.startsWith("J") ? lower(text) : text;
}

function whenText(d: DeadlineLike): string {
  if (d.due_date) {
    const day = lower(formatDay(d.due_date));
    return `${saidBefore(d) ? t.before(day) : t.on(day)} · ${t.confidences[d.confidence === "estimated" ? "estimated" : "firm"].toLowerCase()}`;
  }
  if (d.release_offset_days !== null)
    return releaseOffsetText(d.release_offset_days);
  const said = d.source_quote
    ? findSaidWhen(d.source_quote, d.created_at.slice(0, 10))
    : null;
  return said?.kind === "vague"
    ? `${upper(said.words)} · ${t.noDate}`
    : upper(t.noDate);
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// Words a name may add to the quote's: the kind's own name (« Sortie de
// Nuit claire » for a release heard as « Nuit claire le 15 janvier ») and
// the small words between.
const LINKS = new Set(["de", "du", "des", "d", "la", "le", "l", "les", "au"]);

/**
 * The short name PO gave a deadline, kept only when it is a name (one to
 * four words) whose every word was said in the quote or names its kind, as
 * verbatim.ts does for a value (« Pitch Spotify » from « On pitche chaque
 * son à Spotify »). Anything else is dropped: the kind names the line.
 */
export function checkedDeadlineLabel(
  label: string | null | undefined,
  quote: string,
  kind: string,
): string | null {
  const name = label?.replace(/[*`#«»"]+/g, "").trim() ?? "";
  const words = fold(name);
  const meaningful = words.filter((w) => !LINKS.has(w));
  if (meaningful.length === 0 || meaningful.length > 4 || name.length > 60)
    return null;
  const said = [...fold(quote), ...fold(kinds[kind] ?? "")];
  const heard = (word: string) =>
    LINKS.has(word) ||
    said.some(
      (w) =>
        w === word ||
        (Math.min(w.length, word.length) >= 4 &&
          (w.startsWith(word) || word.startsWith(w))),
    );
  if (!words.every(heard)) return null;
  return kind === "release" ? releaseName(name, quote) : upper(name);
}

// A release named by its title alone (« Nuit claire », heard in « Nuit
// claire le vendredi 15 janvier ») says what is due: « Sortie de Nuit
// claire », « Sortie de la compilation », with the article said before it.
function releaseName(name: string, quote: string): string {
  if (fold(name).some((w) => w.startsWith("sorti"))) return upper(name);
  const at = quote.toLowerCase().indexOf(name.toLowerCase());
  const written = at >= 0 ? quote.slice(at, at + name.length) : name;
  const before = at >= 0 ? quote.slice(0, at).trimEnd() : "";
  const article = /(?:^|\s)la$/i.test(before)
    ? "de la "
    : /(?:^|\s)le$/i.test(before)
      ? "du "
      : /(?:^|\s)les$/i.test(before)
        ? "des "
        : /(?:^|\s)l['’]$/i.test(before)
          ? "de l’"
          : /^[aeiouyhéèêàâîôû]/i.test(written)
            ? "d’"
            : "de ";
  return `${kinds.release} ${article}${written}`;
}

/** Not a deadline, whatever date it holds: a condition (« Si un contrat
 * n'est pas signé le 4 janvier, on décale le tournage »), or a meeting
 * (« J'ai un call de négociation avec … le jeudi 10 décembre »). */
export function notADeadline(quote: string): boolean {
  const text = fold(quote).join(" ");
  return (
    /^(?:et |mais |alors )?si\b/.test(text) ||
    /\b(?:call|reunion|rendez vous|rdv|meeting|visio)\b/.test(text)
  );
}
