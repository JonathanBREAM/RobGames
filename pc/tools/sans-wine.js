/* Construire l'installateur Windows depuis Linux sans Wine : electron-builder sait extraire
   le désinstallateur lui-même, mais ne l'active que sur certains macOS. On force cette voie. */
if(process.platform==="linux")require("app-builder-lib/out/util/macosVersion").isMacOsCatalina=()=>true;
