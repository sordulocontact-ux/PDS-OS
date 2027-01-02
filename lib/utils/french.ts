/** « de Jay », « d'Aya » : l'élision devant une voyelle ou un h. */
export const de = (name: string) =>
  /^[aeiouyàâéèêëîïôûüh]/i.test(name) ? `d'${name}` : `de ${name}`;
