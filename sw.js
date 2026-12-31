"use strict";
const CACHE="cleaneating-static-7ecf6ce8a9d5-v1.4.0";
const PRECACHE=["./","./index.html","./styles.css?v=0.5.0","./recipes.js?v=0.5.0","./products.js?v=0.5.0","./model.js?v=0.5.0","./nutrition.js?v=0.5.0","./views.js?v=0.5.0","./app.js?v=0.5.0","./manifest.webmanifest","./assets/week.jpg","./assets/extra.jpg","./assets/jan0.jpg","./assets/jan1.jpg","./assets/jan-revised.jpg","./assets/icon-192.png","./assets/icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("cleaneating-static-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==="navigate"){
   event.respondWith(fetch(req,{cache:"no-store"}).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(c=>c.put(new URL("./index.html",self.registration.scope).href,clone));}return response;}).catch(()=>caches.match(new URL("./index.html",self.registration.scope).href)));
 }else{
   event.respondWith(caches.match(req).then(found=>found||fetch(req)));
 }
});
