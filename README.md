# Rob'Games

Jeu de combat de robots au tour par tour : campagne, combats locaux et multijoueur à 2 ou 4.

## Jouer
- **En ligne :** https://jonathanbream.github.io/RobGames/
- **Hors ligne :** télécharger `RobGames.html` et l'ouvrir dans un navigateur.
- **Windows 10 et 11 :** télécharger `telechargement/RobGames-leger.zip`, l'extraire, puis lancer `RobGames.exe`.
- **Android 8 ou plus :** ouvrir [RobGames.apk](https://github.com/JonathanBREAM/RobGames/raw/main/telechargement/RobGames.apk) sur le téléphone, puis accepter l'installation.
- **iPhone, sans installation :** ouvrir le jeu en ligne dans Safari, toucher Partager, puis « Sur l'écran d'accueil ».
- **iPhone, l'app :** `telechargement/RobGames-iPhone-non-signe.ipa` doit être signé avec un compte Apple avant de s'installer. Voir `mobile/LISEZMOI.md`.

### Si Windows affiche un avertissement
Le jeu n'est pas signé, donc Windows peut afficher « Windows a protégé votre ordinateur » au premier lancement.
- **Pour l'éviter :** avant d'extraire le zip, clic droit dessus, « Propriétés », cocher « Débloquer », puis « OK ».
- **S'il s'affiche quand même :** cliquer sur « Informations complémentaires », puis « Exécuter quand même ».

## Contenu
- `RobGames.html` : le jeu complet en un seul fichier
- `site/` : la version à mettre en ligne, installable sur téléphone
- `pc/` : le code de la version Windows
- `mobile/` : le code des apps Android et iPhone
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

## Mettre à jour le jeu en ligne
La branche `gh-pages` contient ce que GitHub Pages affiche. Après un changement dans `site/` :

```
git subtree push --prefix site origin gh-pages
```
