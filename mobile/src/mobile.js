/* Rob'Games, ajouts des apps Android et iPhone. Chargé après le jeu, sans modifier son code :
   si un élément du jeu change de nom, tools/construire.js le signale. */
(()=>{
  "use strict";
  const SITE="https://jonathanbream.github.io/RobGames/";
  const {registerPlugin}=capacitorExports,App=registerPlugin("App"),Clip=registerPlugin("Clipboard"),Share=registerPlugin("Share");
  const $=s=>document.querySelector(s),seen=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";

  /* l'app est déjà installée et en plein écran */
  const css=document.createElement("style");
  css.textContent='#inst,[data-act="fs"]{display:none!important}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}body{overscroll-behavior:none;-webkit-tap-highlight-color:transparent}'+
    /* l'encoche est déjà comptée dans la marge de la page : sans ça, le bas du menu dépasse */
    'main{min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))!important}';
  document.head.append(css);

  /* le lien d'invitation mène au site : l'adresse interne de l'app ne marche pas chez un ami */
  const link=t=>{const s=String(t),here=location.href.split("#")[0];return s.startsWith(here+"#partie=")?SITE+s.slice(here.length):s};
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:t=>Clip.write({string:link(t)})}});
  /* fermer la feuille de partage n'est pas une erreur : le jeu attend une AbortError */
  Object.defineProperty(navigator,"share",{configurable:true,value:async o=>{
    try{await Share.share({title:o.title,text:o.text,url:link(o.url)})}
    catch(e){throw /cancel/i.test(e&&e.message||"")?new DOMException("","AbortError"):e}}});
  /* coller une invitation entière dans la case du code */
  $("#mpcode").addEventListener("paste",e=>{
    const t=e.clipboardData.getData("text"),m=/#partie=([A-Za-z]{4})\b/.exec(t)||/\bcode ([A-Z]{4})\b/.exec(t);
    if(m){e.preventDefault();e.target.value=m[1].toUpperCase()}
  });
  /* il n'y a pas de page à recharger ici */
  ["#mperr","#mpwn"].forEach(q=>{const p=$(q);
    new MutationObserver(()=>{if(p.textContent.includes(" Rechargez la page tous les deux."))p.textContent=p.textContent.replace(" Rechargez la page tous les deux."," Installez tous les deux la dernière version.")}).observe(p,{childList:true,characterData:true,subtree:true})});

  /* ----- bouton retour d'Android ----- */
  const esc=()=>document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
  App.addListener("backButton",()=>{
    const el=document.activeElement;if(el&&el.matches("input"))el.blur();
    if(seen($("#endpop")))return $("#end-home").click();
    if([...document.querySelectorAll(".overlay")].some(seen)||seen($("#story")))return esc();
    const c=$("#ttargets .tcancel");if(seen(c))return c.click();
    if(!$("#game").hidden||!$("#tgame").hidden)return esc(); /* ferme le menu d'actions, ou ouvre la pause */
    const b=[...document.querySelectorAll("[data-back],#mpwx,#salquit")].find(seen);
    if(b)return b.click();
    App.minimizeApp();
  });
})();
