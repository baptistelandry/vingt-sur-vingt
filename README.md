# Vingt sur Vingt

Quiz de culture générale, solo ou de 2 à 4 joueurs en ligne. 10 niveaux, 18 catégories au choix, 20 questions par manche ; le meilleur score gagne. Choix multiples ou réponses à écrire, parties ouvertes ou fermées, comptes avec statistiques et amis.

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

Aucune adresse e-mail n'est demandée : un mot de passe oublié ne peut pas être récupéré. Les mots de passe sont hachés (scrypt).

## Fichiers

- `public/faits.js` et `public/faits2.js` : la base de faits. Pour ajouter des questions, ajouter `clé=réponse` sur la ligne du bon niveau.
- `public/moteur.js` : fabrique une manche, corrige les réponses et compte les points.
- `public/emblemes.js` : icône et couleur de chaque catégorie.
- `public/reseau.js` : connexion entre joueurs. `public/app.js` : écrans et déroulement.
- `server.js` : sert les fichiers et relaie les joueurs. `comptes.js` : comptes, amis, statistiques.

`npm test` vérifie la base, les manches et les comptes. `test/navigateur.js` joue de vraies parties dans un navigateur (Playwright requis).

Pendant une manche, la correction se fait dans le navigateur : parfait entre amis, mais à déplacer côté serveur pour un classement public ou des lots.
