# Julien Zheng — Data & AI Governance

Ouvrir index.html dans un navigateur. Le site fonctionne sans installation, sans compilation et sans connexion Internet. Pour le partager, extraire l’archive entière en conservant le dossier assets.

## Modifier le contenu

- index.html et en.html contiennent les versions française et anglaise. Modifier les deux pages, y compris les informations reprises dans la fenêtre recruteur en fin de page.
- parcours.js contient les chapitres et les précisions des quatre thèmes interactifs. Les textes français précèdent les textes anglais. Les images d’un chapitre peuvent être ajoutées dans son tableau images avec des chemins comme assets/chine.webp.
- script.js gère la carte, le menu, les dialogues, la langue, la progression et le bouton de copie. Les repères du globe correspondent aux chapitres Paris, Lisbonne et Chine. Si le nombre de chapitres change, adapter les boutons de la chronologie et les repères dans les deux pages.
- style.css définit les couleurs, polices locales, adaptations mobiles et animations.
- assets/documents/cv-en.pdf est le CV fourni. Le remplacer sous le même nom actualise tous les boutons. 
- Les icônes proviennent de Lucide, les polices de Fontsource et les contours du globe de Natural Earth via World Atlas. Les licences des polices et des icônes se trouvent dans assets.

## Publication

Déposer le dossier sur un hébergement statique. Sur Vercel, choisir Other, sans commande de compilation, avec le dossier contenant index.html comme racine. Avant publication, valider le CV et les coordonnées qui seront publics, puis renseigner l’URL complète de l’image de partage dans og:image sur les deux pages. Les liens LinkedIn et GitHub et la version française du CV restent à fournir. Aucun service externe ne collecte les messages. Le contact utilise mailto.
Le fichier globe.js dessine les trois silhouettes sur un canvas. Survoler un lieu, le sélectionner au clavier ou utiliser le bouton sous le globe pour passer au dessin suivant. Échap rétablit le globe lorsque le clavier est dans cette zone.
## Le vol

Les huit escales suivent le défilement natif dans les deux sens. Les liens #chapter-1 à #chapter-8 permettent de cibler une escale. flight.js déplace le paysage, oriente le jet et synchronise la barre des escales. Le tracé et le relief généré sont illustratifs. Le mode de réduction des animations affiche une position fixe par escale. Les styles du vol sont dans edition.css, le dessin SVG de l’avion dans les deux pages HTML. Les liens du globe et les chiffres du profil mènent aux escales correspondantes.

## Démonstrations dans de nouveaux onglets

Le dossier demos doit rester à côté de index.html et en.html. Les démos fonctionnent localement sans base SQL, compte, service externe ni installation.

- Job Boarding reprend la palette et les fonctions de recherche de https://github.com/Juzh-tech/Job-board (dd08258). offers.js contient 78 annonces publiées extraites de sql/seed.sql, réparties entre France, Espagne et Royaume-Uni. Seuls les champs publics utiles à la recherche ont été repris. Le parcours de candidature et les espaces privés ne sont pas inclus.
- TripTrap est une adaptation JavaScript du premier niveau de https://github.com/Juzh-tech/2D-Trap-Game (255f44f). Elle reprend la carte de Tahiti, les graphismes et les paramètres de déplacement et de gravité du projet. Les pièges sont simplifiés, les étoiles restent sur place et les noix de coco tombent à l’approche du personnage. Le jeu Java complet avec ses huit niveaux reste accessible sur GitHub.
- Les démos ouvrent leur interface anglaise avec le paramètre ?lang=en. Les descriptions des offres restent dans la langue du marché sélectionné.

## Versions intégrales

TripTrap.zip contient la distribution Gradle du commit 255f44f avec ses ressources et un lanceur Windows. Extraire entièrement puis lancer TripTrap.bat avec Java 21. Job Boarding nécessite Next.js et MySQL, voir Installation sur sa fiche. Le serveur local du portfolio détecte la disponibilité de Job Boarding sur le port 3191. GitHub Pages sert uniquement les fichiers statiques.
