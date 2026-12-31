// npm run sync — copies what the site reuses from the KALIST app: movement data (FR/EN), logo, display font and
// legal pages. The films and pictures of the 3D athlete are made by `npm run 3d:films` (scripts/athlete3d.mjs). Run it after changing those in the app, then `npm run build`.
import {mkdir,copyFile,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import config from '../site.config.mjs';
import {slugify} from './markdown.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const APP=resolve(ROOT,config.appPath);
const DIST=join(APP,'dist');
// The app modules expect a browser; these two stand-ins are all they touch at import time.
globalThis.document??={documentElement:{}};
globalThis.localStorage??={getItem:()=>null,setItem(){}};
const load=path=>import(pathToFileURL(join(DIST,path)).href);
const i18n=await load('i18n.mjs');
const {movements,paths,byId}=await load('data.mjs');
const {howTo,validationCriteria}=await load('game/howto.mjs');
const {variationCue}=await load('variation-cues.mjs');
const {musclesOf}=await load('anatomy.mjs');

const LEVELS={fr:['Débutant','Intermédiaire','Avancé'],en:['Beginner','Intermediate','Advanced']};
const MUSCLES={
  chest:['Chest','Pectoraux'],shoulders:['Shoulders','Épaules'],triceps:['Triceps','Triceps'],back:['Back','Dos'],
  biceps:['Biceps','Biceps'],core:['Core','Abdominaux'],hips:['Hip flexors','Fléchisseurs de hanche'],
  legs:['Quadriceps','Quadriceps'],glutes:['Glutes','Fessiers'],calves:['Calves','Mollets'],forearms:['Forearms','Avant-bras'],
  hamstrings:['Hamstrings','Ischio-jambiers'],adductors:['Adductors','Adducteurs']
};
const pick=(values,lang)=>{if(!values)throw Error('Muscle sans libellé : ajoutez-le à MUSCLES (voir anatomy.mjs dans l’app)');return values[lang==='fr'?1:0];};

// Page addresses (/exercices/<slug>/, /en/exercises/<slug>/) never change once published, even if the app renames a move.
const previous=existsSync(join(ROOT,'data/movements.json'))?JSON.parse(await readFile(join(ROOT,'data/movements.json'),'utf8')):[];
const oldSlug=Object.fromEntries(previous.filter(m=>m.slug).map(m=>[m.id,m.slug]));
const taken={fr:new Set(Object.values(oldSlug).map(s=>s.fr)),en:new Set(Object.values(oldSlug).map(s=>s.en))};
const newSlug=(lang,name,id)=>{let slug=slugify(name)||id;if(taken[lang].has(slug))slug=`${slug}-${id}`;taken[lang].add(slug);return slug;};
// The app writes "Elbow angle : 150–180°" in every language; English drops the space before the colon.
const tidy=(text,lang)=>lang==='fr'?text:text.replace(/ : /g,': ');

const out=[];
for(const m of movements){
  const entry={id:m.id,category:m.category,level:m.level,equipment:m.equipment,target:m.target,hold:m.hold,muscles:musclesOf(m.id)};
  for(const lang of ['fr','en']){
    i18n.setLanguage(lang);
    const how=howTo(m.id),criteria=validationCriteria(m.id);
    entry[lang]={
      name:i18n.local(m.names),
      category:i18n.t(m.category),
      equipment:i18n.t(m.equipment),
      level:LEVELS[lang][m.level],
      cue:variationCue(m.id)||how.description,
      safety:how.safety,
      muscles:entry.muscles.map(key=>pick(MUSCLES[key],lang)),
      description:how.description,
      steps:how.steps,
      mistakes:how.mistakes,
      coach:{intro:criteria.intro,rows:criteria.rows.map(row=>tidy(row,lang))}
    };
  }
  entry.slug=oldSlug[m.id]??{fr:newSlug('fr',entry.fr.name,m.id),en:newSlug('en',entry.en.name,m.id)};
  // Films and pictures: kept as they are; `npm run 3d:films` makes them, and fills this in for a new movement.
  entry.media=previous.find(p=>p.id===m.id)?.media??{peak:`${m.id}-peak.webp`,video:`${m.id}.mp4`,width:720,height:720,peakTime:0};
  out.push(entry);
}
const pathData=paths.map(p=>({id:p.id,fr:p.name[1],en:p.name[0],steps:p.steps.filter(id=>byId(id))}));
await mkdir(join(ROOT,'data'),{recursive:true});
await writeFile(join(ROOT,'data/movements.json'),JSON.stringify(out,null,1)+'\n');
await writeFile(join(ROOT,'data/paths.json'),JSON.stringify(pathData,null,1)+'\n');

await mkdir(join(ROOT,'content/legal'),{recursive:true});
for(const file of await readdir(join(DIST,'legal')))if(file.endsWith('.html'))await copyFile(join(DIST,'legal',file),join(ROOT,'content/legal',file));
await mkdir(join(ROOT,'assets/fonts'),{recursive:true});
await copyFile(join(DIST,'assets/display.ttf'),join(ROOT,'assets/fonts/barlow.ttf'));
await copyFile(join(DIST,'assets/logo.svg'),join(ROOT,'assets/img/logo.svg'));
console.log(`${out.length} mouvements, ${pathData.length} parcours, logo et pages légales copiés depuis ${APP}`);
