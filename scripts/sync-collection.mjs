// npm run sync:collection — copies from the KALIST app the movements that joined from the open collection (weights, machines, straps, cardio…):
// texts in four languages, muscles with their share, camera tracking and the plans that use them. Pictures: scripts/collection-images.py.
import {writeFile,readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import config from '../site.config.mjs';
import {slugify} from './markdown.mjs';
const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..'),DIST=join(resolve(ROOT,config.appPath),'dist'),LANGS=['fr','en','es','de'];
globalThis.document??={documentElement:{}};globalThis.localStorage??={getItem:()=>null,setItem(){}};
const load=path=>import(pathToFileURL(join(DIST,path)).href);
const i18n=await load('i18n.mjs'),C=await load('collection/index.mjs'),{profileFor}=await load('coach-profiles.mjs'),{programs}=await load('training-plans.mjs'),{movements:own}=await load('data.mjs');
const file=join(ROOT,'data/collection.json'),old=existsSync(file)?Object.fromEntries(JSON.parse(await readFile(file,'utf8')).map(m=>[m.id,m.slug])):{};
// Addresses never change once made, and never collide with the 130 first pages or with the equipment pages.
const first=JSON.parse(await readFile(join(ROOT,'data/movements.json'),'utf8')),{HUBS}=await import('../src/collection-text.mjs');
const taken=Object.fromEntries(LANGS.map(l=>[l,new Set([...first.map(m=>m.slug[l]),...HUBS.map(h=>h.slug[l]),...Object.values(old).map(s=>s[l])])]));
const slug=(lang,name,m)=>{const say=lang==='de'?name.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/Ä/g,'Ae').replace(/Ö/g,'Oe').replace(/Ü/g,'Ue').replace(/ß/g,'ss'):name;let s=slugify(say)||m.id;if(taken[lang].has(s))s=`${s}-${m.equipment==='none'?m.id:m.equipment}`;if(taken[lang].has(s))s=`${slugify(say)}-${m.id}`;taken[lang].add(s);return s;};
const out=C.collection.map(m=>{
  const p=profileFor(m.id),row={id:m.id,category:m.category,level:m.level,equipment:m.equipment,target:m.target,hold:m.hold,side:m.side,sets:m.sets??3,technique:C.gestureOf(m),shares:m.muscles.map(x=>x.share),camera:p.mode==='repeat'?'count':p.mode==='hold'?'time':'none',view:p.view,variants:C.variantsOf(m.id,4),plans:programs.filter(q=>q.sessions.some(s=>s.items.some(i=>i.id===m.id&&!i.warmup))).map(q=>q.id)};
  for(const lang of LANGS){i18n.setLanguage(lang);row[lang]={name:i18n.local(m.names),category:i18n.t(m.category),equipment:i18n.t(m.equipment),muscles:m.muscles.map(x=>C.muscleName(x.muscle)),steps:C.cuesOf(m.id),mistakes:C.mistakesOf(m.id),safety:C.safetyOf(m.id)};}
  row.slug=old[m.id]??Object.fromEntries(LANGS.map(l=>[l,slug(l,row[l].name,m)]));return row;
});
const plans=Object.fromEntries(programs.map(p=>{const at={en:0,fr:1,es:2,de:3};return [p.id,Object.fromEntries(LANGS.map(l=>[l,p.names[at[l]]]))];}));
await writeFile(file,'[\n'+out.map(m=>JSON.stringify(m)).join(',\n')+'\n]\n');await writeFile(join(ROOT,'data/collection-plans.json'),JSON.stringify(plans,null,1)+'\n');
console.log(out.length,'mouvements de la collection copiés ;',Object.keys(plans).length,'programmes');
