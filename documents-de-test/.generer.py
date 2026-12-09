# Generates the fictional test documents of PDS OS (journeys tests).
import os, subprocess, zipfile, textwrap, html
from pathlib import Path

ROOT = Path("/Users/smoricet/Documents/GitHub/SORDULO/PDS OS/documents-de-test")
TMP = Path(os.environ["SCRATCH"]) / "gen"
TMP.mkdir(parents=True, exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FICTIF = "DOCUMENT FICTIF DE TEST — personnes, sociétés et montants inventés"

CSS = """
body{font-family:Georgia,'Times New Roman',serif;font-size:11pt;line-height:1.45;color:#111;margin:0}
.page{padding:18mm 20mm}
h1{font-size:17pt;text-align:center;margin:0 0 6pt}
h2{font-size:12pt;margin:16pt 0 4pt}
.sub{text-align:center;font-size:10pt;color:#444;margin-bottom:14pt}
.fictif{font-family:Helvetica,Arial,sans-serif;font-size:8pt;color:#a00;text-align:center;letter-spacing:.5px;margin-bottom:10pt}
table{border-collapse:collapse;width:100%;margin:8pt 0;font-family:Helvetica,Arial,sans-serif;font-size:9.5pt}
td,th{border:1px solid #999;padding:4pt 6pt;text-align:left;vertical-align:top}
th{background:#eee}
.r{text-align:right}
.sign{display:flex;justify-content:space-between;margin-top:28pt}
.sign div{width:45%}
.hand{font-family:'Snell Roundhand','Brush Script MT',cursive;font-size:20pt;color:#1a2a6c}
.head{display:flex;justify-content:space-between;font-family:Helvetica,Arial,sans-serif;font-size:9.5pt}
.big{font-family:Helvetica,Arial,sans-serif;font-size:20pt;font-weight:bold}
.tot td{font-weight:bold}
"""

def page(title, body):
    return f"<!doctype html><html lang=fr><head><meta charset=utf-8><title>{html.escape(title)}</title><style>{CSS}</style></head><body><div class=page><div class=fictif>{FICTIF}</div>{body}</div></body></html>"

def write(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    return p

def to_pdf(rel, title, body):
    src = TMP / (Path(rel).stem + ".html")
    src.write_text(page(title, body), encoding="utf-8")
    out = ROOT / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    f"--user-data-dir={TMP/'chrome'}", f"--print-to-pdf={out}", src.as_uri()],
                   check=True, capture_output=True, timeout=120)

def to_docx(rel, title, body):
    src = TMP / (Path(rel).stem + ".html")
    src.write_text(page(title, body), encoding="utf-8")
    out = ROOT / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["textutil", "-convert", "docx", "-output", str(out), str(src)], check=True)

def paras(text):
    out = []
    for block in textwrap.dedent(text).strip().split("\n\n"):
        b = block.strip()
        if b.startswith("## "):
            head, _, rest = b.partition("\n")
            out.append(f"<h2>{html.escape(head[3:])}</h2>")
            if rest.strip():
                out.append("<p>" + html.escape(rest.strip()).replace("\n", "<br>") + "</p>")
        else:
            out.append("<p>" + html.escape(b).replace("\n", "<br>") + "</p>")
    return "\n".join(out)

def sign_block(left, right, signed=False, date=""):
    def side(who):
        name, role = who
        mark = f"<div class=hand>{html.escape(name.split()[0][0] + '. ' + name.split()[-1])}</div>" if signed else "<br><br><br>"
        return f"<div>Pour {html.escape(role)}<br><b>{html.escape(name)}</b><br>« Lu et approuvé »{mark}</div>"
    d = f"<p>Fait à Paris, le {date}, en deux exemplaires originaux.</p>" if date else "<p>Fait à Paris, le ____________, en deux exemplaires originaux.</p>"
    return d + f"<div class=sign>{side(left)}{side(right)}</div>"

# ------------------------------------------------------------------ 01 calls
write("01-calls/call-cadrage-neons-mona-lys.txt", textwrap.dedent("""\
    DOCUMENT FICTIF DE TEST – personnes et montants inventés
    Call de cadrage « Néons » – PDS Records × Mona Lys
    Vendredi 20 novembre 2026, 15:00 – 15:24 (Google Meet)
    Participants : Lina Haddad (cheffe de projet, PDS), Nadia Benali (directrice créative, PDS), Mona Lys (artiste), Karim Haddou (manager de Mona Lys)

    [00:00] Lina Haddad : Bonjour à tous. Aujourd'hui on cadre « Néons », le prochain single de Mona. On veut sortir avec la date, l'équipe, le budget et l'intention claire.
    [00:14] Mona Lys : Ok. Alors « Néons », c'est un morceau de nuit. C'est la ville quand tout est fermé sauf les enseignes. Je voulais quelque chose de froid dans le son mais chaud dans la voix.
    [00:31] Nadia Benali : Tu as des références en tête ?
    [00:34] Mona Lys : Oui, côté son, « Midnight City » de M83 pour les synthés, et Charlotte Day Wilson pour la voix. Visuellement, In the Mood for Love, les couleurs saturées, le rouge et le vert.
    [00:52] Karim Haddou : Et on ne veut surtout pas un clip tourné en studio sur fond blanc. Mona veut de la vraie rue.

    [01:30] Lina Haddad : La date de sortie, vous visiez quoi ?
    [01:33] Karim Haddou : Le vendredi 12 mars 2027. Mona est en tournée en première partie à partir du 20 mars, il faut que le single soit sorti avant.
    [01:44] Lina Haddad : Le 12 mars, c'est noté. Ça veut dire master final au plus tard le 5 février pour la livraison au distributeur.
    [01:52] Mona Lys : Le morceau est maquetté, il reste le mix et le master. On a déjà fait deux sessions au Studio Ressac avec Bastien.

    [02:40] Nadia Benali : Pour le featuring, vous en parliez dans le mail ?
    [02:43] Mona Lys : J'aimerais un couplet d'Elio Danvers. On s'est croisés à une session, il est partant, mais rien n'est signé.
    [02:52] Lina Haddad : Je note : featuring Elio Danvers à confirmer. Il faudra son accord et sa fiche de renseignements avant le mix.
    [03:01] Karim Haddou : Elio a son propre éditeur, je crois que c'est Éditions Rivage. À vérifier.

    [04:10] Lina Haddad : Côté écriture, qui a fait quoi ?
    [04:13] Mona Lys : Paroles : moi à 100 %. Musique : moi et Bastien Coll, moitié-moitié. Si Elio écrit son couplet, on revoit.
    [04:25] Lina Haddad : Paroles 100 % Mona, musique 50 / 50 avec Bastien, sous réserve du couplet d'Elio.

    [05:20] Nadia Benali : Le clip. Vous avez une enveloppe ?
    [05:23] Karim Haddou : On pensait autour de 8 000 euros pour le clip, tout compris.
    [05:29] Lina Haddad : Pour la sortie complète, en comptant le clip, la promo et le mix-master, on serait plutôt sur 14 000 euros.
    [05:38] Karim Haddou : 14 000, ça me va si le label en avance une partie. On en parle avec Ondes Nord la semaine prochaine.
    [05:46] Nadia Benali : Pour le clip, je propose le Collectif Lumen à la réalisation. Ils ont fait le clip de Zéphyr Vega.
    [05:54] Mona Lys : J'adore leur travail. Oui.

    [07:02] Lina Haddad : Le tournage, quand ?
    [07:05] Nadia Benali : Idéalement mi-janvier, de nuit, deux nuits. Vers le canal Saint-Martin et Belleville.
    [07:14] Karim Haddou : Mona n'est pas dispo du 4 au 9 janvier.
    [07:18] Nadia Benali : Alors les nuits du 14 et du 15 janvier.

    [08:30] Lina Haddad : La promo ?
    [08:32] Karim Haddou : On veut une campagne TikTok avec une agence d'influence, et un peu de presse : Les Inrocks, Tsugi, Konbini.
    [08:41] Lina Haddad : Je le mets dans les activations. Pour la cover, Nadia ?
    [08:45] Nadia Benali : Photo de nuit, pas de typo lourde. On shoote la pochette le même soir que le clip pour économiser.

    [09:50] Lina Haddad : Dernier point : est-ce que Mona est encore liée par un contrat avec un autre label ?
    [09:55] Karim Haddou : Non, son contrat avec son ancien label est terminé depuis juin 2026. Elle est libre.
    [10:02] Lina Haddad : Parfait. Je récapitule : sortie le 12 mars 2027, master le 5 février, featuring Elio à confirmer, budget global 14 000 euros dont 8 000 pour le clip, tournage les nuits du 14 et 15 janvier, campagne TikTok et presse.
    [10:20] Mona Lys : C'est ça.
    [10:22] Lina Haddad : Merci à tous, je vous envoie le compte rendu.
    """))

vtt = ["WEBVTT", "", "NOTE Document fictif de test – Call de suivi du mixage « Néons », jeudi 26 novembre 2026"]
cues = [
    ("Lina Haddad", "Hugo, merci de nous prendre entre deux sessions. On fait le point sur le mix V1 de « Néons »."),
    ("Hugo Lemaire", "Avec plaisir. La V1 est partie lundi. Vous avez pu écouter ?"),
    ("Mona Lys", "Oui. J'aime beaucoup l'espace, mais ma voix est trop en avant sur le refrain."),
    ("Hugo Lemaire", "D'accord, je la redescends d'un ou deux décibels sur les refrains et je rajoute un peu de réverbe."),
    ("Bastien Coll", "Et la basse est un peu molle sur le deuxième couplet. Il faudrait plus d'attaque."),
    ("Hugo Lemaire", "Noté. Je compresse plus la basse et je la colle au kick."),
    ("Lina Haddad", "Pour le couplet d'Elio, les pistes arrivent quand ?"),
    ("Mona Lys", "Il enregistre le 2 décembre, Hugo aura les stems le 3."),
    ("Hugo Lemaire", "Alors je livre la V2 le 8 décembre, avec le couplet d'Elio dedans."),
    ("Lina Haddad", "Parfait. Et le mastering, on le fait chez qui ?"),
    ("Hugo Lemaire", "Je recommande Sélène Vega, elle masterise beaucoup en électro-pop. Compter une semaine."),
    ("Lina Haddad", "Ok. Mix V2 le 8 décembre, validation de Mona le 11, mastering avec Sélène Vega ensuite. Merci Hugo."),
]
t = 0
for i, (who, line) in enumerate(cues, 1):
    d = 6 + len(line) // 18
    f = lambda s: f"00:{s//60:02d}:{s%60:02d}.000"
    vtt += ["", str(i), f"{f(t)} --> {f(t+d)}", f"<v {who}>{line}"]
    t += d + 1
write("01-calls/call-suivi-mixage-neons.vtt", "\n".join(vtt) + "\n")

assur = """
    <h1>Transcription — Call des invités « Assurance 30 »</h1>
    <div class=sub>Jeudi 19 novembre 2026, 18:00 – 18:20 (Google Meet)<br>Participants : Lina Haddad (cheffe de projet, PDS), Élise Fabre (business manager, PDS), Elio Danvers, Ysolde Marnay, Joss Barelle (artistes invités), Tiago Lestrel (beatmaker)</div>
""" + paras("""
    [00:00] Lina Haddad : Bonsoir à tous. On fait le point sur la compilation « Assurance 30 » : qui est sur quel titre, les parts, et le tournage du 5 décembre.

    [00:21] Elio Danvers : Moi je suis sur « Pluie d'été » avec la prod de Tiago. Le titre est déjà au catalogue, il a son master.
    [00:30] Tiago Lestrel : Oui, master livré en octobre. Pour la répartition du master, on avait dit 50 / 50 entre Elio et PDS.
    [00:38] Élise Fabre : Confirmé, 50 % Elio, 50 % PDS sur le master de « Pluie d'été ».

    [01:10] Ysolde Marnay : Moi c'est « Marée haute ». J'ai écrit le texte seule, la musique c'est Tiago.
    [01:18] Élise Fabre : Pour le master de « Marée haute », on part sur 30 % pour toi, 70 % PDS, comme dans l'accord.
    [01:25] Ysolde Marnay : Oui. J'ai renvoyé le contrat signé hier soir.
    [01:29] Lina Haddad : Je l'ai bien reçu, il reste à le contresigner de notre côté.

    [02:05] Joss Barelle : Moi je suis sur « Ligne 2 ». Mais le titre n'est pas fini, il me manque un refrain.
    [02:12] Lina Haddad : Il peut sortir avec la compil sans sortir seul ?
    [02:15] Joss Barelle : Oui, pas de sortie seule pour « Ligne 2 ». Seulement dans la compil.
    [02:20] Élise Fabre : Pour Joss, c'est mon interlocuteur côté business, on cale un call avec son manager la semaine prochaine.

    [03:00] Lina Haddad : Selma ne pouvait pas être là. Elle est d'accord sur le principe mais on attend sa fiche de renseignements.
    [03:08] Élise Fabre : Je la relance demain par son manager.

    [03:40] Lina Haddad : Côté édition : Ysolde, tu es à la SACEM ?
    [03:43] Ysolde Marnay : Oui, depuis 2023. Mon numéro IPI c'est le 00745 218 336.
    [03:50] Tiago Lestrel : Moi aussi, IPI 00698 104 552. Mon éditeur c'est Éditions Rivage.
    [03:58] Lina Haddad : Parfait, je mets ça dans le Juridique. Elio, tu n'es pas inscrit ?
    [04:02] Elio Danvers : Non, pas encore. Je compte le faire en janvier.
    [04:06] Lina Haddad : Alors on déclare « Pluie d'été » sans toi pour l'instant et on complète plus tard.

    [05:00] Lina Haddad : Tournage du clip collectif le samedi 5 décembre, au studio Loca Plateau, de 10 h à 20 h. Tout le monde est dispo ?
    [05:08] Elio Danvers : Oui.
    [05:09] Ysolde Marnay : Oui.
    [05:10] Joss Barelle : Je ne peux être là qu'à partir de 14 h.
    [05:14] Lina Haddad : D'accord, on tourne les plans de Joss l'après-midi. Défraiement transport pour tout le monde, repas sur place.
    [05:25] Élise Fabre : Budget du tournage : 10 000 euros, objectif 1 million de streams en trois mois sur Spotify et Deezer.
    [05:34] Lina Haddad : Merci à tous, je vous envoie les fiches à remplir ce soir.
""")
to_docx("01-calls/call-invites-assurance-30.docx", "Transcription Assurance 30", assur)

# ------------------------------------------------------------------ 02 deal
srt_lines = [
    ("Élise Fabre", "Bonjour Paul, merci pour ton temps. On parle de « Néons » de Mona Lys."),
    ("Paul Verdier", "Avec plaisir. Chez Ondes Nord on a adoré la maquette. On propose une licence exclusive."),
    ("Élise Fabre", "Sur quel périmètre ?"),
    ("Paul Verdier", "Le single « Néons » en ferme, et une option sur un EP de 5 à 7 titres."),
    ("Élise Fabre", "L'option se lève à quelle condition ?"),
    ("Paul Verdier", "Si « Néons » dépasse 2 millions de streams cumulés dans les 9 mois après sa sortie."),
    ("Élise Fabre", "D'accord. Territoire ?"),
    ("Paul Verdier", "France, Belgique, Suisse, Canada. Le reste du monde reste à PDS."),
    ("Élise Fabre", "Ça nous va. Durée ?"),
    ("Paul Verdier", "5 ans à partir de la sortie."),
    ("Élise Fabre", "5 ans, d'accord."),
    ("Paul Verdier", "Royalties : 22 % du net encaissé sur le digital."),
    ("Élise Fabre", "On demande 25 %. Mona apporte déjà le master et le clip."),
    ("Paul Verdier", "Je peux monter à 24 %, pas plus."),
    ("Élise Fabre", "Va pour 24 %."),
    ("Paul Verdier", "Avance de 12 000 euros HT à la signature, récupérable sur les royalties."),
    ("Élise Fabre", "Et le marketing ?"),
    ("Paul Verdier", "On s'engage sur 6 000 euros de budget marketing minimum, dont la campagne TikTok."),
    ("Élise Fabre", "Parfait. Tu nous envoies le deal memo quand ?"),
    ("Paul Verdier", "Lundi 30 novembre au plus tard. Signature visée le 15 décembre."),
]
srt = []
t = 0
for i, (who, line) in enumerate(srt_lines, 1):
    d = 5 + len(line) // 20
    f = lambda s: f"00:{s//60:02d}:{s%60:02d},000"
    srt += [str(i), f"{f(t)} --> {f(t+d)}", f"{who} : {line}", ""]
    t += d + 1
write("02-deal/call-negociation-licence-ondes-nord.srt", "\n".join(srt))

memo = """
<h1>Deal memo — Licence exclusive « Néons »</h1>
<div class=sub>Ondes Nord SAS × PDS Records — version du 30 novembre 2026</div>
<table>
<tr><th style="width:32%">Parties</th><td><b>Ondes Nord SAS</b>, 14 rue des Petites-Écuries, 75010 Paris, SIRET 852 147 963 00027, représentée par Paul Verdier (A&amp;R) — paul.verdier@ondesnord.test<br><b>PDS Records</b>, représentée par sa direction — contact@pdsrecords.test</td></tr>
<tr><th>Artiste</th><td>Mona Lys</td></tr>
<tr><th>Objet</th><td>Licence exclusive de l'enregistrement « Néons » (single)</td></tr>
<tr><th>Engagement ferme</th><td>Single « Néons »</td></tr>
<tr><th>Option</th><td>EP de 5 à 7 titres, levée si « Néons » dépasse 2 000 000 de streams cumulés dans les 9 mois suivant sa sortie</td></tr>
<tr><th>Territoires</th><td>France, Belgique, Suisse, Canada (reste du monde conservé par PDS Records)</td></tr>
<tr><th>Durée</th><td>5 ans à compter de la date de sortie</td></tr>
<tr><th>Date de sortie prévue</th><td>12 mars 2027</td></tr>
<tr><th>Royalties</th><td>24 % du net encaissé (digital), 20 % (physique)</td></tr>
<tr><th>Avance</th><td>12 000 € HT, payable à la signature, récupérable sur les royalties</td></tr>
<tr><th>Budget marketing minimum</th><td>6 000 € HT, dont campagne TikTok avec agence d'influence</td></tr>
<tr><th>Livraison</th><td>Master final WAV 24 bits / 48 kHz et métadonnées au plus tard le 5 février 2027 ; clip livré au plus tard le 26 février 2027</td></tr>
<tr><th>Signature visée</th><td>15 décembre 2026</td></tr>
</table>
<p>Le présent deal memo n'a pas valeur de contrat. Il résume les termes négociés le 24 novembre 2026, sous réserve de la signature d'un contrat de licence.</p>
"""
to_pdf("02-deal/deal-memo-ondes-nord-mona-lys.pdf", "Deal memo Néons", memo)

# ------------------------------------------------------------------ 03 contrats
feat = """<h1>Contrat d'engagement d'artiste-interprète invité</h1><div class=sub>Enregistrement « Pluie d'été » — compilation « Assurance 30 »</div>""" + paras("""
    ENTRE LES SOUSSIGNÉS :

    PDS Records, société par actions simplifiée, SIRET 913 482 776 00014, 8 passage Brady, 75010 Paris, représentée par sa direction, ci-après « le Producteur »,

    ET

    Monsieur Elio Danvers, né le 3 avril 1998 à Lyon (69), demeurant 27 rue Oberkampf, 75011 Paris, e-mail elio.danvers@mail.test, téléphone 06 12 48 33 97, ci-après « l'Artiste ».

    ## Article 1 — Objet
    Le Producteur engage l'Artiste pour interpréter en qualité d'artiste invité (featuring) l'enregistrement intitulé « Pluie d'été », produit par Tiago Lestrel, destiné à figurer sur la compilation « Assurance 30 » et à être exploité en single.

    ## Article 2 — Durée
    Le présent contrat prend effet le 1er décembre 2026 et produit ses effets pour une durée de 10 ans à compter de la première exploitation de l'enregistrement.

    ## Article 3 — Rémunération
    En contrepartie de son interprétation, l'Artiste perçoit un cachet forfaitaire de 450 € brut pour la séance d'enregistrement du 2 décembre 2026. Au titre de l'exploitation de l'enregistrement, l'Artiste perçoit 50 % des recettes nettes du master « Pluie d'été », le Producteur conservant 50 %.

    ## Article 4 — Territoire
    Le Monde entier.

    ## Article 5 — Autorisations
    L'Artiste autorise la fixation, la reproduction et la communication au public de son interprétation, ainsi que l'utilisation de son nom, de son image et de sa biographie pour la promotion de l'enregistrement et de la compilation.

    ## Article 6 — Crédits
    L'Artiste sera crédité « Elio Danvers » en qualité d'artiste principal invité (« feat. Elio Danvers »).
""") + sign_block(("Direction PDS Records", "le Producteur"), ("Elio Danvers", "l'Artiste"))
to_docx("03-contrats/contrat-featuring-elio-danvers.docx", "Contrat featuring", feat)

coprod = """<h1>Contrat de coproduction phonographique</h1><div class=sub>Single « Néons » — Mona Lys</div>""" + paras("""
    ENTRE :

    PDS Records, SAS, SIRET 913 482 776 00014, 8 passage Brady, 75010 Paris, représentée par sa direction, ci-après « PDS »,

    ET

    Lys Productions, entreprise individuelle de Madame Mona Lys, SIRET 901 556 234 00011, 12 rue de la Mare, 75020 Paris, e-mail mona.lys@mail.test, téléphone 06 41 22 87 15, ci-après « le Coproducteur ».

    ## Article 1 — Objet
    Les parties s'associent pour produire l'enregistrement « Néons » interprété par Mona Lys, et le vidéoclip qui l'accompagne.

    ## Article 2 — Apports
    PDS prend en charge le mixage, le mastering, le clip et la promotion, pour un budget prévisionnel de 14 000 € HT. Le Coproducteur apporte la maquette et les sessions d'enregistrement déjà réalisées au Studio Ressac.

    ## Article 3 — Propriété du master
    Le master « Néons » appartient à PDS à hauteur de 70 % et au Coproducteur à hauteur de 30 %.

    ## Article 4 — Partage des recettes
    Les recettes nettes d'exploitation sont partagées au prorata de la propriété du master, après récupération par PDS de ses apports.

    ## Article 5 — Durée
    Le contrat prend effet à sa signature et court pour toute la durée de protection des droits voisins.

    ## Article 6 — Territoire
    Le Monde entier. Les parties autorisent PDS à conclure seule une licence avec un tiers, notamment Ondes Nord SAS, pour la France, la Belgique, la Suisse et le Canada.
""") + sign_block(("Direction PDS Records", "PDS"), ("Mona Lys", "le Coproducteur"))
to_docx("03-contrats/contrat-coproduction-neons.docx", "Contrat de coproduction", coprod)

edit = """<h1>Contrat de cession et d'édition d'œuvre musicale</h1><div class=sub>Œuvre « Marée haute »</div>""" + paras("""
    ENTRE :

    PDS Éditions, SAS, SIRET 913 482 776 00022, 8 passage Brady, 75010 Paris, représentée par sa direction, ci-après « l'Éditeur »,

    ET

    Madame Ysolde Marnay, née le 17 septembre 1996 à Nantes (44), demeurant 5 rue des Vignoles, 75020 Paris, e-mail ysolde.marnay@mail.test, téléphone 07 66 31 09 42, sociétaire SACEM, IPI 00745218336, ci-après « l'Auteur ».

    ## Article 1 — Objet
    L'Auteur cède à l'Éditeur, à titre exclusif, les droits de reproduction et de représentation sur les paroles de l'œuvre « Marée haute », composée par Tiago Lestrel (IPI 00698104552, éditeur Éditions Rivage).

    ## Article 2 — Répartition
    Paroles : Ysolde Marnay 100 %. Musique : Tiago Lestrel 100 %. Part éditoriale : PDS Éditions sur la part de l'Auteur.

    ## Article 3 — Rémunération
    L'Auteur perçoit, sur les droits de reproduction mécanique, 50 % des sommes encaissées par l'Éditeur, et l'intégralité de sa part auteur de droits d'exécution publique versée directement par la SACEM.

    ## Article 4 — Durée et territoire
    Pour toute la durée de protection légale, dans le monde entier.

    ## Article 5 — Déclaration
    L'Éditeur s'engage à déclarer l'œuvre à la SACEM dans le mois suivant la signature (bulletin de déclaration).
""") + sign_block(("Direction PDS Éditions", "l'Éditeur"), ("Ysolde Marnay", "l'Auteur"))
to_docx("03-contrats/contrat-edition-maree-haute.docx", "Contrat d'édition", edit)

image = """<h1>Autorisation de droit à l'image</h1><div class=sub>Tournage du vidéoclip « Néons » — nuits des 14 et 15 janvier 2027</div>""" + paras("""
    Je soussigné(e) Inès Robin, née le 9 février 2000, demeurant 41 boulevard de Belleville, 75011 Paris, e-mail ines.robin@mail.test, téléphone 06 78 90 12 34,

    autorise PDS Records, SIRET 913 482 776 00014, et le Collectif Lumen, réalisateur, à me filmer et me photographier lors du tournage du vidéoclip « Néons » de l'artiste Mona Lys, les 14 et 15 janvier 2027 à Paris.

    ## Utilisations autorisées
    Le vidéoclip, ses extraits et teasers, les photos de plateau, la pochette du single, sur tous supports (plateformes de streaming, réseaux sociaux, télévision, presse, affichage), dans le monde entier, pour une durée de 10 ans.

    ## Contrepartie
    Cachet forfaitaire de 150 € brut, repas fournis pendant le tournage.

    ## Retrait
    Je peux demander le retrait des images où j'apparais pour toute utilisation future, sans effet sur les utilisations déjà faites.
""") + sign_block(("Direction PDS Records", "PDS Records"), ("Inès Robin", "la personne filmée"))
to_pdf("03-contrats/autorisation-droit-image-figurante.pdf", "Droit à l'image", image)

mix = """<h1>Contrat de prestation — Mixage</h1><div class=sub>Titre « Néons » — Mona Lys</div>""" + paras("""
    ENTRE :

    PDS Records, SAS, SIRET 913 482 776 00014, 8 passage Brady, 75010 Paris, ci-après « le Client »,

    ET

    Hugo Lemaire, ingénieur du son, micro-entrepreneur, SIRET 842 731 905 00018, 3 rue Ramponeau, 75020 Paris, e-mail hugo.lemaire@mail.test, téléphone 06 33 57 81 26, ci-après « le Prestataire ».

    ## Article 1 — Objet
    Mixage du titre « Néons » interprété par Mona Lys, featuring Elio Danvers : un mix principal, une version instrumentale et une version a cappella.

    ## Article 2 — Livraison
    Mix V1 livré le 23 novembre 2026, mix V2 le 8 décembre 2026. Deux allers-retours de corrections inclus. Livraison en WAV 24 bits / 48 kHz.

    ## Article 3 — Prix
    900 € HT, soit 1 080 € TTC, payable à 30 jours à réception de la facture après validation du mix final.

    ## Article 4 — Droits
    Le Prestataire ne détient aucun droit sur l'enregistrement. Il sera crédité « Mixé par Hugo Lemaire ».

    ## Article 5 — Durée
    Le contrat prend effet le 16 novembre 2026 et prend fin à la validation du mix final.
""") + sign_block(("Lina Haddad", "le Client"), ("Hugo Lemaire", "le Prestataire"), signed=True, date="16 novembre 2026")
to_pdf("03-contrats/contrat-mixage-hugo-lemaire-SIGNE.pdf", "Contrat de mixage signé", mix)

# ------------------------------------------------------------------ 04 conception
write("04-conception/brief-creatif-clip-et-pochette-neons.md", textwrap.dedent("""\
    > Document fictif de test – personnes et montants inventés

    # Brief créatif — « Néons », Mona Lys

    ## Intention
    Un morceau de nuit : la ville quand tout est fermé sauf les enseignes. Froid dans le son, chaud dans la voix. On ne tourne pas en studio : de la vraie rue.

    ## Références
    - Son : « Midnight City » (M83) pour les synthés, Charlotte Day Wilson pour la voix
    - Image : *In the Mood for Love* (Wong Kar-wai), couleurs saturées, rouge et vert
    - Clip de Zéphyr Vega par le Collectif Lumen (cadrage serré, lumière de néon)

    ## Livrables
    1. Vidéoclip 16:9, 3 min 20, + version verticale 9:16 pour TikTok et Reels
    2. Pochette 3000 × 3000 px, photo de nuit, typographie légère, pas de logo lourd
    3. Trois teasers de 15 secondes
    4. Photos de presse (5 portraits, 2 en format paysage)

    ## Contraintes
    - Tournage les nuits du 14 et 15 janvier 2027, canal Saint-Martin et Belleville
    - Pochette shootée le même soir que le clip
    - Livraison du clip au plus tard le 26 février 2027
    - Budget clip : 8 000 € tout compris

    ## Équipe
    - Réalisation : Collectif Lumen
    - Direction créative : Nadia Benali
    - Stylisme : à trouver (budget 450 €)
"""))

# ------------------------------------------------------------------ 05 production (devis)
def quote(num, issuer, addr, siret, client_line, lines, date, valid, extra=""):
    fmt = lambda v: f"{v:,.2f} €".replace(",", " ").replace(".", ",")
    rows = "".join(f"<tr><td>{html.escape(d)}</td><td class=r>{q}</td><td class=r>{fmt(u)}</td><td class=r>{fmt(q*u)}</td></tr>" for d, q, u in lines)
    ht = sum(q * u for _, q, u in lines)
    return f"""<div class=head><div><div class=big>{issuer}</div>{addr}<br>SIRET {siret}</div><div style="text-align:right"><b>{num}</b><br>Date : {date}<br>{valid}</div></div>
<p style="margin-top:18pt"><b>Client :</b> {client_line}</p>
<table><tr><th>Désignation</th><th class=r>Qté</th><th class=r>PU HT</th><th class=r>Total HT</th></tr>{rows}
<tr class=tot><td colspan=3 class=r>Total HT</td><td class=r>{fmt(ht)}</td></tr>
<tr><td colspan=3 class=r>TVA 20 %</td><td class=r>{fmt(ht*0.2)}</td></tr>
<tr class=tot><td colspan=3 class=r>Total TTC</td><td class=r>{fmt(ht*1.2)}</td></tr></table>{extra}"""

CLIENT = "PDS Records — 8 passage Brady, 75010 Paris — projet « Néons » (Mona Lys)"
to_pdf("05-production/devis-realisation-clip-collectif-lumen.pdf", "Devis réalisation clip", "<h1>DEVIS</h1>" + quote(
    "Devis D-2026-042", "Collectif Lumen", "22 rue du Faubourg-du-Temple, 75011 Paris", "887 345 612 00019", CLIENT,
    [("Réalisation et écriture du clip « Néons »", 1, 2200), ("Chef opérateur, 2 nuits", 2, 650), ("Équipe lumière (2 personnes), 2 nuits", 2, 500),
     ("Montage et étalonnage", 1, 1400), ("Version verticale 9:16 et 3 teasers", 1, 600)],
    "27 novembre 2026", "Valable 30 jours", "<p>Acompte de 30 % à la commande (2 340,00 € TTC), solde à la livraison.</p>"))
to_pdf("05-production/devis-location-camera-loca-plateau.pdf", "Devis location matériel", "<h1>DEVIS</h1>" + quote(
    "Devis LP-D-1187", "Loca Plateau", "9 rue de l'Ourcq, 75019 Paris", "799 112 458 00031", CLIENT,
    [("Caméra Sony FX6 + 3 optiques, par nuit", 2, 240), ("Kit lumière LED Aputure, par nuit", 2, 100)],
    "25 novembre 2026", "Valable 15 jours"))
to_pdf("05-production/devis-studio-ressac-mix-voix.pdf", "Devis studio", "<h1>DEVIS</h1>" + quote(
    "Devis RES-2026-77", "Studio Ressac", "61 rue de Lancry, 75010 Paris", "823 667 140 00025", CLIENT,
    [("Journée de studio avec ingénieur (enregistrement voix)", 4, 450)],
    "10 novembre 2026", "Valable 30 jours"))

# ------------------------------------------------------------------ 06 finance
def invoice(rel, title, *a, paid=""):
    body = "<h1>FACTURE</h1>" + quote(*a) + (f"<p><b>{paid}</b></p>" if paid else "")
    to_pdf(rel, title, body)

invoice("06-finance/justificatifs/facture-studio-ressac-F2026-118.pdf", "Facture Studio Ressac",
        "Facture F2026-118", "Studio Ressac", "61 rue de Lancry, 75010 Paris", "823 667 140 00025", CLIENT,
        [("Journée de studio avec ingénieur (enregistrement voix) — 16, 17, 18, 19 nov. 2026", 4, 450)],
        "20 novembre 2026", "Échéance : 20 décembre 2026", paid="Payée par virement le 23/11/2026")
invoice("06-finance/justificatifs/facture-loca-plateau-LP-2026-0457.pdf", "Facture Loca Plateau",
        "Facture LP-2026-0457", "Loca Plateau", "9 rue de l'Ourcq, 75019 Paris", "799 112 458 00031",
        "PDS Records — 8 passage Brady, 75010 Paris — projet « Assurance 30 »",
        [("Location plateau A, journée du 5 décembre 2026 (réservation)", 1, 680)],
        "26 novembre 2026", "Payable à réception")
invoice("06-finance/justificatifs/facture-acompte-collectif-lumen.pdf", "Facture acompte",
        "Facture A-2026-042", "Collectif Lumen", "22 rue du Faubourg-du-Temple, 75011 Paris", "887 345 612 00019", CLIENT,
        [("Acompte 30 % sur devis D-2026-042 (clip « Néons »)", 1, 1950)],
        "28 novembre 2026", "Payable à réception")

# Receipt image (a restaurant ticket, photographed)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 620, 860
img = Image.new("RGB", (W, H), (247, 244, 236))
d = ImageDraw.Draw(img)
mono = ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New.ttf", 26)
monob = ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New Bold.ttf", 32)
y = 40
def ln(txt, font=mono, center=False):
    global y
    w = d.textlength(txt, font=font)
    d.text(((W - w) / 2 if center else 40, y), txt, fill=(30, 30, 30), font=font)
    y += font.size + 12
ln("LE COMPTOIR DU CANAL", monob, True)
ln("118 quai de Jemmapes", center=True); ln("75010 PARIS", center=True); ln("SIRET 512 896 330 00017", center=True)
ln("-" * 34); ln("28/11/2026  21:42   Table 12"); ln("-" * 34)
for item, p in [("6 x Plat du jour", "108,00"), ("6 x Dessert", "42,00"), ("4 x Eau gazeuse", "16,00"), ("4 x Café", "10,40"), ("1 x Supplément", "10,00")]:
    ln(f"{item:<24}{p:>10}")
ln("-" * 34); ln(f"{'TOTAL TTC':<24}{'186,40':>10}", ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New Bold.ttf", 26))
ln(f"{'dont TVA 10 %':<24}{'16,95':>10}"); ln(f"{'CB':<24}{'186,40':>10}"); ln("-" * 34)
ln("Repas équipe tournage", center=True); ln("Merci de votre visite", center=True)
img = img.rotate(2.5, expand=True, fillcolor=(90, 90, 95)).filter(ImageFilter.GaussianBlur(0.6))
p = ROOT / "06-finance/justificatifs/ticket-restaurant-comptoir-du-canal.jpg"
img.save(p, quality=82)

bank = ["Date de la valeur;Montant total (TTC);Nom de la contrepartie;Référence;Libellé;ID de la transaction"]
for row in [
    ("02/11/2026", "-49,00", "Notion Labs", "", "Abonnement Notion novembre", "trx-1101"),
    ("05/11/2026", "4000,00", "CNM Centre national de la musique", "AIDE-2026-3318", "Aide à la production phonographique", "trx-1102"),
    ("09/11/2026", "-230,40", "SNCF Connect", "", "Billets Lyon tournée", "trx-1103"),
    ("16/11/2026", "-38,90", "Uber", "", "Course retour studio", "trx-1104"),
    ("23/11/2026", "-2160,00", "Studio Ressac", "F2026-118", "Facture F2026-118", "trx-1105"),
    ("24/11/2026", "850,00", "SACEM", "REP-2026-Q3", "Répartition droits T3", "trx-1106"),
    ("26/11/2026", "-816,00", "Loca Plateau", "LP-2026-0457", "Réservation plateau 5 décembre", "trx-1107"),
    ("28/11/2026", "-186,40", "Le Comptoir du Canal", "", "CB repas équipe", "trx-1108"),
    ("28/11/2026", "-2340,00", "Collectif Lumen", "A-2026-042", "Acompte clip Néons", "trx-1109"),
    ("30/11/2026", "-1080,00", "Hugo Lemaire", "", "Mixage Néons", "trx-1110"),
    ("30/11/2026", "12000,00", "Ondes Nord SAS", "AV-NEONS", "Avance licence Néons", "trx-1111"),
    ("30/11/2026", "-12,00", "Qonto", "", "Frais de tenue de compte", "trx-1112"),
]:
    bank.append(";".join(row))
write("06-finance/releve-qonto-novembre-2026.csv", "\n".join(bank) + "\n")

budget = ["Libellé;Poste;Sous-poste;Montant HT;Fournisseur;Échéance;Statut"]
for row in [
    ("Réalisation du clip", "Production de contenus", "Clip", "6500", "Collectif Lumen", "26/02/2027", "Devis"),
    ("Location caméra et lumière", "Photo et vidéo", "Matériel tournage", "680", "Loca Plateau", "14/01/2027", "Commandé"),
    ("Studio voix (4 jours)", "Studio", "Enregistrement", "1800", "Studio Ressac", "20/11/2026", "Payé"),
    ("Mixage", "Prestations", "Mix", "900", "Hugo Lemaire", "08/12/2026", "Facturé"),
    ("Mastering", "Prestations", "Master", "450", "Sélène Vega", "05/02/2027", "Devis"),
    ("Stylisme", "Image", "Stylisme", "450", "", "14/01/2027", "Devis"),
    ("Coiffure et maquillage", "Image", "Coiffure maquillage", "300", "", "14/01/2027", "Devis"),
    ("Repas équipe tournage", "Restauration", "", "250", "", "15/01/2027", "Devis"),
    ("Taxis de nuit", "Transport", "", "180", "", "15/01/2027", "Devis"),
    ("Campagne TikTok", "Publicité & promotion", "Influence", "2500", "Agence Pulse", "05/03/2027", "Devis"),
]:
    budget.append(";".join(row))
write("06-finance/budget-neons.csv", "\n".join(budget) + "\n")

# ------------------------------------------------------------------ 07 activations (xlsx + csv)
def col(n):
    s = ""
    while n:
        n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s

def xlsx(rel, sheet, rows):
    def cell(ref, v):
        if isinstance(v, (int, float)):
            return f'<c r="{ref}"><v>{v}</v></c>'
        return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{html.escape(str(v))}</t></is></c>'
    data = "".join(f'<row r="{i}">' + "".join(cell(f"{col(j)}{i}", v) for j, v in enumerate(r, 1)) + "</row>" for i, r in enumerate(rows, 1))
    files = {
        "[Content_Types].xml": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
        "_rels/.rels": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="{sheet}" sheetId="1" r:id="rId1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        "xl/worksheets/sheet1.xml": f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>{data}</sheetData></worksheet>',
    }
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED) as z:
        for k, v in files.items():
            z.writestr(k, v)

xlsx("07-activations/rapport-agence-pulse-influence-neons.xlsx", "Influence", [
    ["Créateur", "Pseudo", "Plateforme", "Catégorie", "Abonnés", "Vues", "Likes", "Commentaires", "Partages", "Enregistrements", "Taux d'engagement", "Lien profil", "Lien vidéo", "Code promo", "Statut"],
    ["Léa Night", "@leanight", "TikTok", "Micro", 84000, 212000, 18400, 640, 1210, 2300, 0.106, "https://www.tiktok.com/@leanight", "https://www.tiktok.com/@leanight/video/7311", "NEONS10", "Publié"],
    ["Sam Ondes", "@samondes", "TikTok", "Macro", 410000, 980000, 71000, 2100, 5400, 9100, 0.089, "https://www.tiktok.com/@samondes", "https://www.tiktok.com/@samondes/video/7312", "NEONS10", "Publié"],
    ["Iris Danse", "@irisdanse", "Instagram", "Micro", 56000, 74000, 6900, 210, 380, 800, 0.112, "https://www.instagram.com/irisdanse", "https://www.instagram.com/reel/Cx31", "", "Publié"],
    ["Théo Vibes", "@theovibes", "TikTok", "Nano", 9800, 15400, 2100, 95, 120, 260, 0.168, "https://www.tiktok.com/@theovibes", "", "", "En attente"],
    ["Nour Paris", "@nourparis", "TikTok", "Micro", 120000, "#N/A", "", "", "", "", "", "https://www.tiktok.com/@nourparis", "", "", "Refusé"],
])
write("07-activations/suivi-presse-neons.csv", "\n".join([
    "Média;Journaliste;Type;Angle;Priorité;Échéance;Commentaire;Lien retombée;Statut",
    "Les Inrocks;Claire Moulin;Chronique;Le retour nocturne de Mona Lys;Haute;12/03/2027;Écoute envoyée le 01/03;;À relancer",
    "Tsugi;Romain Perret;Interview;Les synthés de Néons;Haute;10/03/2027;Interview calée le 05/03;;Confirmé",
    "Konbini;Sarah Diallo;Vidéo;Un clip tourné en une nuit;Moyenne;15/03/2027;;https://www.konbini.com/fr/musique/neons-mona-lys;Publié",
    "Radio Nova;Julien Ferrand;Playlist;Nouveauté de la semaine;Moyenne;14/03/2027;Envoyé au programmateur;;En attente",
]) + "\n")

# ------------------------------------------------------------------ 08 master (audio + cover)
A = ROOT / "08-master-audio"
A.mkdir(parents=True, exist_ok=True)
stems = TMP / "stems"
stems.mkdir(exist_ok=True)
def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)
dur = "20"
ff("-f", "lavfi", "-i", f"aevalsrc='0.9*exp(-mod(t,0.5)*14)*sin(2*PI*52*t)':s=48000:d={dur}", "-c:a", "pcm_s24le", str(stems / "neons-stem-kick.wav"))
ff("-f", "lavfi", "-i", f"aevalsrc='0.4*sin(2*PI*(55+27.5*(mod(floor(t/2),2)))*t)*(0.6+0.4*exp(-mod(t,0.25)*6))':s=48000:d={dur}", "-c:a", "pcm_s24le", str(stems / "neons-stem-basse.wav"))
ff("-f", "lavfi", "-i", f"aevalsrc='0.18*(sin(2*PI*220*t)+sin(2*PI*277.18*t)+sin(2*PI*329.63*t))*(0.5+0.5*sin(2*PI*0.25*t))':s=48000:d={dur}", "-c:a", "pcm_s24le", str(stems / "neons-stem-synthes.wav"))
ff("-f", "lavfi", "-i", f"aevalsrc='0.3*sin(2*PI*(440+6*sin(2*PI*5*t))*t)*lt(mod(t,4),3)':s=48000:d={dur}", "-c:a", "pcm_s24le", str(stems / "neons-stem-voix.wav"))
ins = []
for s in ["kick", "basse", "synthes", "voix"]:
    ins += ["-i", str(stems / f"neons-stem-{s}.wav")]
ff(*ins, "-filter_complex", "amix=inputs=4:normalize=0,volume=0.8", "-c:a", "pcm_s24le", "-ar", "48000", str(A / "neons-mix-v1.wav"))
ff("-i", str(A / "neons-mix-v1.wav"), "-af", "acompressor=threshold=-18dB:ratio=3,loudnorm=I=-10:TP=-1", "-ar", "48000", "-c:a", "pcm_s24le", str(A / "neons-master-final.wav"))
ff("-i", str(stems / "neons-stem-synthes.wav"), "-i", str(stems / "neons-stem-voix.wav"), "-filter_complex", "amix=inputs=2", "-c:a", "libmp3lame", "-b:a", "192k", str(A / "neons-maquette.mp3"))
with zipfile.ZipFile(A / "neons-stems.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(stems.iterdir()):
        z.write(f, f.name)

# Cover 3000 x 3000
S = 3000
cov = Image.new("RGB", (S, S), (8, 6, 20))
cd = ImageDraw.Draw(cov)
for i in range(S):
    k = i / S
    cd.line([(0, i), (S, i)], fill=(int(10 + 40 * k), int(6 + 10 * k), int(28 + 30 * (1 - k))))
glow = Image.new("RGB", (S, S), (0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.rounded_rectangle([600, 700, 2400, 1500], radius=80, outline=(255, 40, 120), width=60)
gd.rounded_rectangle([900, 1800, 2100, 2200], radius=60, outline=(40, 255, 170), width=40)
glow = glow.filter(ImageFilter.GaussianBlur(40))
cov = Image.blend(cov, Image.composite(glow, cov, glow.convert("L")), 0.9)
cd = ImageDraw.Draw(cov)
cd.rounded_rectangle([600, 700, 2400, 1500], radius=80, outline=(255, 120, 180), width=14)
cd.rounded_rectangle([900, 1800, 2100, 2200], radius=60, outline=(150, 255, 210), width=10)
fut = ImageFont.truetype("/System/Library/Fonts/Supplemental/Futura.ttc", 360)
small = ImageFont.truetype("/System/Library/Fonts/Supplemental/Futura.ttc", 150)
for txt, font, yy in [("NÉONS", fut, 1100), ("MONA LYS", small, 2000)]:
    w = cd.textlength(txt, font=font)
    cd.text(((S - w) / 2, yy - font.size / 2), txt, font=font, fill=(255, 235, 245))
cov.save(A / "pochette-neons-3000.jpg", quality=88)
print("ok")
