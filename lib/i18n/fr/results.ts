// A figure obtained against its objective (Sacha, 07/12/2026: « Résultats »
// in a block, one line per objective; ResultRows).
export const results = {
  results: "Résultats",
  objectives: "Objectifs",
  of: (goal: string) => `sur ${goal}`,
  reached: "Atteint",
  percent: (n: string) => `${n} %`,
  gauge: (n: string) => `${n} % de l'objectif`,
  readOn: (day: string) => `Relevé le ${day}`,
};
