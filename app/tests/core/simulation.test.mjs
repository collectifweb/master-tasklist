// Simulation d'équilibrage (lot 4) : un joueur simulé ouvre l'app chaque jour, termine 2 ou 3 quêtes ordinaires, puis
// fait ce qu'un joueur appliqué ferait (récolter, accueillir, bâtir, semer). Elle prouve :
//  (a) qu'à rythme régulier on atteint le Hameau en 21 jours environ ;
//  (b) qu'un village qui démarre le 25 octobre, avec le seul campement, n'est jamais bloqué l'hiver : la petite serre
//      nourrit, et une famille arrive avant le printemps, même à une quête par jour ;
//  (c) qu'aucun stock ne devient négatif ;
//  (d) (lot 5) qu'un joueur qui suit le bandeau d'objectifs atteint les cinq premiers pas sans impasse, et que la
//      première famille arrive vers le 6e jour, au départ du 25 octobre comme du 15 décembre.
// (e) (lot R) mesure, sans cible, un joueur qui ne fait que des quêtes longues et difficiles (L et D de 6 à 9) : le
//     plafond quotidien des points d'effort et ce que « l'effort paie » change au rythme du village.
// (f) (lot R) les permis et les niveaux de quartier (docs/conception-niveaux-quartiers.md §11) : une fois ses premiers
//     pas et ses bâtiments faits, le joueur simulé achète le niveau le moins cher qu'il peut payer. Un permis tous les
//     4 jours travaillés, jamais au-delà de 4 en main (lot M), le premier niveau vers la 2e semaine, pas les 17 niveaux avant la semaine 16, et des Matériaux
//     nettement plus bas qu'une partie sans niveaux. ECHELLE (quartiers.js) se règle ici. (a) se mesure sans niveaux ;
//     (a′) mesure la même chose avec niveaux, cible élargie à 15-25 (voir plus bas).
// (g) (lot R2) un joueur simulé qui reprend les comptes de l'essai d'Alex (24 jours : 17 à une quête, 4 à deux, 3 sans, dans
//     un ordre inventé ;
//     toutes à priorité 5, longueur 2, difficulté 3, soit 7 points), avec les prix des niveaux à 80 Énergie et 60 Matériaux
//     (ECHELLE 20) et la semaine tenue (SEMAINE_TENUE.materials, quartiers.js). Ses habitudes sont des hypothèses tirées des types de
//     gains de l'essai (tasks/todo.md, « 87 hors quêtes (ouverture, ajout, bon fil, éolienne, objectif de saison) », sans
//     dire quand ni combien de fois) : chaque quête est ajoutée le jour même par l'ajout complet (bonus d'ajout), le bonus d'ouverture est pris
//     chaque jour, l'éolienne, le grenier et le quai sont bâtis dès que le Hameau et les ressources le permettent, la serre est
//     semée l'hiver. Une seule serre : la seconde est venue au lot R2a, après l'essai (avec elle, le premier niveau des départs
//     d'été arrive aux jours 45 et 48 au lieu de 42 et 42, mesuré le 6 octobre ; ceux d'octobre ne changent pas).
//     Il part de zéro. Comparé à périmètre égal (les premiers pas, 5 Énergie et 10 Matériaux, ne sont pas dans le détail de
//     l'essai), il gagne en 24 jours 104,5 Énergie et 97,5 Matériaux sans la semaine tenue (133,5 avec ; l'essai n'en avait pas),
//     contre 154,2 et 122 mesurés sur l'essai : les Matériaux sont à 25 % près (-20,1 %), l'Énergie non (-32,2 %, test marqué
//     « todo » : l'essai a posé l'éolienne pendant ces 24 jours, voir plus bas).
// (h) (lot V) le marchand du quai (core/visiteurs.js) : le joueur « avisé » n'échange que ce qui est en trop par rapport
//     au prix d'un niveau (80 Énergie pour 60 Matériaux), achète la Nourriture qui complète une famille et vend celle qui
//     ne tient plus dans la réserve ; le joueur qui échange « toujours » prend Énergie → Matériaux chaque semaine. Le joueur
//     (f) bâtit alors aussi le quai. Le marchand ne doit ni retarder le Hameau, ni faire acheter plus de deux niveaux de
//     plus en 16 semaines.
// (i) (lot I) les imprévus (core/imprevus.js) : le joueur passe le temps à chaque ouverture (advanceTime), ce qui tire les
//     imprévus ; il paie les réparations dès qu'il le peut ('paie'), ou attend qu'elles se fassent seules ou par une quête du
//     bon domaine ('attend'). Pire cas : il attend et aucune de ses quêtes n'est du bon domaine ('attend' et profil tout en
//     Enfants). Cible : sur 16 semaines, le premier niveau ne bouge que de quelques jours, dans un sens ou dans l'autre.
// (j) (lot H) l'hiver (core/hiver.js) : tempêtes annoncées, barre de préparation, neige sur l'éolienne ou la serre, objectif
//     « Garder la serre allumée ». Le joueur se prépare ('prepare' : la veille, il achète les crans qui manquent et paie
//     le déneigement) ou compte sur ses seules quêtes ('quetes' : il attend que la neige fonde ou qu'une quête Terrain
//     déneige) ; 'sans' : les tempêtes sont déjà réglées au registre, seuls les imprévus jouent. Cible : sur l'hiver, le
//     premier niveau de quartier ne bouge que de quelques jours, qu'on se prépare ou non.
// (k) (lot A) l'allure du village (core/allure.js) : cinq joueurs, d'une quête tous les quatre jours à six par jour, joués du
//     1er juillet (avec le marchand) ou du 7 octobre (sans) jusqu'à la fin de l'hiver, avec l'allure et sans elle (forcée à
//     « régulier »). Cibles : les deux lents passent au ralenti, le rapide au plein régime, l'essai et (f) restent réguliers
//     et leur partie ne change en rien ; jamais plus d'imprévus que l'allure de la semaine n'en permet ; l'objectif de saison
//     réduit n'arrive jamais plus tard, et celui d'hiver est atteint au ralenti ; le premier niveau n'est jamais retardé de
//     plus de quelques jours. OBJECTIFS_SAISON (objectifs.js) se règle ici.
// (l) (lot C) les visiteurs à commande (core/visiteurs.js) : les cinq joueurs de (k), aux mêmes départs, quai bâti, livrent
//     chaque commande dès qu'ils le peuvent ('livre') ou jamais ('jamais'). Cibles : livrer tout ne coûte jamais plus d'un
//     niveau et n'en donne pas plus de deux de plus au 1er mars, le premier niveau n'arrive pas plus de 7 jours plus tard
//     (mesuré le 8 octobre : jamais plus tard ; depuis le lot J, 6 jours chez (g) parti le 1er juillet : le scientifique
//     livré au jour 32 lui prend 20 Matériaux, ce qui manque au niveau, pour un 6e permis ; 7 jours, décision d'Alex du
//     10 octobre), le joueur le plus lent livre au moins une commande sur trois, et la taille suit l'allure de la semaine.
//     VISITEURS se règle ici.
// (m) (lot T) l'échange du jour au comptoir du marchand (ECHANGE_DU_JOUR, core/visiteurs.js) : les cinq joueurs de (l), aux
//     mêmes départs, sans marchand ni commande (le cadre de (l) sans livrer) puis avec le marchand avisé et les commandes
//     livrées. Trois façons d'échanger : 'avise' (en fin de soirée, seulement quand l'Énergie manque pour le prochain niveau
//     et qu'il a les permis et les Matériaux de ce niveau), 'chaque' (chaque soir dès qu'il le peut, avant tout le reste),
//     'presse' (dès que l'Énergie manque pour le prochain niveau, sans regarder ses Matériaux, avant tout le reste). Cibles :
//     premier niveau jamais plus tard, aucun niveau de moins en 16 semaines ni au 1er mars, Hameau au même jour, village
//     plein jamais plus tard ; les joueurs à 2 ou 3 quêtes par jour et plus gagnent au moins un niveau en 16 semaines (avisé).
//     ECHANGE_DU_JOUR (sa garde de 150 Matériaux) se règle ici.
// (o) (lot N) ce que la Nourriture achète (core/nourriture.js, objectifs.js, batiments.js) : les cinq joueurs, du 7 octobre
//     au 1er mai, rang Village bâti, servent le repas de la semaine et font la partie de sucre de deux façons : 'avise' (le
//     repas quand la réserve est presque pleine, les sucres quand aucune famille n'attend la Nourriture) ou 'toujours' (les
//     deux dès que possible, avant tout le reste). Le sirop, lui, se vend tout seul. Cibles : personne ne recule (Hameau,
//     premier niveau, niveaux au 1er mai, village plein, tempêtes tenues). REPAS et SIROP se règlent ici. Mesuré le 9 octobre
//     2026 : sans « les familles d'abord » (familleDabord, nourriture.js), le joueur lent qui sert le repas chaque semaine
//     atteignait le Hameau au jour 107 au lieu de 41, le très lent au jour 189 au lieu de 91 ; la partie de sucre faite le
//     1er mars avant une famille repoussait le village plein du très lent au-delà du 1er mai. Avec elle, personne ne recule ;
//     à 10 Énergie le repas, (g) avec le marchand finissait encore avec un niveau de moins (le sirop rapporte plus), à 15 et
//     à 20 non. À 15 : un niveau de plus au 1er mai pour (f) sans marchand, pour le très lent avec, et pour le lent avec
//     qui sert chaque semaine ; Nourriture perdue par semaine une fois le village plein, sans → avisé : de 0,3 à 0 (très
//     lent), 3,3 à 1,1 (lent), 4,7 à 1,6 (g), 15,3 à 7,3 (f), 18,4 à 10,9 (rapide) sans marchand ni commande ; avec eux,
//     de 0,1 à 0, 1,6 à 0,8, 1,2 à 1, 9 à 4,1 et 8,9 à 6,3. La partie de sucre se fait le 1er mars, sauf chez le très lent
//     (le 1er avril sans marchand, le 12 mars avec).
// (J) (lot J) la visite du jour (décision 45 de la bible) : les trois joueurs qui ont des jours sans quête (très lent, lent,
//     (g)), aux départs de (l), jusqu'au 1er mars, dans le cadre du lot M (marchand avisé, commandes livrées, échange du
//     jour avisé, rang Village bâti, repas et sucres avisés), avec trois habitudes : il n'ouvre le jeu que les jours où il
//     fait une quête ('quetes'), ces jours-là et un jour sans quête sur deux ('moitie'), ou chaque jour ('chaque'). Cibles :
//     ouvrir le jeu plus souvent ne fait jamais reculer : Hameau jamais plus tard, jamais moins de niveaux au 1er mars. Le
//     rang Village est relevé, pas exigé : chez (g) parti le 7 octobre, ouvrir chaque jour le repousse au jour 51 (33 un
//     jour sans quête sur deux) ; ses quatre cultures mûrissent le même jour, cette récolte part dans une famille, et la
//     commande famille de la semaine est manquée faute de 6 Nourriture (la suivante revient trois semaines plus tard).
//     Mesuré le 10 octobre 2026.
// (q) (lot Q) la vraie météo (core/meteo.js) : les joueurs et les départs de (j), une ville réglée au départ, et chaque jour
//     la prévision d'un hiver réel (jours de 3 cm de neige ou plus de deux villes témoins, pas celle d'Alex). Mêmes modes et
//     mêmes cibles que (j) : premier niveau à 4 jours près de l'hiver sans tempête, au plus un niveau d'écart, objectif
//     d'hiver atteint dans l'hiver ; seules les neiges prévues deviennent des tempêtes.
// (s) (lot O) les Grands travaux (core/travaux.js) : le joueur le plus complet de (J), aux cinq rythmes et aux deux départs
//     de (l), avec ou sans le phare. Avec, le joueur « avisé » paie une étape avec ce qui dépasse le prix de son prochain
//     niveau (tout, quand il les a tous). Mesure le jour du Bourg, les étapes, le phare fini, les niveaux et les réserves
//     au 1er mars ; règle les prix du phare.
// (t) (lot K) les décors (core/decors.js) : le joueur de (s), avec le phare, et ensuite des décors, achetés avec ce qui
//     dépasse le prix de son prochain niveau et de la prochaine étape du phare, le moins représenté sur l'île d'abord,
//     sur le premier coin libre. Mesure les décors posés, leur jour et les réserves au 1er mars ; règle leurs prix.
// (u) (lot Y) les escales du phare (core/escales.js) : le joueur de (t), qui ensuite allume le phare chaque semaine avec ce
//     qui dépasse le prix de son prochain niveau, et accueille les plaisanciers dès qu'il le peut (les familles d'abord,
//     règle du cœur). Mesure les allumages, les escales accueillies et les réserves au 1er mars ; règle les deux prix.
// (v) (étape 2a de l'île qui grandit, décision 56) le coup de pouce du rang et la prime de la semaine : un village comme
//     celui d'Alex le 24 décembre 2026 (12 habitants, tout le rang Village bâti, quelques niveaux, 15 vieilles quêtes
//     ouvertes), à son rythme de décembre (une quête tous les deux jours, le jeu ouvert 3 jours sur 4), 8 semaines à
//     partir du 4 janvier, sans imprévu ni tempête. Il fait la quête du haut de la liste (la prime, qui prend les mieux
//     cotées, le trouve donc presque à chaque fois) ou une quête au hasard (elle le trouve rarement). Mesure ce que
//     rapportent les quêtes et le reste, avec et sans les deux coups de pouce, et ce que rapportent une 2e éolienne et une
//     2e scierie ; règle le coup de pouce et le prix des exemplaires du Bourg. Mesuré le 24 décembre 2026 : sans rien,
//     74 E et 124 M de quêtes par 30 jours (Alex en décembre : 66 E et 110 M), 197 M en tout ; coup de pouce de 0,25 et
//     prime de 1,5 : +13 % de Matériaux en tout à une quête au hasard, +49 % en suivant la prime ; à 0,5 : +28 % et +72 %,
//     trop. La 2e éolienne donne 68 E par 30 jours, la 2e scierie 68 M : à 20 E et 60 M, chacune se rembourse en 36 jours.
// (w) (étape 2b, décision 57) la centrale solaire et le hangar à chasse-neige, sur le village de (v) : 8 semaines à partir
//     de quatre dates (janvier, avril, juillet, octobre), avec et sans la centrale, puis l'hiver de janvier à mars avec
//     les tempêtes, avec et sans le hangar, à une quête tous les deux jours ou tous les trois jours (Alex en décembre :
//     7 jours avec une quête sur 24). Règle le prix des deux. Mesuré le 25 décembre 2026 : à 25 E et 75 M, la centrale
//     rapporte 85 E par 30 jours en moyenne et se rembourse en 35 jours (24 l'été, 53 l'hiver) ; à 15 E et 60 M, le hangar
//     fait tenir 7 tempêtes sur 7 au lieu de 6 à une quête tous les deux jours, 4 au lieu de 0 à une tous les trois jours.
// (x) (étape 2b, second envoi, décision 59) l'école de métiers, sur le village de (v), seul puis avec la centrale, la 2e
//     éolienne et la 2e scierie : 8 semaines à partir de quatre dates, ce que rapportent ses +1 (Énergie, Matériaux et
//     Nourriture) ; règle son prix. Le marché ne produit rien : son prix suit celui des exemplaires du Bourg. Mesuré le
//     26 décembre 2026 : à 20 E et 60 M, l'école rapporte 63 par 30 jours dans le village de (v) et se rembourse en 38
//     jours (32 à 43 selon la saison) ; avec la centrale, la 2e éolienne et la 2e scierie, 131 par 30 jours, en 18 jours.
// Quêtes fictives génériques, aucune donnée réelle.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  openApp, completeQuest, construire, semer, recolter, accueillir, refusConstruire, refusSemer, refusRecolter, exemplairesPermis,
  refusAccueillir, batimentsDuVillage, logements, stockage, BATIMENTS, ACCUEIL_NOURRITURE, STOCKAGE, addDays, rangDuVillage,
  prochainGeste, PAS_IDS, cappedPe, monterQuartier, refusMonter, niveauDe, placesParChalet, QUARTIER_IDS, PERMIS_EN_MAIN,
  SEMAINE_TENUE, createQuest, MARCHAND, echanger, refusEchanger, prixFamille,
  advanceTime, reparer, refusReparer, degatsActifs, joursGeles, IMPREVUS,
  tempetesDeLHiver, estJourDeTempete, alerteTempete, refusPreparer, preparer, recoltesHiver, TEMPETE, DEGATS, OBJECTIFS_SAISON,
  allureDe, ALLURE, daysBetween, weekStart, saisonDe, commandeDeLaSemaine, refusLivrer, livrer, VISITEURS,
  ECHANGE_DU_JOUR, coutNiveau, REPAS, SIROP, PRODUCTION, produitCeJour, servirRepas, refusServirRepas, faireLesSucres,
  refusFaireLesSucres, prixPartieDeSucre, reglerVille, payerEtape, refusTravaux, etatOuvrage, OUVRAGES, niveauMax,
  poserDecor, refusPoser, etatDecors, DECORS, DECOR_IDS, COINS,
  allumerPhare, accueillirEscale, refusAllumer, refusAccueillirEscale, ESCALE,
  COUP_DE_POUCE, PRIME, orderByCote, coutDe, EOLIENNE_ENERGIE,
} from '../../core/index.js';
import { fresh, step, task } from './helpers.mjs';

// village plein : les chalets que le rang permet (3, puis 5 au Bourg, étape 2a) remplis aux places de l'École
const pleinA = (g) => exemplairesPermis('chalet', g.habitants) * placesParChalet(g);

const DOMAINS = ['Maison', 'Terrain', 'Enfants', 'Véhicule', 'Administratif'];
// quêtes ordinaires : courtes à moyennes, priorité moyenne (≈ 3 Énergie et 5 Matériaux chacune)
const quetes = (n) => Array.from({ length: n }, (_, k) => ({
  id: `s${k}`, task: `Quête ordinaire ${k}`, domain: DOMAINS[k % 5],
  difficulty: 3 + (k % 3), length: 2 + (k % 3), priority: 4 + (k % 3), status: 'todo', created: '2026-01-01', deadline: null,
}));
// quêtes longues et difficiles, déterministes : (L6 D7), (L7 D8), (L8 D9), (L9 D6), priorité moyenne
const longues = (n) => Array.from({ length: n }, (_, k) => ({
  id: `s${k}`, task: `Quête longue ${k}`, domain: DOMAINS[k % 5],
  difficulty: 6 + ((k + 1) % 4), length: 6 + (k % 4), priority: 4 + (k % 3), status: 'todo', created: '2026-01-01', deadline: null,
}));
const heure = (day, h, m = 0) => `${day}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00Z`;

/**
 * Joue `jours` jours à partir de `debut`. rythme(i) = quêtes terminées le i-e jour. Après chaque geste, vérifie (c).
 * profil(n) : les n quêtes du monde (quêtes ordinaires par défaut).
 * bandeau : tant que les premiers pas durent, le joueur fait le geste que le bandeau propose (prochainGeste) dès qu'il
 * le peut, et rien d'autre ; au pas « famille », il fait tout ce qui aide à nourrir. Sinon, il fait tout ce qui est
 * possible, dans l'ordre ci-dessous ; en dernier, il monte le quartier le moins cher qu'il peut payer (niveau le plus
 * bas, puis l'ordre des quartiers), sauf avec `niveaux: false`.
 * Renvoie le journal : { hameau (jour d'arrivée, ou null), familles: [jours], recoltes: [jours], plein (premier jour où tous
 * les logements possibles sont habités, ou null), pas: { id: n° du jour atteint }, premiereFamille (n° du jour),
 * niveaux: [n° du jour de chaque niveau acheté], objectifs: { clé de saison: jour atteint }, monde }.
 */
function simuler(debut, jours, rythme, { jusquAuHameau = false, bandeau = false, profil = quetes, niveaux = true, habitudes = false, marchand = false, imprevus = null, hiver = null, commandes = null, duJour = null, village = false, nourriture = null, visite = 'chaque', meteo = null, travaux = null, decors = null, escales = null } = {}) {
  // habitudes (profil g) : le joueur ajoute chaque quête le jour même, par le chemin d'ajout complet de l'interface (le
  // bonus d'ajout est compté par le cœur), et bâtit aussi l'éolienne, le grenier et le quai dès que le Hameau le permet.
  // marchand (h) : 'avise' ou 'toujours' (voir l'en-tête), ou 'sans' (le quai est bâti, mais le joueur n'échange pas) ;
  // avec l'une des trois, le joueur bâtit aussi le quai.
  // commandes (l) : 'livre', le joueur livre la commande du visiteur dès qu'il le peut, après ses bâtiments et avant le
  // marchand et les niveaux ; avec elle, il bâtit aussi le quai.
  // duJour (m) : 'avise', 'chaque' ou 'presse', sa façon de prendre l'échange du jour (voir l'en-tête).
  // village (n) : après ses autres bâtiments, il bâtit aussi ceux du rang Village dès qu'il le peut (lot B).
  // nourriture (o) : 'avise' ou 'toujours', sa façon de servir le repas et de faire la partie de sucre (voir l'en-tête).
  // visite (J) : 'chaque', il ouvre le jeu chaque jour ; 'quetes', seulement les jours où il fait une quête ; 'moitie', ces
  // jours-là et un jour sans quête sur deux. Un jour où il n'ouvre pas le jeu, il ne fait rien.
  // travaux (s) : 'avise', il paie une étape du phare avec ce qui dépasse le prix de son prochain niveau (etapeAvisee).
  // decors (t) : 'avise', ensuite, un décor avec ce qui dépasse aussi la prochaine étape du phare (decorAvise).
  // escales (u) : 'avise', ensuite, il accueille les plaisanciers dès qu'il le peut, puis allume le phare avec ce qui
  // dépasse le prix de son prochain niveau (allumerAvise).
  // meteo (q) : { ville, neiges }, il règle sa ville au départ ; à chaque ouverture, la prévision reçue couvre 16 jours,
  // lue le jour même : 10 cm les jours de `neiges`, rien les autres.
  const liste = profil(jours * 3 + 10);
  let w = fresh(habitudes ? [] : liste, heure(debut, 12));
  const log = { hameau: null, familles: [], recoltes: [], plein: null, pas: {}, premiereFamille: null, niveaux: [], permisJours: [], echanges: {}, objectifs: {}, duJour: { soirs: 0, premier: null }, construits: {}, village: null, monde: null };
  // (i) imprévus : tirés par type, gains des bons, dégâts réglés (paiement, quête), prix payés, Énergie que l'éolienne en
  // panne n'a pas donnée, Nourriture mangée par l'ours, jours de pousse perdus au gel
  const imp = log.imp = { bon: {}, mauvais: {}, gains: { energy: 0, materials: 0, food: 0 }, par: { paiement: 0, quete: 0 }, paye: { energy: 0, materials: 0 }, eolienne: 0, ours: 0, gel: 0 };
  // (j) hiver : issues des tempêtes, raisons du passage sans dégât, bâtiments ensevelis, crans achetés et leur prix,
  // récompenses des tempêtes tenues, Énergie que l'éolienne ensevelie n'a pas donnée, jours de pousse perdus sous la neige,
  // déneigements payés et par quête, jour de l'objectif d'hiver, jours des tempêtes réglées
  const hiv = log.hiver = { jours: [], issues: {}, raisons: {}, cibles: {}, crans: 0, coutCrans: 0, recompense: 0, eolienne: 0, serre: 0, deneige: { paiement: 0, quete: 0, energie: 0 }, objectif: null };
  // (l) commandes : visiteur de chaque semaine où le quai était là (lundi → visiteur), commandes livrées par visiteur et par
  // taille, et ce qu'elles ont rapporté
  const cmd = log.commandes = { offertes: new Map(), livrees: {}, tailles: {}, materiaux: 0, permis: 0, familles: 0, jours: [], bloque: {} };
  // (o) repas servis, jour de la partie de sucre, Nourriture perdue aux récoltes (jour → quantité)
  const nour = log.nourriture = { repas: 0, sucres: null, perdu: new Map() };
  // (s) jour du rang Bourg, jours des étapes payées, jour du phare fini
  log.bourg = null;
  log.travaux = { payees: [], fini: null };
  log.decors = []; // (t) n° du jour de chaque décor posé
  log.escales = { allumages: [], accueillies: [], nourriture: 0 }; // (u) n° des jours, Nourriture donnée
  if (hiver === 'sans') w.ledger = tempetesDeLHiver(debut).map((j) => ({ key: `tempete:${j}` }));
  // sans imprévus : le temps passe quand même à chaque ouverture, comme dans l'interface (la production du jour, lot J),
  // mais les imprévus, et sans hiver choisi les tempêtes, sont déjà réglés au registre
  if (!imprevus) {
    for (let k = -7; k <= jours; k++) {
      const j = addDays(debut, k);
      w.ledger.push({ key: `imprevu:${j}` });
      if (!hiver && estJourDeTempete(j)) w.ledger.push({ key: `tempete:${j}` });
    }
  }
  let n = 0;
  let i = 0;
  let sansQuete = 0;
  const geste = (fn, params, now) => {
    const s = step(w, fn, params, now);
    w = s.world;
    for (const e of s.r.events) {
      if (e.type === 'repas') nour.repas++;
      if (e.type === 'sucres') nour.sucres = addDays(debut, i);
      if (e.type === 'recolte' && e.perdu > 0) nour.perdu.set(addDays(debut, i), (nour.perdu.get(addDays(debut, i)) || 0) + e.perdu);
      if (e.type === 'permis' && e.source === 'jours') log.permisJours.push(e.dispo); // (f) permis en main juste après le permis des jours
      if (e.type === 'construction') log.construits[e.id] ??= addDays(debut, i); // (n) jour de chaque bâtiment
      if (e.type === 'travaux-etape-payee') log.travaux.payees.push(i + 1); // (s)
      if (e.type === 'travaux-etape-finie' && e.fini) log.travaux.fini = i + 1;
      if (e.type === 'objectif-saison') log.objectifs[e.cle] = addDays(debut, i); // (k) jour de chaque objectif de saison atteint
      if (e.type === 'premier-pas') log.pas[e.id] = i + 1;
      else if (e.type === 'imprevu') {
        imp[e.nature][e.imprevu] = (imp[e.nature][e.imprevu] || 0) + 1;
        if (e.nature === 'bon') for (const k of ['energy', 'materials', 'food']) imp.gains[k] += e[k] || 0;
      } else if (e.type === 'reparation' && e.imprevu === 'neige') {
        hiv.deneige[e.par]++;
        hiv.deneige.energie += e.cout?.energy || 0;
      } else if (e.type === 'reparation') {
        imp.par[e.par]++;
        for (const k of ['energy', 'materials']) imp.paye[k] += e.cout?.[k] || 0;
      } else if (e.type === 'eolienne-arretee' && degatsActifs(w.game, now).some((d) => d.type === 'neige' && d.cible.startsWith('eolienne'))) hiv.eolienne += e.energy;
      else if (e.type === 'eolienne-arretee') imp.eolienne += e.energy;
      else if (e.type === 'tempete') {
        hiv.jours.push(e.jour);
        hiv.issues[e.resultat] = (hiv.issues[e.resultat] || 0) + 1;
        if (e.raison) hiv.raisons[e.raison] = (hiv.raisons[e.raison] || 0) + 1;
        if (e.cible) hiv.cibles[e.cible.replace(/-\d+$/, '')] = (hiv.cibles[e.cible.replace(/-\d+$/, '')] || 0) + 1;
        hiv.recompense += e.materials || 0;
      } else if (e.type === 'preparation') {
        hiv.crans++;
        hiv.coutCrans += e.cout.materials || 0;
      } else if (e.type === 'objectif-saison' && e.objectif === OBJECTIFS_SAISON.hiver.id) hiv.objectif = i + 1;
      else if (e.type === 'recolte' && e.ours) imp.ours += e.ours;
      else if (e.type === 'commande') {
        cmd.livrees[e.visiteur] = (cmd.livrees[e.visiteur] || 0) + 1;
        cmd.tailles[e.taille] = (cmd.tailles[e.taille] || 0) + 1;
        cmd.materiaux += e.recoit.materials || 0;
        cmd.permis += e.recoit.permis || 0;
        cmd.familles += e.recoit.habitants || 0;
        cmd.jours.push(i + 1);
      }
    }
    if (!log.village && rangDuVillage(w.game.habitants).id === 'village') log.village = i + 1; // (J) jour du rang Village
    if (!log.bourg && rangDuVillage(w.game.habitants).palier >= 3) log.bourg = i + 1; // (s) jour du rang Bourg
    const { energy, materials, food } = w.game.resources;
    assert.ok(energy >= 0 && materials >= 0 && food >= 0 && w.game.habitants >= 0, `stock négatif le ${now} : ${JSON.stringify(w.game.resources)}`);
    assert.ok(food <= stockage(w.game), `Nourriture au-dessus du stockage le ${now}`);
  };
  // (m) l'échange du jour, s'il le veut et si le marchand le permet ; vrai s'il l'a fait
  const echangeDuJour = (politique, soir) => {
    if (duJour !== politique || refusEchanger(w.game, { offre: ECHANGE_DU_JOUR.id }, soir)) return false;
    if (politique !== 'chaque') {
      const bas = QUARTIER_IDS.filter((x) => niveauDe(w.game, x) < (x === 'garage' ? 2 : 3)).sort((a, b) => niveauDe(w.game, a) - niveauDe(w.game, b))[0];
      if (!bas) return false;
      const c = coutNiveau(niveauDe(w.game, bas) + 1);
      const r = w.game.resources;
      if (r.energy >= c.energy) return false;
      if (politique === 'avise' && (w.game.permis.dispo < c.permis || r.materials - ECHANGE_DU_JOUR.donne.materials < c.materials)) return false;
    }
    geste(echanger, { offre: ECHANGE_DU_JOUR.id }, soir);
    log.duJour.soirs++;
    log.duJour.premier ??= i + 1;
    return true;
  };
  const prevision = (day) => ({ lat: meteo.ville.lat, lon: meteo.ville.lon, lue: heure(day, 12),
    jours: Object.fromEntries(Array.from({ length: 16 }, (_, k) => addDays(day, k)).map((j) => [j, meteo.neiges.includes(j) ? 10 : 0])) });
  if (meteo) geste(reglerVille, { ville: meteo.ville }, heure(debut, 12));
  for (i = 0; i < jours; i++) {
    const day = addDays(debut, i);
    if (visite === 'quetes' && !rythme(i)) continue;
    if (visite === 'moitie' && !rythme(i) && sansQuete++ % 2) continue;
    geste(openApp, {}, heure(day, 12));
    geste(advanceTime, meteo ? { meteo: prevision(day) } : {}, heure(day, 12)); // comme l'interface à l'ouverture
    // 'paie' : il règle chaque dégât dès qu'il le voit, s'il en a les moyens
    if (imprevus === 'paie') for (const d of degatsActifs(w.game, heure(day, 12))) if (!refusReparer(w.game, { id: d.id }, heure(day, 12))) geste(reparer, { id: d.id }, heure(day, 12));
    for (let k = 0; k < rythme(i); k++) {
      if (habitudes) {
        const { id, task, domain, difficulty, length, priority } = liste[n];
        geste(createQuest, { id, task, domain, difficulty, length, priority, complete: true }, heure(day, 13 + 2 * k));
      }
      geste(completeQuest, { id: `s${n++}` }, heure(day, habitudes ? 14 + 2 * k : 14 + k));
    }
    // le soir : le joueur fait tout ce qui est possible, dans un ordre raisonnable
    const soir = heure(day, 22);
    // (j) 'prepare' : la veille de la tempête, il rentre le bois qui manque (avant toute autre dépense) et, le jour venu, il
    // a déjà payé le déneigement avec les autres réparations ('paie')
    if (hiver === 'prepare') {
      const a = alerteTempete(w.tasks, w.game, w.ledger, soir);
      if (a && a.joursRestants === 1) {
        for (let k = a.achetes + 1; k <= a.achetes + a.max - a.crans; k++) {
          if (refusPreparer(w.tasks, w.game, w.ledger, { jour: a.jour, n: k }, soir)) break;
          geste(preparer, { jour: a.jour, n: k }, soir);
        }
      }
    }
    echangeDuJour('chaque', soir);
    echangeDuJour('presse', soir);
    if (nourriture === 'toujours') {
      if (!refusFaireLesSucres(w.game, w.ledger, {}, soir)) geste(faireLesSucres, {}, soir);
      if (!refusServirRepas(w.game, w.ledger, {}, soir)) geste(servirRepas, {}, soir);
    }
    for (let guard = 0; guard < 20; guard++) {
      const cultures = batimentsDuVillage(w.game).filter((b) => BATIMENTS[b.type].culture).map((b) => b.id);
      // réserve pleine (la récolte n'est plus refusée depuis le lot A) : il ne récolte que la serre l'hiver, pour l'objectif ;
      // le reste attend en terre, comme avant
      const place = stockage(w.game) - w.game.resources.food;
      const mure = cultures.find((id) => !refusRecolter(w.game, w.ledger, id, soir) && (place >= 1 || (id.startsWith('serre') && saisonDe(day).id === 'hiver')));
      if (mure) {
        const semeLe = w.game.parcelles.find((p) => p.id === mure)?.semeLe;
        if (imprevus && semeLe) {
          const perdus = joursGeles(w.game, w.ledger, mure, semeLe, day);
          if (mure.startsWith('serre')) hiv.serre += perdus; else imp.gel += perdus; // la neige ne touche que la serre, le gel que le potager
        }
        geste(recolter, { id: mure }, soir); log.recoltes.push(day); continue;
      }
      const g = bandeau ? prochainGeste(w.tasks, w.game, w.ledger, soir) : null;
      if (g && g.pas !== 'famille') {
        if (g.raison) break; // il attend d'avoir de quoi faire le geste proposé
        if (g.geste === 'construire') { geste(construire, { type: g.cible.replace(/-\d+$/, ''), id: g.cible }, soir); continue; }
        if (g.geste === 'semer') { geste(semer, { id: g.cible }, soir); continue; }
        break; // ajouter ou terminer une quête : c'est la journée qui s'en charge
      }
      if (!refusAccueillir(w.game)) {
        geste(accueillir, {}, soir);
        log.familles.push(day);
        log.premiereFamille ??= i + 1;
        if (!log.hameau && rangDuVillage(w.game.habitants).id === 'hameau') log.hameau = i + 1;
        if (w.game.habitants >= pleinA(w.game)) log.plein ??= day; // la 1re fois : l'École rouvre des places ensuite
        continue;
      }
      if (!logements(w.game).libres && !refusConstruire(w.game, 'chalet')) { geste(construire, { type: 'chalet' }, soir); continue; }
      const libre = cultures.find((id) => !refusSemer(w.game, w.ledger, id, soir));
      if (libre) { geste(semer, { id: libre }, soir); continue; }
      // habitudes : une seule serre, comme l'essai (la seconde serre est venue après lui, au lot R2a)
      const bat = [...(habitudes ? ['parcelle', 'atelier', 'serre', 'eolienne', 'grenier', 'quai'] : marchand || commandes ? ['parcelle', 'atelier', 'serre', 'quai'] : ['parcelle', 'atelier', 'serre']),
        ...(village ? ['scierie', 'poulailler', 'tour', 'cabane'] : [])]
        .find((t) => !(habitudes && t === 'serre' && batimentsDuVillage(w.game).some((b) => b.type === 'serre')) && !refusConstruire(w.game, t));
      if (bat) { geste(construire, { type: bat }, soir); continue; }
      if (commandes === 'livre' && !refusLivrer(w.game, w.ledger, {}, soir)) {
        geste(livrer, {}, soir);
        if (w.game.habitants >= pleinA(w.game)) log.plein ??= day; // la famille du Sud
        continue;
      }
      if (nourriture === 'avise') { // (o) les sucres quand aucune famille n'attend la Nourriture, le repas quand la réserve déborde
        const prix = prixPartieDeSucre(w.game, allureDe(w.game, w.ledger, day).niveau === 'ralenti');
        if (!refusFaireLesSucres(w.game, w.ledger, {}, soir) && (!logements(w.game).libres || w.game.resources.food - prix >= prixFamille(w.game))) { geste(faireLesSucres, {}, soir); continue; }
        if (w.game.resources.food >= stockage(w.game) - 2 && !refusServirRepas(w.game, w.ledger, {}, soir)) { geste(servirRepas, {}, soir); continue; }
      }
      const offre = marchand && marchand !== 'sans' && offreDuMarchand(w.game, soir, marchand);
      if (offre) { geste(echanger, { offre }, soir); log.echanges[offre] = (log.echanges[offre] || 0) + 1; continue; }
      if (niveaux && echangeDuJour('avise', soir)) continue;
      const q = niveaux && moinsCher(w.game, w.ledger);
      if (q) { geste(monterQuartier, { quartier: q, niveau: niveauDe(w.game, q) + 1 }, soir); log.niveaux.push(i + 1); continue; }
      if (travaux === 'avise' && etapeAvisee(w.game, w.ledger, soir)) { geste(payerEtape, { ouvrage: 'phare' }, soir); continue; }
      const deco = decors === 'avise' && decorAvise(w.game, w.ledger, soir);
      if (deco) { geste(poserDecor, deco, soir); log.decors.push(i + 1); continue; }
      if (escales === 'avise' && !refusAccueillirEscale(w.game, w.ledger, {}, soir)) {
        geste(accueillirEscale, {}, soir); log.escales.accueillies.push(i + 1); log.escales.nourriture += ESCALE.accueillir.food; continue;
      }
      if (escales === 'avise' && allumerAvise(w.game, w.ledger, soir)) { geste(allumerPhare, {}, soir); log.escales.allumages.push(i + 1); continue; }
      if (commandes && niveaux) { // (l) ce qui manque ce soir pour le niveau le moins cher : permis, Énergie, Matériaux
        const bas = QUARTIER_IDS.filter((x) => niveauDe(w.game, x) < 3 && !(x === 'garage' && niveauDe(w.game, x) >= 2)).sort((a, b) => niveauDe(w.game, a) - niveauDe(w.game, b))[0];
        const raison = bas ? refusMonter(w.game, w.ledger, { quartier: bas }) || '' : 'tout';
        for (const [k, mot] of [['permis', 'permis'], ['energie', 'Énergie'], ['materiaux', 'Matéri'], ['tout', 'tout']]) if (raison.includes(mot)) cmd.bloque[k] = (cmd.bloque[k] || 0) + 1;
      }
      break;
    }
    const c = commandes && commandeDeLaSemaine(w.game, w.ledger, soir); // le quai a pu être bâti ce soir
    if (c) cmd.offertes.set(c.semaine, c.id);
    if (jusquAuHameau && log.hameau) break;
  }
  log.monde = w;
  return log;
}

// Quartier que le joueur simulé monte : le niveau le moins cher qu'il peut payer (le plus bas), dans l'ordre des quartiers.
function moinsCher(game, ledger) {
  const possibles = QUARTIER_IDS.filter((q) => !refusMonter(game, ledger, { quartier: q }));
  return possibles.sort((a, b) => niveauDe(game, a) - niveauDe(game, b))[0] ?? null;
}

// (s) Le joueur avisé paie l'étape suivante du phare si, après l'avoir payée, il lui reste de quoi payer son prochain
// niveau de quartier (le moins cher) ; quand il a tous ses niveaux, il paie dès qu'il le peut.
// (u) Le joueur avisé allume le phare si, après l'avoir allumé, il lui reste de quoi payer l'Énergie de son prochain niveau.
function allumerAvise(game, ledger, now) {
  if (refusAllumer(game, ledger, {}, now)) return false;
  const bas = QUARTIER_IDS.filter((x) => niveauDe(game, x) < niveauMax(x)).sort((a, b) => niveauDe(game, a) - niveauDe(game, b))[0];
  return game.resources.energy - ESCALE.allumer.energy >= (bas ? coutNiveau(niveauDe(game, bas) + 1).energy || 0 : 0);
}

// (t) le décor que le joueur avisé pose ce soir, ou null : le moins représenté sur l'île (puis l'ordre du catalogue), s'il
// reste de quoi payer son prochain niveau et la prochaine étape du phare ; sur le premier coin libre.
function decorAvise(game, ledger, now) {
  const e = etatDecors(game);
  if (!e.libres.length) return null;
  const bas = QUARTIER_IDS.filter((x) => niveauDe(game, x) < niveauMax(x)).sort((a, b) => niveauDe(game, a) - niveauDe(game, b))[0];
  const garde = bas ? { ...coutNiveau(niveauDe(game, bas) + 1) } : { energy: 0, materials: 0 };
  const phare = etatOuvrage(game, ledger, 'phare', now).prochaine;
  if (phare) { garde.energy += phare.cout.energy; garde.materials += phare.cout.materials; }
  const n = (id) => Object.values(e.poses).filter((x) => x === id).length;
  const id = DECOR_IDS.filter((x) => !DECORS[x].unique).sort((a, b) => n(a) - n(b))[0];
  const cout = DECORS[id].cout;
  if (refusPoser(game, { decor: id, coin: e.libres[0] })) return null;
  return game.resources.energy - (cout.energy || 0) >= garde.energy && game.resources.materials - cout.materials >= garde.materials
    ? { decor: id, coin: e.libres[0] } : null;
}

function etapeAvisee(game, ledger, now) {
  if (refusTravaux(game, ledger, { ouvrage: 'phare' }, now)) return false;
  const cout = etatOuvrage(game, ledger, 'phare', now).prochaine.cout;
  const bas = QUARTIER_IDS.filter((x) => niveauDe(game, x) < niveauMax(x)).sort((a, b) => niveauDe(game, a) - niveauDe(game, b))[0];
  const garde = bas ? coutNiveau(niveauDe(game, bas) + 1) : { energy: 0, materials: 0 };
  return game.resources.energy - cout.energy >= garde.energy && game.resources.materials - cout.materials >= garde.materials;
}

// Offre du marchand que prend le joueur simulé (h), ou null.
function offreDuMarchand(game, now, politique) {
  const ok = (id) => !refusEchanger(game, { offre: id }, now);
  if (politique === 'toujours') return ok('energie-materiaux') ? 'energie-materiaux' : null;
  const o = Object.fromEntries(MARCHAND.offres.map((x) => [x.id, x]));
  const { energy: e, materials: m, food: n } = game.resources;
  if (3 * e > 4 * m + 3 * o['energie-materiaux'].donne.energy && ok('energie-materiaux')) return 'energie-materiaux';
  if (4 * m > 3 * e + 4 * o['materiaux-energie'].donne.materials && ok('materiaux-energie')) return 'materiaux-energie';
  const famille = prixFamille(game);
  if (logements(game).libres && n < famille && n + o['energie-nourriture'].recoit.food >= famille && ok('energie-nourriture')) return 'energie-nourriture';
  if (n >= stockage(game) - 2 && ok('nourriture-energie')) return 'nourriture-energie';
  return null;
}

const regulier = (i) => (i % 2 ? 3 : 2); // 2 ou 3 quêtes par jour, 2,5 en moyenne

test('(a) à rythme régulier, le Hameau arrive en 21 jours environ, en été comme à l’automne', () => {
  for (const debut of ['2026-06-01', '2026-08-15', '2026-10-06']) {
    const { hameau } = simuler(debut, 40, regulier, { jusquAuHameau: true, niveaux: false }); // avec les niveaux : (a′)
    assert.ok(hameau >= 17 && hameau <= 25, `départ ${debut} : Hameau au jour ${hameau}`);
  }
});

// (a′) (lot R) avec les niveaux : le Hameau passe du jour 18 au jour 16 aux trois départs dès qu'un niveau de Champs
//      est acheté avant lui (une récolte de 5 au lieu de 4 avance la 3e famille de 2 jours), quelle que soit ECHELLE de
//      10 à 40. Accepté (arbitrage 10 du lot R) : c'est l'effet voulu d'un niveau. Cible avec niveaux : 15 à 25.
test('(a′) avec les niveaux de quartier, le Hameau arrive entre les jours 15 et 25', () => {
  for (const debut of ['2026-06-01', '2026-08-15', '2026-10-06']) {
    const { hameau } = simuler(debut, 40, regulier, { jusquAuHameau: true });
    assert.ok(hameau >= 15 && hameau <= 25, `départ ${debut} : Hameau au jour ${hameau} avec les niveaux`);
  }
});

test('(b) départ le 25 octobre, campement seul : jamais bloqué l’hiver, la serre nourrit et une famille arrive', () => {
  // une famille tient toujours dans le stockage de départ : sinon, sans grenier, personne ne pourrait jamais arriver
  assert.ok(ACCUEIL_NOURRITURE <= STOCKAGE);
  for (const [nom, rythme] of [['2 à 3 quêtes par jour', regulier], ['une quête par jour', () => 1], ['une quête tous les deux jours', (i) => (i % 2 ? 0 : 1)]]) {
    const log = simuler('2026-10-25', 188, rythme); // jusqu'au 30 avril
    // jamais bloqué : tant qu'un logement reste à remplir, il y a une récolte au moins toutes les trois semaines
    const fin = log.plein && log.plein < '2027-04-30' ? log.plein : '2027-04-30';
    const hiver = ['2026-11-01', ...log.recoltes.filter((d) => d >= '2026-11-01' && d <= fin), fin];
    for (let k = 1; k < hiver.length; k++) {
      const ecart = (new Date(hiver[k]) - new Date(hiver[k - 1])) / 864e5;
      assert.ok(ecart <= 21, `${nom} : aucune récolte entre le ${hiver[k - 1]} et le ${hiver[k]}`);
    }
    assert.ok(log.familles.some((d) => d >= '2026-11-01' && d <= '2027-03-31'), `${nom} : aucune famille accueillie de novembre à mars (${log.familles})`);
  }
});

test('(c) une année entière à trois quêtes par jour : aucun stock négatif, jamais plus de Nourriture que le stockage', () => {
  // les vérifications sont faites après chaque geste, dans simuler()
  const log = simuler('2026-10-06', 365, () => 3);
  assert.equal(log.monde.game.habitants, pleinA(log.monde.game)); // l'École ajoute des places, le Bourg des chalets
});

test('(d) en suivant le bandeau : les cinq premiers pas sans impasse, la première famille vers le 6e jour', () => {
  for (const debut of ['2026-10-25', '2026-12-15']) {
    const log = simuler(debut, 30, regulier, { bandeau: true });
    // les cinq atteints ; un pas se coche dès qu'il est vrai, même avant son tour (7 octobre 2026) : l'ordre n'est plus vérifié
    assert.deepEqual(Object.keys(log.pas).sort(), [...PAS_IDS].sort(), `${debut} : premiers pas ${JSON.stringify(log.pas)}`);
    // un coup de pouce, pas un cadeau : ni le premier soir, ni plus tard que le 7e jour
    assert.ok(log.premiereFamille >= 5 && log.premiereFamille <= 7, `${debut} : première famille au jour ${log.premiereFamille}`);
    assert.equal(log.pas.famille, log.premiereFamille);
  }
  // à une quête par jour aussi, le bandeau ne mène jamais à une impasse
  for (const debut of ['2026-10-25', '2026-12-15']) {
    const log = simuler(debut, 30, () => 1, { bandeau: true });
    assert.deepEqual(Object.keys(log.pas).sort(), [...PAS_IDS].sort(), `${debut}, une quête par jour : ${JSON.stringify(log.pas)}`);
    assert.ok(log.premiereFamille <= 12, `${debut}, une quête par jour : première famille au jour ${log.premiereFamille}`);
  }
});

// PE des quêtes par jour travaillé, et part comptée après le plafond quotidien (45 PE à plein, 90 à moitié).
function pesParJour(ledger) {
  const parJour = new Map();
  for (const e of ledger) if (e.type === 'reward') parJour.set(e.day, (parJour.get(e.day) || 0) + e.pe);
  const pes = [...parJour.values()];
  const total = pes.reduce((s, x) => s + x, 0);
  const comptes = pes.reduce((s, x) => s + cappedPe(0, x), 0);
  return { moyenne: total / pes.length, max: Math.max(...pes), au45: pes.filter((x) => x > 45).length, au90: pes.filter((x) => x > 90).length, part: comptes / total };
}

test('(e) mesure sans cible : quêtes ordinaires contre quêtes longues et difficiles, sur 16 semaines', (t) => {
  const f = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  for (const [nomProfil, profil] of [['ordinaires', quetes], ['longues', longues]]) {
    for (const debut of ['2026-06-01', '2026-10-25']) {
      for (const [nomRythme, rythme] of [['2 à 3 par jour', regulier], ['1 par jour', () => 1]]) {
        const log = simuler(debut, 112, rythme, { profil, niveaux: false }); // les gains seuls, sans achat de niveaux
        const pe = pesParJour(log.monde.ledger);
        const { energy, materials } = log.monde.game.resources;
        t.diagnostic(`${nomProfil}, ${debut}, ${nomRythme} : 1re famille j${log.premiereFamille}, Hameau j${log.hameau}, `
          + `plein ${log.plein ?? '—'} ; PE par jour ${f(pe.moyenne)} (max ${pe.max}), jours au-delà de 45 : ${pe.au45}, de 90 : ${pe.au90}, `
          + `part comptée ${Math.round(pe.part * 100)} % ; semaine 16 : ${f(energy)} Énergie, ${f(materials)} Matériaux`);
      }
    }
  }
});

test('(f) permis et niveaux : un permis tous les 4 jours travaillés, le premier niveau vers la 2e semaine, pas tout avant la semaine 16', (t) => {
  const SEMAINES = 16;
  const f = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const permisDesJours = (ledger) => ledger.filter((e) => /^permis:\d/.test(e.key)).length;
  const permisTous = (ledger) => ledger.filter((e) => e.type === 'permis' || e.permis > 0).length;
  // rythme des permis : jamais plus d'un tous les 4 jours travaillés (1,75 par semaine à 7 jours sur 7) ; depuis le lot M,
  // la Mairie s'arrête à PERMIS_EN_MAIN en main, donc moins dès que le joueur garde ses permis (l'Énergie manque)
  const sixSurSept = (i) => (i % 7 === 6 ? 0 : regulier(i));
  for (const [nom, rythme, max] of [['7 jours sur 7', regulier, 1.8], ['6 jours sur 7', sixSurSept, 1.8], ['un jour sur deux', (i) => (i % 2 ? 0 : 1), 1]]) {
    const log = simuler('2026-10-25', SEMAINES * 7, rythme);
    const parSemaine = permisDesJours(log.monde.ledger) / SEMAINES;
    t.diagnostic(`permis, ${nom} : ${f(parSemaine)} par semaine des jours travaillés, ${f(permisTous(log.monde.ledger) / SEMAINES)} toutes sources, `
      + `${log.monde.game.permis.dispo} en main à la semaine ${SEMAINES}`);
    assert.ok(permisDesJours(log.monde.ledger) >= PERMIS_EN_MAIN && parSemaine <= max, `${nom} : ${parSemaine} permis par semaine`);
    assert.ok(log.permisJours.every((d) => d <= PERMIS_EN_MAIN), `${nom} : permis des jours donné au-delà de ${PERMIS_EN_MAIN} en main (${log.permisJours.join(', ')})`);
  }
  for (const debut of ['2026-06-01', '2026-10-25']) {
    // premier niveau entre les jours 7 et 14 au rythme régulier, avant le jour 30 à une quête par jour
    const reg = simuler(debut, SEMAINES * 7, regulier);
    const lent = simuler(debut, SEMAINES * 7, () => 1);
    const sans = simuler(debut, SEMAINES * 7, regulier, { niveaux: false });
    const m = reg.monde.game.resources.materials;
    const mSans = sans.monde.game.resources.materials;
    t.diagnostic(`${debut}, régulier : 1er niveau j${reg.niveaux[0]}, ${reg.niveaux.length} niveaux en ${SEMAINES} semaines `
      + `(${QUARTIER_IDS.map((q) => `${q} ${niveauDe(reg.monde.game, q)}`).join(', ')}), permis en main ${reg.monde.game.permis.dispo} ; `
      + `semaine ${SEMAINES} : ${f(reg.monde.game.resources.energy)} Énergie et ${f(m)} Matériaux, contre ${f(sans.monde.game.resources.energy)} et ${f(mSans)} sans niveaux ; `
      + `Hameau j${reg.hameau}, plein ${reg.plein ?? '—'} (sans niveaux : ${sans.plein ?? '—'})`);
    t.diagnostic(`${debut}, une quête par jour : 1er niveau j${lent.niveaux[0]}, ${lent.niveaux.length} niveaux en ${SEMAINES} semaines, `
      + `semaine ${SEMAINES} : ${f(lent.monde.game.resources.energy)} Énergie et ${f(lent.monde.game.resources.materials)} Matériaux`);
    assert.ok(reg.niveaux[0] >= 7 && reg.niveaux[0] <= 14, `${debut} : premier niveau au jour ${reg.niveaux[0]}`);
    assert.ok(lent.niveaux[0] < 30, `${debut}, une quête par jour : premier niveau au jour ${lent.niveaux[0]}`);
    assert.ok(reg.niveaux.length < 17, `${debut} : ${reg.niveaux.length} niveaux avant la semaine ${SEMAINES}`);
    assert.ok(m <= 0.75 * mSans, `${debut} : ${m} Matériaux contre ${mSans} sans niveaux`);
  }
  // mesure sans cible : quêtes longues et difficiles
  const long = simuler('2026-10-25', SEMAINES * 7, regulier, { profil: longues });
  t.diagnostic(`longues, 2026-10-25, régulier : 1er niveau j${long.niveaux[0]}, ${long.niveaux.length} niveaux en ${SEMAINES} semaines, `
    + `semaine ${SEMAINES} : ${f(long.monde.game.resources.energy)} Énergie et ${f(long.monde.game.resources.materials)} Matériaux`);
});

// ───────── (g) le rythme mesuré sur l'essai ─────────

// 24 jours : 17 à une quête, 4 à deux, 3 sans (mêmes comptes que l'essai ; l'ordre des jours est inventé, répartis à
// intervalles à peu près égaux).
const MOTIF_ESSAI = [1, 1, 1, 2, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 0, 1];
const rythmeEssai = (i) => MOTIF_ESSAI[i % MOTIF_ESSAI.length];
// quêtes par défaut du formulaire : priorité 5, longueur 2, difficulté 3 (7 points d'effort). Créées « dans le futur » : la
// liste de départ est faite d'avance, et l'ancienneté (+2 points par 14 jours) les ferait passer à 10 points ; Alex, lui,
// termine ses quêtes peu après les avoir ajoutées.
const parDefaut = (n) => Array.from({ length: n }, (_, k) => ({
  id: `s${k}`, task: `Quête par défaut ${k}`, domain: DOMAINS[k % 5],
  difficulty: 3, length: 2, priority: 5, status: 'todo', created: '2099-12-31', deadline: null,
}));

test('(g) le motif de l’essai : par période de 24 jours, 17 jours à une quête, 4 à deux, 3 sans ; 7 points par quête', () => {
  const compte = (n) => MOTIF_ESSAI.filter((x) => x === n).length;
  assert.deepEqual([MOTIF_ESSAI.length, compte(1), compte(2), compte(0)], [24, 17, 4, 3]);
  const log = simuler('2026-10-23', 24, rythmeEssai, { profil: parDefaut, habitudes: true });
  const gains = log.monde.ledger.filter((e) => e.type === 'reward');
  assert.equal(gains.length, 25);
  assert.equal(new Set(gains.map((e) => e.day)).size, 21);
  assert.ok(gains.every((e) => e.pe === 7), JSON.stringify(gains.map((e) => e.pe)));
});

test('(g) au motif de l’essai : un niveau est acheté dans les 16 semaines, au moins 14 semaines sur 16 sont tenues', (t) => {
  const f = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  for (const debut of ['2026-10-23', '2026-10-25', '2026-08-15', '2026-06-01']) {
    const log = simuler(debut, 16 * 7, rythmeEssai, { profil: parDefaut, habitudes: true });
    const r = log.monde.game.resources;
    const tenues = log.monde.ledger.filter((e) => e.type === 'semaine').length;
    t.diagnostic(`(g) ${debut} : niveaux aux jours ${log.niveaux.join(', ')}, permis en main ${log.monde.game.permis.dispo}, `
      + `${f(r.energy)} Énergie et ${f(r.materials)} Matériaux, ${tenues} semaines tenues sur 16`);
    assert.ok(log.niveaux.length >= 1 && log.niveaux[0] <= 60, `${debut} : premier niveau au jour ${log.niveaux[0]} (garde-fou, pas la cible)`);
    assert.ok(tenues >= 14, `${debut} : ${tenues} semaines tenues sur 16`);
  }
});

test('(g) la semaine tenue (12 Matériaux) n’éloigne aucun premier niveau : jamais plus tard que sans bonus, aux quatre départs de (g) et aux deux de (f)', () => {
  // Mesuré le 6 octobre, premier niveau sans bonus, avec 12 puis avec 30 : (g) départs du 23 octobre, 25 octobre, 15 août,
  // 1er juin : jours 30, 30, 58, 61 sans bonus ; 22, 22, 42, 42 avec 12 ; 22, 22, 28, 27 avec 30. (f) départs du 25 octobre et du
  // 1er juin : jour 8 dans les trois cas. Ce joueur bâtit tout dès que possible : les Matériaux de la semaine tenue paient le
  // Hameau, puis le niveau. Le montant reste à décider. Aux départs d'été, aucun montant n'atteint le jour 24 : le premier niveau
  // plafonne au jour 27 à partir de 40 Matériaux (mesuré le 6 octobre : 12 → 42, 20 → 36 et 34, 30 → 28 et 27, 40 à 120 → 27).
  // La cible d'été dépend de l'ordre des bâtiments du Hameau, pas du bonus (voir le test « todo » des départs d'été, plus bas).
  const sauve = SEMAINE_TENUE.materials;
  const jours = (debut, profil, rythme) => simuler(debut, 16 * 7, rythme, { profil, habitudes: profil === parDefaut }).niveaux[0];
  try {
    for (const [profil, rythme, departs, nom] of [[parDefaut, rythmeEssai, ['2026-10-23', '2026-10-25', '2026-08-15', '2026-06-01'], '(g)'], [quetes, regulier, ['2026-10-25', '2026-06-01'], '(f)']]) {
      for (const debut of departs) {
        SEMAINE_TENUE.materials = 0;
        const sans = jours(debut, profil, rythme);
        SEMAINE_TENUE.materials = sauve;
        const avec = jours(debut, profil, rythme);
        assert.ok(avec <= sans, `${nom} ${debut} : premier niveau au jour ${avec} avec la semaine tenue, ${sans} sans`);
      }
    }
  } finally { SEMAINE_TENUE.materials = sauve; }
});

// Gains du registre en 24 jours (Énergie, Matériaux), avec ou sans le bonus de semaine tenue (l'essai n'en avait pas).
function gains24(debut) {
  const l = simuler(debut, 24, rythmeEssai, { profil: parDefaut, habitudes: true }).monde.ledger;
  const somme = (k, filtre = () => true) => Math.round(l.filter(filtre).reduce((s, e) => s + (e[k] || 0), 0) * 10) / 10;
  // les premiers pas (type « pas ») ne sont pas dans le détail de l'essai : hors du compte, comparé à périmètre égal
  const horsPas = (e) => e.type !== 'pas';
  return {
    energy: somme('energy', horsPas), materials: somme('materials', horsPas),
    materialsSansSemaine: somme('materials', (e) => horsPas(e) && e.type !== 'semaine'),
    pas: { energy: somme('energy', (e) => e.type === 'pas'), materials: somme('materials', (e) => e.type === 'pas') },
  };
}
const ESSAI = { energy: 154.2, materials: 122 }; // gagné en 24 jours sur l'essai (tasks/todo.md, « Retours d'essai d'Alex — 6 octobre 2026, matin »)
const pct = (x, ref) => `${x > ref ? '+' : ''}${String(Math.round((x / ref - 1) * 1000) / 10).replace('.', ',')} %`;

test('(g) proximité de l’essai : en 24 jours, les Matériaux gagnés sont à 25 % près des 122 mesurés (avec et sans la semaine tenue)', (t) => {
  for (const debut of ['2026-10-23', '2026-10-25', '2026-08-15', '2026-06-01']) {
    const g = gains24(debut);
    t.diagnostic(`(g) ${debut}, 24 jours : ${g.energy} Énergie (${pct(g.energy, ESSAI.energy)}), ${g.materials} Matériaux (${pct(g.materials, ESSAI.materials)}), `
      + `${g.materialsSansSemaine} sans la semaine tenue (${pct(g.materialsSansSemaine, ESSAI.materials)})`);
  }
  const g = gains24('2026-10-23');
  for (const m of [g.materials, g.materialsSansSemaine]) {
    assert.ok(m >= ESSAI.materials * 0.75 && m <= ESSAI.materials * 1.25, `${m} Matériaux gagnés en 24 jours, contre ${ESSAI.materials} mesurés sur l’essai`);
  }
});

// L'Énergie de (g) reste sous la borne : 104,5 en 24 jours (départ du 23 octobre, premiers pas exclus) contre 154,2, soit
// -32,2 % (borne : 115,65). Le registre de (g) compte 24 ouvertures (24), 25 ajouts (25), 25 quêtes de 7 points (52,5) et
// l'objectif de saison (3), plus 5 premiers pas (5) qui ne sont pas comptés ici. Il manque l'éolienne : l'essai l'a posée pendant
// ces 24 jours (85 Matériaux dépensés pour le quai, l'éolienne et le grenier, lu dans tasks/todo.md), donc, par déduction, il
// avait atteint le Hameau (3 habitants) avant la fin des 24 jours, alors que ce joueur, parti de zéro, n'a que 2 habitants au
// jour 24 (3 aux départs d'été, atteints au jour 24 : trop tard pour que l'éolienne produise). La partie d'essai avait aussi quatre
// quêtes qui ne sont pas aux valeurs par défaut. Départ de zéro contre partie déjà avancée : ce n'est pas réglable par une
// habitude du joueur ; ne pas élargir la borne.
test('(g) proximité de l’essai : en 24 jours, l’Énergie gagnée est à 25 % près des 154,2 mesurées', { todo: 'Énergie à -32,2 % : l’essai a posé l’éolienne pendant ces 24 jours (déduction : Hameau atteint avant la fin), pas ce joueur parti de zéro (voir le commentaire)' }, () => {
  const { energy } = gains24('2026-10-23');
  assert.ok(energy >= ESSAI.energy * 0.75 && energy <= ESSAI.energy * 1.25, `${energy} Énergie gagnée en 24 jours (${pct(energy, ESSAI.energy)}), contre ${ESSAI.energy} mesurées sur l’essai`);
});

// CIBLE (ECHELLE 20, 80 Énergie et 60 Matériaux) : le premier niveau est acheté vers le jour 21 (tasks/todo.md, « Lot R2 »),
// soit entre les jours 18 et 24, en partant de zéro. Elle tient aux deux départs d'octobre (jour 22) ; aux deux départs d'été
// elle ne tient pas (voir le test suivant).
test('(g) cible : premier niveau vers le jour 21 (entre les jours 18 et 24), aux départs du 23 et du 25 octobre', (t) => {
  for (const debut of ['2026-10-23', '2026-10-25']) {
    const log = simuler(debut, 16 * 7, rythmeEssai, { profil: parDefaut, habitudes: true });
    t.diagnostic(`(g) ${debut} : premier niveau au jour ${log.niveaux[0]}`);
    assert.ok(log.niveaux[0] >= 18 && log.niveaux[0] <= 24, `${debut} : premier niveau au jour ${log.niveaux[0]}`);
  }
});

// Aux départs du 15 août et du 1er juin, premier niveau aux jours 42 et 42 (mesuré le 6 octobre, sans seconde serre). Après 28
// jours, il reste 94 et 91 Énergie (de quoi payer 80) mais seulement 17 et 7 Matériaux (il en faut 60), et le village compte
// déjà l'éolienne, le quai et le grenier : les bâtiments du Hameau passent avant le niveau. Avec une semaine tenue à 30
// Matériaux, le premier niveau tombe aux jours 28 et 27 (sans bonus : 58 et 61). Cible non élargie.
test('(g) cible : premier niveau vers le jour 21 (entre les jours 18 et 24), aux départs du 15 août et du 1er juin', { todo: 'jours 42 et 42 : les bâtiments du Hameau passent avant le niveau (voir le commentaire)' }, (t) => {
  for (const debut of ['2026-08-15', '2026-06-01']) {
    const log = simuler(debut, 16 * 7, rythmeEssai, { profil: parDefaut, habitudes: true });
    t.diagnostic(`(g) ${debut} : premier niveau au jour ${log.niveaux[0]}`);
    assert.ok(log.niveaux[0] >= 18 && log.niveaux[0] <= 24, `${debut} : premier niveau au jour ${log.niveaux[0]}`);
  }
});

// ───────── (h) le marchand du quai ─────────

test('(h) le marchand : ni Hameau retardé, ni plus de deux niveaux de plus en 16 semaines ; échanger sans compter ne paie pas', (t) => {
  // Mesuré le 6 octobre (offres 30 É → 15 M, 20 É → 10 N, 15 M → 15 É, 10 N → 10 É), joueur avisé contre joueur sans marchand :
  // (g) 23 et 25 octobre : 6 niveaux dans les deux cas, village plein le 29 décembre et le 1er janvier au lieu d'après la
  // 16e semaine ; (g) 15 août et 1er juin : 6 niveaux, plein 6 jours plus tôt ; (f) 25 octobre et 1er juin : 11 et 12 niveaux
  // au lieu de 10 et 11. Le joueur qui prend Énergie → Matériaux chaque semaine n'achète que 2 niveaux en (g) : l'Énergie
  // manque ensuite pour les niveaux.
  const f = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  for (const [nom, rythme, profil, habitudes, departs] of [
    ['(g)', rythmeEssai, parDefaut, true, ['2026-10-23', '2026-10-25', '2026-08-15', '2026-06-01']],
    ['(f)', regulier, quetes, false, ['2026-10-25', '2026-06-01']],
  ]) {
    for (const debut of departs) {
      const sans = simuler(debut, 16 * 7, rythme, { profil, habitudes, marchand: 'sans' });
      const avise = simuler(debut, 16 * 7, rythme, { profil, habitudes, marchand: 'avise' });
      const toujours = simuler(debut, 16 * 7, rythme, { profil, habitudes, marchand: 'toujours' });
      const r = avise.monde.game.resources;
      t.diagnostic(`${nom} ${debut} : niveaux ${sans.niveaux.length} sans, ${avise.niveaux.length} avisé, ${toujours.niveaux.length} toujours ; `
        + `1er niveau j${sans.niveaux[0]} / j${avise.niveaux[0]} ; plein ${sans.plein ?? '—'} / ${avise.plein ?? '—'} ; `
        + `échanges ${JSON.stringify(avise.echanges)} ; fin ${f(r.energy)} Énergie, ${f(r.materials)} Matériaux`);
      assert.equal(avise.hameau, sans.hameau, `${nom} ${debut} : Hameau au jour ${avise.hameau} contre ${sans.hameau}`);
      assert.ok(avise.niveaux.length >= sans.niveaux.length && avise.niveaux.length <= sans.niveaux.length + 2,
        `${nom} ${debut} : ${avise.niveaux.length} niveaux avec le marchand, ${sans.niveaux.length} sans`);
      assert.ok(Object.keys(avise.echanges).length > 0, `${nom} ${debut} : le marchand n'a servi à rien`);
      assert.ok(toujours.niveaux.length <= avise.niveaux.length, `${nom} ${debut} : échanger sans compter rapporte plus qu'échanger avec soin`);
    }
  }
});

// ───────── (i) les imprévus ─────────

// Même profil, toutes les quêtes en Enfants : aucune ne règle un dégât (pire cas de 'attend'). Le domaine ne compte pas pour les niveaux.
const enfants = (profil) => (n) => profil(n).map((q) => ({ ...q, domain: 'Enfants' }));

test('(i) les imprévus : le premier niveau ne bouge que de quelques jours sur 16 semaines, qu’on paie ou qu’on attende', (t) => {
  const f = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  const resume = (l) => `bons ${JSON.stringify(l.imp.bon)}, mauvais ${JSON.stringify(l.imp.mauvais)}, gains ${f(l.imp.gains.energy)} É ${f(l.imp.gains.materials)} M ${f(l.imp.gains.food)} N, `
    + `réglés ${l.imp.par.paiement} payés et ${l.imp.par.quete} par quête, payé ${f(l.imp.paye.energy)} É ${f(l.imp.paye.materials)} M, `
    + `perdu ${f(l.imp.eolienne)} É d'éolienne, ${f(l.imp.ours)} N à l'ours, ${l.imp.gel} j de pousse au gel`;
  for (const [nom, rythme, profil, habitudes, departs] of [
    ['(g)', rythmeEssai, parDefaut, true, ['2026-10-23', '2026-10-25', '2026-08-15', '2026-06-01']],
    ['(f)', regulier, quetes, false, ['2026-10-25', '2026-06-01']],
  ]) {
    for (const debut of departs) {
      const sans = simuler(debut, 16 * 7, rythme, { profil, habitudes });
      const paie = simuler(debut, 16 * 7, rythme, { profil, habitudes, imprevus: 'paie' });
      const attend = simuler(debut, 16 * 7, rythme, { profil, habitudes, imprevus: 'attend' });
      const pire = simuler(debut, 16 * 7, rythme, { profil: enfants(profil), habitudes, imprevus: 'attend' });
      t.diagnostic(`${nom} ${debut} : 1er niveau j${sans.niveaux[0]} sans, j${paie.niveaux[0]} paie, j${attend.niveaux[0]} attend, j${pire.niveaux[0]} pire ; `
        + `niveaux ${sans.niveaux.length} / ${paie.niveaux.length} / ${attend.niveaux.length} / ${pire.niveaux.length} ; Hameau j${sans.hameau} / j${paie.hameau} / j${attend.hameau} / j${pire.hameau}`);
      t.diagnostic(`  paie : ${resume(paie)}`);
      t.diagnostic(`  attend : ${resume(attend)}`);
      t.diagnostic(`  pire : ${resume(pire)}`);
      for (const [qui, l] of [['paie', paie], ['attend', attend], ['pire', pire]]) {
        assert.ok(Math.abs(l.niveaux[0] - sans.niveaux[0]) <= 4, `${nom} ${debut}, ${qui} : premier niveau au jour ${l.niveaux[0]} contre ${sans.niveaux[0]} sans imprévus`);
        assert.ok(Math.abs(l.niveaux.length - sans.niveaux.length) <= 1, `${nom} ${debut}, ${qui} : ${l.niveaux.length} niveaux contre ${sans.niveaux.length}`);
      }
      // une panne laissée à elle-même coûte un peu plus que sa réparation : l'Énergie perdue, contre des Matériaux comptés au prix
      // où le marchand les rachète (1 Énergie pièce) ; mesuré quand aucune quête ne la règle
      if (pire.imp.mauvais.panne) {
        const parPanne = pire.imp.eolienne / pire.imp.mauvais.panne;
        t.diagnostic(`  panne laissée à elle-même : ${f(parPanne)} Énergie perdue en moyenne, contre ${IMPREVUS.mauvais.panne.reparer.materials} Matériaux pour la réparer`);
        assert.ok(parPanne > IMPREVUS.mauvais.panne.reparer.materials, `${nom} ${debut} : ${parPanne} Énergie perdue par panne`);
      }
    }
  }
});

// (j) Rythme lent : une quête un jour sur deux.
const lent = (i) => (i % 2 ? 0 : 1);

test('(j) l’hiver : tempêtes, barre et neige ne déplacent le premier niveau que de quelques jours, qu’on se prépare ou non ; l’objectif d’hiver est atteint dans l’hiver', (t) => {
  const f = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  const resume = (l) => { const h = l.hiver; return `tempêtes ${JSON.stringify(h.issues)} (sans dégât : ${JSON.stringify(h.raisons)}), ensevelis ${JSON.stringify(h.cibles)}, `
    + `${h.crans} crans achetés (${h.coutCrans} M), récompenses ${h.recompense} M, déneigés ${h.deneige.paiement} payés (${h.deneige.energie} É) et ${h.deneige.quete} par quête, `
    + `perdu ${f(h.eolienne)} É d'éolienne et ${h.serre} j de pousse en serre ; objectif d'hiver ${h.objectif ? `j${h.objectif}` : 'non'} (${recoltesHiver(l.monde.game, 'hiver-2026')} récoltes de serre)`; };
  const jours = 25 * 7; // jusqu'au printemps : tout l'hiver 2026-2027
  for (const [nom, rythme, profil, habitudes, departs] of [
    ['(g)', rythmeEssai, parDefaut, true, ['2026-10-07', '2026-11-15']],
    ['(f)', regulier, quetes, false, ['2026-10-07', '2026-11-15']],
    ['(lent)', lent, quetes, false, ['2026-10-07']],
  ]) {
    for (const debut of departs) {
      const sans = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'attend', hiver: 'sans' });
      const quetesSeules = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'attend', hiver: 'quetes' });
      const prepare = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'paie', hiver: 'prepare' });
      const pire = simuler(debut, jours, rythme, { profil: enfants(profil), habitudes, imprevus: 'attend', hiver: 'quetes' });
      t.diagnostic(`${nom} ${debut} : 1er niveau j${sans.niveaux[0]} sans tempête, j${quetesSeules.niveaux[0]} quêtes seules, j${prepare.niveaux[0]} se prépare, j${pire.niveaux[0]} pire ; `
        + `niveaux ${sans.niveaux.length} / ${quetesSeules.niveaux.length} / ${prepare.niveaux.length} / ${pire.niveaux.length} ; Hameau j${sans.hameau} / j${quetesSeules.hameau} / j${prepare.hameau} / j${pire.hameau}`);
      t.diagnostic(`  quêtes seules : ${resume(quetesSeules)}`);
      t.diagnostic(`  se prépare : ${resume(prepare)}`);
      t.diagnostic(`  pire : ${resume(pire)}`);
      t.diagnostic(`  sans tempête : objectif d'hiver ${sans.hiver.objectif ? `j${sans.hiver.objectif}` : 'non'} (${recoltesHiver(sans.monde.game, 'hiver-2026')} récoltes de serre)`);
      // date de la k-e récolte de l'hiver (décembre à février : le potager dort, ce sont celles de la serre)
      const kieme = (l) => { const r = l.recoltes.filter((d) => d >= '2026-12-01' && d <= '2027-02-28'); return [4, 6, 8, 10, 12, 14].map((k) => `${k}e ${r[k - 1]?.slice(5) ?? 'jamais'}`).join(', '); };
      t.diagnostic(`  récoltes d'hiver, quêtes seules : ${kieme(quetesSeules)} ; pire : ${kieme(pire)}`);
      for (const [qui, l] of [['quêtes seules', quetesSeules], ['se prépare', prepare], ['pire', pire]]) {
        if (sans.niveaux[0] === undefined) assert.ok(l.niveaux.length <= 1, `${nom} ${debut}, ${qui}`);
        else assert.ok(Math.abs(l.niveaux[0] - sans.niveaux[0]) <= 4, `${nom} ${debut}, ${qui} : premier niveau au jour ${l.niveaux[0]} contre ${sans.niveaux[0]} sans tempête`);
        assert.ok(Math.abs(l.niveaux.length - sans.niveaux.length) <= 1, `${nom} ${debut}, ${qui} : ${l.niveaux.length} niveaux contre ${sans.niveaux.length}`);
        // « Garder la serre allumée » : atteint dans l'hiver, dès le 1er décembre. Le joueur (f), avec deux serres et des jours
        // de pousse raccourcis par ses niveaux, l'atteint dès le 18 décembre depuis que la réserve pleine ne bloque plus la
        // récolte (lot A ; avant, elle l'arrêtait jusqu'au 20 janvier). Jusqu'au lot J, au rythme de l'essai ou plus lent, pas
        // avant Noël ; depuis que la serre pousse aux jours de visite, le joueur lent qui ouvre chaque jour l'atteint du 12 au
        // 17 décembre (le 28 avant), mesuré le 10 octobre 2026 et accepté par Alex le même jour
        const jour = l.hiver.objectif && addDays(debut, l.hiver.objectif - 1);
        assert.ok(jour && jour >= '2026-12-01' && jour <= '2027-02-28', `${nom} ${debut}, ${qui} : objectif d'hiver le ${jour}`);
      }
    }
  }
});

// (k) Rythmes de l'allure : six quêtes par jour, plus que le plein régime n'en demande (70 en 14 jours) ; une quête tous les
// quatre jours, le joueur le plus lent pour qui l'objectif d'hiver réduit est réglé.
const rapide = () => 6;
const tresLent = (i) => (i % 4 ? 0 : 1);

test('(k) l’allure : le joueur lent passe au ralenti, le rapide au plein régime, les autres restent réguliers ; premier niveau jamais retardé, objectif d’hiver réduit atteint', (t) => {
  const lettre = { ralenti: 'r', regulier: 'g', plein: 'P' };
  // allure de chaque semaine jouée, lue après coup sur le registre final : r au ralenti, g régulier, P plein régime
  const semaines = (debut) => { const w = []; for (let d = debut; d < '2027-03-01'; d = addDays(d, 7)) w.push(d); return w; };
  const allures = (l, debut) => semaines(debut).map((d) => lettre[allureDe(l.monde.game, l.monde.ledger, d).niveau]).join('');
  const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const objectifs = (l) => `automne ${l.objectifs['automne-2026']?.slice(5) ?? 'non'}, hiver ${l.objectifs['hiver-2026']?.slice(5) ?? 'non'} (${recoltesHiver(l.monde.game, 'hiver-2026')} récoltes de serre)`;
  const resume = (l) => `imprévus ${total(l.imp.bon)} bons et ${total(l.imp.mauvais)} mauvais ; objectifs ${objectifs(l)} ; 1er niveau j${l.niveaux[0]}, ${l.niveaux.length} niveaux ; Hameau j${l.hameau}`;
  // la même partie, l'allure forcée à « régulier » (seuils hors d'atteinte)
  const sansAllure = (f) => { const avant = { ...ALLURE }; ALLURE.ralenti = -1; ALLURE.plein = Infinity; try { return f(); } finally { Object.assign(ALLURE, avant); } };
  // date de la k-e récolte de l'hiver (décembre à février : celles de la serre)
  const kieme = (l) => { const r = l.recoltes.filter((d) => d >= '2026-12-01' && d <= '2027-02-28'); return [4, 6, 8, 10].map((k) => `${k}e ${r[k - 1]?.slice(5) ?? 'jamais'}`).join(', '); };
  const plafond = { ralenti: [2, 0], regulier: [2, 1], plein: [4, 2] }; // imprévus par semaine, dont mauvais
  for (const [nom, rythme, profil, habitudes, motif] of [
    ['(très lent) 1 quête tous les 4 jours', tresLent, quetes, false, /^g{3}r+$/],
    ['(lent) 1 quête un jour sur deux', lent, quetes, false, /^g{3}r+$/],
    ['(g) rythme de l’essai', rythmeEssai, parDefaut, true, /^g+$/],
    ['(f) 2 ou 3 par jour', regulier, quetes, false, /^g+$/],
    ['(rapide) 6 par jour', rapide, (n) => quetes(n * 3), false, /^g{3}P+$/],
  ]) {
    // départ d'été : avant que la réserve pleine cesse de bloquer la récolte (lot A), la serre ne se récoltait plus l'hiver
    // dans un village plein (0 à 6 récoltes pour (lent), (g), (f) et (rapide), mesuré le 7 octobre 2026)
    for (const [debut, marchand] of [['2026-07-01', false], ['2026-10-07', false]]) {
      const jours = daysBetween(debut, '2027-03-01'); // jusqu'à la fin de l'hiver
      const options = { profil, habitudes, imprevus: 'attend', hiver: 'quetes', marchand };
      const avec = simuler(debut, jours, rythme, options);
      const sans = sansAllure(() => simuler(debut, jours, rythme, options));
      const suite = allures(avec, debut);
      t.diagnostic(`${nom}, départ ${debut} : ${suite}`);
      t.diagnostic(`  avec l'allure : ${resume(avec)}`);
      t.diagnostic(`  sans (tout régulier) : ${resume(sans)}`);
      t.diagnostic(`  récoltes d'hiver, avec : ${kieme(avec)} ; sans : ${kieme(sans)}`);
      const qui = `${nom}, départ ${debut}`;
      assert.match(suite, motif, qui);
      // imprévus tirés chaque semaine, d'après le registre : jamais plus que l'allure de la semaine n'en permet
      const parSemaine = new Map();
      for (const e of avec.monde.ledger.filter((x) => x.type === 'imprevu')) {
        const w = weekStart(e.key.slice('imprevu:'.length));
        const c = parSemaine.get(w) || [0, 0];
        parSemaine.set(w, [c[0] + 1, c[1] + (Object.hasOwn(IMPREVUS.mauvais, e.imprevu) ? 1 : 0)]);
      }
      for (const [w, [n, mauvais]] of parSemaine) {
        const [max, maxMauvais] = plafond[allureDe(avec.monde.game, avec.monde.ledger, w).niveau];
        assert.ok(n <= max && mauvais <= maxMauvais, `${qui}, semaine du ${w} : ${n} imprévus dont ${mauvais} mauvais`);
      }
      // une partie qui reste régulière est exactement celle d'avant l'allure
      const trace = (l) => ({ imp: l.imp, objectifs: l.objectifs, niveaux: l.niveaux, hameau: l.hameau, familles: l.familles, recoltes: l.recoltes });
      if (!suite.includes('r') && !suite.includes('P')) assert.deepEqual(trace(avec), trace(sans), qui);
      // l'allure ne retarde le premier niveau que de quelques jours au plus, le nombre de niveaux bouge d'un au plus. Au
      // ralenti, les deux imprévus restent, tous deux bons (décision d'Alex du 7 octobre au soir) : avec un seul, le joueur
      // très lent parti le 1er juillet avait son premier niveau au jour 85 au lieu de 57, mesuré le même soir. L'avancer est
      // permis depuis le lot J (décision d'Alex du 10 octobre) : le très lent parti le 7 octobre a son premier niveau au jour
      // 73 au lieu de 82 grâce au ralenti ; l'allure ne le retarde dans aucune des dix parties
      if (sans.niveaux[0] !== undefined) assert.ok(avec.niveaux[0] - sans.niveaux[0] <= 4, `${qui} : premier niveau au jour ${avec.niveaux[0]} contre ${sans.niveaux[0]}`);
      assert.ok(Math.abs(avec.niveaux.length - sans.niveaux.length) <= 1, `${qui} : ${avec.niveaux.length} niveaux contre ${sans.niveaux.length}`);
      // au ralenti, l'objectif réduit n'arrive jamais plus tard, et celui d'hiver est atteint avant la fin de l'hiver
      for (const cle of ['automne-2026', 'hiver-2026']) if (avec.objectifs[cle] && sans.objectifs[cle]) assert.ok(avec.objectifs[cle] <= sans.objectifs[cle], `${qui}, ${cle}`);
      if (suite.endsWith('r')) assert.ok(avec.objectifs['hiver-2026'], `${qui} : objectif d'hiver réduit pas atteint`);
    }
  }
});

// ───────── (l) les visiteurs à commande ─────────

// Les cinq joueurs de (k), (l) et (m), et les parties de (l) sans livrer, jouées une seule fois : (m) les reprend comme référence.
const JOUEURS_L = [
  ['(très lent) 1 quête tous les 4 jours', tresLent, quetes, false],
  ['(lent) 1 quête un jour sur deux', lent, quetes, false],
  ['(g) rythme de l’essai', rythmeEssai, parDefaut, true],
  ['(f) 2 ou 3 par jour', regulier, quetes, false],
  ['(rapide) 6 par jour', rapide, (n) => quetes(n * 3), false],
];
const DEPARTS_L = ['2026-07-01', '2026-10-07'];
const OPTIONS_L = { imprevus: 'attend', hiver: 'quetes', marchand: 'sans' };
const deja = new Map();
const simulerUneFois = (cle, ...args) => { if (!deja.has(cle)) deja.set(cle, simuler(...args)); return deja.get(cle); };

test('(l) les visiteurs à commande : livrer tout ne coûte au plus qu’un niveau, le plus lent en livre au moins une sur trois, la taille suit l’allure', (t) => {
  const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const offertes = (l) => { const o = {}; for (const id of l.commandes.offertes.values()) o[id] = (o[id] || 0) + 1; return o; };
  const fin16 = (l) => l.niveaux.filter((j) => j <= 16 * 7).length;
  const resume = (l) => `1er niveau j${l.niveaux[0] ?? '—'}, ${fin16(l)} niveaux en 16 semaines, ${l.niveaux.length} au 1er mars ; Hameau j${l.hameau ?? '—'} ; plein ${l.plein ?? '—'} ; ${l.monde.game.habitants} habitants`;
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
    for (const debut of DEPARTS_L) {
      const jours = daysBetween(debut, '2027-03-01');
      const options = { profil, habitudes, ...OPTIONS_L };
      const sans = simulerUneFois(`${nom} ${debut}`, debut, jours, rythme, { ...options, commandes: 'jamais' });
      const livre = simuler(debut, jours, rythme, { ...options, commandes: 'livre' });
      const c = livre.commandes;
      t.diagnostic(`${nom}, départ ${debut}`);
      t.diagnostic(`  sans livrer : ${resume(sans)}`);
      t.diagnostic(`  en livrant  : ${resume(livre)}`);
      t.diagnostic(`  soirs sans niveau, ce qui manquait (sans livrer) : ${JSON.stringify(sans.commandes.bloque)} ; fin : ${JSON.stringify(sans.monde.game.resources)}, ${sans.monde.game.permis.dispo} permis en main`);
      t.diagnostic(`  commandes : ${total(c.livrees)} livrées sur ${c.offertes.size} (offertes ${JSON.stringify(offertes(livre))}, livrées ${JSON.stringify(c.livrees)}, tailles ${JSON.stringify(c.tailles)}) ; +${c.materiaux} Matériaux, +${c.permis} permis, +${c.familles} familles ; première livraison j${c.jours[0] ?? '—'}`);
      const qui = `${nom}, départ ${debut}`;
      assert.equal(livre.hameau, sans.hameau, `${qui} : le quai vient après le Hameau`);
      assert.ok(livre.niveaux.length >= sans.niveaux.length - 1 && livre.niveaux.length <= sans.niveaux.length + 2,
        `${qui} : ${livre.niveaux.length} niveaux en livrant, ${sans.niveaux.length} sans`);
      assert.ok(livre.niveaux[0] <= sans.niveaux[0] + 7, `${qui} : premier niveau au jour ${livre.niveaux[0]} contre ${sans.niveaux[0]}`);
      assert.ok(3 * total(c.livrees) >= c.offertes.size, `${qui} : ${total(c.livrees)} commandes livrées sur ${c.offertes.size}`);
      assert.ok(c.permis <= (c.livrees.scientifique || 0), `${qui} : un permis par scientifique au plus`);
      // la taille suit l'allure : les joueurs qui restent réguliers ne voient que la taille « régulier »
      if (!nom.includes('lent') && !nom.includes('rapide')) assert.deepEqual(Object.keys(c.tailles), ['regulier'], qui);
      if (nom.includes('lent')) assert.ok(!c.tailles.plein && c.tailles.ralenti > 0, qui);
      if (nom.includes('rapide')) assert.ok(c.tailles.plein > 0 && !c.tailles.ralenti, qui);
    }
  }
});

test('(m) l’échange du jour : personne ne recule, même en échangeant chaque soir ; les joueurs rapides gagnent des niveaux', (t) => {
  // Mesuré le 8 octobre 2026 (lot T) dans une copie hors du dépôt, l'échange ajouté directement aux ressources, puis ici
  // avec le vrai geste. Sans les 150 Matériaux gardés, celui qui échange chaque soir n'achetait aucun niveau d'ici le 1er
  // mars chez 6 joueurs sur 10 ; à 100, 120 ou 130 gardés, un joueur perdait des niveaux ou remplissait son village plus tard.
  const fin16 = (l) => l.niveaux.filter((j) => j <= 16 * 7).length;
  const resume = (l) => `1er niveau j${l.niveaux[0] ?? '—'}, ${fin16(l)} niveaux en 16 semaines, ${l.niveaux.length} au 1er mars ; Hameau j${l.hameau ?? '—'} ; plein ${l.plein ?? '—'} ; ${l.duJour.soirs} échanges du jour (le premier j${l.duJour.premier ?? '—'}) ; ${Math.round(l.monde.game.resources.materials)} Matériaux`;
  for (const [cadre, extra, politiques] of [
    ['sans marchand ni commande', { commandes: 'jamais' }, ['avise', 'chaque', 'presse']],
    ['marchand avisé, commandes livrées', { marchand: 'avise', commandes: 'livre' }, ['avise', 'chaque']],
  ]) {
    for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
      for (const debut of DEPARTS_L) {
        const jours = daysBetween(debut, '2027-03-01');
        const options = { profil, habitudes, ...OPTIONS_L, ...extra };
        const sans = extra.marchand ? simuler(debut, jours, rythme, options) : simulerUneFois(`${nom} ${debut}`, debut, jours, rythme, options);
        const qui = `${cadre}, ${nom}, départ ${debut}`;
        t.diagnostic(`${qui}`);
        t.diagnostic(`  sans échange : ${resume(sans)}`);
        for (const duJour of politiques) {
          const l = simuler(debut, jours, rythme, { ...options, duJour });
          t.diagnostic(`  ${duJour.padEnd(6)} : ${resume(l)}`);
          assert.equal(l.hameau, sans.hameau, `${qui}, ${duJour} : Hameau au jour ${l.hameau} contre ${sans.hameau}`);
          assert.ok(sans.niveaux[0] === undefined || l.niveaux[0] <= sans.niveaux[0], `${qui}, ${duJour} : premier niveau au jour ${l.niveaux[0]} contre ${sans.niveaux[0]}`);
          assert.ok(fin16(l) >= fin16(sans), `${qui}, ${duJour} : ${fin16(l)} niveaux en 16 semaines contre ${fin16(sans)}`);
          assert.ok(l.niveaux.length >= sans.niveaux.length, `${qui}, ${duJour} : ${l.niveaux.length} niveaux au 1er mars contre ${sans.niveaux.length}`);
          assert.ok((l.plein ?? '9999') <= (sans.plein ?? '9999'), `${qui}, ${duJour} : village plein le ${l.plein} contre le ${sans.plein}`);
          // sauf s'il a déjà tous les niveaux en 16 semaines sans échanger : depuis l'étape 2a (coup de pouce du Bourg et prime
          // de la semaine), c'est le cas du joueur rapide parti l'été, avec le marchand (17 niveaux, mesuré le 24 décembre 2026)
          const tous = QUARTIER_IDS.reduce((n, q) => n + niveauMax(q), 0);
          if (duJour === 'avise' && (nom.includes('(f)') || nom.includes('rapide'))) assert.ok(fin16(l) > fin16(sans) || fin16(sans) === tous, `${qui} : l'échange n'a rien apporté`);
        }
      }
    }
  }
});

// (n) Le rang Village (lot B) : le même joueur, avec ou sans les quatre bâtiments du rang Village, du 7 octobre au 1er mai
// (le temps des sucres compris). Mesure d'abord : ce que coûtent et rapportent la scierie, le poulailler, la cabane à sucre,
// et ce que change la tour de guet aux tempêtes.
test('(n) le rang Village : quand il arrive, ce que coûtent et rapportent ses bâtiments', (t) => {
  const debut = '2026-10-07';
  const jours = daysBetween(debut, '2027-05-01');
  const prod = (l, type) => Math.round(l.monde.ledger.filter((e) => e.type === 'prod' && e.batiment === type).reduce((s, e) => s + (e.materials || 0) + (e.food || 0), 0));
  const res = (l) => Object.entries(l.monde.game.resources).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ');
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
    const options = { profil, habitudes, ...OPTIONS_L };
    const sans = simuler(debut, jours, rythme, options);
    const avec = simuler(debut, jours, rythme, { ...options, village: true });
    const bats = ['scierie-1', 'poulailler-1', 'tour-1', 'cabane-1'].map((id) => `${id.slice(0, -2)} ${avec.construits[id]?.slice(5) ?? '—'}`).join(', ');
    t.diagnostic(`${nom} : Hameau j${sans.hameau ?? '—'}, village plein ${sans.plein ?? '—'} ; bâtis ${bats}`);
    t.diagnostic(`  niveaux au 1er mai : ${sans.niveaux.length} sans, ${avec.niveaux.length} avec ; fin sans : ${res(sans)} ; fin avec : ${res(avec)}`);
    t.diagnostic(`  rapporté : scierie ${prod(avec, 'scierie')} Matériaux, poulailler ${prod(avec, 'poulailler')} et cabane ${prod(avec, 'cabane')} Nourriture ; tempêtes sans ${JSON.stringify(sans.hiver.issues)}, avec ${JSON.stringify(avec.hiver.issues)}`);
    // la tour de guet ne fait jamais tenir moins de tempêtes ; bâtir le rang Village coûte au plus un niveau au 1er mai
    // (le joueur très lent : mesuré le 9 octobre 2026, 4 niveaux avec, 5 sans)
    assert.ok((avec.hiver.issues.tenue || 0) >= (sans.hiver.issues.tenue || 0), `${nom} : ${avec.hiver.issues.tenue || 0} tempêtes tenues avec, ${sans.hiver.issues.tenue || 0} sans`);
    assert.ok(avec.niveaux.length >= sans.niveaux.length - 1, `${nom} : ${avec.niveaux.length} niveaux avec, ${sans.niveaux.length} sans`);
    assert.ok(avec.construits['tour-1'] && avec.construits['scierie-1'], `${nom} : le rang Village est atteint et bâti avant le 1er mai`);
  }
});

// ───────── (o) ce que la Nourriture achète ─────────

test('(o) le repas, la partie de sucre et le sirop : personne ne recule ; ce qu’ils rapportent, la Nourriture encore perdue', (t) => {
  const debut = '2026-10-07';
  const jours = daysBetween(debut, '2027-05-01');
  // Nourriture perdue après le village plein : récoltes qui débordent, plus ce que le poulailler et la cabane n'ont pas pu
  // ranger (ni vendre en sirop) les jours de visite (lot J ; ici, chaque jour) ; par semaine.
  const perdue = (l) => {
    if (!l.plein) return null;
    let n = 0;
    for (const [day, x] of l.nourriture.perdu) if (day > l.plein) n += x;
    for (const type of ['poulailler', 'cabane']) {
      const bati = l.construits[`${type}-1`];
      if (!bati) continue;
      for (let i = 0; i < jours; i++) {
        const day = addDays(debut, i);
        if (day <= l.plein || day <= bati || !produitCeJour(type, day)) continue;
        const recu = l.monde.ledger.filter((e) => e.type === 'prod' && e.batiment === type && e.day === day).reduce((s, e) => s + (e.food || 0) + (e.energy || 0) / SIROP.energie, 0);
        n += Math.max(0, PRODUCTION[type].food - recu);
      }
    }
    return Math.round((n / (daysBetween(l.plein, addDays(debut, jours)) / 7)) * 10) / 10;
  };
  const sirop = (l) => Math.round(l.monde.ledger.filter((e) => e.type === 'prod' && e.batiment === 'cabane').reduce((s, e) => s + (e.energy || 0), 0));
  const tenues = (l) => l.hiver.issues.tenue || 0;
  const resume = (l) => `1er niveau j${l.niveaux[0] ?? '—'}, ${l.niveaux.length} niveaux au 1er mai ; Hameau j${l.hameau ?? '—'} ; plein ${l.plein ?? '—'} ; ${tenues(l)} tempêtes tenues ; ${l.nourriture.repas} repas (+${l.nourriture.repas * REPAS.recoit.energy} Énergie) ; sucres ${l.nourriture.sucres ?? '—'} ; sirop +${sirop(l)} Énergie ; perdu ${perdue(l) ?? '—'} par semaine`;
  const ecarts = [];
  const exiger = (ok, msg) => { if (!ok) ecarts.push(msg); };
  for (const [cadre, extra] of [['sans marchand ni commande', {}], ['marchand avisé, commandes livrées', { marchand: 'avise', commandes: 'livre' }]]) {
    for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
      const options = { profil, habitudes, ...OPTIONS_L, ...extra, village: true };
      const sans = simuler(debut, jours, rythme, options);
      const qui = `${cadre}, ${nom}`;
      t.diagnostic(qui);
      t.diagnostic(`  sans      : ${resume(sans)}`);
      for (const nourriture of ['avise', 'toujours']) {
        const l = simuler(debut, jours, rythme, { ...options, nourriture });
        t.diagnostic(`  ${nourriture.padEnd(9)} : ${resume(l)}`);
        exiger(l.hameau === sans.hameau, `${qui}, ${nourriture} : Hameau au jour ${l.hameau} contre ${sans.hameau}`);
        exiger(sans.niveaux[0] === undefined || l.niveaux[0] <= sans.niveaux[0], `${qui}, ${nourriture} : premier niveau au jour ${l.niveaux[0]} contre ${sans.niveaux[0]}`);
        // niveaux comptés une semaine avant le 1er mai, chez l'un comme chez l'autre : depuis l'étape 2a, les exemplaires du
        // Bourg achetés en mars et avril décalent de quelques jours les derniers niveaux (mesuré le 25 décembre 2026 : (g) avec
        // marchand, « toujours » a ses niveaux plus tôt tout l'hiver, prend son 11e au jour 196 contre 194 et son 12e après le
        // 1er mai, quand « sans » prend le sien au jour 206, le dernier)
        const avant = (x) => x.niveaux.filter((j) => j <= jours - 7).length;
        exiger(avant(l) >= avant(sans), `${qui}, ${nourriture} : ${avant(l)} niveaux une semaine avant le 1er mai contre ${avant(sans)}`);
        exiger((l.plein ?? '9999') <= (sans.plein ?? '9999'), `${qui}, ${nourriture} : village plein le ${l.plein} contre le ${sans.plein}`);
        exiger(tenues(l) >= tenues(sans), `${qui}, ${nourriture} : ${tenues(l)} tempêtes tenues contre ${tenues(sans)}`);
      }
    }
  }
  assert.deepEqual(ecarts, []);
});

// ───────── (J) la visite du jour ─────────

test('(J) la visite du jour : ouvrir le jeu plus souvent ne fait jamais reculer (Hameau, niveaux au 1er mars)', (t) => {
  const fin16 = (l) => l.niveaux.filter((j) => j <= 16 * 7).length;
  const visites = (l) => l.monde.ledger.filter((e) => typeof e.key === 'string' && e.key.startsWith('bonus:ouverture:')).length;
  // part de l'Énergie et des Matériaux gagnés qui vient des quêtes (gains et étapes), d'après le registre
  const parQuetes = (l) => {
    let tout = 0;
    let quete = 0;
    for (const e of l.monde.ledger) {
      const v = Math.max(0, Number(e.energy) || 0) + Math.max(0, Number(e.materials) || 0);
      tout += v;
      if (e.type === 'reward' || e.type === 'step') quete += v;
    }
    return tout ? Math.round((100 * quete) / tout) : 0;
  };
  const resume = (l) => `${visites(l)} visites ; 1er niveau j${l.niveaux[0] ?? '—'}, ${fin16(l)} niveaux en 16 semaines, ${l.niveaux.length} au 1er mars ; `
    + `Hameau j${l.hameau ?? '—'}, Village j${l.village ?? '—'}, plein ${l.plein ?? '—'} ; objectif d'hiver ${l.objectifs['hiver-2026'] ?? 'non'} ; `
    + `${parQuetes(l)} % de l'Énergie et des Matériaux par les quêtes`;
  const jour = (x) => x ?? Infinity;
  const ecarts = [];
  const exiger = (ok, msg) => { if (!ok) ecarts.push(msg); };
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L.slice(0, 3)) { // (f) et le rapide font des quêtes chaque jour
    for (const debut of DEPARTS_L) {
      const jours = daysBetween(debut, '2027-03-01');
      const options = { profil, habitudes, ...OPTIONS_L, marchand: 'avise', commandes: 'livre', duJour: 'avise', village: true, nourriture: 'avise' };
      const qui = `${nom}, départ ${debut}`;
      t.diagnostic(qui);
      const l = {};
      for (const visite of ['quetes', 'moitie', 'chaque']) {
        l[visite] = simuler(debut, jours, rythme, { ...options, visite });
        t.diagnostic(`  ${visite.padEnd(6)} : ${resume(l[visite])}`);
      }
      for (const [plus, moins] of [['moitie', 'quetes'], ['chaque', 'moitie']]) {
        exiger(jour(l[plus].hameau) <= jour(l[moins].hameau), `${qui} : Hameau au jour ${l[plus].hameau} (${plus}) contre ${l[moins].hameau} (${moins})`);
        exiger(l[plus].niveaux.length >= l[moins].niveaux.length, `${qui} : ${l[plus].niveaux.length} niveaux au 1er mars (${plus}) contre ${l[moins].niveaux.length} (${moins})`);
      }
    }
  }
  assert.deepEqual(ecarts, []);
});

// (q) Hivers réels : jours de 3 cm de neige ou plus d'après les archives d'Open-Meteo.com (CC BY 4.0), transformés : de
// septembre à mai, hors trêve des Fêtes et de son annonce, à 7 jours au moins l'un de l'autre, ramenés sur 2026-2027. Deux
// villes témoins, dix hivers chacune (2015-2016 à 2024-2025, mesure du 11 octobre 2026) : les deux hivers de Montréal en ont
// le moins (6, le premier le 12 décembre, l'autre dès le 7 novembre), celui de Québec le plus (13).
const HIVERS_REELS = [
  ['Montréal 2017-2018', ['2026-12-12', '2027-01-08', '2027-01-22', '2027-02-04', '2027-03-08', '2027-04-04']],
  ['Montréal 2019-2020', ['2026-11-07', '2027-01-18', '2027-01-25', '2027-02-06', '2027-02-27', '2027-03-23']],
  ['Québec 2019-2020', ['2026-11-07', '2026-11-28', '2027-01-11', '2027-01-19', '2027-01-26', '2027-02-06', '2027-02-18',
    '2027-02-27', '2027-03-09', '2027-03-17', '2027-03-29', '2027-04-09', '2027-05-12']],
];
const VILLE_TEMOIN = { nom: 'Ville témoin', lat: 46.5, lon: -73.5 };

test('(q) la vraie météo : un hiver réel ne déplace le premier niveau que de quelques jours, qu’on se prépare ou non ; l’objectif d’hiver est atteint dans l’hiver', (t) => {
  const jours = 25 * 7;
  for (const [nom, rythme, profil, habitudes, departs] of [
    ['(g)', rythmeEssai, parDefaut, true, ['2026-10-07', '2026-11-15']],
    ['(f)', regulier, quetes, false, ['2026-10-07', '2026-11-15']],
    ['(lent)', lent, quetes, false, ['2026-10-07']],
  ]) {
    for (const debut of departs) {
      const sans = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'attend', hiver: 'sans' });
      for (const [hiverReel, neiges] of HIVERS_REELS) {
        const meteo = { ville: VILLE_TEMOIN, neiges };
        const quetesSeules = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'attend', hiver: 'quetes', meteo });
        const prepare = simuler(debut, jours, rythme, { profil, habitudes, imprevus: 'paie', hiver: 'prepare', meteo });
        const pire = simuler(debut, jours, rythme, { profil: enfants(profil), habitudes, imprevus: 'attend', hiver: 'quetes', meteo });
        t.diagnostic(`${nom} ${debut}, ${hiverReel} : 1er niveau j${sans.niveaux[0]} sans tempête, j${quetesSeules.niveaux[0]} quêtes seules, j${prepare.niveaux[0]} se prépare, j${pire.niveaux[0]} pire ; `
          + `niveaux ${sans.niveaux.length} / ${quetesSeules.niveaux.length} / ${prepare.niveaux.length} / ${pire.niveaux.length} ; `
          + `tempêtes ${JSON.stringify(quetesSeules.hiver.issues)} / ${JSON.stringify(prepare.hiver.issues)} / ${JSON.stringify(pire.hiver.issues)}`);
        const fin = addDays(debut, jours);
        for (const [qui, l] of [['quêtes seules', quetesSeules], ['se prépare', prepare], ['pire', pire]]) {
          // toutes les neiges de la période, sauf celles des semaines d'avant l'ouverture qui suit le dernier premier pas
          // (hiver.js : aucune tempête ne se règle avant, puis seulement celles de la semaine, comme avec le tirage)
          assert.equal(Object.keys(l.pas).length, PAS_IDS.length, `${nom} ${debut}, ${hiverReel}, ${qui} : premiers pas`);
          const lundi = weekStart(addDays(debut, Math.max(...Object.values(l.pas))));
          const attendues = neiges.filter((j) => j > debut && j < fin && j >= lundi);
          assert.deepEqual(l.hiver.jours, attendues, `${nom} ${debut}, ${hiverReel}, ${qui} : tempêtes réglées`);
          if (sans.niveaux[0] === undefined) assert.ok(l.niveaux.length <= 1, `${nom} ${debut}, ${hiverReel}, ${qui}`);
          else assert.ok(Math.abs(l.niveaux[0] - sans.niveaux[0]) <= 4, `${nom} ${debut}, ${hiverReel}, ${qui} : premier niveau au jour ${l.niveaux[0]} contre ${sans.niveaux[0]} sans tempête`);
          assert.ok(Math.abs(l.niveaux.length - sans.niveaux.length) <= 1, `${nom} ${debut}, ${hiverReel}, ${qui} : ${l.niveaux.length} niveaux contre ${sans.niveaux.length}`);
          const jour = l.hiver.objectif && addDays(debut, l.hiver.objectif - 1);
          assert.ok(jour && jour >= '2026-12-01' && jour <= '2027-02-28', `${nom} ${debut}, ${hiverReel}, ${qui} : objectif d'hiver le ${jour}`);
        }
      }
    }
  }
});

// ───────── (s) les Grands travaux ─────────

test('(s) les Grands travaux : le phare ne change rien avant le Bourg et ne coûte aucun niveau ; quand il est fini, ce qu’il vide', (t) => {
  const phare = OUVRAGES.phare.etapes;
  const somme = (k) => phare.reduce((s, e) => s + (e.cout[k] || 0), 0);
  t.diagnostic(`phare : ${phare.length} étapes, ${somme('energy')} Énergie et ${somme('materials')} Matériaux en tout`);
  const r = (l) => l.monde.game.resources;
  const resume = (l) => `Bourg j${l.bourg ?? '—'} ; étapes payées ${l.travaux.payees.length ? `j${l.travaux.payees.join(', j')}` : '—'} ; `
    + `phare fini ${l.travaux.fini ? `j${l.travaux.fini}` : 'non'} ; 1er niveau j${l.niveaux[0] ?? '—'}, ${l.niveaux.length} niveaux au 1er mars ; `
    + `fin ${Math.round(r(l).energy)} Énergie, ${Math.round(r(l).materials)} Matériaux`;
  const ecarts = [];
  const exiger = (ok, msg) => { if (!ok) ecarts.push(msg); };
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
    for (const debut of DEPARTS_L) {
      const jours = daysBetween(debut, '2027-03-01');
      const options = { profil, habitudes, ...OPTIONS_L, marchand: 'avise', commandes: 'livre', duJour: 'avise', village: true, nourriture: 'avise' };
      const qui = `${nom}, départ ${debut}`;
      const sans = simuler(debut, jours, rythme, options);
      const avec = simuler(debut, jours, rythme, { ...options, travaux: 'avise' });
      t.diagnostic(qui);
      t.diagnostic(`  sans le phare : ${resume(sans)}`);
      t.diagnostic(`  avec le phare : ${resume(avec)}${avec.bourg && avec.travaux.fini ? ` (${Math.round((avec.travaux.fini - avec.bourg) / 7)} semaines après le Bourg)` : ''}`);
      // avant le Bourg, rien ne change ; le phare ne coûte jamais plus d'un niveau au 1er mars, ni le premier niveau
      if (!sans.bourg) exiger(JSON.stringify([avec.niveaux, avec.familles, avec.hameau]) === JSON.stringify([sans.niveaux, sans.familles, sans.hameau]), `${qui} : la partie change sans Bourg`);
      exiger(avec.niveaux.length >= sans.niveaux.length - 1, `${qui} : ${avec.niveaux.length} niveaux contre ${sans.niveaux.length}`);
      exiger(avec.niveaux[0] === sans.niveaux[0], `${qui} : premier niveau au jour ${avec.niveaux[0]} contre ${sans.niveaux[0]}`);
      // qui finit l'hiver avec de quoi payer tout le phare l'a fini avant le 1er mars (les prix se règlent ici)
      if (sans.bourg && r(sans).energy >= somme('energy') && r(sans).materials >= somme('materials')) exiger(avec.travaux.fini, `${qui} : phare pas fini, ${JSON.stringify(r(sans))} sans lui`);
    }
  }
  assert.deepEqual(ecarts, []);
});

// ───────── (t) les décors ─────────

test('(t) les décors : rien ne change avant le Bourg, aucun niveau perdu, le phare pas retardé ; ce qu’ils vident', (t) => {
  const prix = DECOR_IDS.filter((x) => !DECORS[x].unique).map((x) => DECORS[x].cout);
  const tous = (k) => prix.reduce((s, c) => s + (c[k] || 0), 0);
  t.diagnostic(`décors : ${prix.length} au catalogue, ${tous('energy')} Énergie et ${tous('materials')} Matériaux pour un de chaque ; ${COINS.length} coins`);
  const r = (l) => l.monde.game.resources;
  const resume = (l) => `phare fini ${l.travaux.fini ? `j${l.travaux.fini}` : 'non'} ; ${l.decors.length} décors${l.decors.length ? ` (j${l.decors[0]} à j${l.decors.at(-1)})` : ''} ; `
    + `${l.niveaux.length} niveaux au 1er mars ; fin ${Math.round(r(l).energy)} Énergie, ${Math.round(r(l).materials)} Matériaux`;
  const ecarts = [];
  const exiger = (ok, msg) => { if (!ok) ecarts.push(msg); };
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
    for (const debut of DEPARTS_L) {
      const jours = daysBetween(debut, '2027-03-01');
      const options = { profil, habitudes, ...OPTIONS_L, marchand: 'avise', commandes: 'livre', duJour: 'avise', village: true, nourriture: 'avise', travaux: 'avise' };
      const qui = `${nom}, départ ${debut}`;
      const sans = simuler(debut, jours, rythme, options);
      const avec = simuler(debut, jours, rythme, { ...options, decors: 'avise' });
      t.diagnostic(qui);
      t.diagnostic(`  phare seul : ${resume(sans)}`);
      t.diagnostic(`  et décors  : ${resume(avec)}`);
      if (!sans.bourg) exiger(JSON.stringify([avec.niveaux, avec.familles, avec.hameau, avec.decors]) === JSON.stringify([sans.niveaux, sans.familles, sans.hameau, []]), `${qui} : la partie change sans Bourg`);
      exiger(avec.niveaux.length >= sans.niveaux.length, `${qui} : ${avec.niveaux.length} niveaux contre ${sans.niveaux.length}`);
      exiger(avec.niveaux[0] === sans.niveaux[0], `${qui} : premier niveau au jour ${avec.niveaux[0]} contre ${sans.niveaux[0]}`);
      exiger(!sans.travaux.fini || (avec.travaux.fini && avec.travaux.fini - sans.travaux.fini <= 7), `${qui} : phare fini j${avec.travaux.fini} contre j${sans.travaux.fini}`);
    }
  }
  assert.deepEqual(ecarts, []);
});

// ───────── (u) les escales du phare ─────────

test('(u) les escales : rien ne change sans phare debout, aucun niveau ni famille perdus ; allumages, escales et réserves', (t) => {
  t.diagnostic(`escales : allumer ${ESCALE.allumer.energy} Énergie, accueillir ${ESCALE.accueillir.food} Nourriture`);
  const r = (l) => l.monde.game.resources;
  const resume = (l) => `${l.escales.allumages.length} allumages, ${l.escales.accueillies.length} escales accueillies`
    + `${l.escales.accueillies.length ? ` (j${l.escales.accueillies[0]} à j${l.escales.accueillies.at(-1)}, ${l.escales.nourriture} Nourriture)` : ''} ; `
    + `${l.decors.length} décors ; ${l.niveaux.length} niveaux, ${l.familles.length} familles ; fin ${Math.round(r(l).energy)} Énergie, ${Math.round(r(l).materials)} Matériaux, ${Math.round(r(l).food)} Nourriture`;
  const ecarts = [];
  const exiger = (ok, msg) => { if (!ok) ecarts.push(msg); };
  for (const [nom, rythme, profil, habitudes] of JOUEURS_L) {
    for (const debut of DEPARTS_L) {
      const jours = daysBetween(debut, '2027-03-01');
      const options = { profil, habitudes, ...OPTIONS_L, marchand: 'avise', commandes: 'livre', duJour: 'avise', village: true, nourriture: 'avise', travaux: 'avise', decors: 'avise' };
      const qui = `${nom}, départ ${debut}`;
      const sans = simuler(debut, jours, rythme, options);
      const avec = simuler(debut, jours, rythme, { ...options, escales: 'avise' });
      t.diagnostic(qui);
      t.diagnostic(`  sans escales : ${resume(sans)}`);
      t.diagnostic(`  avec escales : ${resume(avec)}`);
      if (!sans.travaux.fini) exiger(JSON.stringify([avec.niveaux, avec.familles, avec.decors, avec.escales.allumages]) === JSON.stringify([sans.niveaux, sans.familles, sans.decors, []]), `${qui} : la partie change sans phare debout`);
      exiger(avec.niveaux.length >= sans.niveaux.length, `${qui} : ${avec.niveaux.length} niveaux contre ${sans.niveaux.length}`);
      exiger(avec.niveaux[0] === sans.niveaux[0], `${qui} : premier niveau au jour ${avec.niveaux[0]} contre ${sans.niveaux[0]}`);
      exiger(avec.familles.length >= sans.familles.length, `${qui} : ${avec.familles.length} familles contre ${sans.familles.length}`);
      exiger(avec.travaux.fini === sans.travaux.fini, `${qui} : phare fini j${avec.travaux.fini} contre j${sans.travaux.fini}`);
    }
  }
  assert.deepEqual(ecarts, []);
});

// (v) Le coup de pouce du rang et la prime de la semaine, au rythme d'Alex en décembre (voir l'en-tête).
function villageDuBourg(debut, jours, { choix = 'haut', extra = [], tempetes = false, tous = 2 } = {}) {
  const tache = (id, created) => task({ id, task: `Quête ${id}`, created, difficulty: 5, length: 3, priority: 5 });
  let w = fresh(Array.from({ length: 15 }, (_, k) => tache(`v${k}`, '2026-10-01')), heure(debut, 14));
  const g = w.game;
  g.habitants = 12;
  g.premiersPas = { tache: '2026-10-05', terminer: '2026-10-05', semer: '2026-10-05', famille: '2026-10-05', chalet: '2026-10-05' };
  g.accueil = '2026-10-05';
  g.niveaux = { ...g.niveaux, champs: 1, atelier: 1, ecole: 2, garage: 1 };
  const ids = ['chalet-1', 'chalet-2', 'chalet-3', 'parcelle-1', 'parcelle-2', 'parcelle-3', 'serre-1', 'serre-2', 'atelier-1', 'eolienne-1',
    'grenier-1', 'quai-1', 'tour-1', 'scierie-1', 'poulailler-1', 'cabane-1', ...extra];
  g.batiments = ids.map((id) => ({ id, type: id.split('-')[0], ...(id.startsWith('chalet') ? { occupants: 4 } : {}) }));
  g.resources = { energy: 63, materials: 60, food: 4 };
  // ni imprévu ni tempête, sauf pour mesurer l'hiver (w) : les tempêtes alors, toujours sans imprévu
  for (let k = -7; k <= jours; k++) w.ledger.push({ key: `imprevu:${addDays(debut, k)}` }, ...(tempetes ? [] : [{ key: `tempete:${addDays(debut, k)}` }]));
  const geste = (fn, params, now) => { w = step(w, fn, params, now).world; };
  let n = 15, r = 7;
  for (let i = 0; i < jours; i++) {
    if (i % 4 === 3) continue; // le jeu fermé un jour sur quatre
    const day = addDays(debut, i);
    geste(openApp, {}, heure(day, 14));
    geste(advanceTime, {}, heure(day, 14));
    if (i % tous === 0) { // une quête tous les deux jours (tous : 3, le décembre d'Alex, 7 jours de quêtes sur 24)
      const open = w.tasks.filter((t) => t.status === 'todo');
      const t = choix === 'haut' ? orderByCote(open, heure(day, 15))[0] : open[(r = (r * 7 + 3) % 97) % open.length];
      geste(completeQuest, { id: t.id }, heure(day, 15));
      w.tasks = [...w.tasks, tache(`v${n++}`, day)]; // il en ajoute une autre
    }
    for (const b of w.game.batiments.filter((b) => BATIMENTS[b.type].culture)) {
      if (!refusRecolter(w.game, w.ledger, b.id, heure(day, 20))) geste(recolter, { id: b.id }, heure(day, 20));
      if (!refusSemer(w.game, w.ledger, b.id, heure(day, 20))) geste(semer, { id: b.id }, heure(day, 20));
    }
    if (!refusServirRepas(w.game, w.ledger, {}, heure(day, 20))) geste(servirRepas, {}, heure(day, 20));
  }
  const somme = (f, k) => Math.round(w.ledger.filter(f).reduce((s, e) => s + (Number(e[k]) || 0), 0));
  const quete = (e) => e.type === 'reward' || e.type === 'step';
  return {
    quetes: { energy: somme(quete, 'energy'), materials: somme(quete, 'materials') },
    prod: { energy: somme((e) => e.type === 'prod', 'energy'), materials: somme((e) => e.type === 'prod', 'materials'), food: somme((e) => e.type === 'prod', 'food') },
    tout: { energy: somme(() => true, 'energy'), materials: somme(() => true, 'materials') },
    primes: w.ledger.filter((e) => e.type === 'reward' && e.prime).length,
    payees: w.ledger.filter((e) => e.type === 'reward').length,
    tempetes: w.ledger.filter((e) => e.key?.startsWith('tempete:') && e.resultat).map((e) => e.resultat === 'tenue' ? 'tenue' : e.degat ? 'neige' : 'passee'),
  };
}

test('(v) le Bourg au rythme d’Alex : les coups de pouce comptent sans emballer le jeu ; les exemplaires en plus se remboursent en 4 à 6 semaines', (t) => {
  const debut = '2027-01-04', jours = 56;
  const sur30 = (x) => Math.round((x * 30) / jours);
  const sans = (() => {
    const avant = { pas: COUP_DE_POUCE.pas, facteur: PRIME.facteur };
    COUP_DE_POUCE.pas = 0; PRIME.facteur = 1;
    try { return villageDuBourg(debut, jours); } finally { COUP_DE_POUCE.pas = avant.pas; PRIME.facteur = avant.facteur; }
  })();
  const haut = villageDuBourg(debut, jours);
  const hasard = villageDuBourg(debut, jours, { choix: 'hasard' });
  const hausse = (l, k) => Math.round((100 * (l.tout[k] - sans.tout[k])) / sans.tout[k]);
  const ligne = (nom, l) => `${nom} : quêtes ${sur30(l.quetes.energy)} E et ${sur30(l.quetes.materials)} M par 30 jours (${l.primes} sur ${l.payees} en prime), `
    + `bâtiments ${sur30(l.prod.energy)} E et ${sur30(l.prod.materials)} M, en tout ${sur30(l.tout.energy)} E et ${sur30(l.tout.materials)} M`;
  t.diagnostic(ligne('sans coup de pouce', sans));
  t.diagnostic(`${ligne('quête du haut', haut)} : +${hausse(haut, 'energy')} % E, +${hausse(haut, 'materials')} % M`);
  t.diagnostic(`${ligne('quête au hasard', hasard)} : +${hausse(hasard, 'energy')} % E, +${hausse(hasard, 'materials')} % M`);
  // proche du vrai décembre d'Alex (66 E et 110 M de quêtes par 30 jours)
  assert.ok(sur30(sans.quetes.materials) >= 90 && sur30(sans.quetes.materials) <= 150, `${sur30(sans.quetes.materials)} M de quêtes`);
  // la prime trouve celui qui fait les vieilles quêtes, rarement celui qui pioche au hasard
  assert.ok(haut.primes >= haut.payees / 2 && hasard.primes < hasard.payees / 3, `${haut.primes} et ${hasard.primes} en prime`);
  // les coups de pouce comptent sans emballer le jeu : en Matériaux, de +10 à +25 % au hasard, de +30 à +65 % en suivant la prime
  assert.ok(hausse(hasard, 'materials') >= 10 && hausse(hasard, 'materials') <= 25, `au hasard : +${hausse(hasard, 'materials')} % M`);
  assert.ok(hausse(haut, 'materials') >= 30 && hausse(haut, 'materials') <= 65, `quête du haut : +${hausse(haut, 'materials')} % M`);
  // les exemplaires du Bourg qui produisent : ce qu'ils rapportent, en combien de jours ils se remboursent
  for (const [id, k] of [['eolienne-2', 'energy'], ['scierie-2', 'materials']]) {
    const avec = villageDuBourg(debut, jours, { choix: 'hasard', extra: [id] });
    const parJour = (avec.prod[k] - hasard.prod[k]) / jours;
    const cout = coutDe(id.split('-')[0], 2);
    const rembourse = Math.round((cout.energy + cout.materials) / parJour);
    t.diagnostic(`${id} : +${sur30(avec.prod[k] - hasard.prod[k])} ${k === 'energy' ? 'E' : 'M'} par 30 jours ; ${cout.energy} E et ${cout.materials} M remboursés en ${rembourse} jours`);
    assert.ok(rembourse >= 28 && rembourse <= 42, `${id} : remboursé en ${rembourse} jours`);
    // les quêtes restent la première source de Matériaux, même avec la 2e scierie et sans suivre la prime
    if (k === 'materials') assert.ok(avec.quetes.materials > avec.prod.materials, `quêtes ${avec.quetes.materials} M, bâtiments ${avec.prod.materials} M`);
  }
  assert.equal(EOLIENNE_ENERGIE, 3);
});

// (w) Les bâtiments du Bourg de l'étape 2b (décision 57), au rythme d'Alex en décembre (villageDuBourg, comme (v)) : la
// centrale solaire, qui produit selon le mois, se rembourse en 4 à 6 semaines sur l'année ; le hangar à chasse-neige fait
// tenir plus de tempêtes à un joueur qui ne compte que sur ses quêtes (il n'achète aucun cran).
test('(w) la centrale se rembourse en 4 à 6 semaines sur l’année ; le hangar fait tenir plus de tempêtes l’hiver', (t) => {
  const jours = 56;
  const cout = (type) => coutDe(type, 1).energy + coutDe(type, 1).materials;
  const parJour = [];
  for (const debut of ['2027-01-04', '2027-04-05', '2027-07-05', '2027-10-04']) {
    const sans = villageDuBourg(debut, jours, { choix: 'hasard' });
    const avec = villageDuBourg(debut, jours, { choix: 'hasard', extra: ['centrale-1'] });
    const p = (avec.prod.energy - sans.prod.energy) / jours;
    parJour.push(p);
    t.diagnostic(`centrale à partir du ${debut} : +${Math.round(p * 30)} E par 30 jours, remboursée en ${Math.round(cout('centrale') / p)} jours`);
  }
  const annee = parJour.reduce((a, b) => a + b, 0) / parJour.length;
  const rembourse = Math.round(cout('centrale') / annee);
  t.diagnostic(`centrale sur l'année : ${Math.round(annee * 30)} E par 30 jours ; ${coutDe('centrale', 1).energy} E et ${coutDe('centrale', 1).materials} M remboursés en ${rembourse} jours`);
  assert.ok(rembourse >= 28 && rembourse <= 42, `centrale remboursée en ${rembourse} jours sur l'année`);
  assert.ok(parJour[2] > parJour[0] * 2, 'l’été, plus du double de l’hiver');
  // l'hiver du 4 janvier à la fin de mars, avec les tempêtes
  // l'hiver du 4 janvier à la fin de mars, avec les tempêtes : une quête tous les deux jours, puis au rythme de décembre
  const compter = (l) => ({ tenue: l.filter((x) => x === 'tenue').length, neige: l.filter((x) => x === 'neige').length, n: l.length });
  for (const tous of [2, 3]) {
    const hiver = (extra) => compter(villageDuBourg('2027-01-04', 86, { choix: 'hasard', extra, tempetes: true, tous }).tempetes);
    const sansH = hiver([]), avecH = hiver(['hangar-1']);
    t.diagnostic(`hiver, une quête tous les ${tous} jours : sans hangar ${sansH.tenue} tenues et ${sansH.neige} ensevelissements sur ${sansH.n} ; avec ${avecH.tenue} et ${avecH.neige}`);
    assert.equal(sansH.n, avecH.n, 'les mêmes tempêtes');
    assert.ok(avecH.tenue > sansH.tenue && avecH.neige <= sansH.neige, `une quête tous les ${tous} jours : plus de tempêtes tenues, pas plus de neige`);
  }
  t.diagnostic(`hangar : ${coutDe('hangar', 1).energy} E et ${coutDe('hangar', 1).materials} M ; chaque tempête tenue rapporte ${TEMPETE.tenue.materials} M`);
});

// (x) L'école de métiers (décision 59), au rythme d'Alex en décembre (villageDuBourg, comme (v)) : ses +1 la remboursent en
// 4 à 6 semaines dans le village de (v) ; avec les producteurs du Bourg, plus vite. Le marché ne fait que convertir.
test('(x) l’école de métiers se rembourse en 4 à 6 semaines sur l’année dans le village de (v)', (t) => {
  const jours = 56;
  const cout = coutDe('metiers', 1).energy + coutDe('metiers', 1).materials;
  const gain = (l) => l.prod.energy + l.prod.materials + l.prod.food;
  for (const [nom, base] of [['village de (v)', []], ['avec centrale, 2e éolienne et 2e scierie', ['centrale-1', 'eolienne-2', 'scierie-2']]]) {
    const parJour = [];
    for (const debut of ['2027-01-04', '2027-04-05', '2027-07-05', '2027-10-04']) {
      const sans = villageDuBourg(debut, jours, { choix: 'hasard', extra: base });
      const avec = villageDuBourg(debut, jours, { choix: 'hasard', extra: [...base, 'metiers-1'] });
      parJour.push((gain(avec) - gain(sans)) / jours);
    }
    const annee = parJour.reduce((a, b) => a + b, 0) / parJour.length;
    const rembourse = Math.round(cout / annee);
    t.diagnostic(`école de métiers, ${nom} : +${Math.round(annee * 30)} par 30 jours (E, M et N), ${coutDe('metiers', 1).energy} E et ${coutDe('metiers', 1).materials} M remboursés en ${rembourse} jours`
      + ` (de ${Math.round(cout / Math.max(...parJour))} à ${Math.round(cout / Math.min(...parJour))} selon la saison)`);
    if (!base.length) assert.ok(rembourse >= 28 && rembourse <= 42, `école de métiers remboursée en ${rembourse} jours`);
  }
  t.diagnostic(`marché : ${coutDe('marche', 1).energy} E et ${coutDe('marche', 1).materials} M, comme la 2e éolienne (${coutDe('eolienne', 2).energy} E et ${coutDe('eolienne', 2).materials} M)`);
});
