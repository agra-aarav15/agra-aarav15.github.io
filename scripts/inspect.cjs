const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const v3 = 'C:/Users/AUSU/Documents/Default Project/aarav-portfolio-v3';
for (const base of [root, v3]) {
  const ctx = {window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(base,'content.js'),'utf8'),ctx);
  console.log(base,ctx.window.PORTFOLIO_CONTENT.projects.map(p=>({id:p.repo||p.id,title:p.title,live:p.live,action:p.action,status:p.status})))
}
const ctx={window:{}};
for(const ref of ['5acb719','f4828dc','ab8250e']) {
  const text=require('child_process').execFileSync('git',['show',ref+':data.js'],{cwd:root,encoding:'utf8',windowsHide:true});
  vm.runInNewContext(text,ctx);
  console.log(ref,ctx.window.PORTFOLIO_DATA.generatedAt,ctx.window.PORTFOLIO_DATA.repos.map(r=>r.name));
}
