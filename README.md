# Vingt sur Vingt

Quiz de culture générale, solo ou de 2 à 4 joueurs en ligne. 10 niveaux, 18 domaines, 20 questions par manche ; le meilleur score gagne.

## Lancer

```bash
npm install
```

```bash
npm start
```

Puis ouvrir http://localhost:3000. La variable `PORT` change le port.

## Mettre en ligne

N'importe quel hébergeur Node.js acceptant les WebSockets convient. Installation : `npm install`. Démarrage : `npm start`. Une seule instance : les salles sont gardées en mémoire.

Sur Render : New, puis Blueprint, et choisir ce dépôt. `render.yaml` contient déjà les réglages (offre gratuite).

## Fichiers

- `public/faits.js` : la base de faits. Pour ajouter des questions, ajouter `clé=réponse` sur la ligne du bon niveau.
- `public/moteur.js` : fabrique une manche à partir d'une graine et d'un niveau.
- `public/reseau.js` : connexion entre joueurs. `public/app.js` : écrans et déroulement.
- `server.js` : sert les fichiers et relaie les joueurs.

`npm test` vérifie la base et 3 000 manches générées.

Les réponses sont calculées dans le navigateur : parfait entre amis, mais à déplacer côté serveur pour un classement public ou des lots.
