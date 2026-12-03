const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'assets/wizard.js'),'utf8');
const words=source.slice(source.indexOf('const words='),source.indexOf('const serviceKeys='));
const c={};vm.runInNewContext(words+'globalThis.copy=words;',c);
const keys=vm.runInNewContext(source.match(/const serviceKeys=([^;]+);/)[1]);assert.equal(keys.length,6);assert(!keys.includes('sell'));
for(const lang of ['de','en','fr','it']){assert.equal(c.copy[lang].serviceNames.length,keys.length);assert.equal(c.copy[lang].serviceDescs.length,keys.length);}
const pages=[];function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){if(ent.name.startsWith('_')||ent.name.startsWith('.'))continue;const p=path.join(dir,ent.name);if(ent.isDirectory())walk(p);else if(p.endsWith('.html'))pages.push(p);}}walk(root);
for(const p of pages){const html=fs.readFileSync(p,'utf8');assert(!/geraet-verkaufen\.html|value=["']Geräteankauf["']|service=sell/.test(html),p);assert(!/Geräteankauf|device buyback|rachat d.appareils|acquisto dispositivi usati/.test(html),p);}
assert(!fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('geraet-verkaufen.html'));
assert(!fs.readFileSync(path.join(root,'assets/mujibot.js'),'utf8').includes("return 'sell'"));
for(const lang of ['','en/','fr/','it/'])assert(!fs.existsSync(path.join(root,lang,'geraet-verkaufen.html')));
console.log('PASS: '+pages.length+' pages, four-language assistant labels, retired routes, sitemap and bot; no customer-device buyback offer.');
