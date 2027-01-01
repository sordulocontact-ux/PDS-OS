// Playlists (Sacha, 07/12/2026, proto du parcours Marketing validé): a pitch
// per platform, whose team chooses; curators of the Réseau once the title is
// out; the playlists obtained.
const day = (d: string) => d;

export const activationPitch = {
  prepare: {
    angle: "Angle",
    angleSource: "Brief de sortie › Positionnement",
    text: "Texte du pitch",
    textPlaceholder:
      "Raconter le titre en quelques phrases : son histoire, son ambiance, à qui il parle.",
    textMissing: "Écrivez le pitch.",
    platforms: "Plateformes",
    curators: "Curateurs du Réseau",
    addCurator: "Ajouter un curateur",
    curator: "Curateur",
    curatorMissing: "Choisissez le curateur dans le Réseau.",
    destinationMissing: "Choisissez au moins une plateforme ou un curateur.",
    launch: "Lancer la campagne",
    launched: "Campagne lancée",
    remove: "Retirer",
    saved: "Pitch enregistré",
    platformsSaved: "Plateformes enregistrées",
    curatorAdded: "Curateur ajouté.",
  },
  platforms: {
    spotify: "Spotify",
    apple_music: "Apple Music",
    deezer: "Deezer",
    amazon_music: "Amazon Music",
    other: "Autre",
  },
  // Where each platform's pitch is deposited (help pages of Spotify and
  // Deezer; Apple Music Pitch is for partners only, no official delay).
  how: {
    spotify: "Sur Spotify for Artists",
    apple_music: "Par The Orchard",
    deezer: "Par The Orchard",
    amazon_music: "Sur Amazon Music for Artists",
  },
  deposit: {
    before: (d: string) => ` · avant le ${day(d)}`,
    copy: "Copier le pitch",
    copied: "Pitch copié.",
    declare: "Pitch déposé",
    declared: (name: string) => `Pitch déposé : ${name}`,
    done: (d: string) => `Déposé le ${day(d)}`,
    late: (d: string) => `Trop tard depuis le ${day(d)}`,
    notDeposited: "Non déposé",
    locked: "Se débloque quand le titre est déposé",
    toDistribution: "Aller à la Distribution",
    fromRelease: (d: string) => `À partir du ${day(d)}, jour de la sortie`,
    send: "Envoyer le pitch",
    sent: (d: string) => `Envoyé le ${day(d)}`,
    sentTo: (name: string) => `Pitch envoyé à ${name}`,
    copyCurator: "Copier",
    declareSent: "Déclarer l'envoi",
    reply: "Noter sa réponse",
    replied: "A répondu",
    repliedDone: (name: string) => `${name} a répondu`,
    close: "Clore les dépôts",
    closed: "Dépôts clos",
    closeMissing: "Déposez au moins un pitch.",
    noAddress: "Pas d'adresse e-mail dans le Réseau : copiez le pitch, puis déclarez l'envoi.",
    subject: (title: string) => `Pitch · ${title}`,
    listen: (url: string) => `Écouter : ${url}`,
  },
  measure: {
    title: "Playlists obtenues",
    add: "Ajouter une playlist",
    addTitle: "Ajouter une playlist",
    slotLabel: "Playlist",
    name: "Nom de la playlist",
    platform: "Plateforme",
    addedOn: "Ajoutée le",
    link: "Lien",
    missing: "Dites le nom, la plateforme et la date d'ajout.",
    urlInvalid: "Le lien doit commencer par https://",
    added: "Playlist ajoutée",
    line: (platform: string, d: string) => `${platform} · ajoutée le ${day(d)}`,
    fans: (n: string) => ` · ${n} fans`,
    open: "Ouvrir",
    close: "Clore l'action",
    closeEmpty: "Clore sans playlist",
    closed: (n: number) =>
      n === 0
        ? "Action close : aucune playlist obtenue"
        : `Action close : ${n} playlist${n > 1 ? "s obtenues" : " obtenue"}`,
  },
  errors: {
    pitch_required: "Écrivez le pitch.",
    pitch_destination_required:
      "Choisissez au moins une plateforme ou un curateur.",
    deposit_required: "Déposez au moins un pitch.",
    activation_not_launched: "Lancez d'abord la campagne.",
  },
};
