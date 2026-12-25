/* Headless Chrome UI proof. Run: node scripts/proof.cjs [--compare] [--live] */
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = path.join(root,'docs/proof');
fs.mkdirSync(out,{recursive:true});
const compare=process.argv.includes('--compare'), live=process.argv.includes('--live');
const v3='C:/Users/AUSU/Documents/Default Project/aarav-portfolio-v3';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  try {
    let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname), base=root;
    if(compare&&u.startsWith('/v3/')){base=v3;u=u.slice(3)}
    let file=path.resolve(base,'.'+u);
    if(!file.startsWith(path.resolve(base)+path.sep)&&file!==path.resolve(base))throw Error('Invalid path');
    if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
  } catch {res.statusCode=404;res.end('Not found')}
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let chrome, ws, id=0;
const pending=new Map(), errors=[], results={};
const send=(method,params={})=>new Promise((resolve,reject)=>{
  const n=++id, timer=setTimeout(()=>{pending.delete(n);reject(Error('CDP timeout: '+method))},method==='Page.captureScreenshot'?120000:30000);
  pending.set(n,d=>{clearTimeout(timer);d.error?reject(Error(JSON.stringify(d.error))):resolve(d.result)});
  ws.send(JSON.stringify({id:n,method,params}));
});
const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
const go=async url=>{console.log('Navigate:',url);await send('Page.navigate',{url});await sleep(6000);console.log('Checking ready state');for(let i=0;i<30;i++){if(await ev("document.readyState==='complete' && !document.documentElement.classList.contains('is-loading')"))break;await sleep(500)};};
const screenshot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,optimizeForSpeed:true,fromSurface:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));console.log('Screenshot:',name)};
const click=async selector=>{
  const p=await ev(`(()=>{let e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});let r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await sleep(350);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});await sleep(500);
};
async function main(){
  await new Promise((r,j)=>server.once('error',j).listen(8464,'127.0.0.1',r));
  const bin=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f));
  assert(bin,'Chrome or Edge required');
  const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'aarav-qa-'));
  chrome=spawn(bin,['--headless=new','--remote-debugging-port=9464','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-gpu','--window-size=1440,900','about:blank'],{stdio:'ignore',windowsHide:true});
  console.log('Started Chrome',chrome.pid);
  let tabs;
  for(let i=0;i<90;i++){try{tabs=await (await fetch('http://127.0.0.1:9464/json/list',{signal:AbortSignal.timeout(1000)})).json();break}catch{await sleep(500)}}
  assert(tabs,'Chrome debugging unavailable');
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
  ws.addEventListener('message',m=>{const d=JSON.parse(m.data);if(d.id){pending.get(d.id)?.(d);pending.delete(d.id)}else if(d.method==='Runtime.exceptionThrown'||d.method==='Log.entryAdded'&&d.params.entry.level==='error'||d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errors.push(d)});
  await send('Runtime.enable');await send('Page.enable');await send('Log.enable');
  for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:name==='mobile'});
    await go(live?'https://aarav.runs-on.dev/':'http://127.0.0.1:8464/');
    await screenshot((compare?'before-':live?'live-':'')+name+'-hero');
    if(compare){await go('http://127.0.0.1:8464/v3/');await screenshot('v3-'+name+'-hero');continue}
    if(live){results[name]=await ev("({title:document.title,version:document.querySelector('meta[name=portfolio-version]')?.content,lowkey:document.body.innerText.includes('LowKey')})");continue}
    results[name]=await ev("({title:document.title,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,projects:document.querySelectorAll('#repoGrid .repo').length,images:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)})");
    assert.equal(results[name].width,width);
    assert(results[name].scrollWidth<=width,'Horizontal overflow');
    assert(results[name].projects>=16,'Missing projects');
    assert.equal(results[name].images.length,0,'Broken images');
    for(const section of ['profile','work','projects','stack','contact']){
      await ev(`document.querySelector('#${section}').scrollIntoView({block:'start',behavior:'instant'})`);
      await sleep(1700);await screenshot(name+'-'+section);
    }
    await click('#themeBtn');assert.equal(await ev('document.documentElement.dataset.theme'),'light');
    await ev("window.scrollTo({top:0,behavior:'instant'})");await sleep(1000);await screenshot(name+'-light');
    await go('http://127.0.0.1:8464/');assert.equal(await ev('document.documentElement.dataset.theme'),'light','Theme persistence');
    await click('#themeBtn');assert.equal(await ev('document.documentElement.dataset.theme'),'dark');
    results[name].theme='Dark/light toggle and persistence passed';
    const filters=await ev("[...document.querySelectorAll('#filters [data-f]')].map(b=>b.dataset.f)");
    results[name].filters={};
    for(const filter of filters){
      await click('#filters [data-f='+JSON.stringify(filter)+']');
      const state=await ev("({selected:document.querySelector('#filters [aria-pressed=true]').dataset.f,visible:[...document.querySelectorAll('#repoGrid .repo')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>e.dataset.lang)})");
      assert.equal(state.selected,filter);assert(state.visible.length>0);if(filter!=='All')assert(state.visible.every(l=>l===filter));
      results[name].filters[filter]=state.visible.length;
    }
    await click('#filters [data-f="All"]');
    const ids=await ev("[...document.querySelectorAll('#repoGrid [data-case]')].map(e=>e.dataset.case).filter((s,i,a)=>a.indexOf(s)===i)");
    results[name].cases=[];results[name].links=[];
    for(const project of ids){
      await click('#repoGrid [data-case='+JSON.stringify(project)+']');
      assert.equal(await ev("document.querySelector('#modal').getAttribute('aria-hidden')"),'false','Case did not open: '+project);
      const tabs=await ev("[...document.querySelectorAll('#modalBody [role=tab]')].map(e=>e.dataset.tab)");
      for(const tab of tabs){
        await click('#modalBody [role=tab][data-tab='+JSON.stringify(tab)+']');
        assert.equal(await ev("document.querySelector('#modalBody [aria-selected=true]').dataset.tab"),tab);
        results[name].links.push(...await ev("[...document.querySelectorAll('#modalBody a[href]')].map(a=>({text:a.textContent.trim()||a.getAttribute('aria-label'),url:a.href}))"));
        if(project==='clipblitz-ai-shorts'&&tab==='download')await screenshot(name+'-clipblitz-downloads');
      }
      results[name].cases.push(project);
      await click('#modal .modal__x');assert.equal(await ev("document.querySelector('#modal').getAttribute('aria-hidden')"),'true');
    }
    for(const required of ['clipblitz-ai-shorts','MYRAA','mitticloud','mittigrid','Aerolink','leadpilot-whatsapp-ai','cfnkurties','lowkey'])assert(ids.includes(required),'Missing '+required);
    await click('#paletteBtn');await send('Input.insertText',{text:'LowKey'});await sleep(400);
    assert(await ev("document.querySelector('#paletteList').textContent.includes('LowKey')"));
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    if(name==='mobile'){
      await click('#menuBtn');assert.equal(await ev("document.querySelector('#menuBtn').getAttribute('aria-expanded')"),'true');
      await screenshot('mobile-menu');await click('#menu a[href="#contact"]');
      assert.equal(await ev("document.querySelector('#menuBtn').getAttribute('aria-expanded')"),'false');
    }
    await click('#skills button');assert(await ev("!!document.querySelector('#skills button.on, #skills button[aria-pressed=true]')"),'Stack selection');
    results[name].links.push(...await ev("[...document.querySelectorAll('main a[href]')].map(a=>({text:a.textContent.trim(),url:a.href}))"));
    assert.equal(await ev("[...document.querySelectorAll('a[href]')].filter(a=>a.getAttribute('href')==='#').length"),0,'Placeholder links');
    assert.equal(await ev("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"),0);
    await go('http://127.0.0.1:8464/lowkey/');
    assert((await ev('document.title')).includes('LowKey'));
    for(const section of await ev("[...document.querySelectorAll('main section[id]')].map(e=>e.id)")){
      await ev(`document.getElementById(${JSON.stringify(section)}).scrollIntoView({behavior:'instant'})`);await sleep(300);
    }
    assert.equal(await ev("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"),0,'LowKey images');
    assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'LowKey overflow');
    await ev("window.scrollTo({top:0,behavior:'instant'})");await sleep(1000);await screenshot(name+'-lowkey');
  }
  results.errors=errors;
  fs.writeFileSync(path.join(out,compare?'comparison.json':live?'live-check.json':'verification.json'),JSON.stringify(results,null,2)+'\n');
  console.log(JSON.stringify(results,null,2));
  assert.equal(errors.length,0,'Console errors must be zero');
}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),results,errors},null,2));process.exitCode=1}).finally(async()=>{if(ws){try{await send('Browser.close')}catch{}ws.close()}if(chrome&&!chrome.killed)chrome.kill();server.closeAllConnections();server.close();});
