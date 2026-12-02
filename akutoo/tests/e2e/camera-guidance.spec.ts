import {test,expect,type Page} from '@playwright/test';
import {readdir} from 'node:fs/promises';

async function summary(page:Page,completed:string[],missed:string[]=[]){
 await page.goto('/#previous-app');
 await page.getByRole('button',{name:'Start new session',exact:true}).click();
 await page.getByRole('button',{name:'Finish for now',exact:true}).click();
 await page.getByRole('button',{name:'Back to sessions',exact:true}).click();
 await page.evaluate(async({completed,missed})=>{
  const database=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('akutoo');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  await new Promise<void>((resolve,reject)=>{const tx=database.transaction('sessions','readwrite'),table=tx.objectStore('sessions'),r=table.getAll();r.onsuccess=()=>{const session=r.result[0];session.progress={...session.progress,index:15,completed,missed,guidedScan:{group:'summary',phase:'front',summaryOf:'primary'}};table.put(session);};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});database.close();
 },{completed,missed});
 await page.reload();await page.getByRole('button',{name:'Continue session',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your saved views',exact:true})).toBeVisible();
}
test('completed eye additions become a saved result rather than an inert add button after reload',async({page})=>{
 await summary(page,['gaze-left','gaze-right','gaze-up','gaze-down']);
 await expect(page.getByRole('button',{name:'Add eye directions',exact:true})).toHaveCount(0);
 await expect(page.getByText('Eye directions saved',{exact:true})).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.impeccable/review/camera-guidance-saved.png',fullPage:true});
});
test('deferred eye additions explain their missing count and open Review',async({page})=>{
 await summary(page,['gaze-left'],['gaze-right','gaze-up','gaze-down']);
 await expect(page.getByRole('button',{name:'Add eye directions',exact:true})).toHaveCount(0);
 await expect(page.getByText('3 eye directions left for review.',{exact:true})).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.impeccable/review/camera-guidance-deferred.png',fullPage:true});
 await page.getByRole('button',{name:'Review eye directions',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Review',exact:true})).toBeVisible();
});
test('partial additions remain actionable and preserve their saved status',async({page})=>{
 await summary(page,['gaze-left']);
 await page.getByRole('button',{name:'Continue eye directions',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Eye scan',exact:true})).toBeVisible();
 await expect(page.locator('[data-example-id="gaze-right"] img')).toBeVisible();
 expect(await page.locator('[data-example-id="gaze-right"] img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===480)).toBe(true);
 await expect(page.locator('.gaze-point[data-direction="left"]')).toHaveAttribute('data-saved','true');
});
test('synthetic pose references mirror with selfie preview and remain available offline',async({page,context})=>{
 await page.goto('/#previous-app');await page.getByRole('button',{name:'Start new session',exact:true}).click();
 const image=page.locator('.scan-example [data-example-id="front"] img');
 await expect(image).toBeVisible();await expect(image).toHaveClass('mirror');
 await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===480)).toBe(true);
 for(const [name,width,height]of [['mobile',390,844],['short',375,667],['desktop',1280,900]]as const){
  await page.setViewportSize({width,height});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`.impeccable/review/camera-guidance-${name}.png`,fullPage:true});
 }
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(async()=>!!await caches.match(new URL('./guidance/face/front.webp',location.href).href,{ignoreSearch:true})),{timeout:30000}).toBe(true);
 await context.setOffline(true);await page.reload();
 await page.getByRole('button',{name:'Continue session',exact:true}).click();
 await expect(page.locator('.scan-example [data-example-id="front"] img')).toBeVisible();
 expect(await page.locator('.scan-example img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===480)).toBe(true);
});
test('missing reference photos retain a readable fallback instruction',async({page})=>{
 await page.route('**/guidance/face/*.webp',route=>route.abort());
 await page.goto('/#previous-app');await page.getByRole('button',{name:'Start new session',exact:true}).click();
 await expect(page.locator('.face-example-fallback')).toBeVisible();
 await expect(page.locator('.face-example-fallback')).toContainText('Face forward');
});
test('an unavailable recorded pack reports the failure and never silently speaks with the device',async({page})=>{
 const external:string[]=[];page.on('request',request=>{if(!request.url().startsWith('http://localhost:5174/')&&!request.url().startsWith('blob:'))external.push(request.url());expect(request.postData()).toBeNull();});
 await page.addInitScript(()=>{(window as any).deviceSpeechCount=0;speechSynthesis.speak=()=>{(window as any).deviceSpeechCount++;};});
 await page.goto('/#previous-app');
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 await expect(page.getByRole('button',{name:'Save preferences',exact:true})).toBeEnabled();
 await page.evaluate(async()=>{
  const database=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('akutoo');r.onsuccess=()=>resolve(r.result);});
  await new Promise<void>(resolve=>{const tx=database.transaction('settings','readwrite');tx.objectStore('settings').put({key:'preferences',value:{voice:true,voiceMode:'recorded',voiceURI:null}});tx.oncomplete=()=>resolve();});database.close();
 });
 await page.reload();await page.getByRole('button',{name:'Start new session',exact:true}).click();
 await expect(page.getByRole('button',{name:'Start scan',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Start scan',exact:true}).click();
 await expect(page.getByText('Audio could not play. Follow the on-screen instruction, or choose Device voice in Settings.',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as any).deviceSpeechCount)).toBe(0);expect(external).toEqual([]);
 await page.getByRole('button',{name:'Finish for now',exact:true}).click();
});
test('all twenty local reference assets decode and have a reviewable visual inventory',async({page})=>{
 const names=(await readdir('public/guidance/face')).filter(name=>name.endsWith('.webp')).sort();expect(names).toHaveLength(20);
 await page.goto('/#previous-app');await page.setViewportSize({width:1400,height:1100});
 await page.route('**/inventory.css',route=>route.fulfill({contentType:'text/css',body:'body{margin:20px;background:#14101f;color:#f4f1fb;font:14px sans-serif;display:grid;grid-template-columns:repeat(5,1fr);gap:12px}figure{margin:0}img{width:100%;height:auto}figcaption{padding:6px 0}'}));
 await page.setContent(`<html><head><link rel="stylesheet" href="/inventory.css"></head><body>${names.map(name=>`<figure><img width="250" height="250" src="/guidance/face/${name}"><figcaption>${name}</figcaption></figure>`).join('')}</body></html>`);
 await expect.poll(()=>page.locator('img').evaluateAll(images=>images.every(img=>(img as HTMLImageElement).complete&&(img as HTMLImageElement).naturalWidth===480))).toBe(true);
 await page.screenshot({path:'.impeccable/review/camera-guidance-assets.png',fullPage:true});
});
