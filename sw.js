// 한 번 연 뒤에는 인터넷 없이도 열리게 한다. 파일을 고치면 V를 올린다.
const V='taxi-15',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('taxi-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate',home=new URL('./',location).pathname,path=new URL(e.request.url).pathname;
  if(nav&&path!==home&&path!==home+'index.html')return; // 앱 화면만 저장한다
  const key=nav?'./':e.request;
  const net=fetch(e.request).then(async r=>{if(r.ok&&!r.redirected)await(await caches.open(V)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(V).then(c=>c.match(key)).then(r=>r||net));
});
