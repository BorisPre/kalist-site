// npm run check — verifies the built site: one h1 per page, title and description lengths, canonical and hreflang
// pairs, image alt texts, every internal link, image, video and #anchor, and that no file is empty. Exit code 1 on errors.
import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve,dirname,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import config from '../site.config.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..',process.env.SITE_OUT??config.out);
const errors=[],warnings=[];
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await files(p));else if(p.endsWith('.html')&&!/^google[0-9a-f]+\.html$/.test(e.name))out.push(p);}return out;}
const pages=new Map();
for(const file of await files(ROOT)){
  const html=await readFile(file,'utf8');
  const path='/'+relative(ROOT,file).replace(/index\.html$/,'');
  pages.set(path,{file,html,ids:new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]))});
}
const exists=async target=>{try{const s=await stat(join(ROOT,target));return s.isDirectory()?stat(join(ROOT,target,'index.html')).then(()=>true,()=>false):true;}catch{return false;}};
const local=href=>href.startsWith(config.basePath+'/')||(!config.basePath&&href.startsWith('/'));
for(const [path,{html,ids}] of pages){
  const at=`${path} :`;
  const noindex=/name="robots" content="noindex"/.test(html);
  const h1=(html.match(/<h1[\s>]/g)??[]).length;
  if(h1!==1)errors.push(`${at} ${h1} balises h1`);
  const title=html.match(/<title>([^<]*)<\/title>/)?.[1]??'';
  const desc=html.match(/<meta name="description" content="([^"]*)"/)?.[1]??'';
  const decode=t=>t.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  if(!title)errors.push(`${at} pas de <title>`);else if(decode(title).length>70)warnings.push(`${at} titre de ${decode(title).length} caractères (Google en affiche ~60)`);
  if(!noindex){
    if(desc.length<70||decode(desc).length>160)warnings.push(`${at} description de ${decode(desc).length} caractères (visez 70 à 160)`);
    if(!/<link rel="canonical"/.test(html))errors.push(`${at} pas de canonical`);
  }
  for(const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g))if(/<(button|a)\b/.test(m[1]))errors.push(`${at} élément interactif dans un lien : ${m[0].slice(0,80)}`);
  for(const m of html.matchAll(/<img\b[^>]*>/g))if(!/\salt="[^"]+"/.test(m[0]))errors.push(`${at} image sans texte alternatif : ${m[0].slice(0,80)}`);
  if(!noindex){
    const unsized=[...html.matchAll(/<img\b[^>]*>/g)].filter(m=>!/\swidth=/.test(m[0])||!/\sheight=/.test(m[0]));
    if(unsized.length)warnings.push(`${at} ${unsized.length} image(s) sans dimensions (la page bouge au chargement)`);
    const levels=[...html.matchAll(/<h([1-6])[\s>]/g)].map(m=>Number(m[1])),jump=levels.findIndex((l,i)=>i&&l-levels[i-1]>1);
    if(jump>0)warnings.push(`${at} titre h${levels[jump]} juste après un h${levels[jump-1]}`);
  }
  if(/&lt;\/?(a|span|bdi|div|p|img|br)\b/.test(html.replace(/<(code|pre|script)\b[\s\S]*?<\/\1>/g,'')))warnings.push(`${at} du code HTML s’affiche dans le texte`);
  // Structured data must parse, and every page except the home pages and 404 has its breadcrumb, seen and structured.
  const ld=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  let graph=[];try{graph=JSON.parse(ld)['@graph'];}catch{errors.push(`${at} données structurées illisibles`);}
  if(!noindex&&!/^\/(\w\w\/)?$/.test(path)){
    if(!/<ol class="crumbs">/.test(html))errors.push(`${at} pas de fil d’Ariane`);
    const trail=graph.find(x=>x['@type']==='BreadcrumbList')?.itemListElement;
    if(!trail)errors.push(`${at} pas de fil d’Ariane structuré`);
    else for(const x of trail)if(!pages.has(x.item.replace(config.siteUrl,'')))errors.push(`${at} fil d’Ariane vers une page absente ${x.item}`);
  }
  // Pictures and clips named in the head and in the structured data must exist on the site.
  const named=[...(html.match(/<head>[\s\S]*<\/head>/)?.[0]??'').matchAll(/https?:\/\/[^"\\]+\.(?:jpg|png|webp|mp4)/g)].map(m=>m[0]);
  for(const u of new Set(named))if(u.startsWith(config.siteUrl+'/')&&!await exists(u.slice(config.siteUrl.length)))errors.push(`${at} média absent ${u}`);
  // hreflang pairs must point back at each other
  for(const m of html.matchAll(/<link rel="alternate" hreflang="(fr|en|es|de)" href="([^"]+)"/g)){
    const target=m[2].replace(config.siteUrl,'');
    const other=pages.get(target);
    if(!other){errors.push(`${at} hreflang ${m[1]} vers une page absente ${target}`);continue;}
    if(target!==path&&!other.html.includes(`href="${config.siteUrl}${path}"`))errors.push(`${at} hreflang ${m[1]} sans retour depuis ${target}`);
  }
  for(const m of html.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)){
    const href=m[1];
    if(href.startsWith('#')){if(href.length>1&&!ids.has(href.slice(1)))errors.push(`${at} ancre absente ${href}`);continue;}
    if(!local(href))continue;
    const [target,anchor]=href.slice(config.basePath.length).split('?')[0].split('#');
    if(!await exists(target)){errors.push(`${at} lien cassé ${href}`);continue;}
    if(anchor){const page=pages.get(target.endsWith('/')||target.endsWith('.html')?target:target+'/');if(page&&!page.ids.has(anchor))errors.push(`${at} ancre absente ${href}`);}
  }
}
// An empty image or video still answers 200 online, so its link looks fine: the size is the only sign. The sources in
// assets/ are read too, because the next build would copy them. Dot files such as .nojekyll are empty on purpose.
const SITE=resolve(ROOT,'..');
async function emptyFiles(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){if(e.name.startsWith('.'))continue;const p=join(dir,e.name);if(e.isDirectory())out.push(...await emptyFiles(p));else if((await stat(p)).size===0)out.push(relative(SITE,p));}return out;}
for(const dir of [ROOT,join(SITE,'assets')])for(const file of await emptyFiles(dir))errors.push(`fichier vide (0 octet) : ${file}`);
// The sitemap lists every indexable page once, and only files that exist.
const sitemap=await readFile(join(ROOT,'sitemap.xml'),'utf8');
const locs=[...sitemap.matchAll(/<url><loc>([^<]+)</g)].map(m=>m[1].slice(config.siteUrl.length));
if(new Set(locs).size!==locs.length)errors.push('sitemap.xml : une page y figure deux fois');
for(const [path,{html}] of pages)if(!/name="robots" content="noindex"/.test(html)&&!locs.includes(path))errors.push(`sitemap.xml : page oubliée ${path}`);
for(const u of new Set([...sitemap.matchAll(/<(?:image:loc|video:thumbnail_loc|video:content_loc)>([^<]+)</g)].map(m=>m[1])))if(!await exists(u.slice(config.siteUrl.length)))errors.push(`sitemap.xml : média absent ${u}`);
for(const w of warnings)console.log('⚠ '+w);
for(const e of errors)console.log('✘ '+e);
console.log(`${pages.size} pages vérifiées : ${errors.length} erreur(s), ${warnings.length} avertissement(s)`);
process.exitCode=errors.length?1:0;
