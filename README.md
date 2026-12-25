# Vingt sur Vingt

Quiz de culture générale, en solo ou jusqu'à 100 joueurs en ligne. 10 niveaux, 18 catégories au choix, 20 questions par manche ; le meilleur score gagne. Choix multiples ou réponses à écrire, parties ouvertes ou fermées, comptes avec photo, statistiques et amis.

Chaque réponse est suivie d'une courte explication. Le mode entraînement, sans chronomètre ni points, explique en détail la bonne réponse et les autres.

Une question vaut de 0 à 100 points. Une erreur vaut 0. Une bonne réponse vaut 100 pendant le temps de lecture, puis baisse jusqu'à 40 à la dernière seconde.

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

## Fichiers

- `public/faits.js` et `public/faits2.js` : la base de faits. Pour ajouter des questions, ajouter `clé=réponse` sur la ligne du bon niveau.
- `public/moteur.js` : fabrique une manche, corrige les réponses et compte les points.
- `public/notes1.js` à `notes4.js` : le détail affiché pour chaque fait. Tout nouveau fait doit avoir sa note, `npm test` le vérifie.
- `public/explications.js` : compose les explications, calculs et logique compris.
- `public/emblemes.js` : icône et couleur de chaque catégorie.
- `public/reseau.js` : connexion entre joueurs. `public/app.js` : écrans et déroulement.
- `server.js` : sert les fichiers et relaie les joueurs. `comptes.js` : comptes, photos, amis, statistiques.

`npm test` vérifie la base, les manches, les explications, les comptes et une salle de cent joueurs. `test/navigateur.js` joue de vraies parties dans un navigateur (Playwright requis).

Pendant une manche, la correction se fait dans le navigateur : parfait entre amis, mais à déplacer côté serveur pour un classement public ou des lots.
