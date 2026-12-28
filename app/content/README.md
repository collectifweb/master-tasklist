# Textes du jeu (`app/content/`)

Tout le texte visible de « La lisière rallumée » vit ici, en JSON UTF-8, avec un dossier par langue (`fr-CA/`). Le code n'écrit aucune phrase lui-même : il choisit un texte, remplit ses gabarits et l'affiche.

| Fichier | Contenu |
|---|---|
| `fr-CA/repliques.json` | La voix de Fanal et ses répliques, classées par situation |
| `fr-CA/lettres.json` | Les lettres de Fanal : matin, matin sans quête, retour, passage à la v2, conversion des niveaux en permis |
| `fr-CA/interface.json` | Les petits textes d'interface (boutons, tris, états, confirmations…) |
| `fr-CA/batiments.json` | Les bâtiments du village : noms, fiches (lot L : la ligne d'ambiance `quoi`, en tête du repli depuis le lot W, la ligne du quartier sous le nom, `bat.fiche.quartier`, l'état dessiné et sa phrase lue, le repli « Comment ça marche » avec la règle `fait`, ou `regle` pour la parcelle et la serre, en crans), états, annonces et textes du catalogue « Construire » (lot L : deux onglets, `bat.catalogue.effet.<type>`, la ligne courte d'une rangée à côté du picto de sa ressource), la commande du visiteur dans la fiche du quai (`bat.commande.*`, lot C), le comptoir du marchand (`bat.comptoir.*`, dont l'échange du jour sous les offres de la semaine, `bat.comptoir.jour.*`, lot T), le morceau de chaque producteur dans le P.-S. de la lettre (`bat.<type>.ps`, lot J). Lus sous `bat.<groupe>.<clé>` ; les raisons de refus viennent de `core/batiments.js` |
| `fr-CA/ancres.json` | Les objets-ancres et mots-clés qui servent à deviner le domaine. Tenu à part, voir le fichier lui-même |

Vérifier un fichier après modification : `python3 -m json.tool app/content/fr-CA/repliques.json > /dev/null`.

## Conventions communes

- Typographie OQLF : apostrophe courbe (’). Espace insécable (U+00A0) avant le deux-points et à l'intérieur des guillemets « ». Pas d'espace avant `?`, `!` et `;`. Points de suspension en un seul caractère (…). Aucun tiret cadratin. Le test `app/tests/core/typographie.test.mjs` vérifie ce qui se contrôle par machine dans les chaînes de `app/core/`, de `app/js/` et dans tous les fichiers de `fr-CA/` : une espace ordinaire avant le deux-points ou avant un guillemet fermant, une espace ordinaire après un guillemet ouvrant, et toute espace avant `;`, `?` et `!`. Il ne balaie ni `app/world/` ni les documents.
- Les `id` de variantes, de lettres et d'objectifs, comme les clés d'interface, ne changent jamais. On ne renumérote pas : une variante retirée laisse son numéro libre, une nouvelle prend le suivant.
- Les quartiers reprennent les identifiants de `ancres.json` : `place` (Place du village), `champs`, `atelier`, `mairie`, `ecole`, `garage`.
- Voix : `fanal`, la seule. Le code ne lit que son `nom` (dans `repliques.json > voix`) ; `role`, `registre` et `motsMax` sont des notes d'écriture.

## Gabarits

Un gabarit s'écrit `{nom}`. Le code le remplace avant l'affichage.

| Gabarit | Valeur |
|---|---|
| `{prenom}` | Prénom du joueur, tiré des réglages (facultatif ; sans prénom, une réplique qui l'emploie est écartée, et dans une lettre « , {prenom} » et « {prenom}, » disparaissent) |
| `{quete}` | Titre de la quête, tel quel, jamais habillé |
| `{quartier}` | Nom du quartier avec son article, `quartier.<id>.the` (« les Champs », « l’Atelier ») |
| `{Quartier}` | La même chose avec une majuscule initiale (« Les Champs ») |
| `{du_quartier}` | `quartier.<id>.of` (« des Champs », « de l’Atelier ») |
| `{au_quartier}` | Forme de lieu, `quartier.<id>.in` (« aux Champs », « sur la Place du village ») |
| `{cout}` | Coût lisible, tiré des données de jeu (« 20 Matériaux et 6 Énergie ») |
| `{rang}` | Nom du nouveau rang du village (« Hameau »), pour `permis.rang` et `permis.rang.bande` seulement ; hors d'un changement de rang, il n'est pas rempli et la variante est écartée |
| `{ville}` | Nom d'une ville de la vraie météo (lot Q), tel que la recherche d'Open-Meteo l'a donné. Pour `tempete.meteo` et `bandeau.tempete.meteo` : la ville de la prévision, notée avec la tempête (`alerteTempete(...).ville`), même si la ville réglée a changé ou a été retirée depuis. Pour `settings.saved.ville` : la ville que le joueur vient de choisir |
| `{n}`, `{p}`, `{l}`, `{d}`, `{points}`, `{cote}`, `{duree}`… | Nombres et valeurs de l'interface, nommés dans chaque clé |
| `{n}`, `{jours}` (`help.materiaux.source`), `{max}` (`permis.fiche.sur`) | Valeurs lues dans le code au moment d'afficher, jamais écrites dans le texte : `{n}` = les Matériaux de la semaine tenue (`SEMAINE_TENUE.materials`), `{jours}` = les jours travaillés qu'elle demande (`SEMAINE_TENUE.jours`), `{max}` = les permis en main à partir desquels la Mairie ne tamponne plus (`PERMIS_EN_MAIN`, lot M). Si le réglage change dans le code, le texte suit |

Dans les textes `monde.*` d'`interface.json`, `{secteur}`, `{du_secteur}` et `{au_secteur}` gardent leur ancien nom mais reçoivent les formes d'un quartier (`the`, `of`, `in`). Les textes des bâtiments (`bat.<groupe>.<clé>`) viennent de `batiments.json`, pas d'`interface.json`.

Trois règles :

1. Un texte dont un gabarit ne peut pas être rempli est écarté du tirage. Exemple : une lettre de retour qui contient `{quete}` quand aucune quête n'est ouverte. Une accolade ne s'affiche jamais.
2. Pas d'accord avec `{quartier}` : le genre et le nombre changent d'un quartier à l'autre (« la Mairie », « l’Atelier »). Les textes passent donc par `{au_quartier}`, `{du_quartier}` ou une apposition, jamais par « {Quartier} est réparé ».
3. Pluriels : les clés qui varient se dédoublent en `.one` et `.other`. Le code choisit avec `new Intl.PluralRules('fr-CA').select(n)` : `one` vaut pour 0 et 1, et `many` se ramène à `other`.

## `repliques.json`

```json
{
  "version": 1,
  "voix": {
    "fanal": { "nom": "Fanal", "role": "…", "registre": "tu", "motsMax": 20 }
  },
  "situations": {
    "quest.done.short": {
      "quand": "Déclencheur, en clair",
      "frequence": 3,
      "variantes": [
        { "id": "quest.done.short.01", "voix": "fanal", "texte": "Fait." },
        { "id": "quest.done.short.07", "voix": "fanal", "quartier": "champs", "texte": "…" }
      ]
    }
  }
}
```

- Les situations disent leur déclencheur dans `quand`. Les voix de la v1 (Solène, Milo, Naïma, ÉCHO-7, Lou, Ambroise) n'existent plus : Fanal parle seul.
- `frequence` : `1`, la situation parle chaque fois. `3`, elle parle à sa première occurrence du jour, puis une fois sur trois (1re, 4e, 7e…).
- `tirage` (facultatif) : `"hasard"` remplace le tirage sans répétition sur 7 jours par un tirage au hasard, par tours (voir plus bas). Seul `fanal.touche` s'en sert.
- Filtres facultatifs d'une variante : `quartier` (le quartier de la quête), `longueurMin` (Durée de la quête au moins égale), `moment` (`matin` de 4 h à 11 h 59, `soir` de 18 h à 3 h 59, heure de Montréal). Une variante sans filtre convient partout.
- Les répliques commentent le domaine, pas le titre de la quête (une seule variante, `quest.done.big.02`, le cite). La mécanique (chiffres, coûts) va dans les puces de l'interface, pas dans la bouche des personnages.

| Situation | Déclencheur |
|---|---|
| `quest.done.short` / `.medium` / `.big` | Quête terminée, Durée 1 à 3 / 4 et 5 / 6 et plus (grand chantier) |
| `quest.already_done` | Quête ajoutée déjà faite |
| `step.done` | Étape cochée |
| `quest.undo` | « Remballer » dans les 24 h |
| `deadline.soon` | Une fois par quête, quand l'échéance passe à 7 jours ou moins |
| `deadline.passed` | Une fois par quête, à la première visite après la date |
| `permis.gagne` | Un permis tombe après quatre jours travaillés, avec la quête payée qui le donne (quête terminée ou ajoutée déjà faite), tant qu'on a moins de 4 permis en main (lot M) |
| `permis.rang` | Une famille fait passer le village à un nouveau rang, qui donne un permis (geste « Accueillir une famille », ou « Livrer » pour la famille du Sud) |
| `permis.rang.bande` | Comme `permis.rang`, pour un rang qui gagne aussi une bande de terrain sur la forêt (le Hameau, lot F) : la réplique le dit, la bande arrive vide |
| `semaine.tenue` | La semaine tenue est payée, avec la quête payée qui la déclenche (quête terminée ou ajoutée déjà faite). Ne dit jamais un nombre de jours et ne parle jamais de série |
| `quartier.monte` | Un quartier monte au niveau 1 (permis placés, travaux payés). Une variante par quartier ; rien aux niveaux 2 et 3 |
| `batiment.construit` | Un bâtiment vient d'être bâti, rebâti ou réparé |
| `marchand.arrive` | Le marchand est au quai : dit quand le quai vient d'être rebâti, à la place de `batiment.construit` (lot V). Avant le lot C, il était aussi dit une fois par semaine ; c'est maintenant le mot du visiteur à commande |
| `commande.arrive.convoi` / `.famille` / `.scientifique` | Le visiteur à commande de la semaine est au quai (lot C) : dit une fois par semaine et par appareil (`oree.visite.v1`), à l'ouverture, après l'accueil, la lettre et le bilan, et après une réplique en cours |
| `commande.livree.convoi` / `.famille` / `.scientifique` | La commande est livrée (geste « Livrer »). Pour la famille du Sud, `permis.rang` prend sa place quand elle fait monter le rang |
| `imprevu.aurore` / `.peche` / `.trouvaille` / `.orignal` | Un bon imprévu arrive (lot I) : dit une fois par appareil, à l'ouverture où il arrive (après l'accueil, la lettre, le bilan et le mot du visiteur, et après une réplique en cours), ou quand il arrive au premier passage du temps après une quête |
| `imprevu.panne` / `.ours` / `.gel` | Un mauvais imprévu frappe (lot I), même moment. Rassure, ne chiffre rien : le prix et les jours sont dans la phrase lue et la fiche |
| `imprevu.regle` | Un dégât est réglé : en payant (geste « Réparer », « Chasser l'ours », « Couvrir la culture »), ou par la quête payée du bon domaine, après `semaine.tenue` |
| `tempete.annonce` | Une tempête de neige est annoncée (lot H) : dite une fois par tempête et par appareil, à la première ouverture pendant les trois jours d'annonce, après l'imprévu du jour. Rassure, ne chiffre rien : les jours, la barre et le prix sont dans le bandeau et la phrase lue |
| `tempete.meteo` | La même annonce, quand la tempête vient de la vraie météo (lot Q : au moins 3 cm de neige prévus dans la ville réglée) : remplace `tempete.annonce`, au même moment. Dit d'où vient la tempête, avec `{ville}` ; rassure, ne chiffre rien |
| `tempete.veille` | La veille, quand la barre n'est pas pleine et que l'annonce a été dite un autre jour. Aucun reproche |
| `tempete.tenue` | Le jour même, la tempête est tenue (barre pleine) |
| `tempete.neige` | Le jour même, la tempête a enseveli un bâtiment (éolienne ou petite serre). Même ton que `imprevu.panne` : ni prix ni nombre de jours |
| `tempete.deneige` | Un bâtiment est déneigé : en payant (geste « Déneiger ») ou par une quête Terrain payée ; prend la place de `imprevu.regle` |
| `saison.serre` | L'objectif d'hiver est atteint, à la récolte de serre qui le complète (geste « Récolter ») |
| `repas.servi` | Le repas de la semaine est servi sur la Place (geste « Servir le repas », lot N) |
| `saison.sucres` | La partie de sucre est faite, et avec elle l'objectif du printemps (geste « Faire la partie de sucre », lot N) |
| `phare.lance` | Une étape du phare est payée (lot O, geste « Bâtir » de sa fiche) : l'échafaudage monte. Ni prix ni nombre de jours, ils sont dans la phrase lue et la fiche |
| `phare.etape` | Une étape du phare est finie, avec la quête payée qui la termine (le 2e jour travaillé depuis son paiement) |
| `phare.debout` | La dernière étape du phare est finie : il est debout, sa lanterne s'allume le temps du moment, puis s'éteint. N'annonce aucun effet de jeu (il n'en a pas) |
| `phare.allume` | Le phare debout est allumé pour la semaine (lot Y, geste « Allumer le phare » de sa fiche). Ni prix ni jour : ils sont dans la phrase lue et la fiche |
| `escale.accueillie` | Les plaisanciers venus au phare sont accueillis (geste « Accueillir » de sa fiche) : ils repartent et laissent un décor dans la remise. Ni prix ni nom du décor : ils sont dans la phrase lue |
| `allure.ralentit` | La semaine où l'allure du village descend d'un cran (lot A). Aucun reproche, aucun chiffre, aucune promesse sur les imprévus |
| `allure.elan` | La semaine où l'allure monte d'un cran (lot A). Même ton : le village suit le pas, rien n'est exigé |
| `famille.arrive` | Une famille s'installe dans un chalet (geste « Accueillir une famille ») |
| `fanal.touche` | On touche Fanal sur la carte (idée d'Alex, 28 décembre 2026) : il sautille et dit un mot, au plus un toutes les 5 secondes (`toucherFanal` dans `js/main.js`). Rien ne change dans la partie, aucune fiche ne s'ouvre. Tirage au hasard (`"tirage": "hasard"`) |
| `return.after_absence` | Première ouverture après 3 jours ou plus sans visite, le jour où le bonus de retour est versé (au plus une fois par 14 jours) |
| `visit.end` | Écran « Tout est enregistré, à demain » |
| `list.empty` | Aucune quête dans la liste |
| `list.all_done` | Plus aucune quête ouverte, au moins une terminée |

Pas encore jouées par le code : `deadline.soon`, `deadline.passed`, `list.empty` et `list.all_done`. Leurs textes existent, aucun geste ne les déclenche pour l'instant.

**Un seul imprévu raconté par ouverture** : le dernier inscrit au registre ce jour-là (le mauvais, quand un bon manqué arrive le même jour). La clé de l'imprévu raconté est gardée sur l'appareil (`oree.imprevu.v1`) : un rechargement ne le répète pas, un autre appareil le raconte à son tour.

**La tempête, étape par étape** (lot H) : chaque étape est racontée une fois par tempête et par appareil (`oree.tempete.v1`, `annonceTempete` dans `js/main.js`) : l'annonce ; la veille (rien si la barre est pleine ; si l'app n'a pas été ouverte avant la veille, c'est l'annonce qui est dite ce jour-là) ; l'issue le jour même (`tempete.tenue` ou `tempete.neige` ; rien pour une tempête passée sans rien abîmer). Si une bulle de Fanal ou une feuille est ouverte, la réplique attend.

**L'allure** (lot A) : la semaine où elle change d'un cran, Fanal le dit une fois par appareil (`oree.allure.v1`, `annonceAllure` dans `js/main.js`), à l'ouverture, après l'accueil, la lettre et le bilan, avant le mot du visiteur et l'imprévu du jour ; il attend la fin d'une réplique en cours et qu'aucune feuille ne soit ouverte. Rien la semaine où elle ne change pas.

**Une seule réplique par action.** Quand plusieurs situations s'appliquent au même geste, la première de cette liste l'emporte : `phare.debout` ou `phare.etape` (lot O : une étape du phare finie par la quête, quatre fois par partie), `permis.gagne`, `semaine.tenue`, `imprevu.regle` (ou `tempete.deneige` pour la neige), `quest.done.big`, `quest.already_done`, puis `quest.done.medium` ou `quest.done.short`. La semaine tenue passe donc après le permis des jours : un seul mot de Fanal par geste, et le bonus reste annoncé à l'écran. À « Accueillir une famille », `permis.rang` prend la place de `famille.arrive` quand un nouveau rang donne un permis ; à « Livrer », il prend de même la place de `commande.livree.famille`. Quand ce rang gagne aussi une bande de terrain (le Hameau), c'est `permis.rang.bande` qui le remplace. Le permis de l'objectif d'automne n'a pas de réplique ; l'objectif d'hiver a la sienne (`saison.serre`), à la récolte qui le complète. L'objectif du printemps a la sienne aussi (`saison.sucres`), au geste qui le fait. Une quête déjà récompensée ne joue aucune de ces situations.

## Tirage sans répétition sur 7 jours

La même règle vaut pour chaque situation de `repliques.json` et pour chaque groupe de `lettres.json`.

1. Candidates : les variantes dont les filtres correspondent, dont les gabarits peuvent être remplis et, pour une lettre, dont la période correspond.
2. Retirer celles tirées pendant les 7 derniers jours de jeu, jour courant compris (du jour J − 6 au jour J). Le jour de jeu va de 4 h à 3 h 59, heure de Montréal (`core/time.js`).
3. Si rien ne reste, reprendre parmi les candidates celle dont le dernier tirage est le plus ancien.
4. Choisir par un tirage déterministe : `hash(situation + jourDeJeu + rang du tirage dans la journée) % nombre de candidates`. Les tests restent reproductibles et un rechargement de page ne change pas la réplique. Pour une lettre, le tirage ne dépend que du jour de jeu.
5. Noter `id → jourDeJeu` : pour les répliques, dans le `localStorage` de l'appareil (`oree.replies.v1`, avec le rang du tirage de la journée) ; pour les lettres, dans l'état du jeu sur le serveur (`game.letters`). La dernière date par `id` suffit.

**Jamais deux fois de suite la même variante** (répliques seulement, lot R2). Avant le tirage de l'étape 4, si la dernière variante dite pour cette situation est encore parmi les candidates retenues et qu'il en reste au moins une autre, on la retire : même passé 7 jours, une situation qui revient chaque semaine (`semaine.tenue`) ne répète pas son dernier mot. L'identifiant de la dernière variante dite est gardé par situation, dans le même `oree.replies.v1`, sous la clé `>situation` (`js/content.js`). S'il n'y a qu'une seule variante candidate, elle joue : la règle ne bloque jamais une réplique.

Chaque situation compte au moins 4 variantes sans filtre, de 4 à 6 (comptées le 6 octobre 2026, après le lot R2) ; `batiment.construit`, `famille.arrive`, `list.empty` et `semaine.tenue` en ont 4, `permis.gagne` et `permis.rang` en ont 5 depuis le lot R2, `marchand.arrive` aussi (lot V), et les huit situations `imprevu.*` (lot I, relues le 7 octobre 2026 : au plus 17 mots et 86 caractères, aucun chiffre, aucun reproche) ; les six du lot H (`tempete.*` et `saison.serre`) en ont 5 (mesurées le 7 octobre 2026 : au plus 15 mots et 78 caractères, aucun chiffre), comme les deux du lot A (`allure.*`, mesurées le 7 octobre 2026 : au plus 13 mots et 77 caractères, aucun chiffre) et les six du lot C (`commande.*`, mesurées le 8 octobre 2026 : au plus 16 mots et 86 caractères, aucun chiffre), ainsi que `permis.rang.bande` (lot F, mesurée le 8 octobre 2026 au soir avec « Hameau » : au plus 16 mots et 85 caractères, aucun chiffre), et les deux du lot N (`repas.servi`, `saison.sucres`, mesurées le 9 octobre 2026 : au plus 13 mots et 66 caractères, aucun chiffre), et les trois du lot O (`phare.lance`, `phare.etape`, `phare.debout`, mesurées le 30 octobre 2026 : au plus 16 mots et 87 caractères, aucun chiffre), et les deux du lot Y (`phare.allume`, `escale.accueillie`, mesurées le 31 octobre 2026 : au plus 15 mots et 81 caractères, aucun chiffre). `tempete.meteo` (lot Q) en a 4 (mesurées le 11 octobre 2026, sans le nom de la ville : au plus 15 mots et 71 caractères, aucun chiffre). Seule exception : `quartier.monte` a six variantes, mais toutes filtrées par `quartier`, aucune sans filtre, et chacune ne joue qu'au niveau 1 de son quartier.

**Le tirage au hasard** (`"tirage": "hasard"`, `fanal.touche` seulement) : on touche Fanal autant qu'on veut, et la règle des 7 jours lui ferait vite répéter le même mot. Une variante est tirée au hasard parmi celles qui n'ont pas encore été dites dans le tour en cours ; quand toutes l'ont été, un nouveau tour commence, jamais par la dernière dite. Le tour est gardé dans `oree.replies.v1`, sous la clé `~situation` (`tirageHasard`, `js/content.js`). Les 10 variantes de `fanal.touche` ont été mesurées le 28 décembre 2026 : au plus 12 mots et 54 caractères, aucun chiffre, rien sur la mécanique.

## `lettres.json`

```json
{
  "version": 1,
  "signature": "fanal",
  "matin": [ { "id": "matin.01", "texte": ["Bon matin.", "… « {quete} »."], "periode": "automne" } ],
  "matinSansQuete": [ { "id": "matin_sans_quete.01", "texte": ["…"] } ],
  "retour": [ { "id": "retour.01", "texte": ["…"] } ],
  "passage": [ { "id": "passage.v2", "texte": ["…"] } ],
  "conversion": [ { "id": "conversion.permis", "zero": ["…"], "one": ["…"], "other": ["… {n} …"] } ]
}
```

- `texte` : un paragraphe par élément. Le premier est la salutation. La lettre est signée par la voix de `signature`.
- `matin` : à la première ouverture du jour de jeu. Contient toujours `{quete}`, la quête en tête de la Cote (la plus courte au ralenti). Sans quête ouverte, on tire dans `matinSansQuete`. Jamais le jour où la partie commence.
- Le P.-S. (lot J) : sous la signature de la lettre du matin (`matin` ou `matinSansQuete`), quand le village a produit à l'ouverture du jour ; rien sinon. Gabarit `letter.ps` d'`interface.json` (« P.-S. Le village a déjà fait sa part aujourd'hui : {liste}. ») ; `{liste}` réunit, avec « et » avant le dernier, un morceau par production : `bat.<type>.ps` de `batiments.json` (« {n} Énergie de l'éolienne »), plus `bat.cabane.ps.sirop` pour l'Énergie du sirop vendu au marchand. Espace insécable entre `{n}` et la ressource, pour qu'un nombre ne finisse jamais seul en bout de ligne.
- `retour` : à la première ouverture après 3 jours ou plus sans visite, à la place de la lettre du matin, le jour où le bonus de retour est versé (+10 Énergie, au plus une fois par 14 jours). Une absence de 3 jours ou plus qui tombe moins de 14 jours après le dernier bonus n'a ni lettre de retour ni réplique `return.after_absence` : la lettre du matin continue.
- `periode` (facultatif) : `automne` de septembre au 14 novembre, `neige` du 15 novembre au 30 avril. Sans `periode`, la lettre convient toute l'année ; de mai à août, seules ces lettres jouent.
- `passage` : la lettre de passage à la v2 (`passage.v2`), montrée une seule fois à une partie convertie depuis la v1 (`game.migratedAt`), jamais à une partie neuve. Elle prend la place de la lettre du matin ce jour-là. Si les écrans d'accueil viennent d'être montrés, elle attend la visite suivante.
- `conversion` : la lettre de conversion des niveaux en permis (`conversion.permis`), montrée une seule fois à une partie v2 d'avant les permis, c'est-à-dire qui porte `game.permis.cadeau` (le nombre d'anciens niveaux devenus des permis). Le texte a trois formes selon ce nombre : `zero`, `one` ou `other` (`{n}` = le nombre). Elle prend la place de la lettre du matin ce jour-là et, comme la lettre de passage, attend la visite suivante si les écrans d'accueil viennent d'être montrés. Une partie convertie depuis la v1 n'en reçoit pas : la lettre de passage lui parle des permis.

## `interface.json`

Un objet plat `clé → texte`. Les clés sont stables, en anglais minuscule avec des points, et regroupées par préfixe. Seule exception : le segment d'identifiant de quartier reprend celui d'`ancres.json` (`quartier.mairie.name`).

| Préfixe | Usage |
|---|---|
| `nav` | Nom du bouton des Réglages |
| `quest`, `step`, `field`, `recurrence`, `status` | Boutons, formulaire et statuts d'une quête |
| `sort` | Les 7 tris (Cote, Priorité, Échéance, Courtes d'abord, Faciles d'abord, Plus anciennes, Plus récentes) |
| `why` | Gabarits du « Pourquoi? », une ligne par composante de la Cote |
| `duration`, `deadline` | Durée estimée ; échéance en pastille (`deadline.label.*`, majuscule) ou dans une phrase (`deadline.phrase.*`) |
| `resource`, `gain` | Noms des ressources et du Permis (`resource.permis`, cinquième puce de la barre), gains affichés (dont `gain.permis`, « +1 permis », lu aux lecteurs d'écran ; à l'écran, l'annonce montre « +1 » et le pictogramme) |
| `sr`, `a11y` | Annonces pour lecteurs d'écran (région `aria-live`), dont `sr.semaine` (la semaine tenue : Matériaux de plus), et libellés d'accessibilité |
| `announce` | Fin de l'annonce de gain à l'écran : « Déjà comptée », « Remballée », « → Champs » (`announce.quartier_to`) et « Semaine tenue » (`announce.semaine`, qui remplace le quartier ce jour-là) |
| `state` | Chargement, vide, hors ligne, synchronisation, conflit, erreurs |
| `confirm` | Confirmations (suppression, remballage) |
| `visit`, `letter`, `review` | Écrans de jeu : fin de visite, lettre du matin, bilan de la semaine et semaines passées (dont `review.tenue`, la ligne « Semaine tenue : +{n} Matériaux », écrite seulement pour une semaine qui l'a payée) |
| `quartier` | Formes de chaque nom de quartier (`name`, `the`, `of`, `in`) et domaine regroupé (`domain`) ; la fiche d'un quartier : `fiche` (lignes, boutons, raisons ; `fiche.prix.sr`, le prix lu ; `fiche.repli` et `fiche.regle`, le repli « Comment ça marche »), `compare` (l'avant et l'après, lot L : le nom de chaque réglage, les légendes, le sens quand un chiffre plus bas est meilleur, les phrases lues), `prix.manque` (« il manque N » sous une pastille), `effet` (une phrase par réglage que les niveaux changent), `cout` (le prix d'un niveau en permis, lu par le catalogue), `sr` (phrase lue après l'achat, reprise par la carte de récompense) ; `recompense` (la carte de récompense, lot L : « Niveau {n} », « Continuer ») ; `catalogue` (onglet « Quartiers » du catalogue « Construire » ; `catalogue.unite.<réglage>`, le mot court après « 4 → 5 ») |
| `accueil`, `pas`, `bandeau`, `saison` | Les trois écrans d'accueil, les cinq premiers pas (`pas.<id>.nom`, `pas.geste.*`), le bandeau (Aujourd'hui : `bandeau.jour.*` ; Cette semaine : `bandeau.semaine.*` ; les objectifs de la semaine et de la saison, montrés dans la fiche du rang : `bandeau.commande.*`, `bandeau.repas`, `bandeau.saison.*`), les saisons |
| `monde` | La carte : région, commandes (Construire, Quêtes, Vue, Réglages ; Rapprocher, Éloigner, Toute l'île), plaques de quartier (`monde.niveau.court`, « niv. 2 »), noms des objets |
| `decors` | Les décors à placer soi-même (lot K) : noms (`decors.<id>.nom`, et `decors.<id>.le` avec l'article), onglet « Décors » du catalogue (`decors.catalogue.*`), barre de pose sur la carte (`decors.pose.*`), phrases lues (`decors.sr.*`). Les six décors uniques des escales du phare (lot Y) ont leurs noms ici aussi (`decors.canot`, `decors.ancre`, `decors.cloche`, `decors.girouette`, `decors.bouee`, `decors.filet`). Le nom d'un coin (« à la Mairie, coin 2 ») et le groupe des repères sont dans `monde.coin.*` et `monde.pose.groupe` |
| `escales` | Le phare allumé et ses escales (lot Y) : la ligne d'en tête et la légende du dessin quand il est allumé (`escales.ligne.allume`, `escales.fig.allume`), l'état de la lanterne (`escales.lanterne.*`), « les plaisanciers arrivent demain » (`escales.route`), la carte des plaisanciers (`escales.titre`, `escales.qui`, `escales.accueillir`, `escales.accueillir.label`), « Allumer le phare » et son prix lu (`escales.allumer`, `escales.allumer.prix.sr`), la règle du repli (`escales.regle`), les phrases lues (`escales.sr.*`). La bulle du phare est dans `monde.bulle.escale` |
| `help`, `permis` | Aide des quatre premières puces de la barre (Énergie, Matériaux, Nourriture, Habitants) : ce que c'est, d'où ça vient, à quoi ça sert. La phrase « d'où ça vient » des Matériaux dit la semaine tenue (gabarit, voir plus haut). La puce Permis ouvre sa propre fiche, lot L : `permis.fiche.*` (sous-titre, « En main » et « sur 4 au plus », « Le prochain » et son délai au singulier, au pluriel ou à zéro, la règle des crans, la phrase du plafond, le coût des niveaux, le repli des autres sources) |
| `essai` | Version d'essai : texte du décalage de date et bouton « Jour suivant » |
| `migration`, `token`, `settings` | Messages du passage à la v2 (gestes de la v1 écartés de la file), code d'accès, réglages (prénom ; « Quête par défaut » : `settings.quete`, `settings.quete.hint`, `settings.quete.attente` pour la feuille ouverte avant la lecture de la partie, `settings.saved.quete` ; « Économie de batterie », lot E : `settings.batterie`, `settings.batterie.hint`, et l'annonce de l'enregistrement, `settings.saved.batterie` quand elle est cochée, `settings.saved.vivante` quand elle est décochée ; « Météo du village », lot Q : `settings.meteo.*`, `settings.saved.ville` et `settings.saved.ville.retiree` ; « Version du jeu », lot U : `settings.maj.*`, 17 clés, dont les phrases d'état de la mise à jour) |

Durée correspond au champ `length` d'une tâche, Effort au champ `difficulty`.

## Règles d'écriture

- Français québécois standard et tutoiement.
- Jamais « tu n'as pas », « manqué », « négligé », ni rien qui culpabilise. Une échéance passée n'est ni rouge ni un échec. « En retard » n'apparaît dans aucun texte du jeu.
- Mots du jeu : Quête, Cote, Étape, Énergie, Matériaux, Nourriture, Habitants, permis, quartier, rang, bâtiment. Confiance, Lueur, Fil libre, Secteur, Lot, Avis, Préparation, Voile, Lisière et Relais sont des mots de la v1 : ils ne servent plus que dans la lettre de passage et dans les noms des anciens gestes écartés (`migration.geste.*`). Jamais « Réputation ».
- Dans un prix, un manque ou une raison de refus, les ressources se disent toujours dans le même ordre : permis, Énergie, Matériaux, puis Nourriture (comme la barre du haut). Le code l'applique (`manque`, `core/batiments.js` ; `prixText`, `js/ui/quartier.js`) ; les textes écrits à la main le suivent.
- La semaine tenue ne se dit jamais comme une série : pas de nombre de jours de suite, pas de « tu l'as manquée ». Une semaine non tenue n'a aucune ligne ni aucun mot.
- La production des bâtiments et la pousse des cultures suivent la visite du jour (lot J) : « chaque jour où tu passes au village », « mûr dans N jours de passage », « à ton prochain passage au village ». Une exception, voulue : la promesse du poulailler et de la cabane quand la réserve était pleine à l'ouverture dit « à ta prochaine quête terminée aujourd'hui », le geste le plus courant qui fait passer le temps dans la journée (une quête ajoutée, une étape cochée ou un retour sur la page le font aussi). « Jour travaillé » reste le mot des permis, de la semaine tenue et de la barre de tempête.
- Fanal parle en 20 mots au plus par réplique (par phrase dans ses lettres) et n'est jamais triste. Une réplique tient en 110 caractères.
- La célébration suit la taille de la quête : une réplique brève, une fois sur trois, pour une petite ou une moyenne ; une réplique chaque fois pour un grand chantier.
- Aucune donnée réelle : ni vraie tâche, ni prénom de proche, ni lieu identifiable.
- Le thème est « Ne porte pas tout » : le jeu aide à démarrer et célèbre sans en faire trop.
