/* Version légère : relie pc.js aux fonctions de la fenêtre */
(()=>{
  const R=window.runtime;if(!R)return;const L=[];let last=null;
  const tell=async()=>{const on=await R.WindowIsFullscreen();if(on!==last){last=on;L.forEach(f=>f(on))}};
  const full=on=>{on?R.WindowFullscreen():R.WindowUnfullscreen();setTimeout(tell,150);setTimeout(tell,700)};
  window.robPC={full,isFull:()=>R.WindowIsFullscreen(),onFull:f=>L.push(f),quit:()=>R.Quit(),copy:t=>R.ClipboardSetText(String(t))};
  addEventListener("keydown",async e=>{if(e.repeat)return;if(e.key==="F11"||e.key==="Enter"&&e.altKey){e.preventDefault();e.stopImmediatePropagation();full(!await R.WindowIsFullscreen())}},true);
  new MutationObserver(()=>R.WindowSetTitle(document.title)).observe(document.querySelector("title"),{childList:true});
  addEventListener("resize",()=>setTimeout(tell,200));
})();
