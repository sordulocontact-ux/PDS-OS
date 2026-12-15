// How a brief in conversation with PO is presented (Sacha, 14/12/2026):
// « tiles », one screen at a time in the page (proto brief-questions,
// version 10), or « thread », the conversation with the question panel at
// the bottom (version 13). Same engine, same writes, same Brief read back;
// both presentations are kept. The tiles are the ones in use since Sacha
// tried the thread on a Cadrage without an exchange (« tout est vide sauf
// en bas, l'œil cherche l'information »). Going back to the thread = this
// one value (docs/DESIGN.md « Conversation de brief »).

export type BriefLook = "tiles" | "thread";

export const BRIEF_LOOK: BriefLook = "tiles";
