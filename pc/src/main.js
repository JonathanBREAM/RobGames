"use strict";
/* Rob'Games, version PC : une fenêtre qui affiche le jeu rangé dans app/. */
const {app,BrowserWindow,Menu,clipboard,ipcMain,net,protocol,screen,session,shell}=require("electron");
const fs=require("fs"),path=require("path");
const APP=path.join(__dirname,"app"),HOME="app://robgames/index.html";
const TYPES={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".woff2":"font/woff2"};
/* le jeu ne charge rien d'internet, sauf les relais du multijoueur (wss) */
const CSP="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob: wss:; object-src 'none'; base-uri 'none'; form-action 'none'";

app.setAppUserModelId("com.robgames.pc");
app.commandLine.appendSwitch("autoplay-policy","no-user-gesture-required");
app.commandLine.appendSwitch("disable-component-update");
/* l'origine fixe app://robgames garde la progression d'une version à l'autre : ne pas la changer */
protocol.registerSchemesAsPrivileged([{scheme:"app",privileges:{standard:true,secure:true,supportFetchAPI:true}}]);

let win=null;
const STATE=()=>path.join(app.getPath("userData"),"fenetre.json");
function readState(){
  const s={width:1280,height:800,max:false,full:false};
  try{const o=JSON.parse(fs.readFileSync(STATE(),"utf8"));
    for(const k of ["x","y","width","height"])if(Number.isInteger(o[k]))s[k]=o[k];
    s.max=!!o.max;s.full=!!o.full;
  }catch(e){}
  /* écran débranché depuis la dernière fois : on revient au centre */
  if(!("x"in s&&"y"in s)||!screen.getAllDisplays().some(d=>{const w=d.workArea;return s.x<w.x+w.width-80&&s.x+s.width>w.x+80&&s.y>=w.y-10&&s.y<w.y+w.height-60})){delete s.x;delete s.y}
  const a=screen.getPrimaryDisplay().workAreaSize;
  if(!("x"in s)){s.width=Math.min(s.width,a.width);s.height=Math.min(s.height,a.height)}
  return s;
}
function saveState(){
  try{fs.writeFileSync(STATE(),JSON.stringify({...win.getNormalBounds(),max:win.isMaximized(),full:win.isFullScreen()}))}catch(e){}
}
/* le jeu est dessiné pour environ 800 px de haut : on agrandit sur les grands écrans */
function fit(){
  const [w,h]=win.getContentSize();
  win.webContents.setZoomFactor(Math.min(3,Math.max(1,Math.min(w/1280,h/800))));
}
function create(){
  const s=readState();
  win=new BrowserWindow({x:s.x,y:s.y,width:s.width,height:s.height,minWidth:640,minHeight:480,show:false,
    title:"Rob’Games",backgroundColor:"#0f1533",icon:path.join(APP,"icone-512.png"),
    webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,sandbox:true,nodeIntegration:false,
      backgroundThrottling:false, /* le multi doit continuer quand la fenêtre est réduite */
      spellcheck:false,devTools:!app.isPackaged}});
  if(s.max)win.maximize();
  if(s.full)win.setFullScreen(true);
  const wc=win.webContents;
  const show=()=>{if(win&&!win.isVisible()){fit();win.show()}};
  win.once("ready-to-show",show);setTimeout(show,5000); /* au cas où l'événement ne vient pas */
  win.on("resize",fit);wc.on("did-finish-load",fit);
  win.on("close",saveState);win.on("closed",()=>{win=null});
  win.on("minimize",()=>wc.setAudioMuted(true));win.on("restore",()=>wc.setAudioMuted(false));
  const full=()=>wc.send("full",win.isFullScreen());
  win.on("enter-full-screen",full);win.on("leave-full-screen",full);
  wc.on("before-input-event",(e,i)=>{
    if(i.type!=="keyDown"||i.isAutoRepeat)return;
    if(i.key==="F11"||i.key==="Enter"&&i.alt){e.preventDefault();win.setFullScreen(!win.isFullScreen())}
  });
  /* rien ne s'ouvre dans la fenêtre du jeu ; un lien web part dans le navigateur */
  wc.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:"deny"}});
  wc.on("will-navigate",(e,url)=>{if(url.split("#")[0]!==HOME)e.preventDefault()});
  win.loadURL(HOME);
}
const mine=e=>win&&e.sender===win.webContents;
ipcMain.on("full",(e,on)=>{if(mine(e))win.setFullScreen(!!on)});
ipcMain.on("quit",e=>{if(mine(e))win.close()});
ipcMain.on("copy",(e,t)=>{if(mine(e)&&typeof t==="string"&&t.length<500)clipboard.writeText(t)});
ipcMain.handle("isfull",e=>mine(e)&&win.isFullScreen());

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on("second-instance",()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.on("window-all-closed",()=>app.quit());
  app.whenReady().then(()=>{
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(false));
    protocol.handle("app",async q=>{
      const u=new URL(q.url),f=path.normalize(path.join(APP,decodeURIComponent(u.pathname))),t=TYPES[path.extname(f)];
      if(u.host!=="robgames"||!f.startsWith(APP+path.sep)||!t)return new Response("",{status:404});
      try{return new Response(await fs.promises.readFile(f),{headers:{"content-type":t,"content-security-policy":CSP}})}
      catch(e){return new Response("",{status:404})}
    });
    create();
  });
}
