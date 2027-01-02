import { de } from "@/lib/utils/french";
/** The deal memo and the contract of a deal (BIZ 7). */
export const dealMemos = {
  section: "Deal memo",
  none: "Aucun deal memo.",
  // A memo found in the member's own Gmail (Sacha 23/11/2026).
  gmail: {
    found: (from: string, day: string) =>
      `Reçu dans votre Gmail ${de(from)}, le ${day}`,
    file: "Ranger dans le deal",
    filing: "Rangement…",
    filed: "Deal memo rangé dans le deal",
    gone: "Ce mail n'a plus de PDF dans votre Gmail.",
    tooLarge: "Ce PDF dépasse 20 Mo.",
    failed: "Le PDF n'a pas pu être rangé. Réessayez.",
  },
  // The label's PDF, received anywhere (Sacha 23/11/2026).
  deposit: {
    button: "Déposer le memo reçu",
    pending: "Dépôt…",
    done: "Deal memo déposé",
    notPdf: "Déposez le memo en PDF.",
    tooLarge: "Ce PDF dépasse 20 Mo.",
    failed: "Le PDF n'a pas pu être déposé. Réessayez.",
  },
  // The negotiation's gesture in « Maintenant » (DealMemoNow, Sacha
  // 22/11/2026): the deal memo is the accord de principe.
  now: {
    show: "Faire valider le deal memo par la direction",
    validate: "Valider le deal memo",
    validateButton: "Valider",
    write: "Rédiger le deal memo",
    // Its button, not the heading again: the memo is made from the terms.
    writeButton: "Créer le deal memo",
    waiting: (who: string) => `En attente du deal memo ${de(who)}`,
    correct: (who: string) => `Demander la correction à ${who}`,
    resend: (who: string) => `Renvoyer l'accord validé à ${who}`,
    rewrite: "Rédiger la nouvelle version du deal memo",
    waitingAgain: (who: string) =>
      `En attente de la nouvelle version du deal memo ${de(who)}`,
    // The direction on a deal someone else negotiates (Sacha 24/11/2026):
    // the work is theirs, she may still write it.
    waitingWrite: (who: string) =>
      `En attente ${de(who)} : rédiger le deal memo`,
    waitingRewrite: (who: string) =>
      `En attente ${de(who)} : rédiger la nouvelle version du deal memo`,
  },
  toValidate: "À valider",
  receivedFrom: (from: string | null, day: string) =>
    from ? `Reçu ${de(from)}, le ${day}` : `Reçu le ${day}`,
  depositedBy: (who: string | null, day: string) =>
    who ? `Déposé par ${who}, le ${day}` : `Déposé le ${day}`,
  submittedBy: (who: string | null, day: string) =>
    who
      ? `Envoyé à valider par ${who}, le ${day}`
      : `Envoyé à valider le ${day}`,
  correctionTo: (to: string | null, day: string) =>
    to
      ? `Correction demandée à ${to}, le ${day}`
      : `Correction demandée le ${day}`,
  changesBy: (who: string | null, day: string, reason: string) =>
    `${who ?? "La direction"} demande des modifications (${day}) : « ${reason} »`,
  sentTo: (to: string | null, day: string) =>
    to
      ? `Renvoyé le ${day} à ${to}`
      : `Renvoyé le ${day}, autrement que par PDS OS`,
  openFile: "Ouvrir le PDF",
  openFileNamed: (name: string) => `Ouvrir ${name}`,
  file: "Pièce jointe",
  subject: "Objet",
  message: "Message",
  submit: "Envoyer à valider",
  submitted: "Deal memo envoyé à la direction pour validation",
  changes: {
    button: "Demander des modifications",
    title: "Demander des modifications",
    description:
      "Ce qui doit changer, par écrit : le business manager le reçoit, avec ce qui s'est dit en appel.",
    reason: "Ce qui doit changer",
    done: "Modifications demandées",
  },
  // « Demander la correction » (Sacha 22/11/2026): the direction's changes
  // sent to the label from PDS OS, the next version coming back to the deal.
  correction: {
    button: (who: string) => `Écrire à ${who}`,
    title: "Demander la correction",
    description:
      "Les modifications demandées par la direction partent au label depuis PDS OS ; sa nouvelle version revient dans ce deal.",
    subject: (deal: string, received: string | null) =>
      received ? `Re: ${received}` : `Deal memo · ${deal}`,
    message: (reason: string) =>
      `Bonjour,\n\nMerci pour le deal memo. Après relecture, nous souhaitons une modification :\n\n${reason}\n\nPouvez-vous nous renvoyer une version corrigée ?\n\nBien à vous,`,
    done: "Correction demandée",
  },
  send: {
    button: "Renvoyer l'accord validé",
    subject: (deal: string, received: string | null) =>
      received ? `Re: ${received}` : `Deal memo validé · ${deal}`,
    message:
      "Bonjour,\n\nNous vous confirmons notre accord sur le deal memo ci-joint. Nous revenons vers vous avec le contrat.\n\nBien à vous,",
    address: "Adresse du destinataire",
    addressPlaceholder: "adresse@label.com",
    addressMissing: "Écrivez l'adresse du destinataire.",
    fromEmail: "Expéditeur du deal memo",
    copies: (names: string) => `En copie : ${names}`,
    copiesProof: (names: string) => `copie à ${names}`,
    send: "Envoyer",
    sending: "Envoi…",
    sentOtherwise: "Envoyé autrement",
    markSent: "Marquer comme envoyé",
    openMail: "Ouvrir ma messagerie",
    done: "Accord renvoyé",
    failed: "L'e-mail n'est pas parti. Réessayez, ou envoyez-le autrement.",
    disabled: "PDS OS n'envoie pas d'e-mail ici : envoyez-le autrement.",
    noAttachment: "Le deal memo n'a pas pu être joint. Réessayez.",
    invalid: "Écrivez l'objet et le message.",
    missed: (names: string) =>
      `Accord renvoyé. Copie non envoyée à ${names} : adresse inconnue ou privée.`,
  },
  // What PO reads of the latest memo's circuit (lib/assistant/read/deals.ts).
  read: {
    received: "Ce deal memo est arrivé par e-mail du label ou de la marque.",
    submitted: "Il a été envoyé à la direction pour validation.",
    changes: (reason: string) =>
      `La direction demande des modifications : « ${reason} ».`,
    correction: "La correction a été demandée au label.",
    sent: "L'accord validé a été renvoyé.",
  },
  loop: {
    section: "Dans la boucle",
    empty: "Personne d'autre dans la boucle.",
    add: "Mettre dans la boucle",
    title: "Mettre dans la boucle",
    description:
      "Un contact reçoit en copie le deal memo renvoyé ; un membre de l'équipe est prévenu à chaque étape.",
    kind: "Qui",
    kinds: { contact: "Contact du Réseau", member: "Membre de l'équipe" },
    contact: "Contact",
    member: "Membre",
    memberPlaceholder: "Choisir un membre",
    noMember: "Aucun autre membre ne lit ce deal.",
    required: "Choisissez une personne.",
    submit: "Ajouter",
    added: "Ajouté à la boucle",
    remove: "Retirer",
    removed: "Retiré de la boucle",
    copyTo: (email: string) => `En copie : ${email}`,
    told: "Prévenu à chaque étape",
    noEmail: "Sans adresse lisible : pas de copie",
  },
  create: "Nouveau deal memo",
  created: "Deal memo créé",
  validated: "Deal memo validé",
  name: (n: number) => `Deal memo n°${n}`,
  statuses: { draft: "Brouillon", validated: "Validé" },
  meta: (who: string | null, day: string) =>
    who ? `Créé par ${who}, le ${day}` : `Créé le ${day}`,
  validatedBy: (who: string | null, day: string) =>
    who ? `Validé par ${who}, le ${day}` : `Validé le ${day}`,
  noTerms: "Aucun terme écrit au moment du deal memo.",
  changed: "Les termes ont changé depuis ce deal memo.",
  older: "Versions précédentes",
  // The memo of PDS as a letter, in the form of the labels' (Wagram's memo
  // « Projet Dioo », given by Ibé; lib/deals/memo-pdf.ts).
  letter: {
    to: "A",
    from: "FROM",
    mail: "MAIL",
    date: "DATE",
    re: "RE",
    pds: "PDS Records",
    fromLine: (who: string) => `${who} - PDS Records`,
    draft: "DRAFT DOCUMENT - SUBJECT TO CONTRACT – NON CONTRACTUEL",
    hello: "Bonjour,",
    intro:
      "Veuillez trouver ci-dessous les points principaux d'un contrat que PDS Records pourrait vous proposer sur ce projet.",
  },
  pdf: {
    label: "Exporter en PDF",
    pending: "Export…",
    failed: "Le PDF n'a pas pu être créé. Réessayez.",
    file: (deal: string, n: number) => `Deal memo ${deal} n°${n}.pdf`,
  },
  contract: {
    section: "Contrat",
    none: "Aucun contrat lié à ce deal.",
    noneParticipation: "Aucun contrat lié à la participation.",
    fromParticipation: "Contrat de la participation",
    signedOn: (day: string) => `Signé le ${day}`,
    amount: "Montant saisi sur le contrat",
    open: (title: string) => `Ouvrir le contrat « ${title} »`,
    openShort: "Ouvrir",
    link: "Lier un contrat",
    change: "Changer",
    unlink: "Retirer le lien",
    linkTitle: "Contrat du deal",
    linkDescription:
      "Le contrat principal du deal, parmi ceux de son projet ou de son artiste. Les autres contrats de l'opération restent dans Contrats.",
    pick: "Contrat",
    pickPlaceholder: "Choisir un contrat",
    // « Générer le contrat » (DealContractGenerate, 20261122140101).
    generate: "Générer le contrat",
    generateTitle: "Générer le contrat",
    generateDescription:
      "Un modèle validé de Contrats, rempli avec les termes du deal memo validé : vérifiez chaque valeur.",
    generated: "Contrat généré et lié au deal",
    template: "Modèle",
    noTemplate:
      "Aucun modèle validé dans Contrats : faites-en valider un, ou importez le contrat.",
    values: "Valeurs du contrat",
    missing: "Écrivez cette valeur.",
    import: "Importer un contrat",
    importTitle: "Importer un contrat",
    importDescription: "Rempli depuis le deal ; il lui est lié dès l'import.",
    imported: "Contrat importé et lié au deal",
    openPdf: "Ouvrir le PDF",
    absentTerms: (terms: string) => `Absents de ce modèle : ${terms}.`,
    // The contracting's gesture in « Maintenant » (DealContractNow).
    now: {
      create: "Créer le contrat",
      sign: "Faire signer le contrat",
      open: "Ouvrir le contrat",
      participation:
        "Le contrat de la participation est lancé par le chef de projet : il est prévenu de l'accord validé.",
      // The participation's contract as its project's Juridique knows it
      // (DealParticipationNow, Sacha 24/11/2026).
      plan: (person: string) => `Prévoir le contrat ${de(person)}`,
      planWith: (template: string) => `Modèle proposé : ${template}`,
      fee: "Rémunération",
      feeHint: "En euros, vide si aucune.",
      validate: "Valider",
      planned: "Contrat prévu",
      noTemplate:
        "Aucun modèle validé ne correspond : choisissez-le dans le Juridique.",
      choose: "Choisir dans le Juridique",
      info: (person: string) => `En attente des renseignements ${de(person)}`,
      missing: (fields: string) => `Il manque : ${fields}.`,
      fiche: "Ouvrir sa fiche",
      generate: "Générer le contrat",
      generated: "Contrat généré",
      awaiting: (titles: string) =>
        `En attente de l'accord validé sur ${titles}.`,
      notNeeded: (person: string) => `Pas de contrat nécessaire pour ${person}`,
      noLine: (person: string, project: string) =>
        `Le contrat ${de(person)} se prépare dans le Juridique de « ${project} ».`,
      demarche: "Ouvrir dans le Juridique",
      // Who prepares it, for the others.
      waitOwner: (owner: string, todo: string) =>
        `En attente ${/^[aeiouyhàâéèêëîïôöûü]/i.test(owner) ? "d'" : "de "}${owner} : ${todo}`,
      todos: {
        plan: "prévoir le contrat",
        info: "compléter la fiche de renseignements",
        generate: "générer le contrat",
      },
      theOwner: "la cheffe ou le chef de projet",
    },
    title: (deal: string) => `Contrat · ${deal}`,
    submit: "Lier le contrat",
    linked: "Contrat lié",
    unlinked: "Lien retiré",
  },
  compare: {
    title: (n: number) => `Le contrat face au deal memo n°${n}`,
    needMemo: "Validez un deal memo pour le comparer au contrat.",
    needContract: "Liez un contrat pour le comparer au deal memo validé.",
    differs: (count: number) =>
      count === 1
        ? "1 terme que le contrat contredit."
        : `${count} termes que le contrat contredit.`,
    allConform: "Le contrat dit ce que dit le deal memo.",
    amountDiffers: (amount: string) => `Le contrat porte ${amount}`,
    amountMatches: "Le montant du contrat est le même",
    verdicts: {
      conform: "Conforme",
      different: "Différent",
      unchecked: "À vérifier",
    },
    conform: "Conforme",
    different: "Différent",
    noteTitle: (label: string) => `${label} : ce que dit le contrat`,
    note: "Ce que dit le contrat",
    noteRequired: "Dites ce que dit le contrat.",
    save: "Enregistrer",
    checkedBy: (who: string | null, day: string) =>
      who ? `${who}, ${day}` : day,
    saved: "Vérification enregistrée",
  },
  // The memo written by PDS, sent to the counterpart and answered by her
  // (proto docs/protos/deals-parcours.html v5, 20261202150101).
  circuit: {
    // The deal's page (proto `nowCard`, `memoSec`, `waitBlock`,
    // `replyBlock`): « Maintenant » and the section « Deal memo ».
    page: {
      write: "Rédiger le deal memo",
      // The memo is the terms written below: which ones it takes.
      takes: (labels: string[]) => `Il reprend : ${labels.join(", ")}.`,
      rewrite: "Rédiger la nouvelle version du deal memo",
      validate: (n: number) => `Valider le deal memo n° ${n}`,
      validateButton: "Valider le deal memo",
      send: (who: string | null) =>
        who ? `Envoyer le deal memo à ${who}` : "Envoyer le deal memo",
      reply: (who: string) => `Vérifier la réponse ${de(who)}`,
      waitFor: (who: string, act: string) => `En attente ${de(who)} : ${act}.`,
      direction: "la direction",
      theDirection: "La direction",
      theirSide: "l'autre partie",
      // A request for changes signed (ReturnCallout `outcome`).
      motif: {
        direction: "demander des modifications",
        counterpart: "demander une modification",
      },
      docName: (n: number, deal: string) => `Deal memo n° ${n} · ${deal}`,
      writtenBy: (who: string | null, day: string) =>
        who ? `Rédigé par ${who} · ${day}` : `Rédigé le ${day}`,
      viewPdf: "Voir le PDF",
      viewPdfNamed: (name: string) => `Voir le PDF ${name}`,
      messageMissing: "Écrivez le message.",
      // « Ven. 11/12/2026 à 09:42 ».
      at: "à",
      // The answer awaited after a memo sent another way than by e-mail.
      waitOther: "répondre au deal memo",
      // « Je l'ai envoyé autrement », said back.
      sentWay: {
        whatsapp: (day: string) => `Envoyé par WhatsApp le ${day}`,
        their_email: (day: string) => `Envoyé par son e-mail le ${day}`,
        in_person: (day: string) => `Dit de vive voix le ${day}`,
      },
      // After a gesture, where it was made (ResultBanner).
      results: {
        toDirection: (n: number) => `Deal memo n° ${n} envoyé à la direction`,
        validated: "Deal memo validé",
        changes: (who: string | null) =>
          who
            ? `Deal memo renvoyé à ${who} avec votre motif`
            : "Deal memo renvoyé avec votre motif",
        mailed: (who: string, copy: string | null) =>
          copy
            ? `Deal memo envoyé à ${who}, ${copy} en copie`
            : `Deal memo envoyé à ${who}`,
        other: (how: string) => `Envoi noté (${how})`,
        noteReply: (who: string) =>
          `noter la réponse ${de(who)} quand elle arrive`,
        confirmed: (who: string) => `Accord confirmé par ${who}`,
        reopened: (who: string) =>
          `Le deal memo revient en négociation avec la demande ${de(who)}`,
        noted: (who: string | null) =>
          who
            ? `Réponse notée : le deal memo revient à ${who}`
            : "Réponse notée : le deal memo revient en négociation",
        fixed: "Réponse corrigée : le deal memo revient en négociation",
      },
    },
    // Who does what, after « En attente de <nom> : » (the proto's STEPS).
    acts: {
      recap: "rédiger le deal memo",
      recapAgain: "rédiger la nouvelle version du deal memo",
      memo: "valider le deal memo",
      send: (who: string) => `envoyer le deal memo à ${who}`,
      wait: "répondre au mail du deal memo",
      reply: (who: string) => `vérifier la réponse ${de(who)}`,
      ctr: "préparer le contrat",
    },
    toDirection: "Envoyer le deal memo à la direction",
    toDirectionDone: "Deal memo envoyé à la direction pour validation",
    validatedDirect: "Deal memo validé",
    // « ⋯ » of the memo's card (Sacha 02/12/2026).
    menu: {
      label: (name: string) => `Actions pour « ${name} »`,
      view: "Voir",
      download: "Télécharger",
      edit: "Modifier",
      editTitle: "Modifier le deal memo ?",
      editBody:
        "Il revient en négociation : modifiez les termes, puis renvoyez-le à la direction, qui le validera de nouveau.",
      editConfirm: "Modifier le deal memo",
      editPending: "Réouverture…",
      // The direction sends it from here (Sacha 02/12/2026), « Maintenant »
      // staying its sender's.
      send: "Envoyer",
      edited:
        "Deal memo rouvert : modifiez les termes, puis renvoyez-le à la direction",
    },
    statuses: {
      toValidate: "À valider",
      // Just the state on the card (Sacha 02/12/2026: « mets juste validé »).
      validated: "Validé",
      confirmed: "Confirmé",
      validatedBy: (who: string) => `Validé par ${who}`,
      sentTo: (who: string) => `Envoyé à ${who}`,
      sentOtherwise: (how: string) => `Envoyé autrement (${how})`,
      replyReceived: "Réponse reçue",
      confirmedBy: (who: string) => `Confirmé par ${who}`,
      changesBy: (who: string) => `Modification demandée par ${who}`,
      // Reopened by « Modifier » (20261202170101): no reason signed.
      reopenedBy: (who: string) => `Modifié par ${who}`,
    },
    // A request for changes signed by whoever made it.
    motif: (who: string, text: string) => `${who} : « ${text} »`,
    // The mail to the counterpart (mailBlock).
    mail: {
      to: "À",
      // In the empty « À »: whom it is for.
      toPlaceholder: (who: string) =>
        who ? `Adresse e-mail ${de(who)}` : "Adresse e-mail",
      cc: "Cc",
      attachment: "Pièce jointe",
      subject: "Objet",
      message: "Message",
      reminders: "Relance",
      // « Relance »: none, or its rhythm (lib/deals/memo-reminders.ts).
      noReminder: "Pas de relance",
      rhythms: {
        5: "Toutes les 5 h",
        24: "Chaque jour à 10 h",
        48: "Tous les 2 jours à 10 h",
        72: "Tous les 3 jours à 10 h",
        168: "Chaque semaine à 10 h",
      } as Record<number, string>,
      send: "Envoyer",
      sending: "Envoi…",
      done: "Deal memo envoyé",
      defaultSubject: (deal: string) =>
        `${deal} : récapitulatif de notre accord`,
      defaultMessage: (p: {
        firstName: string | null;
        negotiator: string | null;
        callDay: string | null;
        deal: string;
      }) =>
        [
          p.firstName ? `Bonjour ${p.firstName},` : "Bonjour,",
          "",
          `Voici le récapitulatif de ce que ${p.negotiator ? `vous avez convenu avec ${p.negotiator}` : "nous avons convenu"}${p.callDay ? ` au téléphone le ${p.callDay}` : ""}, au sujet de « ${p.deal} ».`,
          "",
          "Pouvez-vous nous confirmer, en répondant à ce mail, que c'est bien ce qui a été convenu ? Le contrat suivra.",
        ].join("\n"),
      // « À », written or kept (Sacha 02/12/2026).
      toMissing: "Indiquez l'adresse du destinataire.",
      toInvalid: "Cette adresse e-mail n'est pas valide.",
      // After the sending, to an address the deal did not know.
      keep: {
        title: (email: string) => `Enregistrer ${email} dans le deal ?`,
        update: (name: string) =>
          `Elle devient l'adresse ${de(name)} dans le Réseau.`,
        create:
          "Un contact du Réseau est créé avec cette adresse et ajouté au deal.",
        name: "Nom",
        nameMissing: "Indiquez son nom.",
        submit: "Enregistrer",
        pending: "Enregistrement…",
        decline: "Non merci",
        done: (name: string) => `Adresse ${de(name)} enregistrée`,
        created: (name: string) => `${name} ajouté au deal`,
        failed: "L'adresse n'a pas pu être enregistrée. Réessayez.",
      },
      sentOn: (day: string, time: string) => `Envoyé le ${day} à ${time}`,
      inCopy: (who: string) => `${who} en copie`,
      // « Envoyé le … · relance tous les 2 jours à 10 h ».
      rhythmOn: (rhythm: string) =>
        `relance ${rhythm.charAt(0).toLowerCase()}${rhythm.slice(1)}`,
    },
    // « Je l'ai envoyé autrement » (fiche « other »).
    other: {
      button: "Je l'ai envoyé autrement",
      title: "Je l'ai envoyé autrement",
      submit: "Enregistrer l'envoi",
      by: "Par",
      on: "Le",
      channels: {
        whatsapp: "WhatsApp",
        their_email: "Son e-mail",
        in_person: "De vive voix",
      },
      sentBy: (how: string, day: string) => `Envoyé par ${how} le ${day}`,
      channelRequired: "Dites par où vous l'avez envoyé.",
      dayRequired: "Dites quand vous l'avez envoyé.",
      done: "Envoi enregistré",
    },
    // « Relancer » and the reminder mail, in the same thread.
    remind: {
      button: "Relancer",
      done: (who: string) => `${who} relancé`,
      subject: (subject: string) =>
        /^re\s*:/i.test(subject) ? subject : `Re: ${subject}`,
      message: (day: string) =>
        `Bonjour,\n\nJe me permets de revenir vers vous au sujet du récapitulatif de notre accord envoyé le ${day}. Pouvez-vous nous confirmer, en répondant à ce mail, que c'est bien ce qui a été convenu ?\n\nMerci,`,
      failed: "La relance n'est pas partie. Réessayez.",
    },
    // « Noter sa réponse » (fiche « reply »), « Confirmer : … » after PO's
    // reading of a mail.
    reply: {
      button: "Noter sa réponse",
      title: "Noter sa réponse",
      fixTitle: "Corriger ce que PO a lu",
      submit: "Enregistrer sa réponse",
      kinds: {
        confirmed: "Confirme l'accord",
        changes_requested: "Demande une modification",
      },
      reason: "Ce qui doit changer",
      kindRequired: "Choisissez sa réponse.",
      done: "Réponse enregistrée",
      read: {
        confirmed: (who: string) => `${who} confirme l'accord`,
        changes_requested: (who: string) => `${who} demande une modification`,
      },
      from: "De",
      confirm: {
        confirmed: "Confirmer : l'accord est confirmé",
        changes_requested: "Confirmer : rouvrir la négociation",
      },
      notThat: "Ce n'est pas ça",
      confirmedDone: "Accord confirmé",
      changesDone: (who: string) => `Modification demandée par ${who}`,
    },
  },
  errors: {
    memo_not_found: "Ce deal memo est introuvable.",
    memo_validated: "Ce deal memo est déjà validé.",
    memo_not_latest: "Seul le dernier deal memo se valide.",
    memo_not_validated: "Comparez un deal memo validé.",
    participation_contract:
      "Le contrat de ce deal est celui de la participation, dans le Juridique.",
    contract_not_linkable:
      "Ce contrat n'appartient ni au projet ni à l'artiste du deal.",
    contract_unchanged: "Ce contrat est déjà lié.",
    no_contract: "Aucun contrat lié à ce deal.",
    check_unchanged: "Rien n'a changé.",
    file_missing: "Le PDF n'a pas pu être déposé. Réessayez.",
    file_already_filed: "Ce PDF est déjà le deal memo.",
    memo_already_filed: "Ce mail est déjà le deal memo du deal.",
    invalid_verdict: "Choisissez « Conforme » ou « Différent ».",
    invalid_term: "Ce terme n'est pas dans le deal memo.",
    memo_submitted: "Ce deal memo est déjà envoyé à valider.",
    memo_changes_requested:
      "Des modifications sont déjà demandées : la version suivante arrivera par e-mail.",
    memo_sent: "Cet accord est déjà renvoyé.",
    memo_correction_sent: "La correction est déjà demandée au label.",
    memo_no_changes:
      "La direction n'a pas demandé de modification sur ce deal memo.",
    reason_required: "Dites ce qui doit changer.",
    loop_unchanged: "Cette personne est déjà dans la boucle.",
    loop_not_found: "Cette personne n'est plus dans la boucle.",
    invalid_loop: "Choisissez une personne.",
    member_cannot_read_deal: "Ce membre ne lit pas ce deal.",
    contact_not_found: "Ce contact est introuvable dans le Réseau.",
    // The circuit of the memo written by PDS (20261202150101).
    memo_not_now:
      "Le deal memo s'envoie à la direction pendant la négociation, après le call.",
    terms_to_check:
      "Vérifiez d'abord les termes lus par PO : confirmez, modifiez ou écartez.",
    memo_no_terms: "Écrivez au moins un terme avant d'envoyer le deal memo.",
    memo_not_sendable:
      "Le deal memo part une fois validé par la direction, à l'accord de principe.",
    sent_channel_required: "Dites par où vous l'avez envoyé.",
    sent_on_required: "Dites quand vous l'avez envoyé.",
    sent_on_future: "Cette date n'est pas encore passée.",
    sent_on_before_validation:
      "Cette date est avant la validation du deal memo.",
    sent_to_required: "Écrivez l'adresse du destinataire.",
    reminders_need_mail: "La relance suit un envoi par e-mail.",
    memo_not_waiting: "Ce deal memo n'attend plus de réponse.",
    memo_not_mailed:
      "Ce deal memo n'est pas parti par e-mail : rien à relancer.",
    reply_kind_required: "Choisissez sa réponse.",
    invalid_source: "Cette réponse est introuvable.",
    no_reply_mail: "Aucune réponse n'est arrivée par e-mail.",
    // « Modifier » a memo written by PDS (20261202170101).
    memo_reopened:
      "Ce deal memo est déjà rouvert : renvoyez sa nouvelle version à la direction.",
    memo_not_reopenable: "Ce deal memo ne se modifie plus à cette étape.",
  } as Record<string, string>,
} as const;
