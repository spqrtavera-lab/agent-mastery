/* Agent Bible: boot, offline cache, update banner. */
"use strict";
AB.applyFs();
if("serviceWorker" in navigator&&location.protocol==="https:"){
  navigator.serviceWorker.register("sw.js").then(reg=>{
    const show=w=>{$("#updBanner").classList.add("show");$("#updBtn").onclick=()=>w.postMessage("skip");};
    if(reg.waiting&&navigator.serviceWorker.controller)show(reg.waiting);
    reg.addEventListener("updatefound",()=>{const w=reg.installing;w&&w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)show(w);});});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)reg.update();});
  }).catch(()=>{});
  let reloaded=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!reloaded){reloaded=true;location.reload();}});
}
if(window.speechSynthesis)speechSynthesis.getVoices();
render();
