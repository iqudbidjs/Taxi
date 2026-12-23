// 한 번 연 뒤에는 인터넷 없이도 열리게 한다. 파일을 고치면 V를 올린다.
const V='taxi-18',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
// 새 버전은 브라우저에 남은 옛 파일이 아니라 반드시 서버에서 새로 받는다
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f);await c.put(f,r)}))).then(()=>self.skipWaiting())));
// 옛 버전을 지우고, 옛 화면이 열려 있으면 바로 새 화면으로 바꾼다. 기록은 localStorage에 있어 그대로 남는다
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith('taxi-')&&x!==V);
  await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
  if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{}); // 기다리면 서로 막히므로 기다리지 않는다
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate',home=new URL('./',location).pathname,path=new URL(e.request.url).pathname;
  if(nav&&path!==home&&path!==home+'index.html')return; // 앱 화면만 저장한다
  const key=nav?'./':e.request;
  e.respondWith(caches.open(V).then(async c=>{const r=await c.match(key);if(r)return r;const n=await fetch(e.request);if(n.ok&&!n.redirected)await c.put(key,n.clone());return n}));
});
