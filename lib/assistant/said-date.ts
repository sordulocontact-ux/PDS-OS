// A date (and hour) said in French, resolved by code against today (UX test
// of 09/10/2026: « vendredi » not understood, « mardi 13 octobre 2026 à 10h »
// dropped, then a meeting prefilled at a plausible but wrong hour). The model
// only copies the user's words (lib/assistant/verbatim.ts checks them);
// today never enters its context, the code reads it here (rule 6,
// docs/ASSISTANT.md § 3 bis). Pure and client-safe.

const MONTHS = [
  "janvier",
  "fevrier",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "aout",
  "septembre",
  "octobre",
  "novembre",
  "decembre",
];
// getUTCDay() order.
const WEEKDAYS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];
const NUMBER_WORDS: Record<string, number> = {
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  douze: 12,
  quinze: 15,
  vingt: 20,
  trente: 30,
};

export type SaidDate = {
  // "2026-10-16".
  date: string;
  // "10:00", or null when no hour was said.
  time: string | null;
};

export type SaidDateResult =
  | ({ ok: true } & SaidDate)
  // « en mars », « début mars », « la semaine prochaine »: no day to put in
  // a date field, never completed by the code.
  | { ok: false; error: "vague" }
  // « mardi 14 octobre » while the 14th is a Wednesday.
  | { ok: false; error: "weekday_mismatch" }
  | { ok: false; error: "unparsed" };

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[\s  ,]+/g, " ")
    .trim()
    .toLowerCase();

const pad = (n: number) => String(n).padStart(2, "0");

function utc(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

const isoOf = (date: Date) => date.toISOString().slice(0, 10);

function addDays(iso: string, days: number): string {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return isoOf(date);
}

function validDate(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? isoOf(date)
    : null;
}

/** The next date with this day and month, today included, when no year is said. */
function nextOccurrence(today: string, month: number, day: number) {
  const year = Number(today.slice(0, 4));
  const thisYear = validDate(year, month, day);
  if (thisYear && thisYear >= today) return thisYear;
  return validDate(year + 1, month, day);
}

// « à 10h », « 10 h 30 », « 14:15 », « midi »: [rest of the text, "HH:MM"].
function splitTime(text: string): [string, string | null] | null {
  if (/\bmidi\b/.test(text))
    return [text.replace(/\b(?:a )?midi\b/, " ").trim(), "12:00"];
  const m = /(?:^|\s)(?:a |vers )?(\d{1,2}) ?(?:h|:) ?(\d{2})?(?=\s|$)/.exec(
    text,
  );
  if (!m) return [text, null];
  const hour = Number(m[1]);
  const minute = Number(m[2] ?? "0");
  if (hour > 23 || minute > 59) return null;
  return [
    (text.slice(0, m.index) + " " + text.slice(m.index + m[0].length)).trim(),
    `${pad(hour)}:${pad(minute)}`,
  ];
}

function count(word: string): number | null {
  if (/^\d{1,3}$/.test(word)) return Number(word);
  return NUMBER_WORDS[word] ?? null;
}

function resolveDay(rest: string, today: string): SaidDateResult | string {
  const text = rest
    .replace(
      /^(?:le|pour|avant|d ici|jusqu au|au plus tard|des|a partir du)\s+/,
      "",
    )
    .replace(/^le\s+/, "")
    .trim();
  if (text === "") return { ok: false, error: "unparsed" };

  if (/^(?:aujourd hui|ce soir|ce matin|cet apres midi|ce midi)$/.test(text))
    return today;
  if (text === "demain" || /^demain (?:matin|soir|apres midi)$/.test(text))
    return addDays(today, 1);
  if (/^apres(?: |-)demain$/.test(text)) return addDays(today, 2);

  let m = /^dans (\S+) (jours?|semaines?)$/.exec(text);
  if (m) {
    const n = count(m[1]);
    if (n === null) return { ok: false, error: "unparsed" };
    return addDays(today, m[2].startsWith("jour") ? n : n * 7);
  }

  // « vendredi », « vendredi prochain », « vendredi en huit ».
  m = new RegExp(`^(${WEEKDAYS.join("|")})(?: (prochain|en huit))?$`).exec(
    text,
  );
  if (m) {
    const target = WEEKDAYS.indexOf(m[1]);
    const current = utc(today).getUTCDay();
    const ahead = (target - current + 7) % 7 || 7;
    return addDays(today, ahead + (m[2] === "en huit" ? 7 : 0));
  }

  // « mardi 13 octobre 2026 », « 13 octobre », « 1er mars ».
  m = new RegExp(
    `^(?:(${WEEKDAYS.join("|")}) )?(\\d{1,2})(?:er)? (${MONTHS.join("|")})(?: (\\d{4}))?$`,
  ).exec(text);
  if (m) {
    const month = MONTHS.indexOf(m[3]) + 1;
    const day = Number(m[2]);
    const date = m[4]
      ? validDate(Number(m[4]), month, day)
      : nextOccurrence(today, month, day);
    if (!date) return { ok: false, error: "unparsed" };
    if (m[1] && utc(date).getUTCDay() !== WEEKDAYS.indexOf(m[1]))
      return { ok: false, error: "weekday_mismatch" };
    return date;
  }

  // « 13/10/2026 », « 13/10 », « 2026-10-13 ».
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (m)
    return (
      validDate(Number(m[1]), Number(m[2]), Number(m[3])) ?? {
        ok: false,
        error: "unparsed",
      }
    );
  m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(text);
  if (m) {
    const date = m[3]
      ? validDate(Number(m[3]), Number(m[2]), Number(m[1]))
      : nextOccurrence(today, Number(m[2]), Number(m[1]));
    return date ?? { ok: false, error: "unparsed" };
  }

  // A month or a week without a day: said, but not a date.
  if (
    new RegExp(
      `^(?:en |debut |fin |mi |courant |vers )?(?:${MONTHS.join("|")})(?: \\d{4})?$`,
    ).test(text) ||
    /^(?:la |cette )?(?:semaine|fin de semaine|fin du mois|mois) ?(?:prochaine?)?$/.test(
      text,
    )
  )
    return { ok: false, error: "vague" };
  return { ok: false, error: "unparsed" };
}

/** A date said in the user's words, resolved against `today` ("2026-10-10",
 * Europe/Paris, read by the caller). */
export function resolveSaidDate(quote: string, today: string): SaidDateResult {
  const split = splitTime(fold(quote));
  if (!split) return { ok: false, error: "unparsed" };
  const [rest, time] = split;
  const day = resolveDay(rest, today);
  return typeof day === "string" ? { ok: true, date: day, time } : day;
}

// --- A date found inside a sentence ------------------------------------------
// An imposed deadline heard in a call (Sacha, 03/12/2026: « le tournage, il
// faut qu'il soit fait avant le 8 janvier, au plus tard » showed « date à
// choisir »). The model only quotes the sentence; the code finds the date in
// it, completes a missing year only when it is safe, and keeps a date said
// relative to the releases as such (« J-21 de chaque sortie »), never turned
// into an invented day.

export type SaidWhen =
  // A day. `before`: said as a limit (« avant le », « au plus tard »);
  // `estimated`: said as approximate (« vers le », « normalement »).
  | { kind: "date"; date: string; before: boolean; estimated: boolean }
  // Relative to each release: « trois semaines avant sa sortie » → -21.
  | { kind: "release_offset"; days: number }
  // Said, but not a day to put in a date field: « fin janvier », or a day
  // whose year cannot be told safely (« le 4 novembre » said in December).
  // `words`: as written in the passage.
  | { kind: "vague"; words: string };

// A day said without its year is completed with its next occurrence after
// the day it was said, only when that is less than six months away: past
// that, the year is a guess, the day stays to confirm.
const SAFE_YEAR_DAYS = 183;

const daysFrom = (from: string, to: string) =>
  Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000);

// Folded one character for one, so a match's index is the same in the
// original passage (its `words` are copied from there).
function foldKeep(text: string): string {
  let out = "";
  for (const char of text) {
    const base = char.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const one = base.length === char.length ? base : " ".repeat(char.length);
    out += /[\s  ’',;:!?()«»"]/.test(one) ? " ".repeat(one.length) : one;
  }
  return out;
}

const WD = WEEKDAYS.join("|");
const MO = MONTHS.join("|");
const COUNT = `\\d{1,3}|${Object.keys(NUMBER_WORDS).join("|")}`;
const DAY_RE = new RegExp(
  `\\b(?:(${WD}) +)?(\\d{1,2})(?:er)? +(${MO})(?: +(\\d{4}))?\\b`,
  "g",
);
const NUMERIC_RE =
  /\b(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?|(\d{1,2})\.(\d{1,2})\.(\d{4}))\b/g;
const IN_RE = new RegExp(`\\bdans +(${COUNT}) +(jours?|semaines?)\\b`, "g");
const OFFSET_RE = new RegExp(
  `\\b(${COUNT}) +(jours?|semaines?) +(avant|apres) +(?:[a-z]+ +){0,3}?sorties?\\b`,
  "g",
);
const J_RE = /\bj ?([-+]) ?(\d{1,3})\b/g;
// « un mois avant la sortie »: a month is not a number of days, said as is.
const MONTH_OFFSET_RE = new RegExp(
  `\\b(?:${COUNT}) +mois +(?:avant|apres) +(?:[a-z]+ +){0,3}?sorties?\\b`,
  "g",
);
const PERIOD_RE = new RegExp(
  `\\b(?:(?:debut|fin|mi|courant|en|vers|avant|d ici) +|mi-)?(?:${MO})(?: +\\d{4})?\\b`,
  "g",
);
const BEFORE_RE =
  /\b(?:avant|d ici|jusqu au|au plus tard|pour|limite|deadline|maximum|max)\b/;
const ESTIMATED_RE =
  /\b(?:vers|environ|a peu pres|autour|normalement|en principe|probablement|idealement|si possible|a priori)\b/;

/**
 * The first deadline said in a passage, read against `said` (the day it was
 * said, "2026-12-03"): a full day first, then a day counted from then
 * (« dans trois semaines »), then a day relative to each release, then a
 * period. Null when the passage says no date at all (« les sorties se font
 * son par son »): it is not a deadline.
 */
export function findSaidWhen(passage: string, said: string): SaidWhen | null {
  const text = foldKeep(passage);
  const words = (index: number, length: number) =>
    passage
      .slice(index, index + length)
      .replace(/\s+/g, " ")
      .trim();
  const before = (index: number) =>
    BEFORE_RE.test(text.slice(Math.max(0, index - 30), index)) ||
    /\bau plus tard\b/.test(text);
  const dated = (date: string, index: number): SaidWhen => ({
    kind: "date",
    date,
    before: before(index),
    estimated: ESTIMATED_RE.test(text),
  });
  const withoutYear = (
    month: number,
    day: number,
    index: number,
    length: number,
  ): SaidWhen | null => {
    const date = nextOccurrence(said, month, day);
    if (!date) return null;
    return daysFrom(said, date) <= SAFE_YEAR_DAYS
      ? dated(date, index)
      : { kind: "vague", words: words(index, length) };
  };

  for (const m of text.matchAll(DAY_RE)) {
    const month = MONTHS.indexOf(m[3]) + 1;
    const day = Number(m[2]);
    const at = m.index;
    if (m[4]) {
      const date = validDate(Number(m[4]), month, day);
      if (!date) continue;
      if (m[1] && utc(date).getUTCDay() !== WEEKDAYS.indexOf(m[1]))
        return { kind: "vague", words: words(at, m[0].length) };
      return dated(date, at);
    }
    const found = withoutYear(month, day, at, m[0].length);
    if (!found) continue;
    if (
      found.kind === "date" &&
      m[1] &&
      utc(found.date).getUTCDay() !== WEEKDAYS.indexOf(m[1])
    )
      return { kind: "vague", words: words(at, m[0].length) };
    return found;
  }

  for (const m of text.matchAll(NUMERIC_RE)) {
    const at = m.index;
    if (m[1]) {
      const date = validDate(Number(m[1]), Number(m[2]), Number(m[3]));
      if (date) return dated(date, at);
      continue;
    }
    const [day, month, year] = m[4]
      ? [Number(m[4]), Number(m[5]), m[6]]
      : [Number(m[7]), Number(m[8]), m[9]];
    if (year) {
      const full = year.length === 2 ? 2000 + Number(year) : Number(year);
      const date = validDate(full, month, day);
      if (date) return dated(date, at);
      continue;
    }
    const found = withoutYear(month, day, at, m[0].length);
    if (found) return found;
  }

  for (const m of text.matchAll(IN_RE)) {
    const n = count(m[1]);
    if (n === null) continue;
    return dated(addDays(said, m[2].startsWith("jour") ? n : n * 7), m.index);
  }

  for (const m of text.matchAll(OFFSET_RE)) {
    const n = count(m[1]);
    if (n === null) continue;
    const days = m[2].startsWith("jour") ? n : n * 7;
    if (days > 365) continue;
    return { kind: "release_offset", days: m[3] === "avant" ? -days : days };
  }
  for (const m of text.matchAll(J_RE)) {
    const n = Number(m[2]);
    if (n > 365) continue;
    return { kind: "release_offset", days: m[1] === "-" ? -n : n };
  }

  for (const m of text.matchAll(MONTH_OFFSET_RE))
    return { kind: "vague", words: words(m.index, m[0].length) };
  for (const m of text.matchAll(PERIOD_RE))
    return { kind: "vague", words: words(m.index, m[0].length) };
  return null;
}
