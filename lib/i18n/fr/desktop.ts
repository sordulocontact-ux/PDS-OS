/**
 * The Mac app (desktop/): the floating card that records a meeting, and the
 * dictation pill of the global shortcut.
 */
export const desktop = {
  recorder: {
    detected: "Réunion détectée",
    manual: "Enregistrer une réunion",
    record: "Enregistrer",
    close: "Fermer",
    callLabel: "Rattacher à",
    newMeeting: "Nouvelle réunion",
    // The title of a meeting created by the card: « Réunion du 1 décembre à 14:05 ».
    meetingTitle: (when: string) => `Réunion du ${when}`,
    recording: "Enregistrement en cours",
    paused: "Enregistrement en pause",
    pause: "Mettre en pause",
    resume: "Reprendre",
    level: "Son de la réunion",
    stop: "Arrêter et envoyer",
    ended: "L'appel semble terminé",
    // Nothing heard for SILENCE_MS (components/desktop/use-silence.ts).
    silence: {
      title: "Toujours là ?",
      detail: "Aucun son depuis 10 minutes.",
      stay: "Je suis là",
    },
    stopAndSend: "Arrêter et envoyer",
    keepRecording: "Continuer",
    saving: "Sauvegarde…",
    sending: "Envoi…",
    sent: "Envoyé, la transcription démarre dans PDS OS",
    retry: "Réessayer",
    signedOut: "Connectez-vous à PDS OS pour enregistrer vos réunions.",
    openApp: "Ouvrir PDS OS",
    errors: {
      unauthorized: "Votre session a expiré. Reconnectez-vous dans PDS OS.",
      capture:
        "Enregistrement impossible : autorisez le micro et l'enregistrement audio du système dans Réglages Système › Confidentialité et sécurité.",
      start: "La réunion n'a pas pu être créée. Réessayez.",
      send: "L'envoi a échoué. Rien n'est perdu : réessayez.",
    },
  },
  dictation: {
    listening: "Je vous écoute",
    transcribing: "Transcription…",
    copied: "Copié, collez avec ⌘V",
    level: "Niveau du micro",
  },
} as const;
