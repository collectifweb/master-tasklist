---
name: La lisière rallumée
description: Papier de lanterne posé sur l'Orée. Une feuille chaude, sauge pour agir, qui laisse le monde visible dessous.
colors:
  ink: "#273026"
  ink-soft: "#4f5848"
  ink-muted: "#5c6452"
  paper: "#fff8e8"
  paper-raised: "#fffdf6"
  sunken: "#f6edd6"
  cream: "#f5e6c0"
  cream-face: "#dcc58e"
  line: "#e6dbbf"
  line-strong: "#cdbb8d"
  sage: "#718c5d"
  sage-deep: "#3f6047"
  sage-hover: "#47694f"
  sage-face: "#2c4733"
  sage-wash: "#e4edda"
  glass: "#58a9a4"
  glass-deep: "#2d7473"
  glass-ink: "#245f5e"
  glass-wash: "#dcefeb"
  soil: "#aa6c43"
  soil-deep: "#75472f"
  soil-wash: "#f3e2cf"
  lantern: "#f3c879"
  lantern-glow: "#ffd98c"
  lantern-ink: "#7a5200"
  lantern-wash: "#fbe8b4"
  ash: "#a39b8d"
  ash-ink: "#625c52"
  ash-wash: "#ebe6dc"
  frost: "#9cc0cc"
  frost-ink: "#3d6577"
  frost-wash: "#e2edf1"
  airelle-ink: "#6f3f62"
  airelle-wash: "#f5e6ee"
  ember: "#bf5a38"
  ember-ink: "#a3462a"
  ember-face: "#7c3320"
  ember-wash: "#f8e1d6"
  focus: "#1d3b3a"
  sky-top: "#8ccbe0"
  sky-horizon: "#eef0d2"
  lake: "#7bbabb"
  lake-deep: "#5b9ca3"
typography:
  display:
    fontFamily: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.012em"
  title:
    fontFamily: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.012em"
  body:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, Cantarell, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  meta:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, Cantarell, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, Cantarell, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
  numeral:
    fontFamily: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans\", Ubuntu, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "\"tnum\""
rounded:
  xs: "6px"
  sm: "10px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "999px"
spacing:
  sp-1: "4px"
  sp-2: "8px"
  sp-3: "12px"
  sp-4: "16px"
  sp-5: "20px"
  sp-6: "24px"
  sp-8: "32px"
  sp-10: "40px"
  sp-12: "48px"
  gutter: "16px"
  target: "44px"
  target-lg: "48px"
components:
  button-primary:
    backgroundColor: "{colors.sage-deep}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.sage-hover}"
  button-secondary:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "48px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.sage-deep}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.ember-ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "48px"
  button-small:
    padding: "0 12px"
    height: "44px"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
  resource-tile:
    backgroundColor: "rgb(255 249 235 / 0.94)"
    textColor: "{colors.ink}"
    typography: "{typography.numeral}"
    rounded: "{rounded.lg}"
    height: "52px"
  cote-plate:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.sm}"
    size: "48px"
  tag:
    backgroundColor: "{colors.sunken}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "24px"
  chip:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px 0 12px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.sage-deep}"
    textColor: "{colors.paper}"
  input:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "48px"
  card-reco:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px 16px"
  card-reco-first:
    backgroundColor: "{colors.sage-wash}"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  quest-row:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "64px"
  confirm:
    backgroundColor: "{colors.ember-wash}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.lg}"
    padding: "16px"
  sync-offline:
    backgroundColor: "{colors.frost-wash}"
    textColor: "{colors.frost-ink}"
    rounded: "{rounded.md}"
  sync-error:
    backgroundColor: "{colors.ember-wash}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.md}"
  bandeau-alerte:
    backgroundColor: "{colors.frost-wash}"
    textColor: "{colors.frost-ink}"
    height: "54px"
---

# Design System: La lisière rallumée

Source de vérité : `app/css/tokens.css`, `app/css/base.css`, `app/css/components.css`, démontrés par `app/design/reference.html`. Ce fichier décrit ce qui est construit. Les jetons du YAML ci-dessus sont normatifs ; le texte les situe. Le sidecar `app/.impeccable/design.json` porte ce que le YAML ne peut pas tenir (rampes, ombres, mouvement, points de rupture, extraits de composants).

## Overview

**Creative North Star: "Le papier de lanterne"**

L'interface est un papier de lanterne posé sur l'Orée. Le monde (ciel, lac, île) reste dessous et visible ; la feuille est chaude, opaque sous le texte, et ne l'écrase jamais. Alex consulte surtout au téléphone, en visites de quelques secondes : en deux secondes il lit ce qui se passe au village aujourd'hui, ouvre ses quêtes et en coche une. Tout le reste se déplie à la demande.

Le monde d'origine (006, « La lisière réparée ») est étendu, pas remplacé : papier récolte et crème, sauge, verre solaire, terre, lanterne, cendre. S'y ajoute une matière propre à cette construction, le socle plein : ce qui s'enfonce a une face latérale pleine, comme les strates de l'île ; ce qui flotte a une ombre douce et chaude. La palette est claire et chaude, sans fond sombre ni cyan néon.

**Key Characteristics:**
- Monde dominant : 70 % de la hauteur à 390×844, 74 % à 834×1112, 67 % de la largeur à 1280×900.
- Une seule action principale par vue, en sauge profonde, avec socle.
- Chaque ressource est une matière du monde, toujours doublée d'un picto et d'un mot.
- Aucune couleur seule ne porte un sens : texte, picto ou motif l'accompagne.
- Braise réservée aux menaces et à la casse ; un retard est une caisse de terre, jamais du rouge.
- Cibles de 44 px au minimum, texte à 4,5:1 au minimum, mouvement réductible à presque rien.

### Principes

**La thèse.** L'interface est le papier de lanterne posé sur l'Orée. Elle refuse le tableau de bord de tâches plein écran et la liste qui écrase la carte.

**The Socle Rule.** Ce qui s'enfonce (boutons, plaque de Cote) a une face latérale pleine de 3 px (`--face-h`), verticale seulement, de la même famille de couleur en plus sombre. Ce qui flotte au-dessus du monde (HUD, panneau, feuilles, annonce) a une ombre douce et chaude. On ne mélange pas : un élément a un socle ou une ombre, jamais les deux.

**The Embers Rule.** La braise (`--c-ember`, `--c-ember-ink`) est réservée aux menaces et à la casse. Dans la construction actuelle : l'action destructrice, la confirmation d'une action risquée et l'erreur de synchronisation. Jamais décorative, jamais pour une échéance.

**The Late Crate Rule.** Un retard est une caisse de terre (`--c-soil-deep` sur `--c-soil-wash`, picto de caisse, texte « Attend depuis 3 j »). Aucun rouge, aucune alarme : la tâche attend, elle n'a pas échoué. Même logique pour l'erreur d'un champ : terre, pas braise.

**The Doubled Color Rule.** Toute couleur est doublée : un mot, un picto ou un motif (case pleine avec coche, puce active avec coche dessinée, bord en tirets pour le désactivé, cadenas, « · plein »).

**The World First Rule.** Au lancement, le panneau est caché, à toutes les largeurs (lot G5 : replié, il prenait encore le bas de l'écran du téléphone) ; la carte prend tout l'écran et ce qui se passe au village aujourd'hui se lit dans « Aujourd'hui », en haut. « Quêtes », dans la colonne de la carte, ouvre le panneau en entier. Depuis l'Orée simplifiée (envoi 2, décembre 2026), le panneau commence directement à « Toutes les quêtes » : plus de quête mise en avant ni d'autres choix, et cocher une quête laisse le panneau ouvert, à toutes les largeurs (sur téléphone, le fil de lumière passe alors sous le panneau). Le replié ne sert plus qu'à montrer un message court ou une erreur d'enregistrement ; il ne prend que 30 % de l'écran compact.

## Colors

Palette de terre chaude : papier crème, encres vertes très sombres, sauge pour agir, verre pour informer, terre pour les Matériaux et les attentes. Chaque puce de la barre a sa matière : verre pour l'Énergie, terre pour les Matériaux, sauge pour la Nourriture, lanterne pour les Habitants, airelle pour le Permis (`--res-*`, `css/tokens.css`). Valeurs dans le YAML ; contrastes calculés par la formule WCAG 2.x sur les jetons (`contrastes.txt`).

### Primary
- **Sauge d'autonomie** (`sage-deep`) : action principale (fond du bouton, de la puce active, de la case faite), Nourriture, texte d'accent. Papier dessus : 6,7:1.
- **Sauge de survol** (`sage-hover`) : survol et appui du bouton principal. Papier dessus : 5,8:1.
- **Socle sauge** (`sage-face`) : face latérale du bouton principal.
- **Lavis sauge** (`sage-wash`) : fond « faite », quartier choisi.

### Secondary
- **Verre profond** (`glass-deep`) : liens, information, Énergie. **Encre de verre** (`glass-ink`) : texte sur lavis de verre (étiquette « estimée »). **Lavis de verre** (`glass-wash`).
- **Terre profonde** (`soil-deep`) : Matériaux, caisses d'échéance, erreur de champ. **Lavis de terre** (`soil-wash`).
- **Encre de lanterne** (`lantern-ink`) : Habitants, « Prioritaire ». **Lavis de lanterne** (`lantern-wash`). **Éclat de lanterne** (`lantern-glow`) : sélection de texte, cœur de la lanterne de Fanal et anneau du cristal sur la carte.

### Tertiary
- **Encre de cendre** (`ash-ink`) sur **lavis de cendre** (`ash-wash`) : quête archivée, fond des squelettes de chargement.
- **Encre de givre** (`frost-ink`) sur **lavis de givre** (`frost-wash`) : hors ligne et tempête de neige annoncée (rangée d'alerte du bandeau, lot H), rien d'autre ; le front de givre du monde, réveillé pendant l'annonce, en emprunte aussi les teintes (`world.css`). Le Permis n'en emprunte pas : il a sa propre famille, l'airelle.
- **Encre d'airelle** (`airelle-ink`, `#6f3f62`) sur **lavis d'airelle** (`airelle-wash`, `#f5e6ee`) : réservée au Permis, comme le papier timbré de la Mairie. Elle teinte le compteur de la barre, la fiche du Permis (cases pleines, crans, pastilles des niveaux), le « +1 » de l'annonce et la pastille de prix du permis (lot L), jamais autre chose. Papier dessus : 7,7:1 ; lavis dessus : 6,8:1 (chiffres du commentaire de `tokens.css`, non recalculés ici).
- **Braise** : `ember-ink` (texte et fond du bouton danger), `ember-face` (socle), `ember-wash` (fond de confirmation et d'erreur de synchronisation). `ember` seul n'est utilisé qu'en pictos et filets (`rgb(191 90 56 / .4–.45)`).

### Neutral
- **Encre végétale** (`ink`), **mousse** (`ink-soft`), **lichen** (`ink-muted`) : texte principal, secondaire, tertiaire (espaces réservés, plafonds, picto discret).
- **Papier récolte** (`paper`) : panneau, feuilles. **Papier neuf** (`paper-raised`) : cartes, champs. **Papier creusé** (`sunken`) : champs de recherche, contrôle segmenté, étiquettes neutres. **Crème** (`cream`) et son socle (`cream-face`) : bouton secondaire.
- **Filets** : `line` entre les lignes, `line-strong` aux bords de champs et plaques.
- **Anneau de focus** (`focus`) : 3 px, décalé de 2 px (3 px sur les boutons).
- **Monde** : `sky-top`, `sky-horizon`, `lake`, `lake-deep` (fond de la coquille). Les bruts `glass`, `soil`, `lantern`, `ash`, `frost`, `sage` : d'après une recherche de `var(--c-…)` dans `app/css/` (hors `tokens.css`), `sage` (`components.css`, `app.css`), `lantern` (`app.css`, `world.css`), `ash` (`app.css`) et `frost` (`app.css`, `world.css`) sont lus tels quels ; `glass` et `soil` ne le sont pas.

### Contrastes mesurés

| Jeton | Valeur | Rôle | Contraste | Fond de référence |
|---|---|---|---|---|
| `ink` | `#273026` | texte principal | 12,9:1 | `paper` |
| `ink` | `#273026` | texte sur bouton crème | 11,0:1 | `cream` |
| `ink` | `#273026` | texte dans un champ de recherche | 11,7:1 | `sunken` |
| `ink-soft` | `#4f5848` | texte secondaire | 7,0:1 | `paper` |
| `ink-soft` | `#4f5848` | texte secondaire creusé | 6,4:1 | `sunken` |
| `ink-soft` | `#4f5848` | texte dans une erreur ou confirmation | 5,9:1 | `ember-wash` |
| `ink-muted` | `#5c6452` | texte tertiaire, espace réservé | 5,8:1 | `paper` |
| `ink-muted` | `#5c6452` | idem, sur crème | 5,0:1 | `cream` |
| `paper` | `#fff8e8` | texte du bouton principal | 6,7:1 | `sage-deep` |
| `paper` | `#fff8e8` | texte du bouton principal, survol | 5,8:1 | `sage-hover` |
| `paper` | `#fff8e8` | texte du bouton danger | 5,7:1 | `ember-ink` |
| `sage-deep` | `#3f6047` | action, Nourriture | 6,7:1 | `paper` |
| `sage-deep` | `#3f6047` | « faite » | 5,9:1 | `sage-wash` |
| `glass-deep` | `#2d7473` | liens, Énergie | 5,1:1 | `paper` |
| `glass-ink` | `#245f5e` | étiquette de verre | 6,1:1 | `glass-wash` |
| `soil-deep` | `#75472f` | Matériaux, caisses, erreur de champ | 7,4:1 | `paper` |
| `soil-deep` | `#75472f` | étiquette « en retard » | 6,2:1 | `soil-wash` |
| `lantern-ink` | `#7a5200` | Habitants, « Prioritaire » | 6,5:1 | `paper` |
| `lantern-ink` | `#7a5200` | texte sur lavis de lanterne | 5,7:1 | `lantern-wash` |
| `ash-ink` | `#625c52` | archivé | 5,3:1 | `ash-wash` |
| `frost-ink` | `#3d6577` | hors ligne | 5,3:1 | `frost-wash` |
| `glass-deep` | `#2d7473` | lien de crédit Open-Meteo dans la rangée d'alerte (lot Q) | 4,6:1 | `frost-wash` |
| `airelle-ink` | `#6f3f62` | Permis | 7,7:1 | `paper` |
| `airelle-ink` | `#6f3f62` | Permis, sur son lavis | 6,8:1 | `airelle-wash` |
| `ember-ink` | `#a3462a` | texte et picto de braise | 5,7:1 | `paper` |
| `ember-ink` | `#a3462a` | idem, sur lavis | 4,8:1 | `ember-wash` |
| `ember` | `#bf5a38` | picto ou fond seulement | 4,2:1 | `paper` |
| `focus` | `#1d3b3a` | anneau de focus | 11,4:1 | `paper` |
| `focus` | `#1d3b3a` | anneau de focus (élément non textuel, seuil 3:1) | 3,9:1 | `lake-deep` |

Réserves de lecture. `ember` à 4,2:1 est sous 4,5:1 : il ne sert jamais au texte ; le texte de braise passe par `ember-ink`. L'anneau de focus sur le lac est un élément non textuel (seuil 3:1) ; le 3,9:1 est calculé contre `lake-deep` (`#5b9ca3`), pas contre `lake`. Sur un bouton sauge, l'anneau (1,7:1 contre `sage-deep`) tombe sur le papier grâce à son décalage de 3 px, pas sur la sauge. Les 5,3:1 de `ash-ink` et de `frost-ink` sur lavis sont calculés ; leurs chiffres sur papier (6,3:1 et 6,0:1) viennent des commentaires de `tokens.css`, non recalculés ici.

Mesure sur la page (Chromium, 390×844, 834×1112, 1280×900 et 844×390, mouvement normal et réduit) : 0 texte sous 4,5:1 sur 536 à 605 éléments texte, fond composé à partir des ancêtres, dégradés pris au pire cas.

### Named Rules

**The Ember Is Not Ink Rule.** `ember` (4,2:1) ne porte jamais de texte. Pictos, filets et fonds seulement.

**The Ink-Not-Hue Rule.** Un texte coloré utilise la variante `-ink` ou `-deep` de sa famille, jamais la couleur de décor (`sage`, `glass`, `soil`, `lantern`, `ash`, `frost`).

## Typography

**Display Font:** pile arrondie du système, graisse 800 (`--font-display`, qui reprend `--font-num` : `ui-rounded`, `"SF Pro Rounded"`, puis `system-ui`…). Titres, Cote, chiffres du HUD.
**Body Font:** pile système (`--font-ui` : `system-ui`, `-apple-system`, `"Segoe UI"`, `Roboto`, `"Noto Sans"`…). Aucune police distante, aucun fichier de police.
**Label/Mono Font:** pas de police d'étiquette distincte ; `code` et `kbd` en monospace système.

**Character:** deux rôles, une seule famille de départ. Les chiffres et titres sont plus ronds et plus lourds (800) que le texte courant. Les chiffres sont tabulaires (`.num`, `tabular-nums`) pour que le HUD ne tremble pas.

Provisoire. La pile système est le choix de la semaine 1 (pas de fichier de police libre disponible ni d'outil de sous-ensemble sur le poste, dépôt public). C'est un compromis que la construction porte, pas une identité : ne pas en faire la voix de la marque pour les prochaines surfaces. Voir « Ce qui reste ouvert ».

### Hierarchy
- **Display** (800, 1.5rem / 24 px, 1.25) : total du « Pourquoi? » (le titre de la quête n° 1, qui le prenait aussi, est retiré avec le Fil du jour).
- **Headline** (800, 1.25rem / 20 px, 1.25) : titre de feuille, valeur de Cote.
- **Title** (800, 1.125rem / 18 px, 1.25) : titre de carte, de section, chiffres du HUD (`.res-value`), valeur du pas à pas, ligne du « Pourquoi? ».
- **Body** (400, 1rem / 16 px, 1.45) : corps, champs, titre de ligne de quête (600).
- **Meta** (400, 0.875rem / 14 px, 1.4) : métadonnées, aide de champ, raison d'un bouton désactivé.
- **Label** (700, 0.75rem / 12 px, 1.2) : étiquettes, libellés du HUD (600), libellé de Cote (600), plafonds. Pas de capitales, pas d'espacement ajouté.

Autres tailles en usage : 15 px (boutons compacts, puces, annonce), 0.9em en monospace. Titre de page de la référence : 28 px.

Graisses : 400 courant, 500 sous-titres de panneau, 600 titres de ligne et puces, 700 boutons et étiquettes, 800 rôle d'affichage. Les titres `h1`–`h4` ont `letter-spacing: -0.012em` et `text-wrap: balance`; les paragraphes ont `text-wrap: pretty`. Les titres de quête sont limités à 2 lignes (`line-clamp: 2`, `overflow-wrap: anywhere`).

### Named Rules

**The Number Is Round Rule.** Les chiffres qui bougent (HUD, Cote, pas à pas, annonce) sont toujours tabulaires et dans la pile arrondie.

**The Two Lines Rule.** Un titre de quête ne dépasse pas 2 lignes ; au-delà, il est coupé, et le titre complet vit dans la fiche.

## Layout

Un seul modèle spatial : le monde occupe tout l'écran, le panneau le recouvre. En compact, le panneau est une feuille du bas ; en large, une colonne à droite. Le HUD et la voie d'annonce sont posés sur le monde.

### Échelle d'espacement

Base 4 : `--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 20, `--sp-6` 24, `--sp-8` 32, `--sp-10` 40, `--sp-12` 48. Les valeurs de 6 px (écarts de HUD, de métadonnées) et 10 px (rangées de formulaire) existent aussi dans le CSS, hors échelle. Cibles : `--target` 44 px (minimum tactile), `--target-lg` 48 px (boutons d'action, champs).

Gouttières (`--gutter`) : 16 px par défaut ; 20 px à partir de 700 px ; 24 px en large. Le panneau garde `--sp-8` plus la zone sûre en bas pour le défilement.

### Mise en page aux trois largeurs

Points de rupture réels (recopiés dans chaque `@media`, les variables CSS n'y fonctionnent pas) :
- **Moyen** : `(min-width: 700px)`.
- **Large** : `(min-width: 1000px), (min-width: 700px) and (orientation: landscape)`.
- **Très étroit** : `(max-width: 339px)` cache visuellement les libellés du HUD (ils restent lus par les lecteurs d'écran).
- **HUD étroit** : la barre compte cinq puces (Énergie, Matériaux, Nourriture, Habitants, Permis). Sous `(max-width: 479px)`, l'écart passe à 4 px ; dans le conteneur `hud`, sous 480 px de large, les puces se serrent (chiffre à 16 px, icône de 17 px) et le chiffre de gain (`.res-delta`) quitte le haut de la puce pour se poser sur la ligne du libellé, avec le fond de la barre, au lieu de recouvrir la valeur ; sous 350 px, le chiffre passe à 15 px et le texte se serre encore. La puce du Permis garde 44 px au moins, même sans libellé (sous 340 px).
- **Annonce serrée** : `(max-width: 379px)`. Une annonce de 4 gains ou plus (classe `.is-dense`) perd ses points médians, passe à 14 px et se resserre, pour tenir à 320 px sans rien rogner ; le picto se colle à son nombre et l'écart entre deux gains reste plus grand que celui d'un gain, pour que le regroupement se lise sans les points. Au-delà de 379 px, la place suffit : points médians comme d'habitude.
- **Fiche de quartier** : `(min-width: 700px)`. La feuille est centrée, donc une feuille qui grandit faisait descendre son bouton ; elle a une hauteur fixe (`min(620px, 100dvh − 48px)`), le corps défile et le pied ne bouge plus. Depuis le lot L, l'achat range la feuille ; la hauteur fixe reste, car la fiche se remet à jour sur place (une ligne « il manque N » qui part, la raison d'un refus). Sur téléphone, la feuille est posée en bas : elle monte en grandissant et le pied reste en place.
- **Requêtes de conteneur** : HUD à 560 px (tuile teintée de 34 px et plafond visibles ; sous 560 px, « Plein » remplace « Matériaux · plein ») ; liste de quêtes à 420 px (le bouton secondaire passe sous le titre) ; trois cartes à 620 px (grille `1.25fr 1fr 1fr`).

| Taille | Disposition | Mesure Playwright |
|---|---|---|
| 390×844 | feuille du bas repliée (`--panel-peek: clamp(248px, 30dvh, 300px)`) ; ressources en haut sur le ciel | haut du panneau replié à 591 px ; monde = 70 % de la hauteur |
| 834×1112 | HUD, voie d'annonce et panneau alignés sur une colonne centrée de 720 px au plus ; `--panel-peek: clamp(272px, 26dvh, 340px)`  | haut du panneau replié à 823 px ; monde = 74 % |
| 1280×900 | colonne à droite de `--column-w: clamp(340px, 34vw, 420px)` ; HUD à gauche, au plus 680 px ; bouton « Tout voir » et poignée masqués | colonne de 420 px ; monde = 67 % de la largeur |
| 844×390 (paysage téléphone) | même disposition que 1280×900 | colonne de 340 px |

Sur toutes les tailles et dans les deux modes de mouvement : défilement horizontal nul (`scrollWidth` = `clientWidth`) ; 0 élément interactif sous 44×44 px (143 à 175 mesurés selon la taille et l'état du panneau) ; l'annonce de gain ne recoupe aucun élément interactif.

La coquille a `min-height: 460px` et `height: 100dvh`. Le panneau ouvert s'arrête sous la voie d'annonce (`--panel-open-top`), pour que ressources et annonce restent visibles. Le monde garde un haut réservé, `--world-safe-top` (HUD plus voie), et un bas ou un côté réservé, `--world-cover-bottom` ou `--world-cover-right`.

Couches : monde 0, HUD 20, voie d'annonce 25, panneau 30 (`--z-sticky: 5` prévu dans le panneau, pas encore utilisé).

### Named Rules

**The Reserved Lane Rule.** L'annonce de gain vit dans une voie réservée de 40 px sous le HUD, où rien d'autre n'est posé : elle ne peut recouvrir aucun bouton.

**The Narrow Column Rule.** En large, tout le contenu du panneau reste lisible dans 340 px.

## Elevation & Depth

Hybride à deux matières : socle plein pour ce qui s'enfonce, ombre douce et chaude pour ce qui flotte. Aucune ombre dure décalée sur les côtés, aucun flou froid.

### Shadow Vocabulary
- **Socle** (`box-shadow: 0 3px 0 var(--btn-face)`, `--face-h: 3px`) : boutons. À l'appui, le bouton descend de 3 px et le socle disparaît. La plaque de Cote a son propre socle de 2 px (`0 2px 0 var(--c-line-strong)`).
- **HUD** (`--shadow-hud` : `0 1px 1px rgb(66 43 25 / .08), 0 6px 16px rgb(66 43 25 / .16)`) : tuiles de ressources, annonce.
- **Flottant** (`--shadow-float` : `0 1px 2px rgb(66 43 25 / .10), 0 12px 28px rgb(66 43 25 / .20)`) : feuilles centrées (≥ 700 px) et feuilles posées dans la page.
- **Feuille** (`--shadow-sheet` : `0 -2px 6px rgb(40 30 15 / .08), 0 -12px 32px rgb(40 30 15 / .20)`) : panneau et feuille du bas.
- **Colonne** (`--shadow-column` : `-1px 0 0 rgb(58 65 48 / .12), -14px 0 32px rgb(40 30 15 / .14)`) : panneau en colonne latérale.
- **Carte** (`--shadow-card` : `0 1px 2px rgb(66 43 25 / .08)`) : cartes.
- **Fond de feuille** (`--backdrop` : `rgb(39 48 38 / .40)`).

Le panneau est opaque sous le texte : le monde ne transparaît pas. Les ombres sont teintées brun chaud, jamais noires.

### Mouvement

Jetons : `--t-press` 90 ms (appui), `--t-micro` 150 ms, `--t-short` 220 ms, `--t-medium` 320 ms (panneau, feuille), `--t-long` 480 ms, `--t-camera` 600 ms, `--t-celebrate` 1200 ms, `--t-day` 1600 ms, `--t-announce-hold` 3600 ms. Courbes : `--ease-out` (par défaut), `--ease-in`, `--ease-inout`, `--ease-back` (rebond du chiffre de ressource), `--ease-bounce`. Distances : `--lift-1` 2 px, `--lift-2` 6 px, `--drop` 28 px, `--stagger` 40 ms. En usage actuel dans `components.css` : `--t-press`, `--t-micro`, `--t-short`, `--t-medium`, `--t-announce-hold`, `--ease-out`, `--ease-in`, `--ease-back`. `app.css` et `world.css` lisent aussi `--t-celebrate` (reflet du bandeau d'objectifs), `--t-long` et `--t-day`. Aucune feuille de `app/css/` n'emploie encore `--t-camera`, `--ease-inout`, `--ease-bounce`, `--lift-1`, `--lift-2`, `--drop` ni `--stagger` (recherche de `var(--…)`).

Ce qui bouge : le panneau monte et descend (`translateY`, 320 ms) ; la quête se déplie (grille `0fr` vers `1fr`, 220 ms) ; le bouton s'enfonce de 3 px ; la valeur de ressource gonfle de 12 % et la variation (+3) monte en 1100 ms ; l'annonce reste 4 s (3600 ms plus 400 ms de fondu) ; la feuille entre de 48 px.

**Mouvement réduit.** `--motion` vaut 1 (complet) ou 0 (réduit). Les distances sont multipliées par `--motion` (appui, annonce, entrée de feuille, variation, rebond) : à 0 elles tombent à zéro et il reste des fondus. En réduit : `--ambient: paused` (squelettes et rotation figés), `--t-short/medium/long/celebrate` à 150 ms, `--t-day` à 300 ms, `--t-camera` à 0 ms ; le panneau et le dépliage de quête ne transitionnent plus que `opacity` et `visibility`.
- Automatique : `@media (prefers-reduced-motion: reduce)` sur `:root:not([data-motion="full"])`.
- Réglage de l'app : `<html data-motion="reduce">` force le réduit ; `<html data-motion="full">` force le complet malgré la préférence du système.
- Mesuré : en réduit, `--motion` vaut 0 et le panneau ne fait que des fondus.

### Named Rules

**The One Matter Rule.** Un élément a un socle ou une ombre douce, jamais les deux, jamais une ombre dure décalée sur le côté.

**The Motion Is Distance Rule.** Toute translation ou mise à l'échelle se multiplie par `var(--motion)`. Un nouvel effet qui ne le fait pas casse le mouvement réduit.

## Shapes

Formes douces, blocs arrondis, lisibles au pouce. Rayons : `--r-xs` 6 px (squelettes), `--r-sm` 10 px (plaque de Cote, tuile de ressource teintée), `--r-md` 12 px (boutons, champs, lignes), `--r-lg` 16 px (cartes, tuiles de ressource, confirmation), `--r-xl` 24 px (panneau, feuilles), `--r-pill` 999 px (puces, étiquettes, annonce, poignée). Les cases de quête, pastilles de coche et pastilles de sélection sont des disques.

Bords : filets de 1 px (`line` entre lignes, `line-strong` autour des champs et plaques). La carte n° 1 a un filet sauge de 1,5 px (`rgb(63 96 71 / .45)`). Le désactivé a un bord en tirets de 1,5 px. Les listes sont séparées par des filets, jamais par des cartes imbriquées. Pictos : sprite maison, grille de 24, trait de 1,9 arrondi, `currentColor` ; 16, 20 ou 24 px selon le contexte.

## Components

Tout vit dans `app/css/components.css`, 16 sections numérotées. Chaque composant est en français, avec classes en anglais court ou en français selon le code existant.

### Coquille (1) et monde (2)
`.app[data-panel="peek|open|cache"]` contient `.world-slot` (monde plein écran), `.hud`, `.announce-lane`, `#live` et `.panel`. Le monde se compose d'un fond (`.world-backdrop` : dégradé ciel, horizon, lac) et de `.world-stage` ; l'île isométrique vient de `world/` (voir `app/ARCHITECTURE.md`). La légende `.world-caption` n'est posée par aucune page : sa règle reste dans `components.css`. Le panneau a une poignée (`.panel-grip`), une tête (`.panel-head` : titre « Fil du jour » et la date, qui passe dessous quand la place manque, puis le bilan de la semaine en icône (calendrier), l'ajout et la bascule ; en compact, elle se touche et se glisse), un défilement (`.panel-scroll`) et un corps caché quand replié (`.panel-rest`). `cache` : le panneau sort du champ (vers le bas en compact, vers la droite en large), devient `inert`, et la carte prend tout l'écran.

Commandes de la carte (`.ow-zoom`, dans `world.css`) : une colonne de boutons `.ow-zbtn` de 44 px, « Construire » (une maison et un plus depuis l'envoi 3 de l'Orée simplifiée, choisie par Alex parmi trois propositions : l'échafaudage d'avant « ne représentait pas quelque chose à concevoir » ; il reste au geste « Bâtir »), « Quêtes », « Vue », puis « Réglages » en bas (deux curseurs, ouvre `#dlg-settings` ; il était au pied du panneau jusqu'à l'envoi 2 de l'Orée simplifiée), posée 12 px au-dessus du haut réel du panneau (`--world-ctl-bottom`). « Vue » (`aria-expanded`, enfoncé et lavé de sauge quand ouvert) déplie vers la gauche la rangée `.ow-zrow`, à la hauteur de « Vue » : Rapprocher, Éloigner, Toute l'île. La carte en liste est retirée (décembre 2026) : la carte elle-même se parcourt au clavier. « Quêtes » prend le même aspect enfoncé quand le panneau est caché (la carte seule est alors le mode en cours). Aux limites du zoom, `aria-disabled` (tirets, comme le désactivé lisible). Le catalogue « Construire » (`#dlg-construire`, `.cat-*` dans `app.css`, lot L) s'ouvre sur trois **onglets** (`.cat-tabs`, `role="tablist"`) : « Bâtiments », « Quartiers » et, depuis le lot K, « Décors », trois tiers de 44 px sur papier creusé (rayon 14 px, 4 px de marge) ; l'onglet choisi passe en papier neuf, ombre d'une ligne, graisse 800, l'autre reste en encre douce, graisse 700 ; les flèches passent de l'un à l'autre. La feuille rouvre toujours sur « Bâtiments », sauf au retour d'une pose de décor annulée (sur « Décors »). Chaque **rangée** est un seul bouton d'au moins 72 px, filet de papier dessous : le dessin debout sur lavis sauge (52 px), le nom en 16 px graisse 700, l'effet en une ligne (police ronde, 15 px, graisse 800, encre de la ressource, picto de 18 px : « +3 par jour », « +40 en réserve », « +4 tous les 5 jours » ; les effets sans ressource, la tour de guet, l'atelier, le quai, en encre douce), puis le prix en pastilles compactes à droite (32 px, rayon 10 px, 15 px), qui passent sous le texte quand la place manque. Il en manque : la pastille en pointillés, « il manque N » dessous, la raison seulement lue. Verrouillée par le rang ou un autre bâtiment : le dessin en gris sur papier creusé, pas de prix, une troisième ligne avec cadenas et la raison du cœur (14 px, graisse 700). Un type au complet, comme un bâtiment unique déjà debout, n'y figure plus. Toucher une rangée bâtit (pas de bouton à part) ; verrouillée, elle redit sa raison.

Permis et quartiers. Les permis en main s'affichent dans la barre des ressources, en cinquième puce (voir « Ressources, HUD ») ; « Construire » n'a plus de pastille ni de chiffre dans son nom (la pastille faisait croire à un nombre de constructions possibles). Les plaques de quartier (`.ow-plaque`) sont des ronds de 44 px, le picto du quartier sur lavis sauge, à toutes les largeurs depuis le lot G (dépliées, avec « Champs · niv. 2 », elles couvraient l'île sur tablette) ; le lecteur d'écran lit toujours « Champs : niveau 2. » (le nom du bouton), et le nom se lit dans la fiche du quartier. Toucher une plaque ouvre la fiche du quartier (`#dlg-quartier`, `.qrt-*` dans `app.css`), même gabarit que la fiche d'un bâtiment : picto du quartier sur lavis sauge, nom, ligne « Quartier · niveau n », puis l'avant et l'après du niveau suivant (lot L, voir « Feuilles et champs »), « Prix » et ses pastilles, un bouton principal « Monter au niveau n+1 » ou, s'il manque quelque chose, le même bouton à plat avec cadenas, les pastilles qui manquent en pointillés ; les permis en main n'y sont plus (la tuile « Permis » les dit) ; au niveau le plus haut, une phrase à la place du bouton. À l'achat, la fiche se range avec ce qu'il y a dessous (le catalogue), la caméra amène le quartier dans la zone libre s'il n'y est pas, sa plaque grossit un instant et des anneaux partent du sol du quartier (un fondu en mouvement réduit), puis la carte de récompense s'ouvre (voir « Feuilles et champs ») ; le niveau suivant ne se lit qu'en rouvrant la fiche. Le niveau du quartier se lit aussi au pied de la fiche de chacun de ses bâtiments, replié (lot W, voir « Fiche d'un bâtiment ») : une seule fiche par bâtiment, la plaque reste le chemin direct. Dès 700 px, la feuille a une hauteur fixe (voir « Mise en page aux trois largeurs »). L'onglet « Quartiers » du catalogue « Construire » (la ligne des permis qui ouvrait sa section est partie au lot L) donne une rangée-bouton par quartier, au gabarit des bâtiments : picto du quartier sur lavis sauge, « Champs · niveau 1 », puis la ligne comparative en petit, « 5 → 6 par récolte » (valeur d'aujourd'hui en encre douce, flèche sauge, valeur suivante en sauge profonde graisse 800, le mot court en 14 px), les pastilles du niveau suivant (en pointillés seuls quand il en manque : la fiche détaille), et un chevron au milieu de la rangée. Elle pose la fiche par-dessus le catalogue. Au plus haut, la valeur seule et « Le plus haut pour l'instant ».

Bulles de la carte (lot L). Ce qui attend un geste se voit sur l'île, lu au cœur (`world/view.js`, `b.bulle`) : une culture mûre, le premier chalet qui a une place quand une famille peut venir, le quai quand la commande peut partir, le phare quand des plaisanciers peuvent être accueillis (lot Y : seulement quand rien ne l'empêche, faute de Nourriture ou à cause d'une famille qui passe avant), la lanterne du milieu de la Place quand le repas de la semaine peut être servi (lot W : il était caché dans la fiche de la Place ; la tablée se dresse à côté une fois servi). Au-dessus du bâtiment, une bulle de 48 × 56 px (`.ow-bulle`, `world.css`) : rond de 48 px en sauge profonde cerclé de 3 px de papier, picto de 24 px en papier (panier de la Nourriture, famille des Habitants, barque du quai, voilier du phare, bol sur sa table du repas, les tracés du sprite), queue de papier qui pointe le haut du dessin, ombre douce et chaude (`--shadow-hud`) : elle flotte au-dessus du monde, sans socle. Quand, au-dessus, elle couvrirait un autre bâtiment, une caisse, le phare ou une autre bulle, elle se pose à droite du bâtiment, sinon à gauche : 56 × 48 px, la queue pointe le bâtiment de côté (24 décembre 2026 : au potager, la bulle d'une parcelle couvrait celle de derrière, et celle de la serre, l'atelier) ; sinon au-dessus, décalée de quelques pixels, la queue toujours sur le bâtiment (26 décembre 2026 : au Bourg, cinq parcelles côte à côte). Sans place libre, elle prend celle qui entame le moins un même bâtiment : à 390 px, quand les cinq parcelles du Bourg sont mûres, une bulle en couvre encore 8 à 15 % (au-dessus de la parcelle 2, 40 px entre ses voisines pour une bulle de 48, qu'on ne réduit pas sous les 44 px d'une cible). Les repères fixes (clôtures, lanternes) ne font que départager : ils n'ouvrent que la fiche du quartier, que sa plaque ouvre aussi. Pas de braise, réservée aux menaces (la marque d'un dégât, elle, reste braise). Elle flotte de 4 px en 2,8 s avec l'ambiance de l'île, jamais en mouvement réduit. Toucher la bulle d'une récolte qui tient entière dans la réserve, sans dégât, récolte d'un coup : un rond de 36 px au même dessin vole en arc vers le compteur de Nourriture de la barre du haut et rapetisse en arrivant (0,64 s), le compteur monte à l'arrivée (en mouvement réduit, il change sans vol) ; sinon la fiche s'ouvre avec son avertissement. Famille, commande et plaisanciers ouvrent la fiche ; le repas ouvre la fiche de la Place. Ce qui sort de la zone libre (bord de l'écran, sous la barre du haut, sous le panneau ou la colonne des commandes) se compte dans une **flèche au bord** (`.ow-bord`) : languette de 48 px de haut collée au bord de ce côté, même sauge et même cerne de papier, ouverte côté bord (rayon de 24 px de l'autre côté), chevron de 20 px, picto de 22 px et nombre en chiffres arrondis 18 px graisse 800 au-delà de un ; la toucher amène la caméra sur la plus proche. Une flèche de côté monte ou descend jusqu'à la hauteur libre la plus proche, sur toute la hauteur de l'écran, pour ne couvrir ni un bâtiment, ni une bulle qu'elle ne compte pas, ni une plaque ; sans place libre, elle prend celle qui en couvre le moins. Une plaque rangée au bord, son quartier hors de l'écran, glisse le long de ce bord jusqu'à une place qui ne couvre ni un bâtiment ni une autre plaque : rangées au même bord, elles se suivent sans s'empiler. Les plaques de quartier s'écartent des bulles (une plaque n'est qu'un nom, la bulle pointe un bâtiment), à la place libre la plus proche, sans couvrir un dessin touchable plus qu'à leur place ; faute de telle place, la plaque reste et la bulle passe devant. Un quartier qu'on peut monter porte au coin de sa plaque une pastille de 24 px (`.ow-plaque-monte`), sauge profonde cerclée de papier, chevron montant en papier ; la plaque s'ouvre sur la fiche, qui dit le prix. Les noms lus disent le geste ou ce qui attend : « Parcelle du potager : récolter +5 Nourriture », « Chalet : une famille peut venir », « 2 récoltes mûres hors de vue, à gauche », « Champs : niveau 1. Tu peux monter au niveau 2. ».

Marchand du quai (lot V). Quand il est là, un chaland solaire est amarré au quai (`chaland()` dans `world/models.js`, groupe `.ow-barge`) : coque de bois foncé, cabine sous un toit de panneaux (verre solaire), caisses, paniers de foin et courges, mât et fanion or ; le quai prend la variante `marchand` et une hauteur de touche plus grande (`QUAI_MARCHAND_H`), et l'étiquette du quai dit qu'il est là. Le chaland tangue d'un pixel et demi, seulement avec le mouvement d'ambiance (il reste immobile en mouvement réduit). Sa fiche est celle du quai, avec en plus l'étal du marchand (lot G : voir « Étal du marchand », « Barre de l'étal » et « Réserve de l'étal » dans les composants) ; il remplace le comptoir en lignes du lot V, dont le dessin (`.comptoir`, `.offre-*` dans `app.css`) sert encore au repas de la semaine de la Place. Dans le bandeau, la case « Cette semaine » montre la commande du visiteur (lot C, plus bas) avec la barque (`.bandeau-visiteur`) ; toute la case se touche (zone étendue par `::after`, contour de focus sur cette zone) et le texte tient sur deux lignes au plus. Le compte des quêtes de la semaine reste dessous, en petit et en gris doux (deux lignes au plus, jamais coupé) : dans la carte dépliée en compact, sur la rangée à partir de 700 px, où le bandeau gagne alors une ligne (77 px au lieu de 60 à 834 px).

Les décors à placer soi-même (lot K, choix de Claude du 31 octobre 2026, à relire par Alex). Neuf décors dessinés dans le style de l'île (`world/models.js`) : le massif de fleurs, l'épinette, le nichoir, le bouleau, l'érable, le banc, la chaise Adirondack en vert, la cordée de bois sous son toit de planches, la lanterne. Ils se posent sur onze **coins** fixes (`COINS_ILE`, `world/layout.js`), mesurés à l'écran : hors des routes, dont quatre à la place d'un bosquet du décor fixe, qui s'efface quand un décor y est posé. Un décor posé ne se touche pas sur l'île, comme les arbres : devant un bâtiment, il prendrait le bas de sa zone de toucher ; on le déplace et on le range depuis l'onglet « Décors ». La lanterne s'allume avec les autres quand tout est enregistré. Un érable ou un bouleau garde sa forme d'un rechargement à l'autre (graine tirée du coin). Le **mode de pose** (`.ow-coins`, `.ow-pose`, `world.css`) : sur chaque coin libre, un repère rond de 44 px en papier, cerclé de 3 px de sauge profonde, une croix sauge de 22 px, l'ombre douce du HUD ; en ambiance, un anneau sauge part du rond toutes les 2,4 s (jamais en mouvement réduit). Bulles, flèches au bord, plaques et étiquette s'effacent, et le reste de l'île devient inerte : la carte ne se touche plus qu'aux repères. En bas, à gauche de la colonne des commandes, une barre sur la surface du HUD (rayon 16 px, 440 px au plus, centrée dans la place) : « Où poser le banc? » (16 px, graisse 800), « 10 coins libres » (14 px, encre douce), et « Annuler » (44 px, papier sur socle crème) ; elle remonte d'un cran quand la rangée « Vue » se déplie. En haut, le bandeau grandit avec son texte sur tablette : la barre n'y va pas. Les repères sont un seul arrêt de tabulation, les flèches passent de l'un à l'autre, Entrée pose ; Échap ou « Annuler » rouvrent l'onglet « Décors » sur la rangée d'où le geste est parti, une autre commande de la carte le laisse fermé. La caméra ne s'éloigne pas sous l'échelle proche pendant la pose : plus loin, deux repères voisins se chevauchent. Pas de braise : rien n'y menace.

L'île qui grandit (décisions 53 et 54 d'Alex, 24 décembre 2026, étape 1). Chaque rang change l'île, avec la même matière que le terrain d'origine (strates, lèvre d'herbe par quartier, tuiles en deux triangles, routes d'un seul trait) : au Village, une bande de terre du côté des Champs et trois érables ; au Bourg, la forêt recule tout autour et l'île passe de 12 × 12 à 22 × 21 cases, le village d'origine au milieu, rien n'y change de place. La terre gagnée est volontairement calme : une route qui fait le tour du village, des bosquets, des souches sur l'ancien bord, et les piquets des quatre bâtiments à venir, pour que les constructions du Bourg aient de la place. Ces piquets se touchent comme ceux d'un emplacement à bâtir (le même dessin ne peut pas répondre ici et rester muet là) : ils ouvrent la fiche des bâtiments, avec le dessin des piquets, « Emplacement du marché », la ligne « Bâtiment du Bourg · à venir », ce qu'il fera dans l'encadré d'aperçu, et « Pas encore à bâtir » sous un cadenas, sans pastilles de prix ni bouton (v2.23.1). Le quai et le phare suivent le rivage. Le village garde sa taille à l'écran à toutes les largeurs : sur tablette et ordinateur, l'île du Bourg ne tient plus entière, la carte se fait défiler comme sur téléphone, et « Toute l'île » la montre en entier. Le moment du passage : la lisière s'efface, la carte s'éloigne, la terre monte de 40 px en 1,1 s, la lisière se replante en 2,4 s au plus ; en mouvement réduit, un fondu.

Les bâtiments du Bourg de l’étape 2b (décision 57). Deux modèles dans le style des bâtiments (`centrale()` et `hangar()` dans `world/models.js`), posés à la place de leurs piquets sur la terre gagnée : la **centrale solaire** (2,6 × 2 cases, au fond côté École) est basse, plus basse que la serre (16 px au faîte de son local, 9 px aux panneaux) : trois rangées de panneaux inclinés (`panel`, le bleu du toit solaire du chaland), un petit local de pierre et son armoire à batteries sur une cour de gravier, un grillage bas ouvert devant la porte. Le **hangar à chasse-neige** (2 × 1,5 cases, au bord de la route côté Mairie) est en tôle ondulée sous un toit à deux pans, sa grande porte relevée sur une dalle où attend une chenillette jaune (`wheat`, et non `gold` : la neige couvre `gold` et `amber`), gyrophare `squash`, un tas de sable et sa pelle ; aucune braise. Sous la neige, le toit du hangar blanchit, les panneaux de la centrale restent bleus. Le cran de la barre de tempête qu’il remplit est rayé (voir « Dans le bandeau »). Au Garage, la fiche du quartier montre dès le niveau 2 la tournée d’hiver du niveau 3, « 0 → 1 » Nourriture par visite, ses mois dans le titre de la comparaison, sans note hors saison ; la ligne du catalogue dit « 0 → 1 par visite l’hiver ».

L’école de métiers et le marché (v2.26, décision 59), à la place des derniers piquets, au fond de la terre gagnée (2 × 1,2 cases chacun, `metiers()` et `marche()` dans `world/models.js`). L’**école de métiers** : une école-atelier de planches claires sur un soubassement de pierre, toit sauge à un seul pan (le chalet et l’atelier ont deux pans), deux grandes fenêtres à meneaux, une enseigne au marteau, une cheminée de poêle ; dehors, un établi et son étau, des bûches et une enclume. Le **marché** : une halle ouverte sur des pavés, toit à deux pans sur six poteaux, une étagère de bocaux et un étal de caisses ; devant, le comptoir, sa balance, un tonneau, l’ardoise des prix, sous un auvent rayé `canvas` et `tech` (pas `roof` : sous la neige, les rayures blanchiraient). Ni `gold` ni `amber`, aucune braise. La fiche du marché reprend l’étal du quai : la réserve en pastilles, puis « Un échange par jour » et les quatre offres du marchand en tuiles, sans phrase d’état à l’écran (elle est lue) ; l’échange fait, sa tuile dit « Fait aujourd’hui » et les trois autres seulement « Demain » (la raison complète est dans la barre du pied). Le marché bâti, l’étal du quai perd sa tuile large du rachat du jour. La fiche de l’école dit en pastilles ce qu’elle ajoute par jour de passage, une par ressource (« +1 » Énergie, Matériaux, Nourriture, selon les producteurs debout) ; les fiches et le catalogue des producteurs montrent leur part avec ce plus.

Le phare (lot O). Un ouvrage des Grands travaux, dessiné dans le style des bâtiments (`phare(etat)` dans `world/models.js`), sur un rocher du lac au coin gauche de l'île : il ne recouvre aucun élément touchable (mesuré case par case aux trois largeurs, leçon de l'éolienne du lot G). Dès le départ, le vieux phare écroulé et creux, en pierre ; puis, étape par étape, la fondation, la tour blanche à bande sauge, la galerie à garde-corps, la lanterne : huit vitres éteintes (`lampg`, `--lampg-off`) sous un dôme vert. Une étape payée se dessine à moitié montée dans un échafaudage de bois. Il se touche à tous ses états et ouvre sa fiche. Les moments : l'échafaudage monte du rocher, de bas en haut (un `clip-path` de 760 ms, avec un anneau au pied) ; une étape finie brille un instant ; la dernière allume la lanterne le temps du moment (vitres `--lampg-on`, halo de lanterne), environ 3 s, puis elle s'éteint en fondu et reste éteinte. En mouvement réduit, des fondus seulement, et la lanterne allumée 1,8 s sans animation. Pas de braise : rien n'y menace.

Le phare allumé et ses escales (lot Y, choix de Claude du 31 octobre 2026, à relire par Alex). Allumé pour la semaine, le phare debout garde ses huit vitres allumées (`--lampg-on`) jusqu'au dimanche, avec un halo de phare (`.ow-halo.h-phare`, 72 px) et son **faisceau** : un pinceau de lumière dorée pâle de 340 × 26 px, deux cônes qui s'amincissent vers la lanterne, aplati de moitié pour se coucher sur le plan de l'île, qui fait un tour en 12 s. Il suit l'opacité du halo (discret le jour, plein le soir quand tout est enregistré), ne tourne qu'avec l'ambiance et jamais en mouvement réduit, et ne prend aucun toucher. Le lendemain, le **voilier des plaisanciers** mouille devant le phare, dans son emprise (0,8 × 1,34, comme le bateau d'un visiteur au quai) : coque de bois verni à liston de toit, une glacière en papier, un mât, la grand-voile et le foc en toile, un fanion doré ; il se balance avec les bateaux. Il ne prend le toucher d'aucun objet de l'île (mesuré le 31 octobre aux trois largeurs, au cadrage d'arrivée, sur toute l'île et de près : sondage d'un point tous les 4 px, aucun point perdu ; seul le phare gagne de la place). Les moments : à l'allumage, la carte cadre le phare et la lanterne s'allume d'un éclat (le halo grandit à 125 % puis revient, trois étincelles, 1,4 s) ; à l'accueil, le voilier glisse vers le large en s'effaçant (1,2 s), puis l'île le retire. En mouvement réduit, des fondus de 150 ms. Les **six décors uniques** que laissent les plaisanciers, dessinés comme les autres décors et posés de la même façon : le canot renversé, la vieille ancre, la cloche de brume, la girouette, la bouée, le filet de pêche. Pas de braise : rien n'y menace.

Visiteurs à commande (lot C). Chaque semaine, un bateau s'amarre au bout du quai, côté lac, dans le prolongement du chaland (`convoi()`, `famille()`, `scientifique()` dans `world/models.js`, groupe `.ow-bateau`) ; le quai prend la variante `marchand+<visiteur>` (`+livree` une fois la commande livrée) et une zone de touche plus large (`QUAI_BATEAU_W`). Le convoi est un remorqueur vert, timonerie crème à la poupe, deux piles de bois d'œuvre sanglées sur le pont ; la famille du Sud, un voilier crème, voile ferlée sur la bôme, des malles, une valise et une plante en pot ; la scientifique, une vedette blanche, cabine vitrée coiffée d'un panneau solaire, mât d'instruments (anémomètre, girouette) et, à la poupe, un portique d'où pend une sonde jaune. Une fois la commande livrée, le convoi et la scientifique emportent des paniers de Nourriture, et le pont de la famille est vide. Le bateau tangue comme le chaland, décalé, seulement avec le mouvement d'ambiance (immobile en mouvement réduit). Dans la fiche du quai, la commande passe au-dessus du comptoir, sous le même filet (`.commande*` dans `app.css`) : titre en police d'affichage 18 px, gras, picto `i-note` en sauge foncée, les jours restants à droite en petit ; qui est le visiteur, en texte doux ; deux lignes « Demande » et « Laisse » en grille (le terme à gauche sur 5,25 rem, les puces du comptoir à droite, 44 px de haut au moins, filets entre les lignes) ; un second élément de la demande passe à la ligne avec son « + » gris (« et » au lecteur d'écran) ; pour la famille, « 1 habitant de plus » et, dessous en texte doux, « Sans payer la Nourriture d'accueil. ». Les pictos Habitants et Permis prennent les teintes de leur puce (lanterne ; airelle, réservée au Permis). Quand la taille n'est pas « régulier », une phrase en texte doux le dit, sans reproche. Puis « Livrer » en bouton principal pleine largeur (picto `i-fleche`), seule action principale de la fiche ; impossible, le même bouton à plat avec cadenas et la raison du cœur dessous ; livrée, « ✓ Commande livrée » en sauge foncée, une ligne propre au visiteur dessous, et la demande passe en texte doux. La règle (« Une commande par semaine, jamais obligatoire… ») ferme le bloc en 12 px. Dans la fiche du rang, section « Cette semaine » (elle était dans le bandeau jusqu'à l'envoi 2 de l'Orée simplifiée) : « Commande au quai, encore N jours » avec la barque, une rangée-bouton qui ouvre la fiche du quai ; livrée, « Commande livrée au convoi » (à la famille du Sud, à la scientifique) avec une coche.

Imprévus (lot I). Les bons se voient sur l'île le jour où ils arrivent, en décor sans toucher (`IMPREVU_SPOTS` dans `world/layout.js`, sur des cases que le décor laisse libres et qu'aucune plaque ne couvre) : l'**aurore** passe au-dessus du fond de l'île, trois rideaux effilés (chaque bord du bas, le plus clair, rejoint son bord du haut aux deux bouts, sans flanc vertical), dégradé de pousse vers verre solaire, un ourlet clair et des rais découpés à la forme du grand rideau ; elle est sous les objets (`z-index: 2`) et ondule de 8 px seulement avec le mouvement d'ambiance (immobile en mouvement réduit). L'**orignal** traverse la route des Champs devant le chalet du fond (corps brun, panache clair en larges palettes) ; la **caisse de poissons** attend au bout de la route du quai ; la **pile de bois** (six bûches et une hache) est rangée près du grenier. Un mauvais imprévu change le dessin de sa cible et y pose une **marque braise** : disque braise sur une pointe, filet papier, picto papier dessus (clé pour la panne, patte pour l'ours, flocon à six branches pour le gel ; `marque()` dans `world/models.js`, `.ow-mark-*` dans `world.css`) ; le nom de l'objet sur la carte dit le dégât en toutes lettres, la couleur n'est jamais seule. Éolienne en panne : rotor arrêté (plus de rotation, même éveillée), une pale cassée net et son bout tombé au pied, trappe ouverte. Parcelle : traces de pattes dans la terre, et une partie des plants revenus en pousses quand l'ours est passé sur une culture mûre ; voile de givre et points de glace sur les plants quand elle a gelé. Dans la fiche, le dégât s'ajoute à « Maintenant » (`.degat` dans `app.css`) : lavis braise et filet de braise (comme la confirmation d'une action risquée), titre en gras avec le picto du dégât en braise foncée (`i-cle`, `i-patte`, `i-flocon`, 22 px), ce que ça change en texte doux, puis le geste en bouton secondaire petit (« Réparer », « Chasser l'ours », « Couvrir la culture », le prix après un point médian, chiffres tabulaires) ; verrouillé, cadenas et raison du cœur dessous. Les deux autres voies suivent en petit, chacune avec son picto : le quartier de la quête qui règle ça, l'horloge pour « ça se règle tout seul ». Réglé aujourd'hui, le bloc devient une seule ligne cochée en sauge foncée sur lavis sauge, sans braise, à la même place.

Hiver (lot H). Du 15 novembre au 30 avril, l'île est sous la neige, et rien ne bouge : c'est un jeu de couleurs (`data-neige` sur la racine du monde ; `NEIGE_SOL`, `NEIGE_DESSUS` et `NEIGE_NU` dans `world/palette.js`, les bords du lac dans `world.css`). Le sol passe au blanc à peine bleuté sur ses trois tons ; le dessus des toits, des feuillages et de la toile des serres prend la neige (`snow`, `#f2f4ee`) et leurs faces gardent leur couleur, comme une neige posée ; les érables nus passent au gris bleuté du givre (bruns, ils se lisaient comme des rochers) ; le bord du lac est pris par la glace, et les fleurs du terrain sont enfouies. Les chemins restent dégagés (Fanal déneige). Pendant l'annonce d'une tempête, le front de givre approche du bord de l'Atelier, au pied des serres, un peu plus chaque jour. Un bâtiment enseveli porte une congère (pentes continues, un seul polygone par face : en éclats, elle se lisait comme du papier plié) et la marque braise avec une pelle penchée (même disque que les dégâts du lot I ; `i-pelle` dans les pictos) ; l'éolienne a un chapeau de neige sur la nacelle et son rotor arrêté, la serre une épaisse couche sur ses panneaux et ses pots cachés. Les habitants marchent quand même (lot E), en tuque à pompon et foulard.

Habitants (lot E). Une figurine par habitant logé, plus petite que Fanal (20 × 32 px monde, pieds au bas de la boîte, tournée vers la droite et retournée quand elle va à gauche ; `habitantSVG(n, outil)` dans `world/models.js`). Six manteaux, six couvre-chefs, trois pantalons et quatre teintes de peau, tirés de la palette du monde (`HAB`), jamais la braise (menaces), l'airelle (Permis) ni le givre (hors ligne, tempête) ; côté gauche éclairé, côté droit dans l'ombre, comme les bâtiments. Casquette du printemps à l'automne, tuque à pompon et foulard sous la neige. Le bras avant porte l'outil du lieu de travail, qui pend sous la main : panier (potager), arrosoir (serre), marteau (atelier), sac de grain (grenier) ; il se balance autour de l'épaule (de 12° à −22°, 1,12 s) et le pas sautille de 0,9 px (0,56 s). La figurine apparaît en fondu à la porte du chalet (0,6 s) et s'y efface au retour. Rien à toucher, rien de lu ; plusieurs au même lieu prennent chacune sa place près du poste, sans se recouvrir ; en mouvement réduit, chacune reste visible et immobile à sa place.

Fanal et les poules (décision 62, 28 décembre 2026). Fanal fait sa ronde comme les habitants marchent, en plus lent (0,35 case par seconde, contre 0,6) et avec de longues pauses (11 s à sa place, 8 s au point) : du carrefour à la route du fond, toujours sur la Place ; son halo le suit et il se retourne d'un coup au demi-tour, comme une figurine. Touché, il sautille : un écrasement (`scaleY` 0,9), un bond de 11 px monde qui monte en ralentissant et retombe en accélérant, un petit rebond de 3 px, en 620 ms, ajoutés au flottement ; sa lanterne se balance sur son cou (−11°, +8°, −3°, 980 ms, un mouvement de suite plus long que le saut) ; son halo s'éclaire (+0,28 d'opacité sur 900 ms) et saute avec la lanterne. C'est le seul moment fort de l'île ; il ne se relance pas tant qu'il dure. Les trois poules du poulailler font quelques pas de 3 px, deux coups de bec de 28°, un demi-tour, chacune à sa durée (4,1 à 5,8 s) et son décalage ; celle de la rampe picore sur place. En mouvement réduit : ni ronde, ni saut, ni poules qui bougent ; Fanal reste à sa place, et au toucher sa lanterne s'allume franchement 1,1 s (halo +0,55, soit 0,87 le jour, verre et cœur éclaircis : opacité et couleur seulement, aucun déplacement). Le soir, après « Tout est enregistré », toucher Fanal ne ramène pas le jour : il saute avec sa lanterne allumée (v2.31.1 ; à la relecture à 390 et 834, le jour revenait d'un coup, en une image, juste avant le saut, et l'œil allait au changement de lumière plutôt qu'à lui). Ces mouvements ne passent pas par `var(--motion)` : comme les pas des habitants, ils sont coupés en entier (`animation: none`, ou rien de lancé), ce que vérifie le scénario 62.

Bande du Hameau (lot F). Au rang Hameau, l'île gagne au fond une bande de terre de deux cases de profondeur sur huit de long, côté Garage et Mairie (`bandeSVG` dans `world/terrain.js`), sans sortir de l'emprise de l'île ni changer sa taille à l'écran. Elle reprend le sol de l'île : mêmes tuiles d'herbe, mêmes touffes et fleurs à la même densité, même liseré de bord ; au bout, côté droit, une marche de falaise montre les strates du socle sur sa hauteur, et le bord du fond fait une petite encoche en V à l'autre bout, en partie cachée par les arbres. Elle arrive vide de bâtiments, avec les piquets des quatre bâtiments du rang Village (lot B, ci-dessous). La lisière est replantée sur sa rangée du fond (épinettes et arbres or et ambre en alternance) ; elle se referme devant le bout de la route du Garage, qui traverse la bande jusqu'à elle (lot D, ci-dessous). Un arbre rond sans voisin à sa droite y serait une épinette : son ombre tomberait dans l'eau. Des **souches** (`souche()` dans `world/models.js`) restent sur la terre gagnée, une sur deux arbres coupés (le lot F en posait aussi deux au milieu de la bande ; depuis le lot B, elles sont sous les emplacements de la tour de guet et du poulailler, et ne paraissent plus) : un tronc court à huit pans en bois foncé, éclairé à gauche comme le reste, une coupe en bois clair avec deux cernes et un cœur foncé, trois racines posées au sol ; sous la neige, la coupe reste en bois, comme les poteaux de clôture. Le moment « la forêt recule », quand un geste fait passer le Hameau dans l'onglet : les feuilles se ferment (la fiche, et la carte en liste si elle était ouverte), la caméra reste sur la bande, les arbres de l'ancienne lisière s'effacent en s'enfonçant de 6 px (420 ms), la bande monte de 22 px en apparaissant (760 ms, sortie douce), un anneau et trois scintillements, puis la nouvelle lisière se replante d'un bout à l'autre, et les souches puis les piquets du Village apparaissent, un toutes les 60 ms (460 ms chacun, 10 px). En mouvement réduit, la bande et ce qui est neuf arrivent en fondu, sans déplacement. Sur la bande, seuls les piquets et les bâtiments du Village se touchent ; ailleurs, un toucher y fait comme sur le reste du sol.

Rang Village (lot B). Quatre bâtiments posés sur la bande du Hameau, devant la lisière replantée, de part et d'autre de la route du Garage (`EMPLACEMENTS` dans `world/layout.js`, rangée −1 ; dessins dans `world/models.js`), de la même facture que l'éolienne et le grenier : aplats à trois tons, bois éclairé à gauche. La **tour de guet** (0,9 × 0,9 case), plus haute que la lisière : quatre pieds en bois foncé croisés de traverses, une échelle, une plateforme, une guérite à toit en pointe vert et un fanion ; sa lanterne s'allume le soir (`LIGHT` dans `world/world.js`). La **scierie** (1,8 × 1) : un appentis ouvert à une pente sur poteaux, le banc et sa bûche, la lame ronde en demi-disque de métal, un peu de sciure, une pile de six bûches et des planches. Le **poulailler** (1,15 × 0,95) : un cabanon sur pilotis, sa trappe et sa rampe, un enclos grillagé (piquets, mailles en losange à demi transparentes) et trois poules, deux blanches et une rousse. La **cabane à sucre** (1,4 × 1,1) : bois rond foncé, toit à deux pans et son lanterneau le long du faîtage, le tuyau du poêle, une corde de bois contre le pignon et un tonneau d'eau d'érable ; sa fenêtre s'allume le soir. Au temps des sucres (1er mars au 30 avril, toujours sous la neige), sa vapeur sort du lanterneau : la fumée de l'île en bouffées de 16 px au lieu de 10, papier presque opaque ombré dessous de gris (`.ow-vapeur`, `world/scene.js` et `css/world.css`), pour se lire sur la neige et les arbres blancs. Bande gagnée, la plaque du Garage monte au-dessus de la lisière replantée (`plaqueAnchor` dans `world/layout.js`) : à son ancienne place, elle cachait la scierie. Mesuré le 9 octobre sur les boîtes des dessins : aucune plaque ne couvre plus de 11 % d'un bâtiment du Village à 390 px, 1 % à 834 et 1280 px.

Routes (lot D). Quatre routes de terre partent de la Place, une vers chaque bord, et chacune finit sur quelque chose (`ROUTES` dans `world/layout.js`) : celle de l'avant va au quai, que l'échelle de la falaise rejoint ; celles du fond (Garage) et des Champs s'arrêtent à moins d'une case du bord, au pied de la lisière, dont deux arbres se referment devant elles, un de chaque côté de l'axe, pour qu'on ne voie pas le lac par le trou ; celle de droite, entre l'Atelier et la Mairie, s'arrête au bord de la falaise sur un garde-fou en bois posé en travers, comme un petit belvédère (la clôture des Champs tournée d'un quart de tour, `cloture(end, travers)` dans `world/models.js`, en décor, donc pas touchable). Bande du Hameau gagnée, la route du Garage la traverse jusqu'à la lisière replantée ; ce bout est dessiné avec la bande et monte avec elle, et une souche reste à côté de la route, au pied de l'arbre coupé. Les routes sont dessinées d'un seul trait, dans une couche à part par-dessus le sol des quartiers (`.ow-routes`, `routesSVG` dans `world/terrain.js`) : tous les bords d'abord (`k-pathe-t`, 0,9 case de large), puis toute la chaussée (`k-path-t`, 0,72 case), bouts ronds, sauf le raccord carré au bord de l'île quand la route continue sur une bande. Avant le lot, chaque quartier dessinait son morceau, et le bord arrondi de l'un se voyait en travers de la chaussée de l'autre. Sous la neige, elles restent couleur de sable. Aucun arbre, buisson, rocher, souche ni touffe n'est posé dessus (`isFree`). Les arbres plantés sur les cases que les routes ont libérées ont une graine tirée de leur place (`graineLotD`) : les autres gardent leur forme ; les touffes d'herbe, elles, s'écartent toujours des routes d'avant, qui passaient partout où passent celles d'aujourd'hui, et n'ont pas bougé.

Ce que la Nourriture achète (lot N). Dans la fiche de la Place, en tête depuis le lot W (avant l'avant et l'après du niveau suivant), deux blocs reprennent des gabarits existants, sans rien de neuf à styler (`.fete--sucres`, `.fete--repas` ne servent qu'aux tests et au focus). Du 1er mars au 30 avril, « La partie de sucre » prend le dessin de la commande du quai (`.commande*`) : titre avec la feuille d'érable (`i-erable`) et « jusqu'au 30 avril » en petit à droite, ce que c'est, « Demande » et « Laisse », puis « Faire la partie de sucre » en bouton secondaire pleine largeur (la fiche garde « Monter au niveau » comme seul bouton principal), ou le cadenas et la raison du cœur, ou la ligne cochée « Partie de sucre faite » avec « Les érables se reposent jusqu'au printemps prochain. » en petit. Toute l'année, « Le repas de la semaine » prend le dessin d'une offre du comptoir (`.comptoir`, `.offre-*`) : titre avec le bol (`i-repas`), une phrase, puis la ligne du troc et « Servir le repas » en bouton secondaire petit, ou « ✓ Servi » avec « cette semaine » dessous. Dans le bandeau, au temps des sucres, la case « Cette saison » se touche en entier, comme la ligne du visiteur (même bouton `.bandeau-visiteur` étendu sur la case, même survol), et la feuille d'érable remplace la coche ; elle ouvre la fiche de la Place. Le repas de la semaine fait de même dans la case « Cette semaine » (lot W, `.bandeau-repas`) : tant qu'il peut être servi, « Repas de la semaine à servir » avec le bol, sur la case entière ; une commande à livrer garde la case, le repas passe avant une commande déjà livrée, et le compte des quêtes passe dans la carte dépliée. Deux pictos : `i-repas` (un bol fumant posé sur une table) et `i-erable` (une feuille d'érable symétrique et sa tige), au trait arrondi de 1,9 de la classe `.icon`, comme les autres. Sur l'île, en décor sans toucher (`FETE_SPOTS`, `world/layout.js`) : la semaine du repas, une **tablée** (0,5 × 0,9 case) dans le sens de la route du quai, devant la lanterne et Fanal (mesuré : le seul coin de la Place que sa plaque ne cache pas à 390 px) : deux bancs, une table de bois clair et sa nappe papier, huit bols de bois foncé de soupe aux pois (blé) et la marmite de fonte qui fume ; une fois la partie de sucre faite, jusqu'au 30 avril, une **table de tire** (1 × 0,45) devant la cabane à sucre si elle est bâtie, sinon entre la glacière et l'érable : une auge de bois sur pieds remplie de neige, quatre bandes de tire, deux bâtonnets roulés piqués dans la neige, et le chaudron de sirop qui fume sur trois pierres. La tire et la soupe changent de couleur pour ne pas se confondre : la tire en `squash` (l'`amber` prend la neige l'hiver, `NEIGE_DESSUS`), la soupe en blé. Leur fumée est celle des cheminées (`anchors.smoke`), immobile en mouvement réduit.

Dans le bandeau, une tempête annoncée ajoute une rangée pleine largeur sous les trois cases, à toutes les largeurs (`.bandeau-alerte`, 54 px au moins, `--bandeau-alerte-h`) : lavis de givre et filet de givre en haut ; le flocon dans un disque papier cerclé de givre ; le titre en encre (« Tempête dans 3 jours ») ; la barre de trois crans (14 × 8 px ; vide, un filet de givre ; plein, encre de givre), doublée du texte « 1 sur 3 » en encre de givre ; avec le hangar à chasse-neige (étape 2b), son cran, le premier, est rayé de biais (`[data-hangar]`, rayures de 2 px, encre de givre et givre) pour le distinguer d'un cran gagné, et la phrase lue ajoute « , dont 1 du hangar à chasse-neige » ; à droite, « Rentrer du bois » en bouton secondaire petit, le prix dessous en petit (chiffres tabulaires). Barre pleine : « Le village est prêt », sans bouton. Le jour même, les crans s'effacent : coche sur disque sauge pour une tempête tenue, ou pour un bâtiment déneigé (« Bâtiment déneigé ») ; pelle sur disque braise et texte en braise foncée pour un bâtiment sous la neige, avec « Déneiger », qui ouvre sa fiche. Déplié en compact, la rangée ajoute une phrase d'aide en gris doux. Une tempête venue de la vraie météo (lot Q) y ajoute « Neige prévue à {ville}. », à 12 px en encre mousse (6,2:1 sur le lavis de givre), suivi du lien « Open-Meteo.com » (`.link-btn` à 12 px, 44 px de haut, jamais coupé) en encre d'information (4,6:1 sur le lavis de givre) ; à partir de 700 px, sans rien à déplier, ce texte se lit dans la rangée même, aligné à droite entre le titre et « Rentrer du bois », sur deux lignes au plus (nom de ville de 52 caractères vérifié aux trois largeurs). Le haut de l'île et celui du panneau ouvert descendent de la hauteur de la rangée. Mesuré le 7 octobre pendant une alerte : bandeau de 102 px à 390 px de large, de 114 px à partir de 700 px. Contrastes sur le lavis de givre : encre de givre 5,3:1, braise foncée 5,1:1. La fiche d'un bâtiment enseveli reprend le bloc `.degat` du lot I (« Sous la neige », pelle, « Déneiger · 2 Énergie », une quête Terrain, la fonte). Dans « Cette saison », l'objectif d'hiver s'écrit « Serre : 3 récoltes sur 10 », ou « Bâtir une petite serre » quand le village n'en a pas.

### Boutons (3)
Forme : 12 px, hauteur 48 px (`.btn--small` 44 px, `.btn--icon` 44 px carré), picto de 20 px, socle de 3 px.
- **Principal** `.btn--primary` : sauge profonde, papier dessus. Un seul par vue.
- **Secondaire** `.btn--secondary` : crème, encre. Valeur par défaut de `.btn`.
- **Discret** `.btn--quiet` : sans socle, texte sauge ; actions fréquentes de second rang.
- **Danger** `.btn--danger` (et `.btn--quiet.btn--danger`) : braise.
- Survol (si `hover: hover`), appui (`:active` ou `.is-pressed`), focus (anneau 3 px, décalage 3 px).
- **Désactivé lisible** : `:disabled` ou `[aria-disabled="true"]` à plat, sans socle, bord en tirets, texte `ink-muted` (5,8:1), cadenas, raison sous le bouton dans `.btn-reason` liée par `aria-describedby`. Préférer `aria-disabled` pour garder le focus.
- **Occupé** : `[aria-busy="true"]`, picto `.spin` qui tourne, libellé qui dit ce qui se passe.
- **À confirmer** (achat, envoi 3 de l'Orée simplifiée, décembre 2026, commentaire d'Alex : « demander une confirmation avant validation ») : tout bouton qui dépense porte son prix (`data-cout`, `js/ui/achat.js`). Le premier toucher l'arme (`[data-confirmer]`) : sans changer de place ni de taille (un petit bouton s'élargit seulement si le texte n'y tient pas), il se couvre de `.achat-confirmer`, sauge profonde et papier dessus, socle sauge, coche, « Confirmer », un point médian, puis le prix en pastilles réduites (picto de 18 px et nombre en chiffres tabulaires, couleur du texte). Pas de braise : un achat n'est pas un risque. Il entre en 220 ms (opacité et léger grossissement, sans grossissement en mouvement réduit). Une rangée du catalogue devient un bouton de 12 px de rayon dans la rangée. Le second toucher paie ; le bouton revient après 6 s, au toucher ailleurs, à Échap ou à la fermeture de sa feuille. Pas de fenêtre de plus (choix d'Alex). Le nom lu devient « Confirmer : 15 Matériaux » et la consigne est lue (« Touche encore pour payer 15 Matériaux. »).
- **Bouton texte** `.link-btn` (« Pourquoi? ») : allure de lien, cible de 44 px.

### Ressources, HUD (4)
`.res[data-res="energie|materiaux|nourriture|habitants|permis"]` : tuile de 52 px, picto, valeur (`.res-value`, sans plafond), libellé. Cinq puces : les quatre ressources de même largeur, puis le Permis, qui prend la place de son contenu (44 px au moins, `grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(44px, auto)`). Chaque puce est un bouton qui ouvre sa fiche (voir « Fiche Permis » et « Fiche d'une ressource » dans « Feuilles et champs »). Variation `.res-delta` (+ `.res-delta--spend` pour une dépense), coup `.res.is-hit`. Énergie, Matériaux et Nourriture s'affichent en nombres entiers (décision d'Alex du 6 octobre 2026 ; le calcul garde ses dixièmes, `js/ui/format.js`) : ce que le joueur possède est arrondi vers le bas (59,6 s'affiche 59 : la barre ne promet pas un prix de 60), ce qui manque vers le haut, un gain au plus proche. À partir de 1 000, la valeur passe en forme courte (« 1,2 k ») ; la valeur entière reste dans le nom lu. Matières : Énergie en verre, Matériaux en terre, Nourriture en sauge, Habitants en lanterne, Permis en **airelle** (`--res-permis` : `#6f3f62` sur `#f5e6ee`), une famille réservée au Permis. Le pictogramme du Permis (`i-permis`) est une feuille au coin plié avec une coche ; le chiffre et le mot « Permis » le doublent. Largeurs étroites : voir « Mise en page aux trois largeurs ».

### Annonce de gain (5)
`.announce` dans `.announce-lane` : pastille de coche, gains avec picto, en nombres entiers arrondis au plus proche (un gain qui s'arrondit à 0 n'affiche pas de chiffre, l'annonce reste) (le Permis : « +1 » et son pictogramme en airelle ; le mot n'est lu qu'aux lecteurs d'écran), puis « → Champs » ou, le jour où la semaine est tenue, « Semaine tenue » (en terre, comme les Matériaux ; le mot remplace le quartier et ne se coupe jamais). Serrée sous 380 px de large quand elle porte 4 gains ou plus (voir « Mise en page »). Visible avec `.is-shown` pendant 4 s ; `.announce--static` pour la référence. Décorative : le texte complet part dans `#live`.

### Cote, étiquettes, métadonnées (6)
`.cote` : plaque de 48 px avec valeur et mot « Cote » ; `.cote--sm` (42×40) à l'intérieur d'une ligne cliquable (la cible de 44 px est celle de la ligne). `button.cote` ouvre le « Pourquoi? ». `.tag` (`--done`, `--prio`, `--late`, `--archived`, `--guess`) : pastille de 24 px avec picto. `.meta` : ligne de métadonnées avec pictos ; `.meta-item--late` (terre).

### Fil du jour et alternatives (7) : retirés de l'app
Les règles de `.fil-quest` (titre, Cote, méta, raison, bouton « Fait »), de `.alts` / `.alt` / `.alt-row` (alternatives repliées) et de leurs classes `fil-*` et `alt-*` ont été retirées de `components.css` : l'app ne les pose plus depuis l'envoi 2 de l'Orée simplifiée (décembre 2026), et la page de référence (`design/reference.html`) montre maintenant le panneau actuel, qui commence à « Toutes les quêtes ».

### Trois cartes (8) : retirées
`.reco-wrap` > `.reco-list` > `.reco` (À faire d'abord, Victoire rapide, Grand chantier) était la version dépliée du Fil. Rien ne les emploie plus (ni `app/index.html`, ni `app/js/`, ni `app/world/`, ni la page de référence) : les alternatives repliées (`.alts`, section 7) les remplacent. Leurs règles restent dans `components.css` (code mort, à retirer sur ordre).

### Barre d'outils (9)
`.search` (champ de 48 px, picto, bouton d'effacement de 44 px), `.seg` (statut, boutons radio), `.sort` + `.select` (liste native), `.chips` / `.chip[aria-pressed]` (la puce active se remplit de sauge et ajoute une coche dessinée `.chip-check`), `.chips--scroll` (défilement horizontal interne avec fondu aux bords). Les filtres rapides (envoi 2 de l'Orée simplifiée) : « Rapides » (horloge), « Faciles », « Urgentes » (calendrier, échéance d'ici dimanche) et « Aujourd'hui » (échéance aujourd'hui ou passée), puis `.chip--icon`, un bouton rond de 44 px à l'entonnoir (`i-filtre`, `aria-expanded`) qui montre ou cache la rangée des quartiers (`#chips-quartiers`) : ouverte, il passe en lavis sauge ; un quartier choisi, il se remplit de sauge foncée (`data-actif`), et la puce cochée du quartier dit lequel. La refermer retire le filtre du quartier.

### Liste de quêtes (10)
`.quest[data-state="todo|done|archived"]` : case de 44 px (`.quest-check`, anneau de 26 px), zone principale de 64 px (`.quest-main`), action à droite (`.quest-aside`). Faite : case pleine avec coche, titre en encre mousse. Archivée : picto de boîte d'archives, encre de cendre.

### Feuilles et champs (11)
`dialog.sheet` : feuille du bas en compact, fenêtre centrée de 560 px à partir de 700 px (`.sheet--small` 440 px). `.sheet--inline` la pose dans la page. Parties : `.sheet-head`, `.sheet-body`, `.sheet-foot`. Le corps garde `flex: 1 1 auto`, jamais `flex: 1` : sur Safari d'iPhone, une feuille sans hauteur fixée réduisait sinon son corps à une ligne (correctif du 12 octobre 2026, commentaire de `components.css`). Champs : `.field`, `.input` (48 px), `.input--lg` (56 px), `.textarea`, `.field-hint`, `.field-error`. Autres : `.sector-picker` (radios), `.stepper` (pas à pas de 1 à 10, boutons de 44 px), `.check-row`, `.disclosure`, `.fiche-summary`.
- **Réglages** (`#dlg-settings`) : les réglages de l'appareil, le prénom puis « Économie de batterie » (une `.check-row` de 44 px, sa phrase en `small`), puis la section « Quête par défaut » (`.set-quete`), un `fieldset` détaché des réglages de l'appareil par un filet (`--c-line`) et un espace de 16 px. Sa `legend` est un titre de section à 18 px, un cran au-dessus de ses trois rangées (priorité, durée, effort : les `.stepper-row` du formulaire d'ajout, à 16 px, boutons de 44 px). Les trois rangées sont fermées tant que la partie n'est pas lue, avec une phrase qui le dit ; un refus d'enregistrer s'écrit dans la feuille (`.field-error`, `role="alert"`), car la page derrière est inerte. À l'ouverture, le focus va sur « Fermer » plutôt que sur le prénom, pour que le clavier virtuel ne cache pas les trois rangées (il va sur le prénom quand on vient l'écrire depuis la lettre). Sous elle, « Météo du village » (`.set-meteo`, lot Q), même `fieldset` à titre de section : sa phrase (le seuil de neige, le calendrier sans ville) ; la ville réglée dans une case de papier creusé (`.meteo-ville`, 60 px au moins, filet `--c-line`, `--r-md`), nom en encre graisse 700 (11,7:1) et « région, pays » à 14 px en encre mousse (6,4:1), « Retirer » en bouton discret petit à droite ; le champ de recherche et « Chercher » (bouton secondaire, loupe) sur une rangée ; une ligne d'état (`#set-meteo-etat`, `role="status"`, cachée vide) ; les choix, des boutons pleine largeur de 56 px sur la carte (`.meteo-choix-btn`, filet `--c-line-strong` ; survol et appui en lavis de sauge), nom en graisse 700 et « région, pays » dessous ; la phrase sur ce qui part vers Open-Meteo ; « Données météo : Open-Meteo.com », le lien en encre d'information (5,1:1 sur le papier). Sous elle, « Version du jeu » (`.set-maj`, lot U), même `fieldset` à titre de section et rien de neuf : sa phrase ; la version installée dans la case de papier creusé de la ville (`.meteo-ville`), « Version 2.14 » en graisse 700 et « Installée le … » dessous, comme le nom et la région ; à droite, « Mettre à jour » (bouton secondaire petit, icône de rafraîchissement, 44 px), seulement quand une version plus récente peut s'installer ; la ligne d'état de la météo (`.meteo-etat`, `#set-maj-etat`, `role="status"`), qui dit où en est la mise à jour, ou pourquoi il n'y a pas de bouton (à jour, GitHub injoignable, serveur qui ne laisse pas le jeu écrire ses fichiers, extension de PHP absente). Pendant la mise à jour, le bouton reste à sa place, occupé (`aria-busy` : il ne prend plus le toucher). La section reste cachée quand le serveur ne propose pas la mise à jour.
- **Ligne de la semaine tenue** (`.review-tenue`) : au bilan, picto des Matériaux et texte « Semaine tenue : +12 Matériaux » en terre profonde, graisse 600 ; rien pour une semaine non tenue.
- **Ligne du rythme** (`.review-rythme`, décision 61, 28 décembre 2026) : au bilan courant, sous les jours travaillés et de la même façon : le picto `i-rythme` (une vague, 18 px, encre muette, caché au lecteur d'écran), puis le texte en encre mousse, « Rythme tranquille : 3 quêtes les deux semaines précédentes. Chaque quête fait avancer le village. » Sur deux ou trois lignes (390 px), le picto reste en face de la première. Rien ne juge ni n'explique : ni crans, ni mot « allure », ni ce qu'elle change. Les semaines passées n'en disent rien. Les marques de trois barres de l'ancienne ligne d'allure sont retirées ; le rayon de 2 px reste celui des crans de tempête (lot H).
- **P.-S. de la lettre du matin** (`.letter-ps`, lot J) : sous la signature de Fanal, dans le papier de la lettre (`.letter-paper`, texte à 18 px) ; un cran plus petit (`--text-16`), encre douce (`--text-soft`), `--sp-1` en plus au-dessus. Il dit ce que le village a produit à l'ouverture ; absent quand rien n'a été produit. Pas de picto ni de couleur de ressource : c'est une ligne de lettre, pas une puce de la barre.
- **Avant et après d'un niveau** (`.qrt-compare`, lot L) : un encart papier neuf, filet et rayon 16 px. En tête, le nom du réglage en encre douce, 15 px, graisse 600 (« Nourriture par récolte du potager »). Dessous, sur une grille : la valeur d'aujourd'hui en encre lichen (34 px, graisse 700), une flèche sauge, la valeur du niveau suivant en sauge profonde (46 px, graisse 800), chacune précédée du picto du réglage. Plus de pastille d'écart depuis le lot W : « +1 » redisait « 4 → 5 ». Les légendes à 13 px dessous : « maintenant », « niveau n » (gras, sauge), suivi du sens en toutes lettres quand un chiffre plus bas est meilleur (« niveau 1 · moins cher », « plus vite ») : sans lui, la baisse se lirait comme une perte. Dans la bande d'une fiche de bâtiment, l'encart perd son titre (le résumé le dit). Au niveau le plus haut, la valeur seule. Le dessin est caché au lecteur d'écran, une phrase le dit.
- **Pastille de prix** (`.pastille`, lot L) : 40 px de haut, rayon 12, picto de 20 px et nombre en chiffres arrondis, 18 px, graisse 800, encre de la ressource sur son lavis (permis en airelle, Énergie en verre, Matériaux en terre). Le mot n'est pas écrit : la barre du haut l'apprend, la phrase lue le dit. Quand il en manque, la bordure passe en pointillés de l'encre de la ressource et « il manque N » s'écrit dessous (13 px, graisse 700, encre douce) : le motif et le texte doublent la couleur. Pas de braise : un prix trop haut n'est pas une menace.
- **Fiche d'un bâtiment** (`#dlg-batiment`, lot L, une seule fiche depuis le lot W) : l'en-tête de la fiche de quartier, avec le dessin de la carte (64 px, lavis sauge ; papier creusé avant la construction) et, sous le nom, sa description en encre douce, 14 px (`.bat-ligne` : « Un grand terrain plat, piqueté pour un grenier. »). Depuis l'Orée simplifiée (26 décembre 2026, commentaires d'Alex), plus de quartier ni de niveau sous le nom, plus de repli « Comment ça marche », plus de niveau du quartier au pied. Puis l'état dans un encart papier neuf (`.bat-etat`, filet, rayon 16 px, comme l'avant et l'après d'un quartier) : l'état en gros, police des chiffres, 22 px, graisse 800, en sauge profonde (« Mûr dans 2 jours » ; « Mûr » avec une coche ; « Rien en terre » en encre douce), ou son nom en encre douce, 15 px, gras (« Places au village », « Réserve de Nourriture ») ; le compte à droite (« 3 sur 5 », le nombre à 18 px, graisse 800 ; en lanterne pour les places). Dessous, selon le bâtiment : les crans des jours de pousse ; le cycle d'une parcelle vide (pastille du semis, « tu sèmes », flèche sauge, petits crans de 10 × 14 px, flèche, pastille de gain, « tu récoltes », légendes à 13 px) ; une silhouette de 52 × 56 px par place du village, en lanterne quand quelqu'un y vit, en pointillés sinon ; « Par jour de passage » ou « Donné aujourd'hui » et la pastille de gain. Une note en 14 px, encre douce, pour ce que le dessin ne dit pas (réserve pleine, cabane qui dort). Puis « Prix » et ses pastilles, et le geste au pied, chiffré (« Semer · 2 », « Récolter · +5 »).
- **Pastille de gain** (`.pastille--gain`, lot L) : la pastille de prix en galet (rayon plein, 36 px de haut, 12 px de côté), « +5 » puis le picto de la ressource, sur son lavis. Cochée (`data-fait`, coche de 18 px devant le nombre) quand le gain du jour est déjà donné.
- **Étal du marchand** (`.etal`, fiche du quai, lot G, piste B choisie par Alex le 23 octobre 2026) : sous le titre « L'étal du marchand » (picto de la barque, sauge ; la ligne « une fois chacune, cette semaine » est partie au lot W, le repli le dit), les quatre offres de la semaine en grille 2 × 2 (10 px d'écart), puis le rachat du jour en tuile large. Chaque tuile est un bouton radio dans une carte (`.etal-offre`, le gabarit du choix du quartier à l'ajout) : papier neuf, filet fort, rayon 16 px, 132 px de haut au moins ; le troc au centre, ce que tu donnes (picto de 24 px dans la teinte de la ressource, nombre en chiffres arrondis, 28 px, graisse 800), une flèche vers le bas en lichen, ce que tu reçois (« +15 ») ; dessous, l'état en 13 px gras : rien quand l'échange est possible, le cadenas et ce qui manque en encre douce (« Il manque 21 Énergie. »), ou la coche et « Fait cette semaine » en sauge. Faite, la carte passe sur papier creusé et le troc en encre douce ; verrouillée, les chiffres en encre douce. La tuile choisie passe en sauge (filet sauge profonde doublé, lavis sauge) avec une coche ronde dans son coin : la couleur n'est jamais seule. Le rachat du jour : le troc en ligne à gauche (24 px), « Rachat du jour » et « Dès 170 Matériaux : tu en gardes toujours 150. » à droite (lot W : le seuil en chiffres ; sous lui, la raison dit « Tu as 169 Matériaux, il en faut 170 : tu en gardes toujours 150 pour les chantiers. »). Choisir une tuile ne dépense rien.
- **Barre de l'étal** (`.etal-barre`, au pied de la fiche du quai) : l'offre choisie en deux pastilles de prix (donné, flèche, « +reçu »), puis « Échanger » en bouton secondaire, crème à socle (124 px au moins ; « Livrer » reste la seule action principale de la fiche, la maquette le montrait en sauge), ou le bouton verrouillé (pointillés, cadenas) et la raison complète du cœur sur toute la largeur dessous (14 px, encre douce), ou « ✓ Fait » sur lavis sauge, en sauge profonde, avec « cette semaine » (ou « aujourd'hui ») en petit dessous, à la place du bouton : sur une ligne, il repoussait les pastilles sur deux lignes à 390 px. Échanger demande donc deux gestes : la tuile, puis le bouton.
- **Réserve de l'étal** (`.etal-reserve`) : en tête de l'étal et de la commande, trois pastilles de prix de 44 px côte à côte (Énergie, Matériaux, Nourriture), le mot lu seulement. Gardée à toutes les largeurs : la fiche couvre la barre du haut à 390 px, et ailleurs une partie selon la hauteur de l'écran (mesuré le 24 octobre 2026 : la Nourriture à 1280 × 900 et 1180 × 820, les Matériaux et la Nourriture à 1024 × 768 ; rien à 834 × 1112, 768 × 1024 ni 1366 × 1024), sous un fond qui l'assombrit (`--backdrop`, 40 %).
- **Commande du quai** (`.commande`, lot G) : ce que le visiteur demande en pastilles sur le lavis de la ressource (picto de 20 px, nombre 18 px, graisse 800), le compte en main en 12 px gras (« 3/8 ») ou une coche quand il y en a assez, et une jauge de 5 px dessous, de la même encre sur sa teinte pâle ; « + » entre deux ; une flèche lichen, puis ce qu'il laisse (« +1 » et son picto). Verrouillé, « Livrer » porte la raison du cœur sur le bouton même et passe à la ligne au besoin. La partie de sucre de la Place garde le gabarit Demande / Laisse.
- **Crans** (`.crans`, lot L) : une rangée de barres égales, 14 px de haut, bouts arrondis (`--r-pill`), 6 px d'écart (`.crans--mini` : 10 × 14 px, 3 px d'écart, tous pleins en sauge, dans le cycle d'une parcelle vide) ; creuses sur papier creusé (`sunken`, filet `line-strong`), pleines dans l'encre de la ressource (`--cran` : sauge profonde par défaut, airelle pour le Permis). Un cran par jour qui compte. La rangée est cachée au lecteur d'écran : le délai écrit à côté la dit.
- **Fiche du phare** (`#dlg-travaux`, `.trv-*`, lot O) : l'en-tête de la fiche de quartier (picto du phare sur lavis sauge, « Le phare », « 1 étape sur 4 » ou « Debout »), puis ce qu'il est, en encre douce. L'avant et l'après de la prochaine étape dans un encart papier (`.trv-scene`, filet, rayon 16 px) : deux dessins à la même échelle (132 px de haut, 120 px de large au plus), une flèche sauge de 28 px entre eux, la légende en 13 px, « maintenant » en encre muette, « après la tour » en gras, sauge profonde. Pendant les travaux, le chantier seul, avec « Les ouvriers bâtissent la tour » en gras, deux crans (un par jour travaillé) et « encore 2 jours travaillés » en 14 px, encre douce. Dessous, les quatre étapes en grille (`.trv-etapes`) : un galet de 28 px de haut par étape, creux sur papier creusé ; plein en sauge profonde avec une coche en papier une fois finie ; en pointillés sauge sur lavis sauge, avec la marque de chantier, pour celle qu'on bâtit ; le nom dessous, 14 px, en gras quand elle est finie ou en cours. Puis le prix en pastilles, et « Bâtir la tour » en bouton principal, ou à plat avec le cadenas. Debout, la fiche passe aux escales (ci-dessous). Aucun texte ne dit qu'il ne rapporte rien.
- **Fiche du phare debout** (`.esc-*`, lot Y) : même en-tête, « Allumé jusqu’à dimanche » quand il l'est. Le dessin seul dans l'encart ; allumé, ses vitres sont allumées et l'encart se baigne d'un lavis de lanterne (`--c-lantern-wash`, en rond, du haut du dessin vers le papier), légende « allumé ». Dessous, l'état de la lanterne (`.esc-lanterne`) : picto du phare de 22 px et phrase en gras, encre douce quand il est éteint, encre de lanterne (`--c-lantern-ink`) quand il est allumé. Le jour de l'allumage, « les plaisanciers arrivent demain » (`.esc-route`), avec le picto du voilier en sauge profonde. Quand ils attendent, leur carte au gabarit de la commande du quai (`.commande.esc`) : titre avec le voilier, qui ils sont, la pastille à jauge de la Nourriture, une flèche, puis le décor qu'ils laisseront (`.esc-decor`, lavis sauge, encre sauge profonde : son dessin de 44 px de haut et son nom en 15 px gras), et « Accueillir » en bouton principal, ou à plat avec le cadenas et la raison écrite sur le bouton même. Puis le prix pour allumer en pastilles. Au pied, « Allumer le phare » (picto du phare), principal, ou à plat avec le cadenas et la raison au-dessus ; le jour de l'allumage, la raison n'est que lue, la ligne du voilier la montrant déjà. Pas de braise.
- **Rangée du phare** (`.cat-trv`, catalogue « Construire », onglet « Bâtiments », lot O) : après les bâtiments, la rangée d'un bâtiment, avec le phare debout dans sa vignette (gris sur papier creusé tant que le rang Bourg n'est pas atteint). À la place de l'effet, ses quatre étapes en crans de 14 × 8 px (`.crans--mini` : pleins une fois finies, en pointillés sauge sur lavis pour celle qu'on bâtit), le signe d'un ouvrage bâti en plusieurs temps, puis « En 4 étapes », la prochaine étape, ou l'étape en chantier et ses jours travaillés avec la marque de chantier. Le prix en pastilles, en pointillés quand il en manque, sans « il manque N » : la fiche le détaille. Un chevron, car la rangée ouvre la fiche.
- **Onglet « Décors »** (`#cat-decs`, `.cat-dec*`, `js/ui/decors.js`, lot K) : en tête, une phrase en encre douce (15 px) qui dit comment ça marche, sans rien sur ce qu'un décor rapporte (décision 52), puis « 10 coins libres sur 11 » en sauge profonde (14 px, graisse 700). Une rangée par décor à acheter, au gabarit des bâtiments : le dessin sur lavis sauge, le nom, le prix en pastilles ; verrouillée avant le Bourg ou quand tous les coins sont pris, à plat, cadenas et raison du cœur. Toucher la rangée range le catalogue et ouvre le mode de pose ; l'achat se fait au toucher du coin. Dessous, « Sur l'île » et « Dans la remise » (titres de 15 px, graisse 800) : le dessin (avec la forme qu'il a sur l'île), le nom, où il est (« À la Mairie, coin 2 », 14 px, encre douce), et les gestes en boutons crème compacts de 44 px, « Déplacer » et « Ranger », ou « Poser » ; ils passent sous le texte quand la place manque. Faute de coin libre, « Déplacer » et « Poser » restent visibles à plat (désactivé lisible), la phrase d'en tête le dit.
- **Fiche Permis** (`.permis-sous`, `.permis-bloc`, lot L, puis l'Orée simplifiée du 26 décembre 2026) : sous le titre, « Pour monter le niveau d’un quartier » en encre douce. Un seul bloc : « En main » en encre douce (15 px, gras), le chiffre à droite sur la même ligne (`.help-tete`, 18 px, graisse 800, en airelle) suivi de « sur 4 au plus », puis une case de 64 × 72 px, rayon 12, par permis jusqu'au plafond, pleine (lavis et filet d'airelle, picto de 34 px) ou creuse (pointillés `line-strong`). Rien d'autre : ni le prochain, ni le coût d'un quartier, ni repli. Pas de braise : n'avoir aucun permis n'est pas une menace.

- **Fiche d'une ressource** (`#dlg-help`, l'Orée simplifiée) : le titre avec la tuile de la barre en grand, puis la même tête que la fiche Permis (`.help-tete`) : « En réserve » (« Au village » pour les Habitants), le chiffre à droite, teinté de la ressource, et son maximum en encre douce quand le jeu en a un (« 12 sur 20 » : la réserve de Nourriture ; « 24 sur 30 places » : les places des chalets). L'Énergie et les Matériaux n'ont pas de maximum. Puis une seule ligne, « D'où ça vient », en une phrase courte (« Chaque tâche terminée et certains bâtiments. »). Ni « Ce que c'est » ni « À quoi ça sert ».
- **Carte de récompense** (`#dlg-recompense`, `.recompense`, lot L) : la seule feuille centrée à toutes les largeurs, 360 px au plus (100 % moins 32 px en dessous), rayon 24 px, ombre flottante. Le picto du quartier dans un rond de 92 px sur lavis sauge, cerclé de 4 px de papier, qui dépasse du haut de 44 px. Dessous, centrés : « Niveau 2 » en galet sauge profonde, texte papier, chiffres arrondis 15 px, graisse 800 ; le nom du quartier en titre d'affichage, 28 px ; l'avant et l'après en grand, la valeur d'avant en encre douce (36 px), la flèche sauge, la nouvelle valeur en sauge profonde (52 px), chacune précédée du picto du réglage ; le nom du réglage en encre douce, suivi du sens quand un chiffre plus bas est meilleur (« · moins cher »). Au niveau 1, la réplique de Fanal sur lavis de verre, son nom en tête comme dans sa bulle, rayon 16 px ; aucune bulle de Fanal ne s'ouvre en même temps. Un bouton principal pleine largeur, « Continuer », qui prend le focus ; Échap ferme aussi. Elle entre en grandissant de 92 % à 100 % et sort à 96 % (`--t-medium`, `--t-short`) ; en mouvement réduit, un fondu seul. Le dessin est caché au lecteur d'écran : une phrase le dit (« Champs : niveau 2. 6 Nourriture par récolte du potager. »), suivie de la réplique.
- Focus d'un champ : bord sauge profonde en plus de l'anneau.
- Erreur : `[aria-invalid="true"]`, bord et filet intérieur terre, `.field-error` avec picto.

### Étapes (12)
`.steps` / `.step` : case de 22 px dans une ligne de 48 px, texte barré en encre mousse quand coché, bouton de retrait de 44 px, `.step-add`.

### Pourquoi (13)
Peu de texte (décision d'Alex du 25 décembre 2026 : des chiffres et des pictos, pas d'explication en phrases). Le titre est le nom de la quête. Deux blocs `.why-bloc`, chacun sous un petit titre `.why-t` (encre douce, graisse forte) :
- « Rapporte aujourd’hui » : ce que la quête rapporterait finie maintenant (`gainPrevu` du cœur, le calcul de « Fait »), en pastilles de gain (`.pastille--gain`, Énergie et Matériaux, le nom de la ressource pour le lecteur d'écran) ; dessous, `.why-marques` : le coup de pouce du rang (picto des habitants, « Bourg ×1,25 », encre douce) et la prime (picto de la lueur, « Prime ×1,5 », encre de lanterne), seulement quand ils jouent. Absent pour une quête déjà payée.
- « Cote : l’ordre des quêtes » : relevé en `dl`, lignes pointillées (`.why-line`, `--zero` en lichen), total `.why-total` sous un filet de 2 px, valeurs en sauge. Une priorité de 8 ou plus porte une punaise sauge (`.why-tete`, avec un `title` et une phrase pour le lecteur d'écran : elle reste parmi les trois premières). Plus de note « La Cote décide seulement… » ni « Plafonnée à 100 ».

### Fiche du rang
Toute la case « Prochain rang » du bandeau est un bouton (`button.bandeau-item.bandeau-rang`) : elle ouvre `#dlg-rang`, petite feuille. Titre « Rang Bourg » avec le picto des habitants dans son rond de lanterne (`.help-title`), puis deux « maintenant → rang suivant » au dessin des niveaux de quartier (`.qrt-compare`, `.rang-compare`) : « Habitants » (12 → 21) et « Gains des quêtes » (Énergie et Matériaux, +25 % → +50 %, pictos de 20 px et chiffres un cran plus petits, `.rang-compare--pct`), la légende du suivant au nom du rang. La flèche garde sa colonne de 28 px (à 390 px, la ligne des gains l'écrasait). Aucune phrase à l'écran : une par ligne, pour le lecteur d'écran. Avant le Village, rien ne change aux gains : pas de seconde ligne.

Dessous, sous un filet, les objectifs (`.rang-objectifs`, envoi 2 de l'Orée simplifiée : ils ont quitté le bandeau), une fois les premiers pas faits. « Cette semaine » (titre `.rang-objs-t`, 15 px, graisse 600, encre douce) : la commande du visiteur et le repas à servir, quand il y en a ; « Cette saison » : l'objectif de la saison. Une rangée par objectif (`.rang-obj`, 44 px au moins) : le picto dans un disque sauge de 32 px (barque, repas, érable, cible ; la coche une fois atteint), le texte en graisse 700, la précision dessous en 12 px, encre douce, la première ligne calée au milieu du disque. Une rangée qui a un geste est un bouton pleine largeur (`.rang-obj--go`, chevron à droite, papier relevé au survol) : la commande ouvre la fiche du quai, le repas et la partie de sucre celle de la Place, par-dessus la fiche du rang, qui se tient à jour au retour ; son nom lu finit par où elle mène (« Ouvre la fiche de la Place. », texte `.sr-only`).

### Bandeau
Une rangée posée sur le monde sous la voie d'annonce (`#bandeau`, ombre douce, rayon 16 px), trois cases (envoi 2 de l'Orée simplifiée, décembre 2026 ; avant, quatre objectifs). « Aujourd'hui » (`.bandeau-today`, toute la case est un bouton) : un disque sauge de 30 px dont le picto suit le premier fait (calendrier pour les échéances ; clé, patte, flocon ou pelle pour un dégât ; phare ; panier de Nourriture pour une récolte ; lueur pour un bon imprévu ; cible pour le premier pas ou « Rien de prévu »), le premier fait en 14 px graisse 800, le deuxième dessous en 12 px encre douce, et le premier tient alors sur une ligne. Pendant les premiers pas, la case garde le geste du guide. « Cette semaine » : sept barres de 10 × 16 px, du lundi au dimanche, sur papier creusé, remplies de sauge selon les quêtes faites ce jour-là (le jour le plus rempli touche le haut ; un jour sans quête reste vide), aujourd'hui en sauge foncée et sa lettre en graisse 800, les jours à venir en simple trait ; la lettre du jour dessous (12 px). Les barres sont muettes : « 5 faites » (14 px, graisse 800) et « 21 ouvertes » (12 px, encre douce) sont écrits à côté, et le lecteur d'écran lit le compte de chaque jour. « Prochain rang » : inchangé. En compact (moins de 700 px), la rangée montre Aujourd'hui et le prochain rang, et le chevron (« Voir la semaine et le rang ») déplie une carte posée sur le monde ; à partir de 700 px, les trois cases sur la rangée (60 px de haut), Aujourd'hui un peu plus large.

### Confirmation (14)
`.confirm` : fond `ember-wash`, filet braise, picto, deux actions.

### États (15)

- **Vide** `.empty` : pastille de lanterne, titre, texte (36 ch), bouton. `.empty--inline` pour un filtre sans résultat, sans illustration.
- **Chargement** `.skeleton` / `.skel` : reflets de cendre qui glissent ; figés en mouvement réduit. Avec `aria-busy="true"` et `aria-label`.
- **Hors ligne** `.sync[data-sync="offline"]` : givre.
- **Erreur de synchronisation** `.sync[data-sync="error"]` : fond braise clair, filet braise, picto braise, texte `ink-soft` ; `role="alert"`.
- **Enregistrement** `[data-sync="saving"]` et **enregistré** `[data-sync="saved"]` : fond creusé, `role="status"`.
- **Désactivé lisible** : voir Boutons. Pas à pas : le bouton en butée prend `:disabled` avec la couleur du filet.
- **Erreur de champ en terre** : voir Feuilles et champs.
- **En retard** : caisse de terre, `.meta-item--late` ou `.tag--late`, jamais de rouge.
- **Prime de la semaine** (étape 2a, dès le Bourg) : picto de la lueur et « +50 % » en encre de lanterne, graisse 600, `.meta-item--prime`, dans la ligne de méta de la liste ; le lecteur d'écran entend « Prime de la semaine jusqu’à dimanche » devant. À l'annonce de gain, « Prime de la semaine » (`.announce-tail[data-prime]`, même encre) prend la place du quartier, comme la semaine tenue. Ce que le rang ajoute aux gains des quêtes ne s'écrit pas dans le bandeau : il est dans la fiche du rang et dans le « Pourquoi ? » (25 décembre 2026).

### Mouvement réduit (16)
`.panel` ne transitionne que `opacity` et `visibility`.

## Do's and Don'ts

### Do:
- **Do** doubler chaque couleur d'un mot, d'un picto ou d'un motif.
- **Do** garder une cible de 44×44 px au minimum sur tout élément interactif, 48 px pour les actions.
- **Do** utiliser `ink`, `ink-soft`, `ink-muted` pour le texte sur papier ; `-ink` ou `-deep` pour le texte coloré.
- **Do** placer l'annonce de gain dans la voie réservée et la dire aussi dans `#live`.
- **Do** donner au bouton désactivé une raison écrite et un cadenas.
- **Do** multiplier toute distance animée par `var(--motion)`.
- **Do** utiliser `aria-pressed` pour une bascule et `aria-expanded` pour un dépliage.
- **Do** laisser le monde dominer : panneau caché au lancement, replié à 30 % au plus en compact quand un message le ramène.

### Don't:
- **Don't** mettre de la braise sur une échéance dépassée ; c'est une caisse de terre.
- **Don't** utiliser `ember` (4,2:1) pour du texte.
- **Don't** couvrir un bouton avec une annonce ou une notification.
- **Don't** mettre l'airelle ailleurs que sur le Permis, ni le givre ailleurs que sur le hors ligne et la tempête annoncée.
- **Don't** utiliser un fond sombre, un cyan néon ou du noir pur pour une ombre.
- **Don't** ajouter une étiquette au-dessus d'un titre pour catégoriser ; la catégorie va dans la ligne de méta.
- **Don't** montrer l'état seulement par la couleur.
- **Don't** charger une police ou une bibliothèque depuis Internet.

Non canonisé : voir la note à la fin de la section « Ce qui reste ouvert ».

## Contrat d'intégration pour la logique

Pour l'équipe qui branche les données. Le comportement de référence est dans `app/design/reference.js` ; ne rien y copier qui touche au réseau.

### Structure de la coquille

```html
<div class="app" id="app" data-panel="cache">     <!-- cache (au lancement) | open | peek -->
  <div class="world-slot">…</div>
  <header class="hud" aria-label="Ressources">…</header>
  <div class="announce-lane" aria-hidden="true"><p class="announce" id="announce">…</p></div>
  <p class="sr-only" role="status" aria-live="polite" id="live"></p>
  <section class="panel" id="panel" aria-labelledby="panel-title">
    <span class="panel-grip" aria-hidden="true"></span>
    <header class="panel-head">…</header>
    <div class="panel-scroll" id="panel-scroll">
      <div class="panel-rest" id="panel-rest">…</div>
    </div>
  </section>
</div>
```

La voie d'annonce est cachée aux lecteurs d'écran (`aria-hidden="true"`) ; la région `#live` est séparée et c'est elle qu'il faut remplir.

### Attributs et classes à basculer

| Quoi | Où | Valeurs |
|---|---|---|
| `data-panel` | `.app` | `peek`, `open` ou `cache` (avec `inert` sur `.panel`) |
| `aria-expanded` | `.panel-toggle` (et `.panel-toggle-label` : « Tout voir » ou « Replier ») | `true` ou `false` |
| `data-state` | `li.quest` | `todo`, `done`, `archived` |
| `data-late="true"` | `li.quest` | crochet de données seulement ; la présentation passe par `.meta-item--late` ou `.tag--late` (aucune règle CSS ne lit `data-late`) |
| `data-res` | `.res` | `energie`, `materiaux`, `nourriture`, `habitants`, `permis` |
| `.is-shown` | `.res-delta`, `.announce` | relancer l'animation : retirer la classe, lire `offsetWidth`, la remettre |
| `.is-hit` | `.res` | même méthode |
| `aria-pressed` | `.chip` | `true` ou `false` |
| `aria-disabled="true"` | `.btn` | avec `.btn-reason` et `aria-describedby` |
| `aria-busy="true"` | `.btn`, `.skeleton` | picto `.spin` dans le bouton |
| `aria-invalid="true"` | `.input`, `.textarea` | avec `.field-error` lié |
| `data-sync` | `.sync` | `offline`, `error`, `saving`, `saved` |
| `data-motion` | `<html>` | `reduce` ou `full` |

### Actions de la démo (`data-action`)

`complete`, `why`, `add`, `open`, `toggle-panel`, `split`, `search-clear`, `sort`, `replay-announce`. Dans la démo, `split` et `sort` ne font rien : à brancher. Le pas à pas utilise `data-step="-1|1"`.

### Feuilles

`data-open="<id>"` sur un bouton ouvre le `dialog.sheet` correspondant ; `data-close` à l'intérieur le ferme. La démo ferme avec une classe `.is-closing` (animation de sortie), attend `animationend` (repli à 400 ms), puis `close()`. `.sheet--inline` pose la feuille dans la page (catalogue) ; la retirer pour une vraie fenêtre modale.

### Pictos

```html
<svg class="icon" aria-hidden="true"><use href="icons.svg#i-check"/></svg>
```

Le chemin `icons.svg#…` est relatif à `app/design/` : à reloger si les pages ne sont plus dans ce dossier. Pictos disponibles : `i-energie`, `i-materiaux`, `i-nourriture`, `i-habitants`, `i-permis`, `i-check`, `i-plus`, `i-minus`, `i-x`, `i-edit`, `i-archive`, `i-unarchive`, `i-trash`, `i-undo`, `i-split`, `i-search`, `i-sort`, `i-chevron-down`, `i-chevron-up`, `i-why`, `i-lock`, `i-sliders`, `i-refresh`, `i-clock`, `i-calendar`, `i-crate`, `i-steps`, `i-repeat`, `i-note`, `i-flag`, `i-target`, `i-quick`, `i-chantier`, `i-offline`, `i-cloud-alert`, `i-cloud-ok`, `i-spinner`, `i-champs`, `i-atelier`, `i-mairie`, `i-ecole`, `i-garage`, `i-place`, `i-barque`, `i-echange`, `i-fleche`, `i-repas`, `i-erable`, `i-rythme` (la vague de la ligne du rythme, au bilan), et les marques des dégâts `i-cle`, `i-patte`, `i-flocon`, `i-pelle`. Le sprite garde aussi des restes de la v1, que l'app d'aujourd'hui n'emploie plus : `i-start`, `i-pause`, `i-pin`, `i-confiance`, `i-lueur`, `i-archives`, `i-maison-commune`, `i-relais`, `i-bastion` (aucun n'est appelé par `app/index.html`, `app/js/` ni `app/design/reference.html`).

### Ce que la logique doit faire elle-même

- Remettre `scrollTop` de `.panel-scroll` à 0 quand on replie le panneau.
- Garder les entités du monde sous `--world-safe-top` (HUD et voie d'annonce sont posés sur le monde).
- Remplir `#live` : vider, puis écrire le texte après une courte pause, pour que le lecteur d'écran le relise.
- Remonter la page en haut avant l'annonce (la démo le fait si `scrollY > 0`) et changer les chiffres à « l'impact », 320 ms après l'apparition de l'annonce (0 en mouvement réduit).
- Mettre à jour `aria-label` des `.res` (« Énergie : 30 », « Permis : 2 » : aucune ressource n'a de plafond).
- Fermer le panneau ouvert avec Échap et rendre le focus à la bascule, sauf si une feuille modale est ouverte.

## Ce qui reste ouvert

- **Police embarquée.** Choisir et embarquer un fichier de police libre pour le rôle d'affichage (il se glisse en tête de `--font-display`). Aujourd'hui : pile système.
- **Exclure `app/.impeccable/` du déploiement.** Le dossier contient le contrat de direction et ce sidecar ; il n'est pas du code applicatif.
- **Jetons posés mais non consommés** (caméra, levée, chute, décalage, `--ease-inout`, `--ease-bounce`, `--z-sticky`, `--lh-tight`, `--sp-10`, `--sp-12`, `--c-soil`, `--c-glass` ; recherche de `var(--…)` dans `app/css/` hors `tokens.css`, 12 octobre 2026) : à utiliser avec le monde, ou à retirer.

Non canonisé, par choix : la pile de polices système comme rôle d'affichage (compromis de la semaine 1, voir Typographie) ; les valeurs en dur dans `components.css` hors jetons (`#f8ecce`, `#8f3c23`, `#fff`, `#f5f1e9`, les copies `rgb()` de `sage-deep` et `ember`, les remplissages du polygone d'horizon) ; l'abréviation « PE » de l'annonce de la démo, absente du glossaire du jeu.
