/** A template made for a person and asked of the direction (« Nouveau
 * modèle de contrat »): its name, whether it waits, and a refusal. */
export type RequestState = {
  name: string;
  pending: boolean;
  refusal: { by: string; reason: string } | null;
};
