"use strict";
/* Prépare app/ à partir du site du jeu : node tools/construire.js [RobGames-site.zip] */
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const R=path.join(__dirname,".."),OUT=path.join(R,"src/app"),TMP=path.join(R,"build/site");
const zip=path.resolve(process.argv[2]||path.join(R,"RobGames-site.zip"));
for(const d of [OUT,TMP]){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})}
execFileSync("unzip",["-qo",zip,"-d",TMP]);
let h=fs.readFileSync(path.join(TMP,"index.html"),"utf8");
const sub=(re,to,what)=>{if(!re.test(h))throw new Error("Introuvable dans le jeu : "+what);h=h.replace(re,()=>to)};
const F=path.join(R,"node_modules/@fontsource/bricolage-grotesque/files");let css="";
for(const w of [400,600,800])for(const s of ["latin","latin-ext"]){
  const n=`bricolage-grotesque-${s}-${w}-normal.woff2`;fs.copyFileSync(path.join(F,n),path.join(OUT,n));
  css+=`@font-face{font-family:"Bricolage Grotesque";font-weight:${w};src:url(${n}) format("woff2");unicode-range:${s==="latin"?"U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD":"U+0100-0130,U+0132-0151,U+0154-024F,U+1E00-1EFF"}}\n`;
}
sub(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/,`<style>${css}</style>`,"la police");
sub(/<link rel="manifest"[^>]*>\s*/,"","le manifeste du site");
/* ce dont pc.js a besoin */
for(const id of ["home","inst","sreset","salcopy","mpwn","mprgo","mpcreate","salgo","hist","hist-ok","mpcode","mperr","game","tgame","tbtns","ttargets","actbtn","tact","stOk","ready","tready","again","tagain","cp-next","end-again","pa-resume"])
  if(!h.includes(`id="${id}"`))throw new Error(`Le jeu n’a plus d’élément « ${id} » : adapter src/pc.js`);
for(const m of ["attaque","esquive","defense","special","recharge"])if(!h.includes(`data-m="${m}"`))throw new Error("Action introuvable : "+m);
h+=`\n<script src="pc.js"></script>\n`;
fs.writeFileSync(path.join(OUT,"index.html"),h);
fs.copyFileSync(path.join(R,"src/pc.js"),path.join(OUT,"pc.js"));
for(const n of ["icone-192.png","icone-512.png","favicon-32.png","favicon-48.png","apple-touch-icon.png"])fs.copyFileSync(path.join(TMP,n),path.join(OUT,n));
fs.copyFileSync(path.join(TMP,"icone-512.png"),path.join(R,"build/icon.png"));
console.log("Jeu prêt dans src/app");
