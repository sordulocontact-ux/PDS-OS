// The terms of a deal as a form (Sacha, 01/01/2027, proto « Négocier un
// deal » v3): each term's usual answers, what the objective asks, and who is
// awaited on them.

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

export const dealNegotiation = {
  title: "Négocier les termes",
  // After a request for changes.
  titleAgain: "Revoir les termes",
  // Whoever may write a deal someone else negotiates.
  edit: "Modifier les termes",
  // What the validated objective asks, under a term's name.
  goal: {
    master: (range: string) => `Objectif : ${range} pour PDS`,
    advance: (text: string) =>
      `Objectif : ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
  },
  // The usual answers, « Autre » opening its field. A share as typed.
  presets: {
    royalties: ["15", "18", "20", "25"],
    territories: ["Monde", "France", "Europe", "Francophonie"],
    durations: ["1 an", "3 ans", "5 ans", "10 ans"],
  },
  other: "Autre",
  noAdvance: "Pas d'avance",
  amount: "Montant hors taxes",
  detail: "Précision",
  examples: {
    credits: (artist: string) => `Ex. : ${artist} en featuring`,
    promo: "Ex. : deux posts Instagram et sa présence au tournage du clip",
    detail: "Sur quoi, combien de temps",
  },
  // Who is awaited, after « En attente de <nom> : ».
  wait: {
    check: (n: number) =>
      plural(
        n,
        "vérifier le terme lu dans le call",
        `vérifier les ${n} termes lus dans le call`,
      ),
    define: "définir les termes du deal",
  },
} as const;
