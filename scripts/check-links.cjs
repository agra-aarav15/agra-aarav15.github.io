const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'), ctx={window:{}};
for(const f of ['content.js','data.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const content=ctx.window.PORTFOLIO_CONTENT,data=ctx.window.PORTFOLIO_DATA;
const urls=new Set();
for(const p of content.projects){
 if(p.repo)urls.add('https://github.com/'+content.owner+'/'+p.repo);
 for(const u of [p.live?.url,p.action?.href])if(u?.startsWith('https:'))urls.add(u);
 for(const f of p.extraAssets||[])urls.add(f.url);
}
for(const r of data.repos){
 urls.add('https://github.com/'+content.owner+'/'+r.name);
 for(const f of r.release?.assets||[])if(!/\.(yml|blockmap)$|checksums/i.test(f.name))urls.add(f.url);
}
const results=[],queue=[...urls];
async function worker(){while(queue.length){const url=queue.shift();let result={url};for(let attempt=0;attempt<2;attempt++){try{const r=await fetch(url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(20000)});result.status=r.status;result.ok=r.ok;if(r.ok)break}catch(e){result.error=e.message;result.ok=false}await new Promise(r=>setTimeout(r,1000))}results.push(result);console.log(result.status||'ERROR',url)}}
Promise.all([worker(),worker(),worker()]).then(()=>{
 fs.mkdirSync(path.join(root,'docs/proof'),{recursive:true});fs.writeFileSync(path.join(root,'docs/proof/link-check.json'),JSON.stringify({checkedAt:new Date().toISOString(),results},null,2)+'\n');
 console.log('Links:',results.length,'Failures:',results.filter(r=>!r.ok).length);
 if(results.some(r=>!r.ok))process.exitCode=1;
});
