# Documents de test

Tout est **fictif** : personnes, sociétés, SIRET, IPI, e-mails en `.test`. Un seul univers, calé
sur le jeu de pré-prod : **Mona Lys** et son single **« Néons »**, et la compil **« Assurance 30 »**
(Elio Danvers, Ysolde Marnay, Joss Barelle, Selma Quirin, Tiago Lestrel). Les montants se
recoupent d'un document à l'autre : devis → facture → ligne du relevé bancaire → ligne de budget.

Régénérer : `SCRATCH=/tmp /usr/bin/python3 documents-de-test/.generer.py`

| Fichier | Où le déposer | Ce qu'on doit voir |
| --- | --- | --- |
| `01-calls/call-cadrage-neons-mona-lys.txt` | Page d'un call › déposer la transcription | Compte rendu puis Brief : sortie 12/03/2027, master 05/02, feat. Elio à confirmer, budget 14 000 € (dont 8 000 € pour le clip), paroles 100 % Mona, musique 50/50 avec Bastien Coll |
| `01-calls/call-suivi-mixage-neons.vtt` | Page d'un call (sous-titres Meet avec les voix) | Retours sur le mix V1, mix V2 le 08/12, mastering chez Sélène Vega |
| `01-calls/call-invites-assurance-30.docx` | Page d'un call du projet Assurance 30 | Parts du master (Elio 50 %, Ysolde 30 %), « Ligne 2 » qui ne sort pas seule, IPI, tournage le 05/12 |
| `02-deal/call-negociation-licence-ondes-nord.srt` | Call d'un deal | Termes : licence pour la France, la Belgique, la Suisse et le Canada, 5 ans, 24 %, avance de 12 000 € HT, 6 000 € de marketing |
| `02-deal/deal-memo-ondes-nord-mona-lys.pdf` | Deal › déposer le deal memo | Mêmes termes que le call, à comparer |
| `03-contrats/contrat-featuring-elio-danvers.docx` | Contrats › Nouveau contrat (déposer) | Type, artiste, dates, e-mail et téléphone pré-remplis ; « Créer un modèle réutilisable » |
| `03-contrats/contrat-coproduction-neons.docx` | Contrats › Nouveau contrat | Type coproduction, master 70/30 |
| `03-contrats/contrat-edition-maree-haute.docx` | Contrats › Nouveau contrat | Type édition, IPI reconnu |
| `03-contrats/autorisation-droit-image-figurante.pdf` | Contrats › Nouveau contrat | Type droit à l'image |
| `03-contrats/contrat-mixage-hugo-lemaire-SIGNE.pdf` | Contrats › Nouveau contrat › « Déjà signé » | Classé comme signé, date du 16/11/2026 |
| `04-conception/brief-creatif-clip-et-pochette-neons.md` | Conception › Importer un brief | Livrables, contraintes, références |
| `05-production/devis-*.pdf` | Production › Préparation › devis | Clip 6 500 € HT, matériel 480 € HT, studio 1 800 € HT |
| `06-finance/releve-qonto-novembre-2026.csv` | Finance › Rapprochement › Import CSV | 12 lignes ; 5 sorties ont leur justificatif ci-dessous, 2 entrées (Ondes Nord, CNM) |
| `06-finance/budget-neons.csv` | Finance › Budgets › Importer | 10 lignes, postes et statuts reconnus |
| `06-finance/justificatifs/*` | Finance › Justificatifs | 3 factures en PDF et une photo de ticket (186,40 €), qui correspondent aux lignes du relevé |
| `07-activations/rapport-agence-pulse-influence-neons.xlsx` | Activations › Agence › source | Colonnes reconnues ; une cellule `#N/A` et une ligne vide à signaler |
| `07-activations/suivi-presse-neons.csv` | Activations › Agence (presse) | 4 médias |
| `08-master-audio/neons-maquette.mp3` | Catalogue / Master › Source | Maquette |
| `08-master-audio/neons-mix-v1.wav`, `neons-stems.zip` | Master › Mixage (version, stems) | WAV 24 bits / 48 kHz de 20 s |
| `08-master-audio/neons-master-final.wav` | Master › Master final (ou « master reçu » comme point de départ) | |
| `08-master-audio/pochette-neons-3000.jpg` | Pochette du projet / Distribution | 3000 × 3000 |
