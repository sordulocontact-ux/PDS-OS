// Lists of artists, studio sessions or deals made by hand (Sacha,
// 31/12/2026, « comme dans le Réseau »): each page opens on its lists and
// its own folders, then on the whole table. Client-safe.

export const RECORD_LIST_KINDS = ["artist", "session", "deal"] as const;
export type RecordListKind = (typeof RECORD_LIST_KINDS)[number];

export type RecordList = {
  id: string;
  name: string;
  shared: boolean;
  // The viewer made it: renames, shares and deletes it.
  mine: boolean;
  owner: { personId: string; name: string };
  // In the order they were added; some may be archived since.
  recordIds: string[];
};

/** A record offered by a list's forms, or shown on its folder. */
export type RecordOption = {
  id: string;
  label: string;
  detail?: string;
  // Whose initials stand for it (a session's artist), its label otherwise.
  face?: string;
  pictureUrl?: string | null;
};
