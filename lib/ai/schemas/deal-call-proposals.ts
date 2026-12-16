import { z } from "zod";

/**
 * What PO reads in the transcript of a deal's call (BIZ 6): the terms whose
 * value was said and the next action (no stage since 21/11/2026: the deal
 * moves by itself, Sacha « ça sert à rien »). Each with
 * the verbatim passage it comes from. Never a value, a date or a number of
 * its own: the code keeps only what it finds in the passage
 * (lib/deals/call-proposals.ts), and a person confirms every proposal in the
 * deal's real forms.
 */

// Same lessons as the other schemas: a leading free-text field (`request`),
// a flat shape, closed values as plain strings checked by code, and
// `.default([])` for the lists.
export const dealCallProposalsSchema = z.object({
  request: z
    .string()
    .describe("En une phrase : ce que le call dit de la négociation."),
  terms: z
    .array(
      z.object({
        term: z
          .string()
          .describe(
            "Clé d'un terme de <terms>, recopiée telle quelle (advance, royalties…).",
          ),
        // The passage first, then what it says: the value and its parts are
        // read from it (02/12/2026: written after them, Claude Haiku 5.5
        // left the parts empty and wrote them into the quote).
        stance: z
          .string()
          .describe(
            "Une seule valeur : pds (proposé par PDS), counter (proposé par l'autre partie), agreed (accepté par les deux).",
          ),
        quote: z
          .string()
          .describe(
            "Passage recopié mot pour mot de la transcription, où la valeur est dite : rien d'autre.",
          ),
        value: z
          .string()
          .describe(
            "La valeur telle qu'elle a été dite, en peu de mots (« 25 % », « 2 000 € », « Monde », « 12 mois »).",
          ),
        // Default empty: ministral-14b leaves the fields that do not apply
        // out, and every term was dropped (Sacha 22/11/2026, « aucune
        // proposition »).
        mode: z
          .string()
          .default("")
          .describe(
            "Pour un montant seulement : advance (avance) ou fee (cachet) ; sinon vide.",
          ),
        yes: z
          .string()
          .default("")
          .describe("Pour un oui/non seulement : yes ou no ; sinon vide."),
        // A split: one line a party, as said (« 50-50 » on the master: PDS
        // and the artist, half each). The code names each party (PDS, the
        // deal's artist, a contact of the Réseau by its exact name) and
        // checks every figure against the quote; no rest is ever computed.
        parts: z
          .array(
            z.object({
              party: z
                .string()
                .describe(
                  "pds (PDS), artist (l'artiste du deal), sinon le nom de la personne ou de la structure tel qu'il est dit.",
                ),
              role: z
                .string()
                .default("")
                .describe(
                  "Pour songwriting_split seulement : le rôle de l'artiste (author, composer, author_composer, arranger, adapter) sur sa ligne, publisher sur la ligne de son éditeur ; sinon vide.",
                ),
              percent: z.string().describe("La part dite (« 50 »)."),
            }),
          )
          .default([])
          .describe(
            "Pour une répartition seulement, une ligne par partie ; sinon vide.",
          ),
      }),
    )
    .default([]),
  nextAction: z
    .string()
    .default("")
    .describe(
      "La prochaine action convenue pendant le call, en une phrase courte, ou vide.",
    ),
  nextActionWhen: z
    .string()
    .default("")
    .describe(
      "Le jour de cette action tel qu'il a été dit (« le 14 mars 2027 », « vendredi »), ou vide.",
    ),
  nextActionQuote: z
    .string()
    .default("")
    .describe(
      "Passage recopié mot pour mot où l'action est convenue, ou vide.",
    ),
});

export type DealCallProposalsOutput = z.infer<typeof dealCallProposalsSchema>;
