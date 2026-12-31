"use strict";
/* Prépare www/ à partir de ../site : le jeu, plus ce qu'il faut pour vivre dans une app. */
const fs=require("fs"),path=require("path");
const R=path.join(__dirname,".."),SITE=path.join(R,"../site"),OUT=path.join(R,"www");
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
let h=fs.readFileSync(path.join(SITE,"index.html"),"utf8");
const sub=(re,to,what)=>{if(!re.test(h))throw new Error("Introuvable dans le jeu : "+what);h=h.replace(re,()=>to)};
/* la police est dans l'app, pour jouer sans réseau */
const F=path.join(R,"node_modules/@fontsource/bricolage-grotesque/files");let css="";
for(const w of [400,600,800])for(const s of ["latin","latin-ext"]){
  const n=`bricolage-grotesque-${s}-${w}-normal.woff2`;fs.copyFileSync(path.join(F,n),path.join(OUT,n));
  css+=`@font-face{font-family:"Bricolage Grotesque";font-weight:${w};src:url(${n}) format("woff2");unicode-range:${s==="latin"?"U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD":"U+0100-0130,U+0132-0151,U+0154-024F,U+1E00-1EFF"}}\n`;
}
sub(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/,`<style>${css}</style>`,"la police");
sub(/<link rel="manifest"[^>]*>\s*/,"","le manifeste du site");
sub(/if\("serviceWorker"in navigator&&isSecureContext\)/,"if(false)","le service worker");
/* sur iPhone, la page de l'app a pour adresse capacitor://localhost */
sub(/\/\^https\?:\$\/\.test\(location\.protocol\)/,"/^(https?|capacitor):$/.test(location.protocol)","le lien d’invitation");
/* ce dont src/mobile.js a besoin */
for(const id of ["home","inst","story","game","tgame","ttargets","endpop","end-home","mpcode","mpwx","salquit","salinv","mperr","mpwn"])
  if(!h.includes(`id="${id}"`))throw new Error(`Le jeu n’a plus d’élément « ${id} » : adapter src/mobile.js`);
for(const t of ['e.key!=="Escape"','data-back="home"','data-act="fs"','" Rechargez la page tous les deux."'.slice(1,-1)])
  if(!h.includes(t))throw new Error(`Le jeu n’a plus « ${t} » : adapter src/mobile.js`);
h+=`\n<script src="capacitor.js"></script>\n<script src="mobile.js"></script>\n`;
fs.writeFileSync(path.join(OUT,"index.html"),h);
fs.copyFileSync(path.join(R,"src/mobile.js"),path.join(OUT,"mobile.js"));
fs.copyFileSync(path.join(R,"node_modules/@capacitor/core/dist/capacitor.js"),path.join(OUT,"capacitor.js"));
for(const n of ["favicon-32.png","favicon-48.png","apple-touch-icon.png"])fs.copyFileSync(path.join(SITE,n),path.join(OUT,n));
console.log("Jeu prêt dans www");
