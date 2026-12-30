# Vingt sur Vingt

Quiz de culture générale, en solo ou jusqu'à 100 joueurs en ligne. 10 niveaux, 18 catégories au choix, 20 questions par manche ; le meilleur score gagne. Choix multiples ou réponses à écrire, parties ouvertes ou fermées, comptes avec photo, statistiques et amis.

Chaque réponse est suivie d'une courte explication. Le mode entraînement, sans chronomètre ni points, explique en détail la bonne réponse et les autres.

Une question vaut de 0 à 100 points. Une erreur vaut 0. Une bonne réponse vaut 100 à l'instant où la question s'affiche, puis perd environ 6 points par seconde (question de 20 secondes), jusqu'à 10 à la fin du temps.

Le mini-bac se joue de deux à dix : une lettre, de trois à douze thèmes choisis par l'hôte (les neuf catégories classiques et 54 thèmes à phrase libre, dans `public/minibac-regles.js`), et le premier qui remplit tout arrête la manche. Une réponse juste vaut 2 points si elle est unique, 1 si un autre joueur a la même, 0 si elle est fausse. Les mots clairement hors sujet sont refusés d'office (`outils/minibac-tri.txt`). Toute autre réponse compte, sauf si plus de la moitié des autres joueurs la contestent.

Les énigmes ont trois niveaux : devinettes (10 par manche), pièges (8) et expert (5). On y joue seul ou à plusieurs, avec un indice. On donne une seule réponse par énigme et la correction n'arrive qu'aux résultats, sauf en entraînement, où l'on sait tout de suite et où l'on peut réessayer. Près de 1 200 énigmes sont écrites, et celles déjà vues sur l'appareil ne reviennent pas tant qu'il en reste d'inédites. Aux niveaux pièges et expert, une partie est fabriquée par le programme, qui prend le relais quand le stock est épuisé.

Les mots fléchés se jouent seul, en trois forces et deux autres formats (14 × 9 et une géante de 100 × 50), avec deux lettres à dévoiler au plus et une grille du jour. La partie en cours est gardée dans le navigateur.

Le défi du jour propose à tous les comptes les mêmes vingt questions, une seule fois. Il est corrigé et chronométré par le serveur, et ses points font le classement de la semaine (du lundi au dimanche, heure de Paris) et les ligues (total sur trente jours). Les autres manches se corrigent dans le navigateur : elles comptent pour la série de jours, la récompense et les face à face entre amis, jamais pour le classement.

## Lancer

```bash
npm install
```

```bash
npm start
```

Puis ouvrir http://localhost:3000. La variable `PORT` change le port. `npm run dev` lance le site avec une base de comptes temporaire, effacée à l'arrêt.

## Mettre en ligne

N'importe quel hébergeur Node.js acceptant les WebSockets convient. Installation : `npm install`. Démarrage : `npm start`. Une seule instance : les salles sont gardées en mémoire.

Sur Render : New, puis Blueprint, et choisir ce dépôt. `render.yaml` contient déjà les réglages (offre gratuite).

## Comptes

Les comptes demandent une base PostgreSQL. Donner son adresse dans la variable d'environnement `DATABASE_URL`, jamais dans le dépôt. Les tables se créent toutes seules. Sans cette variable, le jeu fonctionne mais les comptes sont désactivés.

Aucune adresse e-mail n'est demandée : un mot de passe oublié ne peut pas être récupéré. Les mots de passe sont hachés (scrypt). La photo de profil, réduite à 256 pixels dans le navigateur, est visible par les autres joueurs.

Police : Figtree, licence SIL Open Font (`LICENCE-POLICE-FIGTREE.txt`).

## Questions

Le serveur fabrique les manches et envoie seulement vingt questions à la fois. Il évite celles que le joueur a déjà vues.

- `questions/faits.js`, `faits2.js` : la base de faits écrite pour le jeu. Pour ajouter des questions, ajouter `clé=réponse` sur la ligne du bon niveau, puis sa note dans `questions/notes1.js` à `notes4.js`.
- `banque/` : environ 36 000 fiches tirées de bases libres (voir `SOURCES.md`). Dossier produit par `outils/construire.py`, à ne pas modifier à la main. `questions/banque.js` en fait des questions.
- `questions/logique.js`, `questions/maths.js` : énigmes et calculs créés à la volée, avec leur explication et parfois un dessin.
- `questions/moteur.js` : assemble une manche. `questions/explications.js` : compose les explications.

## Autres fichiers

- `questions/enigmes.js` : premières énigmes, choix d'une manche et générateurs d'énigmes logiques. `questions/enigmes/textes.js` et `mots.js` : la suite des énigmes, à compléter ici.
- `public/fleches.js` et `grilles/fleches.json` : mots fléchés. Les grilles sont construites par `outils/fleches-dico.py` (définitions), `outils/fleches.cpp` et `outils/fleches-geante.cpp` (remplissage) et `outils/fleches.py` (assemblage).
- `minibac.js`, `public/minibac.js` et `public/minibac-regles.js` : mini-bac, arbitré par le serveur. Les mots reconnus sont dans `banque/minibac/`, construits par `outils/minibac.py`.
- `saison.js` : défi du jour, classement, ligues, série de jours, récompenses et face à face.
- `public/regles.js` : catégories, correction et points, communs au navigateur et au serveur.
- `public/figures.js` : trace les énigmes dessinées. `public/emblemes.js` : icône et couleur de chaque catégorie.
- `public/reseau.js` : connexion entre joueurs. `public/app.js` : écrans et déroulement.
- `server.js` : sert les fichiers et les questions, relaie les joueurs. `comptes.js` : comptes, photos, amis, statistiques.

`npm test` vérifie la base, les manches, les explications, les comptes et une salle de cent joueurs. `test/navigateur.js` joue de vraies parties dans un navigateur (Playwright requis).

Pendant une manche, la correction se fait dans le navigateur : parfait entre amis, mais à déplacer côté serveur pour un classement public ou des lots.
