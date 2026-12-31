# Rob'Games, apps Android et iPhone

Une app Capacitor qui contient le jeu de `../site`. Le jeu n'est pas modifié ici : `tools/construire.js` y ajoute la police et `src/mobile.js` (bouton retour, partage des invitations).

- **Android :** 8.0 ou plus, avec Android System WebView à jour.
- **iPhone et iPad :** iOS 16 ou plus.

## Refaire les apps après un changement du jeu
1. Augmenter `versionCode` et `versionName` dans `android/app/build.gradle`, `CURRENT_PROJECT_VERSION` et `MARKETING_VERSION` dans `ios/App/App.xcodeproj/project.pbxproj`.
2. Envoyer sur GitHub : le workflow « App mobile » construit les deux apps, les ouvre dans un téléphone virtuel et range les fichiers et les captures dans les branches `construit-android`, `construit-iphone` et `essai-iphone`.
3. Signer l'APK avec la clé de Rob'Games, puis le copier dans `telechargement/RobGames.apk`. La clé n'est pas dans ce dépôt, et une autre clé empêcherait la mise à jour des apps déjà installées.
4. Copier l'IPA dans `telechargement/`.

Le multi exige la même version du jeu des deux côtés : refaire les apps à chaque mise à jour du site.

## Construire sur son ordinateur
Node 24 ou plus, puis dans ce dossier : `npm ci` et `npm run sync`.
- **Android :** ouvrir `android/` dans Android Studio.
- **iPhone :** ouvrir `ios/App/App.xcodeproj` dans Xcode 27 sur un Mac, choisir son équipe dans « Signing & Capabilities », brancher l'iPhone et lancer.

## Réglages
Ne pas changer `com.robgames.mobile` : la progression des joueurs serait perdue.
