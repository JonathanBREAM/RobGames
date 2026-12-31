# Rob'Games

Jeu de combat de robots au tour par tour : campagne, combats locaux et multijoueur à 2 ou 4.

## Jouer
- **Navigateur :** télécharger `RobGames.html` et l'ouvrir.
- **Windows 10 et 11 :** télécharger `telechargement/RobGames-leger.zip`, l'extraire, puis lancer `RobGames.exe`.

## Contenu
- `RobGames.html` : le jeu complet en un seul fichier
- `site/` : la version à mettre en ligne, installable sur téléphone
- `pc/` : le code de la version Windows
- `decors/` et `maquettes/` : les images de travail

## Refaire la version Windows
Il faut Node 22 ou plus, `zip` et `unzip`.

```
(cd site && zip -r ../pc/RobGames-site.zip .)
cd pc
npm install
npm run windows
```

Les fichiers sortent dans `pc/dist/`. Le détail est dans `pc/LISEZMOI.md`.
