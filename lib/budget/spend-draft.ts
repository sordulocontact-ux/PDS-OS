// What a spend and a recurring charge have in common while one is typed in
// the « Ajouter une dépense » form: kept when the reader switches between
// « Ponctuelle » and « Récurrente », so nothing is typed twice. Client-safe.

export type SpendDraft = {
  label: string;
  // Euros HT as typed.
  amount: string;
  // The VAT rate in basis points as a string, "" for « not given ».
  vat: string;
  supplierContactId: string;
  supplierName: string;
  // `targetKey` of the budget chosen ("kind:id"), "" for none.
  targetKey: string;
};

/** One-off or recurring: what the form of « Ajouter une dépense » writes. */
export type SpendKind = "once" | "recurring";
