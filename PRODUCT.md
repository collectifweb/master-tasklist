# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Alex est l’utilisateur principal. Depuis la publication du dépôt (9 octobre 2026), d’autres peuvent installer leur propre copie chez un hébergeur PHP (`docs/INSTALLATION.md`). Il utilise l’application surtout sur téléphone ou tablette pour consulter, choisir, ajouter, modifier et terminer des tâches familiales et personnelles.

## Product Purpose

Transformer une liste de tâches réelle en système de quêtes motivant. Le produit doit donner envie de revenir chaque jour, aider à choisir la meilleure prochaine action et rendre l’accomplissement plus satisfaisant qu’une simple case cochée.

Le succès signifie qu’Alex ouvre spontanément l’application, repère rapidement une tâche adaptée à son temps et à son énergie, l’accomplit, l’annote et ressent une progression durable.

## Positioning

Chaque tâche combine utilité réelle et progression ludique. L’application classe les quêtes selon priorité, longueur et difficulté, puis calcule un coefficient qui favorise les tâches très prioritaires, courtes et simples à exécuter.

Le produit doit être un véritable jeu de gestion avec narration, enjeux, obstacles, événements et décisions de dépense, et non une todo list décorée. Les tâches accomplies restent la source principale de progression. Des actions utiles comme planifier la journée, ajouter une tâche réelle ou revenir quotidiennement peuvent donner de petits bonus plafonnés, sans permettre de fabriquer artificiellement de la progression.

## Operating Context

- Consultation fréquente sur mobile et tablette.
- Ajout rapide de tâches depuis l’application ou par l’agent familial.
- Classement par priorité, longueur, difficulté, domaine, statut et coefficient calculé.
- Tâches existantes conservées pendant toute migration de données.
- Utilisation individuelle, sans collaboration ni comptes multiples à ce stade.
- Synchronisation actuelle entre une copie locale et l’hébergement de `todo.example.com`.

## Capabilities and Constraints

- Conserver le tri et le filtrage par priorité, longueur et difficulté.
- Calculer une note par tâche afin de favoriser les actions prioritaires, courtes et faciles.
- Ajouter, éditer, annoter, terminer, réactiver et classer une tâche facilement.
- Concevoir une gamification profonde et extensible: quêtes, progression, récompenses et futurs systèmes de jeu.
- Donner aux points une utilité concrète: construire, améliorer, défendre, débloquer ou résoudre des événements dans le monde du jeu.
- Inclure une boucle de gestion avec objectifs, ressources, aléas et obstacles. Exemples confirmés: ferme évolutive, récoltes menacées, insectes, réparations, dépenses de points et choix de développement.
- Prévoir une narration (rangs du village, saisons réelles, visiteurs, météo prévue chez le joueur) et de vrais enjeux virtuels récupérables, sans toucher aux tâches ni données réelles en cas d’échec dans le jeu.
- Adapter le jeu au rythme d’usage : lever le pied après une absence ou à rythme lent, offrir plus de débouchés et de défis à rythme soutenu, sans jamais changer le prix de l’existant ; le rythme ne change pas non plus ce que rapporte une tâche. En revanche, depuis le 24 décembre 2026 (décision d’Alex), une quête peut rapporter plus selon le rang du village et selon son âge : sa valeur de base ne change pas, un coup de pouce s’y ajoute à chaque nouveau rang, et une quête qui attend depuis longtemps vaut un peu plus, pour inciter à la finir (pas si son échéance est encore lointaine) ; en face, les nouveaux achats coûtent plus cher et il y en a davantage. Les valeurs se règlent par simulation avant d’entrer dans le jeu (bible, décision 55).
- Autoriser de petits bonus plafonnés pour certaines actions utiles autres que terminer une tâche, notamment l’ajout d’une vraie tâche, la planification et le retour quotidien. La « semaine tenue » (dès le 5e jour travaillé d’une semaine, 12 Matériaux, une fois par semaine) en est un : un bonus plafonné de retour régulier, sans série ni compteur de jours de suite.
- Prévoir l’évolution du modèle de données au-delà de `tasks.json`, sans perdre les tâches actuelles.
- Rester sans courriel.
- Les notifications sont facultatives, discrètes et configurables. Le rappel quotidien passe par l’app gratuite ntfy (téléphone sans services Google), avec un texte général sans titre de tâche.
- La vraie météo est facultative (lot Q, 11 octobre 2026). Si le joueur règle sa ville, le nom qu’il cherche part de l’appareil vers le service de recherche de villes d’Open-Meteo, puis le serveur envoie à Open-Meteo, une fois par jour, la position de la ville arrondie à environ 1 km, pour lire la prévision de neige. Aucune tâche ni rien de la partie ne part vers Open-Meteo. Sans ville, aucun appel. Le crédit d’Open-Meteo (données sous licence CC BY 4.0) est affiché à côté de ce qui en vient.
- La mise à jour depuis GitHub est facultative (lot U, 12 octobre 2026). Pour une installation chez quelqu’un d’autre, un bouton des Réglages installe la version publiée sur la branche `main` du dépôt public. Le serveur ne fait que lire chez GitHub (la liste des versions, puis l’archive du jeu) : rien des quêtes ni de la partie n’y part. Elle est coupée sur la production d’Alex (`MISE_A_JOUR` dans son `config.php`), mise à jour par ses propres envois.
- L’interface doit être ergonomique, lisible et attrayante sur mobile et tablette.
- L’hébergement actuel est un environnement web LiteSpeed/PHP avec fichiers statiques et endpoint d’écriture PHP. Une évolution technique doit préserver un déploiement fiable sur cet environnement ou fournir une migration explicitement vérifiée.
- Le produit n’est pas multiutilisateur à ce stade.

## Horizons (pas pour maintenant)

Noté le 8 octobre 2026, à la demande d’Alex. Aucun lot n’est prévu : c’est une direction possible, de la plus proche à la plus lointaine.

1. **Un petit site public.** N’importe qui pourrait utiliser l’app sans créer de compte : ses tâches et sa partie restent dans son appareil, rien ne part sur un serveur.
2. **Plus tard, un code de synchronisation**, pour qui veut la même partie sur plusieurs appareils.
3. **Plus loin, des applications natives** Android et iOS.

Ce qui rend la première étape envisageable (lu dans `app/ARCHITECTURE.md` et `app/api/api.php`, le 8 octobre 2026) : les règles du jeu vivent dans `core/`, en JavaScript pur, et l’interface ne calcule rien elle-même ; le serveur ne fait que garder les tâches, la partie et le registre, par quatre opérations (`task.upsert`, `task.delete`, `ledger.append`, `game.set`). Piste, pas encore éprouvée : remplacer l’API par un stockage dans l’appareil qui fait ces quatre opérations. Le jeu ne dépend pas d’Hermes (bible §11).

À prévoir dès le premier site : un navigateur peut effacer les données d’un site. Safari le fait pour un site resté sept jours sans visite (règle de WebKit annoncée en 2020) ; une app ajoutée à l’écran d’accueil en serait exemptée, sans engagement récent d’Apple. D’où une sauvegarde à télécharger et à recharger, dès le départ.

## Brand Commitments

- Nom : « L’Orée », définitif (Alex, 24 décembre 2026 ; gardé pour l’instant depuis le 12 octobre). L’app s’affiche « L’Orée » (titre de la page ; « Orée » sous l’icône du téléphone). « Quêtes du foyer » reste le nom du produit dans la revue d’octobre 2026 ; la vidéo de présentation finit sur « L’Orée » depuis le 24 décembre 2026. Le texte `app.name`, que le code n’affiche nulle part, dit « L’Orée » depuis le 12 octobre. Nom de code dans le dépôt : « La lisière rallumée ».
- Le langage produit peut assumer pleinement les métaphores de jeu vidéo, tant que les actions principales restent évidentes.
- L’expérience doit rester adulte, crédible et agréable à utiliser souvent, sans ressembler à une interface infantile ou à une couche de points décorative.
- Direction visuelle (12 octobre 2026) : celle du jeu en ligne, que décrit `app/DESIGN.md`. Une palette de terre chaude (papier crème, sauge pour agir, verre pour informer, terre pour les Matériaux) ; la braise est réservée aux menaces. Elle remplace la préférence d’avant pour le prototype Vecteur.
- Monde principal confirmé le 5 octobre 2026 : un village du Nord québécois au bord d’un lac, relancé avec des outils d’aujourd’hui, qui grandit sans fin (bible : `docs/BIBLE-JEU.md`). Le Bastion et son mystère sont abandonnés.
- Les aléas ont des conséquences virtuelles réelles mais récupérables: récoltes perdues, bâtiments endommagés ou délais supplémentaires. Ils ne suppriment jamais une tâche, une donnée réelle ou une progression permanente.
- Économie confirmée à quatre ressources : Énergie et Matériaux gagnés par les tâches, Nourriture tirée des récoltes, Habitants qui font monter le rang du village. Les permis (voir plus bas) ne sont pas une ressource : un compteur « Permis » à part, dans la barre des ressources, remplace la pastille qui était sur « Construire ».
- Les quartiers montent par permis, au choix du joueur (décision du 5 octobre 2026). La Mairie délivre un permis tous les 4 jours travaillés, tant qu’on en a moins de 4 en main (décision du 10 octobre 2026), un à chaque nouveau rang et un pour l’objectif de saison réussi. Chaque niveau change un seul réglage du jeu et ne change jamais ce que rapporte une tâche. Le domaine d’une tâche ne compte plus pour les niveaux. Prix d’un niveau n (décision du 6 octobre 2026) : n permis, n × 80 Énergie et n × 60 Matériaux.
- L’effort paie : une quête longue et difficile rapporte beaucoup plus que plusieurs courtes et faciles. Le plafond quotidien et les bonus plafonnés ne changent pas.
- La semaine tenue (6 octobre 2026) : au 5e jour travaillé d’une semaine (lundi au dimanche), le village reçoit 12 Matériaux, une seule fois par semaine. C’est un bonus plafonné de retour régulier, qui ne s’obtient pas en gonflant des quêtes : un jour travaillé est un jour avec au moins une quête payée, et rien de plus ne rapporte après le 5e. Aucune série, aucun compteur de jours de suite ; une semaine manquée ne coûte rien. Le montant est une valeur de départ à ajuster.
- La visite du jour (10 octobre 2026, lot J ; bible, décisions 45 et 48) : dès la première ouverture du jour, les cultures poussent et les bâtiments producteurs (éolienne, scierie, poulailler, cabane à sucre) donnent leur part, une fois par jour et par bâtiment, sans quête. Aucune série : un jour sans ouvrir le jeu ne fait rien perdre et ne se rattrape pas. Les permis, la semaine tenue et la préparation des tempêtes restent aux jours travaillés, pour qu’ouvrir l’app ne rapporte pas autant que faire une quête. Mesure (simulation (J), `tasks/todo.md`) : chez un joueur très lent parti le 1er juillet, la part de l’Énergie et des Matériaux venue des quêtes est de 52 % s’il n’ouvre le jeu que les jours où il fait une quête, et de 32 % s’il l’ouvre chaque jour ; chez le joueur (g), 34 et 32 %. Alex a retenu cette règle le 10 octobre, après la première mesure.
- Une deuxième petite serre est permise, au rang Hameau (6 octobre 2026) : plus de Nourriture l’hiver, et un usage pour l’Énergie.
- Réglages : « Quête par défaut » (priorité, longueur, difficulté de départ d’une nouvelle quête), gardée avec la partie, donc la même sur tous les appareils. Le prénom, lui, reste sur l’appareil. L’agent familial (Hermes) n’est pas touché : il évalue ses quêtes lui-même.
- « Je m’y mets » est retiré : ni bouton, ni épingle, ni relevé du temps. Les valeurs d’une quête (priorité, longueur, difficulté) se figent à la première étape cochée ou 24 h après sa création.
- Sur la carte, quatre boutons : « Construire » (catalogue des bâtiments, prix et manques), « Quêtes » (montre ou cache le panneau), « Vue » (Rapprocher, Éloigner, Toute l’île) et « Réglages ». La carte se parcourt au clavier ; la carte en liste est retirée depuis décembre 2026. Toucher un quartier ouvre sa fiche.
- Quête créée puis terminée aussitôt (tranché par Alex le 8 octobre 2026) : rien ne la limite. Le jeu ne mesure pas le temps entre la création d’une quête et sa fin, et une quête notée après coup n’est pas une triche. Tricher ou non appartient au joueur : le but est de faire de vraies tâches et d’y mettre de vraies valeurs. En conséquence, la règle des 10 minutes (une quête finie aussitôt comptait comme « Déjà faite ») et le quota de « Déjà faite » (moitié prix après trois par jour) sont retirés. Le plafond quotidien reste le seul frein.
- Le jeu doit convenir aux visites de quelques secondes comme aux sessions stratégiques plus longues, sans obliger Alex à consacrer une durée quotidienne fixe.
- Le futurisme doit être réconcilié avec la ferme par un monde agro-futuriste cohérent, plus chaleureux et incarné. Éviter qu’une interface sci-fi sombre paraisse simplement posée par-dessus un jeu agricole.
- Le récit doit expliquer dès les premières minutes ce que le joueur gère, pourquoi le village est à relancer, quels sont les objectifs immédiats et à long terme, et comment les Habitants font progresser le village.
- La ferme doit devenir un véritable espace de jeu manipulable, inspiré de Township et Blocky Farm: carte visible, éléments cliquables, placement de bâtiments et décorations, parcelles développées progressivement et obstacles à contrer avec les ressources gagnées.
- L’application en ligne est protégée par un code d’accès unique, avec blocage temporaire après plusieurs mauvais codes (en production depuis le 5 octobre 2026).

## Evidence on Hand

- Application actuelle : `app/` (« La lisière rallumée »). L’application historique `index.html` n’est plus servie en ligne.
- Données réelles: `tasks.json`.
- Workflow et architecture de synchronisation: `TASKS_WORKFLOW.md` et `sync-tasks-remote.sh`.
- Endpoint d’écriture de l’application historique : `tasks-api.php` dans l’artefact de déploiement local. L’app actuelle écrit `tasks.json` par `app/api/api.php`.
- Univers, récit et économie : `docs/BIBLE-JEU.md`, validée par Alex le 5 octobre 2026. Contrat visuel et pictogrammes : `app/DESIGN.md`, `app/design/icons.svg`.

## Product Principles

1. Le jeu récompense le progrès réel, il ne remplace jamais la clarté de la tâche.
2. La prochaine action utile doit être identifiable en quelques secondes.
3. La récompense doit être proportionnelle à l’effort, à l’urgence et à la constance, sans encourager à gonfler artificiellement les tâches.
4. Les interactions fréquentes doivent rester rapides; les moments spectaculaires sont réservés aux accomplissements qui les méritent.
5. Toute évolution doit préserver les données et permettre d’ajouter de nouveaux systèmes de jeu sans réécrire le cœur de gestion des tâches.

## Accessibility & Inclusion

- Typographie lisible et cibles tactiles adaptées au mobile.
- Contrastes suffisants et information jamais transmise uniquement par la couleur.
- Navigation clavier et technologies d’assistance pour les fonctions essentielles.
- Animations réduites lorsque `prefers-reduced-motion` est actif.
- Aucun son automatique; tout son futur doit être explicitement activé et désactivable.
