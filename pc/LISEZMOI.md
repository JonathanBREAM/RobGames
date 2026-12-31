# Rob'Games, version PC

Une fenêtre Electron qui affiche le jeu du site, avec le clavier, le plein écran et un bouton Quitter en plus.
Le code du jeu n'est pas modifié ici : il vient de `jeu/RobGames-site.zip`.

## Refaire la version PC après un changement du jeu
1. Copier ce dossier hors du dossier partagé, avec le dernier `RobGames-site.zip` à l'intérieur.
2. Augmenter `version` dans `package.json`.
3. `npm install`, puis `npm run windows` (Node 22 ou plus, `unzip`). Les fichiers sortent dans `dist/`.

La construction s'arrête avec un message clair si le jeu n'a plus un élément dont `src/pc.js` a besoin.
Le multi exige la même version du jeu des deux côtés : refaire la version PC à chaque mise à jour du site.

## Réglages
- Ne pas changer `app://robgames` dans `src/main.js` ni `name` dans `package.json` : la progression des joueurs serait perdue.
- `tools/sans-wine.js` permet de construire l'installateur Windows depuis Linux sans Wine.

## Version légère (environ 5 Mo)
Le dossier `leger/` fait un seul `RobGames.exe` avec Wails (Go) et WebView2, le moteur web déjà présent dans Windows 10 et 11.
Après `npm run jeu`, lancer `bash leger/construire.sh` : le zip sort dans `dist/RobGames-leger.zip`.
Sa progression est à part, dans `%LOCALAPPDATA%\RobGames\donnees`.
