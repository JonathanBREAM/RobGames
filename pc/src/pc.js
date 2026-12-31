/* Rob'Games, ajouts de la version PC. Chargé après le jeu, sans modifier son code :
   si un élément du jeu change de nom, la construction (tools/construire.js) le signale. */
(()=>{
  "use strict";
  const PC=window.robPC,$=s=>document.querySelector(s);
  if(!PC)return;
  const seen=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";
  const add=(html,ref,where)=>{ref.insertAdjacentHTML(where,html);return where==="beforebegin"?ref.previousElementSibling:ref.nextElementSibling};

  /* ----- plein écran de la fenêtre : Échap reste au jeu ----- */
  let full=false;
  Object.defineProperty(document,"fullscreenElement",{configurable:true,get:()=>full?document.documentElement:null});
  Element.prototype.requestFullscreen=()=>{PC.full(true);return Promise.resolve()};
  document.exitFullscreen=()=>{PC.full(false);return Promise.resolve()};
  document.querySelectorAll('[data-act="fs"]').forEach(b=>{b.title="Plein écran (F11)"});
  const box=document.createElement("div");
  box.innerHTML='<h2 class="ct">Affichage</h2><button class="tog" id="pcfull" aria-pressed="false"></button>';
  $("#sreset").before(...box.childNodes);
  const showFull=on=>{full=on;const b=$("#pcfull");b.setAttribute("aria-pressed",on);b.textContent=on?"🖥️ Plein écran : activé (F11)":"🖥️ Plein écran : désactivé (F11)"};
  showFull(false);PC.isFull().then(showFull);PC.onFull(on=>{showFull(on);document.dispatchEvent(new Event("fullscreenchange"))});
  $("#pcfull").addEventListener("click",()=>PC.full(!full));

  /* ----- quitter ----- */
  add('<button class="mbtn" id="pcquit">Quitter</button>',$("#inst"),"beforebegin").addEventListener("click",()=>PC.quit());

  /* ----- presse-papiers : les boutons du jeu passent par la fenêtre ----- */
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:t=>{PC.copy(String(t));return Promise.resolve()}}});
  /* coller une invitation entière dans la case du code */
  $("#mpcode").addEventListener("paste",e=>{
    const t=e.clipboardData.getData("text"),m=/#partie=([A-Za-z]{4})\b/.exec(t)||/\bcode ([A-Z]{4})\b/.exec(t);
    if(m){e.preventDefault();e.target.value=m[1].toUpperCase()}
  });
  /* il n'y a pas de page à recharger ici */
  [["#mperr"," Installez tous les deux la dernière version."],["#mpwn"," Installez tous les deux la dernière version."]].forEach(([q,t])=>{const p=$(q);
    new MutationObserver(()=>{if(p.textContent.includes(" Rechargez la page tous les deux."))p.textContent=p.textContent.replace(" Rechargez la page tous les deux.",t)}).observe(p,{childList:true,characterData:true,subtree:true})});

  /* ----- clavier ----- */
  const KEYS={a:"attaque",e:"esquive",d:"defense",s:"special",r:"recharge"},ORDER=Object.values(KEYS);
  const css=document.createElement("style");
  css.textContent=`.tiphint{display:none!important}`;
  document.head.append(css);
  Object.entries(KEYS).forEach(([k,m])=>document.querySelectorAll(`#game .btns [data-m="${m}"],#tbtns [data-m="${m}"]`).forEach(b=>{b.dataset.pck=k.toUpperCase()}));
  /* badge en CSS : le jeu peut réécrire le texte des boutons sans l'effacer */
  css.textContent+=`#ttargets{counter-reset:c}#ttargets .tgt{counter-increment:c}#ttargets .tgt::before{content:counter(c)}[data-pck]::before{content:attr(data-pck)}[data-pck]::before,#ttargets .tgt::before{display:inline-block;min-width:1.5em;margin-right:7px;padding:0 .3em;border:1.5px solid currentColor;border-radius:5px;font-size:.72em;line-height:1.45;text-align:center;vertical-align:.12em}`;

  const top=()=>[...document.querySelectorAll(".overlay")].filter(seen).pop()||null;
  const PRIMARY=["#stOk","#hist-ok","#ru-ok","#sp-ok","#cp-next","#end-again","#pa-resume","#ready","#tready","#cback","#again","#tagain","#actbtn","#tact","#mprgo","#mpcreate","#salgo"];
  const items=()=>[...(top()||document).querySelectorAll("button,input,[tabindex='0']")].filter(e=>!e.disabled&&seen(e));
  function move(dx,dy){
    const l=items(),cur=l.includes(document.activeElement)?document.activeElement:null;if(!l.length)return;
    if(!cur){(l.find(e=>PRIMARY.includes("#"+e.id))||l.find(e=>e.matches(".mbtn,.go,.rob"))||l[0]).focus();return}
    const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;let best=null,bs=1e9;
    l.forEach(e=>{if(e===cur)return;const r=e.getBoundingClientRect(),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy;
      /* distance dans le sens de la flèche, et écart de côté compté double */
      const f=dx?dx*x:dy*y,gap=dx?Math.max(0,Math.abs(y)-(c.height+r.height)/2+2):Math.max(0,Math.abs(x)-(c.width+r.width)/2+2);
      if(f<4||dx&&gap>c.height)return;const s=f+2*gap+.2*Math.abs(dx?y:x);if(s<bs){bs=s;best=e}});
    if(best){best.focus();best.scrollIntoView({block:"nearest"})}
  }
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const el=document.activeElement,txt=el&&el.matches("input:not([type=range])"),range=el&&el.matches("input[type=range]");
    const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(arrow){if((txt||range)&&arrow[0])return;e.preventDefault();
      if(arrow[1]&&seen($("#hist")))$("#hist .fiche").scrollBy(0,arrow[1]*90);else move(...arrow);return}
    if(txt||e.repeat)return;
    const ov=top(),tg=$("#ttargets");
    if(e.key==="Escape"&&!ov&&seen(tg)){const c=tg.querySelector(".tcancel");if(c){e.preventDefault();e.stopImmediatePropagation();c.click()}return}
    if((e.key==="Enter"||e.key===" ")&&(!el||el===document.body||!seen(el))){
      const b=PRIMARY.map($).find(b=>seen(b)&&!b.disabled&&(!ov||ov.contains(b)));if(b){e.preventDefault();b.click()}return}
    if(ov)return;
    const d=/^(?:Digit|Numpad)([1-5])$/.exec(e.code),n=d?+d[1]-1:-1;
    if(seen(tg)){if(n>=0){const b=tg.querySelectorAll(".tgt")[n];if(b){e.preventDefault();b.click()}}return}
    const m=n>=0?ORDER[n]:KEYS[e.key.toLowerCase()];if(!m)return;
    const g=!$("#game").hidden?["#game .btns","#actbtn"]:!$("#tgame").hidden?["#tbtns","#tact"]:null;
    if(!g||!seen($(g[1])))return;
    const b=$(`${g[0]} [data-m="${m}"]`);if(b&&!b.disabled){e.preventDefault();b.click()}
  },true);
})();
