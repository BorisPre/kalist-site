// npm run indexnow — tells the search engines that use IndexNow (Bing, Yandex, Seznam, Naver…) which pages are new,
// changed or removed, so they crawl them within hours instead of days. The build writes docs/page-hashes.json (one hash
// per indexable page) and the key file docs/<indexNowKey>.txt that proves the site is ours.
//
//   node scripts/indexnow.mjs snapshot [--ref <commit>] --out <file>
//       Hashes of the pages online before this change: docs/page-hashes.json in <commit> (publishing from the branch),
//       or, without --ref, the live site. A commit without the file counts as "no page known yet".
//   node scripts/indexnow.mjs submit --previous <file> [--dry-run]
//       Compares them with the new build, waits until the new version is online, then sends the changed addresses.
//   node scripts/indexnow.mjs submit --all [--dry-run]
//       Sends every page (first launch, new domain).
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import config from '../site.config.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const MANIFEST='page-hashes.json';
const [command,...args]=process.argv.slice(2);
const option=name=>{const i=args.indexOf(name);return i>=0?args[i+1]??'':undefined;};
const flag=name=>args.includes(name);
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
// The query string skips the CDN cache (GitHub Pages keeps files up to 10 minutes).
const online=async()=>{try{const res=await fetch(`${config.siteUrl}/${MANIFEST}?t=${Date.now()}`,{cache:'no-store'});return res.ok?await res.json():null;}catch{return null;}};
const git=(...a)=>execFileSync('git',a,{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','ignore']});

if(command==='snapshot'){
  const ref=option('--ref')?.trim(),out=option('--out');
  if(!out)throw Error('snapshot : indiquez --out <fichier>');
  let previous,source;
  if(ref&&!/^0+$/.test(ref)){
    try{git('fetch','--quiet','--depth=1','origin',ref);}catch{}
    try{previous=JSON.parse(git('show',`${ref}:${config.out}/${MANIFEST}`));source=`commit ${ref.slice(0,7)}`;}
    catch{previous={};source=`commit ${ref.slice(0,7)}, sans ${MANIFEST} : toutes les pages seront envoyées`;}
  }else{
    previous=await online();
    source=previous?'site en ligne':'site en ligne sans '+MANIFEST+' : toutes les pages seront envoyées';
    previous??={};
  }
  await writeFile(out,JSON.stringify(previous));
  console.log(`IndexNow : ${Object.keys(previous).length} page(s) déjà connue(s) (${source}).`);
}else if(command==='submit'){
  if(!config.indexNowKey)throw Error('indexNowKey manquant dans site.config.mjs');
  const local=JSON.parse(await readFile(join(ROOT,config.out,MANIFEST),'utf8'));
  const all=flag('--all');
  if(!all&&!option('--previous'))throw Error('submit : indiquez --previous <fichier> ou --all');
  const previous=all?{}:JSON.parse(await readFile(option('--previous'),'utf8'));
  const changed=Object.keys(local).filter(p=>local[p]!==previous[p]);
  const removed=Object.keys(previous).filter(p=>!(p in local));
  const urls=[...changed,...removed].map(p=>config.siteUrl+p);
  if(!urls.length){console.log('IndexNow : aucune page nouvelle, modifiée ou supprimée.');process.exit(0);}
  if(flag('--dry-run')){console.log(urls.join('\n'));console.log(`IndexNow : ${urls.length} adresse(s), rien n’a été envoyé (--dry-run).`);process.exit(0);}
  // Engines fetch the pages soon after the ping: wait until this build (and the key file) is what the site serves.
  const deadline=Date.now()+15*60e3;
  for(;;){
    const now=await online();
    if(now&&changed.every(p=>now[p]===local[p]))break;
    if(Date.now()>deadline){console.log('⚠ La nouvelle version n’est pas en ligne après 15 minutes : envoi quand même.');break;}
    await sleep(20e3);
  }
  const host=new URL(config.siteUrl).host,keyLocation=`${config.siteUrl}/${config.indexNowKey}.txt`;
  const meaning={200:'reçu',202:'reçu, clé en cours de vérification',400:'requête invalide',403:'clé refusée (fichier de clé introuvable ?)',422:'adresses hors du site ou clé invalide',429:'trop d’envois, réessayez plus tard'};
  for(let i=0;i<urls.length;i+=10000){
    const urlList=urls.slice(i,i+10000);
    const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},
      body:JSON.stringify({host,key:config.indexNowKey,keyLocation,urlList})});
    console.log(`IndexNow : ${urlList.length} adresse(s) envoyée(s) (${changed.length} nouvelle(s) ou modifiée(s), ${removed.length} supprimée(s)) → ${res.status} ${meaning[res.status]??res.statusText}`);
    if(res.status>=400){console.log(await res.text().catch(()=>''));process.exitCode=1;}
  }
}else{
  console.log('Usage : node scripts/indexnow.mjs snapshot [--ref <commit>] --out <fichier> | submit (--previous <fichier> | --all) [--dry-run]');
  process.exitCode=1;
}
