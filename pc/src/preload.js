"use strict";
const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("robPC",{
  full:on=>ipcRenderer.send("full",!!on),
  isFull:()=>ipcRenderer.invoke("isfull"),
  onFull:f=>ipcRenderer.on("full",(e,on)=>f(!!on)),
  quit:()=>ipcRenderer.send("quit"),
  copy:t=>ipcRenderer.send("copy",String(t))
});
