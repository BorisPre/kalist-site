// npm run build — writes the whole site into docs/ (served by GitHub Pages from main /docs).
// Pages: home, guides, exercise library, blog, legal pages, 404; plus sitemap, RSS, llms.txt and content.json.
import {readFile,writeFile,mkdir,rm,cp,readdir,stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {collectionPages,readCollectionData} from '../src/collection-pages.mjs';
import config from '../site.config.mjs';
import {STRINGS} from '../src/strings.mjs';
import {SEO,PLATFORMS} from '../src/seo.mjs';
import {markdown,frontMatter,escapeHtml as esc} from './markdown.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const OUT=join(ROOT,process.env.SITE_OUT??config.out); // SITE_OUT=preview builds a trial beside the published folder
const LANGS=['fr','en','es','de'];
const LANG_NAMES={fr:'Français',en:'English',es:'Español',de:'Deutsch'};
const movements=JSON.parse(await readFile(join(ROOT,'data/movements.json'),'utf8'));
const byId=Object.fromEntries(movements.map(m=>[m.id,m]));
const paths=JSON.parse(await readFile(join(ROOT,'data/paths.json'),'utf8'));
// YouTube videos shown on the site (AURA.md, « Vidéos YouTube »); thumbnails are ours, in assets/img/videos/<id>.jpg.
const videos=JSON.parse(await readFile(join(ROOT,'data/videos.json'),'utf8'));
const videoById=Object.fromEntries(videos.map(v=>[v.id,v]));
for(const v of videos){
  if(!/^[\w-]{11}$/.test(v.id)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(v.date??'')||!(v.seconds>0))throw Error(`data/videos.json : id, date ou seconds invalide pour « ${v.id} »`);
  for(const l of LANGS)if(!v.title?.[l]||!v.text?.[l])throw Error(`data/videos.json : titre ou texte ${l} absent pour ${v.id}`);
  for(const id of v.exercises??[])if(!byId[id])throw Error(`data/videos.json : mouvement inconnu « ${id} » pour ${v.id}`);
  if(!existsSync(join(ROOT,'assets/img/videos',v.id+'.jpg')))throw Error(`Miniature absente : assets/img/videos/${v.id}.jpg`);
}
const url=p=>config.basePath+p;
const abs=p=>config.siteUrl+p;
const today=new Date().toISOString().slice(0,10);
const hash=async file=>createHash('sha1').update(await readFile(join(ROOT,file))).digest('hex').slice(0,8);
const V={css:await hash('src/site.css'),js:await hash('src/site.js'),live:await hash('assets/athlete3d/live.js'),night:await hash('assets/athlete3d/live-nuit.js')};
// Real size of a WebP file, so every <img> reserves its place (no layout shift) and srcset widths are exact.
const sizes=new Map();
async function webpSize(file){
  if(sizes.has(file))return sizes.get(file);
  const b=await readFile(join(ROOT,file)),kind=b.toString('latin1',12,16);
  const size=kind==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:kind==='VP8L'?[(b.readUInt32LE(21)&0x3fff)+1,((b.readUInt32LE(21)>>14)&0x3fff)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
  sizes.set(file,size);return size;
}
for(const f of await readdir(join(ROOT,'assets/img/blog')))if(f.endsWith('.webp'))await webpSize('assets/img/blog/'+f); // pictures inside the articles
// Length of an MP4, from its movie header.
async function mp4Seconds(file){const b=await readFile(join(ROOT,file)),i=b.indexOf('mvhd')+4,v1=b[i]===1;return v1?Number(b.readBigUInt64BE(i+24))/b.readUInt32BE(i+20):b.readUInt32BE(i+16)/b.readUInt32BE(i+12);}
for(const m of movements){
  [m.media.largeWidth,m.media.largeHeight]=await webpSize(`assets/media/${m.id}-large.webp`);
  m.media.seconds=await mp4Seconds(`assets/media/${m.media.video}`);
}
for(const file of await readdir(join(ROOT,'assets/img/blog')))if(file.endsWith('.webp'))await webpSize(`assets/img/blog/${file}`);
const home=lang=>lang==='fr'?'/':`/${lang}/`;
const homeAlternates=Object.fromEntries(LANGS.map(l=>[l,home(l)]));

// The whole logo, symbol and letters, written into the page: no ids (it appears twice), its name comes from the link.
const LOGO=(await readFile(join(ROOT,'assets/img/logo.svg'),'utf8')).replace(/<title[\s\S]*?<\/title>/,'').replace(/ (id|role|aria-labelledby)="[^"]*"/g,'').replace('<svg ','<svg aria-hidden="true" focusable="false" ').replace(/\s*\n\s*/g,'').trim();
const ICON={
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>',
  moon:'<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2z"/></svg>',
  sun:'<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/></g></svg>',
  shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6zM8.5 12l2.5 2.5 4.5-5"/></svg>',
  turn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m12 3 7 4v8l-7 4-7-4V7zM5 7l7 4 7-4M12 11v8"/></svg>',
  phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

// ---------- Content ----------
async function readCollection(lang,kind){
  const dir=join(ROOT,'content',lang,kind);const items=[];
  for(const file of (await readdir(dir)).filter(f=>f.endsWith('.md')).sort()){
    const source=await readFile(join(dir,file),'utf8');
    const {data,body}=frontMatter(source);
    const slug=data.slug||file.replace(/\.md$/,'');
    const base=STRINGS[lang].paths[kind];
    items.push({...data,lang,kind,slug,body,source,path:`${base}${slug}/`});
  }
  return items.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(a.order??99)-(b.order??99));
}
const content={};
for(const lang of LANGS)content[lang]={guides:await readCollection(lang,'guides'),blog:await readCollection(lang,'blog')};
for(const lang of LANGS)content[lang].guides.sort((a,b)=>Number(a.order??99)-Number(b.order??99));
const all=LANGS.flatMap(l=>[...content[l].guides,...content[l].blog]);
// The steps of a guide: those of its path in the app, or the « ::: step » blocks of its text.
for(const g of LANGS.flatMap(l=>content[l].guides)){g.skillPath=paths.find(p=>p.id===g.skill);g.steps=g.skillPath?g.skillPath.steps:[...g.body.matchAll(/^::: step (.+)$/gm)].map(x=>x[1].trim());for(const id of g.steps)if(!byId[id])throw Error(`${g.path} : mouvement inconnu « ${id} »`);}
const twins=item=>all.filter(x=>x.ref&&x.ref===item.ref);

// ---------- Small pieces ----------
const S=lang=>STRINGS[lang];
// "Objectif : …" in French, "Goal: …" in English.
const colon=lang=>lang==='fr'?' : ':': ';
const levelChip=(m,lang)=>`<span class="chip lv${m.level}">${esc(m[lang].level)}</span>`;
const targetText=(m,lang)=>m.hold?S(lang).secs(m.target):S(lang).reps(m.target);
// Exercise pages: /exercices/<slug>/ and /en/exercises/<slug>/ (slugs fixed by `npm run sync`, see data/movements.json).
const exPath=(m,lang)=>`${S(lang).paths.exercises}${m.slug[lang]}/`;
// Article links written /exercices/#id or /en/exercises/#id (AURA's convention) lead to the exercise's own page.
const mdUrl=href=>{const hit=href.match(/^\/(exercices|en\/exercises|es\/ejercicios|de\/uebungen)\/#([\w-]+)$/),m=hit&&byId[hit[2]];const lang={'exercices':'fr','en/exercises':'en','es/ejercicios':'es','de/uebungen':'de'}[hit?.[1]];return m?url(exPath(m,lang)):url(href);};
function moveCard(id,lang,label=''){
  const m=byId[id];if(!m)throw Error(`Mouvement inconnu : ${id}`);
  return `<a class="guide-card" href="${url(exPath(m,lang))}">${plate(id,lang,{auto:true,button:false})}<h3>${esc(m[lang].name)}</h3><div class="meta">${label?`<span class="chip lime">${esc(label)}</span>`:''}${levelChip(m,lang)}<span class="chip">${targetText(m,lang)}</span></div></a>`;
}
function plate(id,lang,{auto=false,eager=false,button=true,large=false}={}){
  const m=byId[id];if(!m)throw Error(`Mouvement inconnu : ${id}`);
  const name=m[lang].name;
  const alt=SEO[lang][large?'hero':'card'](m[lang]);
  const src=large?`src="${url(`/assets/media/${m.id}-large.webp`)}" srcset="${url(`/assets/media/${m.media.peak}`)} ${m.media.width}w, ${url(`/assets/media/${m.id}-large.webp`)} ${m.media.largeWidth}w" sizes="(max-width:860px) min(100vw,460px), 460px"`:`src="${url(`/assets/media/${m.media.peak}`)}"`;
  return `<div class="plate"${auto?' data-auto':''}><img ${src} alt="${esc(alt)}" width="${large?m.media.largeWidth:m.media.width}" height="${large?m.media.largeHeight:m.media.height}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async"><video muted loop playsinline preload="none" data-src="${url(`/assets/media/${m.media.video}`)}" aria-hidden="true"></video>${button?`<button class="play" type="button" aria-label="${esc(S(lang).library.play)}${colon(lang)}${esc(name)}">${ICON.play}</button>`:''}</div>`;
}
// The 3D model of a movement, over its film or its pictures. The button appears only where the browser can draw it (site.js),
// and nothing of the 3D is loaded before it is pressed.
const live=(id,lang,inner)=>{const t=S(lang).live;return `<div class="live" data-live="${id}">${inner}<button class="btn ghost live-on" type="button" data-on="${esc(t.on)}" data-wait="${esc(t.wait)}" data-off="${esc(t.off)}" data-fail="${esc(t.fail)}" hidden>${ICON.turn}<span>${esc(t.on)}</span></button><p class="live-tip" hidden>${esc(t.tip)}</p></div>`;};

// Pictures inside articles: a movement picture links to its exercise page; photos keep their real size.
const mdImageSize=src=>{const size=sizes.get(src.slice(1));return size?` width="${size[0]}" height="${size[1]}"`:'';};
const mdFigure=lang=>(src,alt)=>{
  const m=byId[src.match(/^\/assets\/media\/([\w-]+)-peak\.webp$/)?.[1]];
  if(m){
    const href=url(exPath(m,lang));
    return `<figure class="move-figure"><a href="${href}"><img src="${url(`/assets/media/${m.id}-large.webp`)}" srcset="${url(src)} ${m.media.width}w, ${url(`/assets/media/${m.id}-large.webp`)} ${m.media.largeWidth}w" sizes="(max-width:780px) 100vw, 740px" alt="${alt}" width="${m.media.largeWidth}" height="${m.media.largeHeight}" loading="lazy" decoding="async"></a><figcaption><a href="${href}">${esc(SEO[lang].caption(m[lang].name))} →</a></figcaption></figure>`;
  }
  return `<figure><img src="${url(src)}" alt="${alt}"${mdImageSize(src)} loading="lazy" decoding="async"></figure>`;
};
// A YouTube video: our own thumbnail and a normal link; the player (youtube-nocookie) loads only when the visitor presses play.
const isoDuration=s=>`PT${s>=60?Math.floor(s/60)+'M':''}${Math.round(s%60)}S`;
const watchUrl=v=>`https://www.youtube.com/${v.vertical?`shorts/${v.id}`:`watch?v=${v.id}`}`;
function videoCard(v,lang,tag='h3'){
  const s=SEO[lang].videos;
  return `<figure class="yt${v.vertical?' vertical':''}"><a class="yt-play" href="${watchUrl(v)}" data-yt="${v.id}" rel="noopener" target="_blank" aria-label="${esc(s.play)}${colon(lang)}${esc(v.title[lang])}"><img src="${url(`/assets/img/videos/${v.id}.jpg`)}" alt="${esc(v.title[lang])}" width="${v.vertical?720:1280}" height="${v.vertical?1280:720}" loading="lazy" decoding="async"><span class="play">${ICON.play}</span></a><figcaption><${tag}>${esc(v.title[lang])}</${tag}><p>${esc(v.text[lang])}</p><small>${v.lang==='fr'&&s.inFrench?esc(s.inFrench)+' ':''}${esc(s.note)} <a href="${watchUrl(v)}" rel="noopener" target="_blank">${esc(s.watch)}</a></small></figcaption></figure>`;
}
const youtubeLd=(v,lang)=>({'@type':'VideoObject',name:v.title[lang],description:v.text[lang],thumbnailUrl:[abs(`/assets/img/videos/${v.id}.jpg`)],uploadDate:v.date,duration:isoDuration(v.seconds),inLanguage:v.lang,embedUrl:`https://www.youtube.com/embed/${v.id}`,url:watchUrl(v),publisher:{'@id':abs('/#org')}});
// The exercise animation, as search engines read it. The clips went online with the exercise pages on 2026-12-06.
const CLIPS_ONLINE='2026-12-06';
const clipLd=(m,lang)=>({'@type':'VideoObject',name:SEO[lang].clip(m[lang].name),description:SEO[lang].clipText(m[lang]),thumbnailUrl:[abs(`/assets/og/exercices/${m.id}.jpg`),abs(`/assets/media/${m.id}-large.webp`)],uploadDate:`${CLIPS_ONLINE}T12:00:00+01:00`,duration:isoDuration(m.media.seconds),contentUrl:abs(`/assets/media/${m.media.video}`),inLanguage:lang,publisher:{'@id':abs('/#org')}});
const imageLd=(path,width,height,caption)=>({'@type':'ImageObject',contentUrl:abs(path),url:abs(path),width,height,caption});

// Photo cover (front matter: cover: blog/<slug>.webp, cover_alt, optional cover_credit).
// Falls back to the movement plate when absent; plates stay in the article body.
function cover(item,{eager=false,credit=false}={}){
  if(!item.cover_alt)throw Error(`cover sans cover_alt : ${item.path}`);
  if(!existsSync(join(ROOT,'assets/img',item.cover)))throw Error(`cover introuvable : assets/img/${item.cover} (${item.path})`);
  const img=`<img src="${url(`/assets/img/${item.cover}`)}" alt="${esc(item.cover_alt)}" width="1600" height="900" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
  return credit&&item.cover_credit?`<figure class="cover">${img}<figcaption>${esc(item.cover_credit)}</figcaption></figure>`:`<div class="cover">${img}</div>`;
}
function storeCta(lang,{primary=true}={}){
  const s=S(lang).store,{googlePlay,appStore}=config.stores;
  if(googlePlay||appStore)return `<div class="store">${googlePlay?`<a class="btn primary" href="${esc(googlePlay)}" rel="noopener">${ICON.phone}${s.googlePlay}</a>`:''}${appStore?`<a class="btn ${googlePlay?'ghost':'primary'}" href="${esc(appStore)}" rel="noopener">${ICON.phone}${s.appStore}</a>`:''}${googlePlay&&!appStore?`<span class="soon">${s.soon}</span>`:''}</div>`;
  return `<div class="store"><a class="btn ${primary?'primary':'ghost'}" href="mailto:${config.email}?subject=${encodeURIComponent(s.notifySubject)}">${ICON.mail}${s.notify}</a><span class="soon">${s.soon}</span></div>`;
}
const finalCta=lang=>{const s=S(lang);return `<section class="block band cta-final"><div class="wrap"><h2>${s.finalCta.title}</h2><p class="lead">${s.finalCta.lead}</p>${storeCta(lang)}</div></section>`;};
function headerCta(lang){
  const s=S(lang).store,{googlePlay,appStore}=config.stores,link=googlePlay||appStore;
  return link?`<a class="btn primary small" href="${esc(link)}" rel="noopener">${{fr:'Télécharger',en:'Download',es:'Descargar',de:'Laden'}[lang]}</a>`:`<a class="btn primary small" href="mailto:${config.email}?subject=${encodeURIComponent(s.notifySubject)}">${{fr:'Être prévenu',en:'Get notified',es:'Avísame',de:'Benachrichtigen'}[lang]}</a>`;
}
const phone=(lang,shot,{tilt=false,eager=false,alt=''}={})=>`<div class="phone${tilt?' tilt':''}"><img src="${url(`/assets/img/app-${['fr','en'].includes(lang)?lang:'en'}-${shot}.webp`)}" alt="${esc(alt)}" width="600" height="1067" ${eager?'':'loading="lazy" '}decoding="async"></div>`;
// Breadcrumbs: visible trail and its structured twin (crumbsLd).
const crumbs=(lang,items)=>`<nav aria-label="${SEO[lang].trail}"><ol class="crumbs">${items.map(([label,path],i)=>`<li>${i<items.length-1?`<a href="${url(path)}">${esc(label)}</a>`:`<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}</ol></nav>`;
const crumbsLd=items=>({'@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:abs(path)}))});
const readMinutes=words=>Math.max(1,Math.round(words/200));

// FAQ: the "## Questions fréquentes" / "## FAQ" / "## Frequently asked questions" section, one ### per question.
function faqOf(body){
  const section=body.split(/^## /m).find(s=>/^(Questions fréquentes|FAQ|Frequently asked questions|Preguntas frecuentes|Häufige Fragen)/i.test(s));
  if(!section)return [];
  return section.split(/^### /m).slice(1).map(block=>{const [q,...rest]=block.split('\n');return [q.trim(),rest.join(' ').replace(/\s+/g,' ').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/[*_`]/g,'').trim()];}).filter(([q,a])=>q&&a);
}
const faqLd=list=>list.length?{'@type':'FAQPage',mainEntity:list.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}:null;

// ---------- Layout ----------
const ORG={'@type':'Organization','@id':abs('/#org'),name:'KALIST',url:abs('/'),logo:{'@type':'ImageObject','@id':abs('/#logo'),url:abs('/assets/img/kalist-logo-512.png'),contentUrl:abs('/assets/img/kalist-logo-512.png'),width:512,height:512,caption:'KALIST'},image:{'@id':abs('/#logo')},email:config.email,
  sameAs:[config.stores.googlePlay.split('&')[0],config.stores.appStore,...Object.keys(PLATFORMS).map(k=>config.social?.[k])].filter(Boolean)};
// Every place where KALIST lives: stores first, then the accounts filled in site.config.mjs › social.
const platforms=lang=>`<nav class="platforms" aria-label="${esc(SEO[lang].follow)}"><ul><li><a href="${esc(config.stores.googlePlay)}" rel="noopener">Google Play</a></li>${config.stores.appStore?`<li><a href="${esc(config.stores.appStore)}" rel="noopener">App Store</a></li>`:''}${Object.entries(PLATFORMS).filter(([k])=>config.social?.[k]).map(([k,name])=>`<li><a href="${esc(config.social[k])}" rel="me noopener">${name}</a></li>`).join('')}</ul></nav>`;
const ogKey=path=>path.replace(/\.html$/,'').replace(/^\/|\/$/g,'').replace(/\//g,'-')||'home';
const ogImage=(path,lang)=>{const key=ogKey(path);return existsSync(join(ROOT,'assets/og',key+'.jpg'))?`/assets/og/${key}.jpg`:`/assets/og/${lang==='fr'?'home':'en'}.jpg`;};
const pages=[];
// White or black: runs before anything is drawn, so a visitor who chose black never sees a white flash. The pages are written in white;
// in black, every picture, film and 3D link added to the page takes its twin of the black studio (/assets/media/nuit/, same names).
const DESIGN=`<script>(()=>{const h=document.documentElement,A=['src','srcset','data-src','data-video','data-peak'],Q='img,video,[data-video]';
const fix=(e,dark)=>{for(const a of A){const v=e.getAttribute(a);if(!v)continue;const w=(dark?v.replace(/\\/assets\\/media\\/(?!nuit\\/)/g,'/assets/media/nuit/').replace(/hero-jour-/g,'hero-athlete-'):v.replace(/\\/assets\\/media\\/nuit\\//g,'/assets/media/').replace(/hero-athlete-/g,'hero-jour-'));if(w!==v)e.setAttribute(a,w);}};
const all=(root,dark)=>{if(root.matches?.(Q))fix(root,dark);root.querySelectorAll?.(Q).forEach(e=>fix(e,dark));};
const set=dark=>{h.dataset.design=dark?'dark':'light';document.querySelector('meta[name=theme-color]').content=dark?'#07070c':'#ffffff';};
let dark=false;try{dark=localStorage.getItem('kalist-design')==='dark';}catch{}
set(dark);window.kalistDesign={set,all};
if(dark){const o=new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&all(n,true))));o.observe(h,{childList:true,subtree:true});addEventListener('DOMContentLoaded',()=>{o.disconnect();all(document,true);});}
})()</script>`;
function layout(page){
  const {lang}=page,s=S(lang);
  const alternates=page.alternates??{[lang]:page.path};
  const switchPath=alternates.en&&lang!=='en'?alternates.en:home('en');
  const navLink=(key,path)=>`<a href="${url(path)}"${page.section===key?' aria-current="page"':''}>${s.nav[key]}</a>`;
  const links=`${navLink('guides',s.paths.guides)}${navLink('exercises',s.paths.exercises)}${navLink('blog',s.paths.blog)}<a href="${url(home(lang))}#app">${s.nav.app}</a>`;
  const langLink=LANGS.filter(l=>l!==lang).map(l=>`<a class="lang" href="${url(alternates[l]??home(l))}" hreflang="${l}" lang="${l}" title="${esc(STRINGS[l].switchLabel)}">${l.toUpperCase()}</a>`).join('');
  const image=abs(page.image??ogImage(page.path,lang));
  const ld=[ORG,{'@type':'WebSite','@id':abs('/#website'),url:abs('/'),name:'KALIST',inLanguage:LANGS,publisher:{'@id':abs('/#org')}},...(page.ld??[])].filter(Boolean);
  const legalLinks=[['privacy','/legal/privacy.html'],['terms','/legal/terms.html'],['notice',`/legal/terms.html#${lang==='fr'?'mentions':'legal-notice'}`],['support','/legal/support.html']];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex?'<meta name="robots" content="noindex">':`<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${abs(page.path)}">`}
${page.noindex?'':Object.entries(alternates).map(([l,p])=>`<link rel="alternate" hreflang="${l}" href="${abs(p)}">`).join('\n')}
${!page.noindex&&alternates.fr?`<link rel="alternate" hreflang="x-default" href="${abs(alternates.fr)}">`:''}
<meta property="og:type" content="${page.ogType??'website'}">
<meta property="og:site_name" content="KALIST">
<meta property="og:locale" content="${s.locale}">
<meta property="og:title" content="${esc(page.ogTitle??page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${abs(page.path)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(page.imageAlt??page.ogTitle??page.title)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(page.imageAlt??page.ogTitle??page.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
${DESIGN}
${config.googleSiteVerification?`<meta name="google-site-verification" content="${esc(config.googleSiteVerification)}">`:''}
<link rel="icon" href="${url('/favicon.ico')}" sizes="48x48">
<link rel="icon" href="${url('/assets/img/icon.svg')}" sizes="any" type="image/svg+xml">
<link rel="icon" href="${url('/assets/img/favicon-96.png')}" sizes="96x96" type="image/png">
<link rel="icon" href="${url('/assets/img/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${url('/assets/img/apple-touch-icon.png')}">
<link rel="preload" href="${url('/assets/fonts/barlow.ttf')}" as="font" type="font/ttf" crossorigin>
${page.preload??''}
<link rel="stylesheet" href="${url('/assets/site.css')}?v=${V.css}">
<link rel="alternate" type="application/rss+xml" title="KALIST" href="${url(lang==='fr'?'/feed.xml':`/${lang}/feed.xml`)}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">${s.skip}</a>
<header class="top"><div class="wrap">
<a class="brand" href="${url(home(lang))}" aria-label="KALIST — ${s.home}">${LOGO}</a>
<nav class="nav" aria-label="${s.menu}">${links}${langLink}</nav>
<button class="look" type="button" data-dark="${esc(s.toDark)}" data-light="${esc(s.toLight)}" aria-label="${esc(s.toDark)}" title="${esc(s.toDark)}">${ICON.moon}${ICON.sun}</button>
${headerCta(lang)}
<details class="menu"><summary aria-label="${s.menu}"><span></span></summary><nav aria-label="${s.menu}">${links}${langLink}</nav></details>
</div></header>
<main id="main">
${page.html}
</main>
<footer class="site"><div class="wrap">
<div class="foot">
<div><a class="brand" href="${url(home(lang))}" aria-label="KALIST — ${s.home}">${LOGO}</a><p>${esc(s.tagline)}</p><p><a href="mailto:${config.email}">${config.email}</a></p>${platforms(lang)}</div>
<div><h2>${s.nav.guides}</h2><ul>${content[lang].guides.map(g=>`<li><a href="${url(g.path)}">${esc(g.short||g.title)}</a></li>`).join('')}</ul></div>
<div><h2>${s.footer.site}</h2><ul><li><a href="${url(home(lang))}">${s.home}</a></li><li><a href="${url(s.paths.exercises)}">${s.nav.exercises}</a></li><li><a href="${url(s.paths.blog)}">${s.nav.blog}</a></li><li><a href="${url(home(lang))}#app">${s.nav.app}</a></li>${LANGS.filter(l=>l!==lang).map(l=>`<li><a href="${url(alternates[l]??home(l))}" hreflang="${l}" lang="${l}">${LANG_NAMES[l]}</a></li>`).join('')}</ul></div>
<div><h2>${s.footer.legal}</h2><ul>${legalLinks.map(([k,p])=>`<li><a href="${url(p)}">${s.footer[k]}</a></li>`).join('')}</ul></div>
</div>
<p class="health">${esc(s.health)}</p>
<div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(config.publisher)} · ${s.footer.rights}</span><span>KALIST</span></div>
</div></footer>
<script src="${url('/assets/site.js')}?v=${V.js}" data-live="${url('/assets/athlete3d/live.js')}?v=${V.live}" data-live-night="${url('/assets/athlete3d/live-nuit.js')}?v=${V.night}" defer></script>
</body>
</html>
`;
}
const add=page=>pages.push(page);

// ---------- Containers inside Markdown ----------
function containers(lang,item){
  let step=0;
  return (name,args,inner)=>{
    const s=S(lang);
    if(name==='step'){
      const m=byId[args];if(!m)throw Error(`${item.path} : mouvement inconnu « ${args} »`);step++;
      return `<section class="step" id="${m.id}"><div>${plate(m.id,lang,{auto:true})}</div><div><span class="step-num">${s.guide.step} ${step}</span><h3>${esc(m[lang].name)}</h3><ul class="chips"><li>${levelChip(m,lang)}</li><li><span class="chip">${esc(m[lang].equipment)}</span></li><li><span class="chip lime">${s.guide.target}${colon(lang)}${targetText(m,lang)}</span></li></ul>${inner}<p class="muscles">${s.guide.muscles}${colon(lang)}${esc(m[lang].muscles.join(', '))}</p><a class="more" href="${url(exPath(m,lang))}">${s.exercise.see}${colon(lang)}${esc(m[lang].name)} →</a></div></section>`;
    }
    if(name==='note')return `<div class="note">${inner}</div>`;
    if(name==='cta')return `<div class="in-app"><div><h3>${esc(args||s.guide.inApp)}</h3>${inner||`<p>${s.guide.inAppLead}</p>`}${storeCta(lang)}</div>${phone(lang,'mouvement',{alt:SEO[lang].appShot})}</div>`;
    if(name==='video'){
      const v=videoById[args];if(!v)throw Error(`${item.path} : vidéo inconnue « ${args} » (data/videos.json)`);
      (item.videos??=new Set()).add(v);return videoCard(v,lang);
    }
    if(name==='moves'){
      const ids=args.split(',').map(x=>x.trim()).filter(Boolean);
      for(const id of ids)if(!byId[id])throw Error(`${item.path} : mouvement inconnu « ${id} »`);
      return `<div class="grid three moves-inline">${ids.map(id=>moveCard(id,lang)).join('')}</div>`;
    }
    return `<div class="${esc(name)}">${inner}</div>`;
  };
}

// ---------- Home ----------
for(const lang of LANGS){
  const s=S(lang),c=content[lang];
  const guideCards=c.guides.slice(0,8).map(g=>guideCard(g,lang)).join('');
  const showcase=['pushup','pullup','lsit','handstand','front-lever','pistol'],in3d=['squat','pushup','pullup','muscle-up','dip','handstand','lsit','front-lever'];
  const html=`
<section class="hero">
<div class="hero-photo"><img src="${url('/assets/img/hero-jour-1152.webp')}" srcset="${url('/assets/img/hero-jour-720.webp')} 720w, ${url('/assets/img/hero-jour-1152.webp')} 1152w" sizes="(max-width:860px) 100vw, 620px" alt="${esc(s.hero.alt)}" width="1152" height="2048" fetchpriority="high"></div>
<div class="wrap">
<div>
<span class="eyebrow">${s.hero.eyebrow}</span>
<h1>${esc(s.hero.title)}</h1>
<p class="lead">${esc(s.hero.lead)}</p>
<div class="hero-actions">${storeCta(lang)}</div>
<a href="${url(s.paths.guides)}">${s.hero.secondary} →</a>
</div>
</div>
</section>
<div class="wrap"><div class="stats">${s.stats.map(([n,l])=>`<div><strong>${n}</strong><span>${l}</span></div>`).join('')}</div></div>
<section class="block band" id="modeles-3d"><div class="wrap live-show">
<div><span class="eyebrow">${s.live.eyebrow}</span><h2>${s.live.title}</h2><p class="lead">${s.live.lead}</p>
<ul class="live-picks" aria-label="${esc(s.live.pick)}">${in3d.map((id,i)=>`<li><a href="${url(exPath(byId[id],lang))}" data-pick="${id}"${i?'':' aria-current="true"'} data-video="${url(`/assets/media/${byId[id].media.video}`)}" data-peak="${url(`/assets/media/${byId[id].media.peak}`)}">${esc(byId[id][lang].name)}</a></li>`).join('')}</ul></div>
${live(in3d[0],lang,plate(in3d[0],lang,{auto:true,button:false,large:true}))}
</div></section>
<section class="block" id="app"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${s.features.eyebrow}</span><h2>${s.features.title}</h2></div></div>
<div class="grid four">${s.features.items.map(([t,d],i)=>`<article class="card feature"><span class="num">${i+1}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>
</div></section>
<section class="block band"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${s.shots.eyebrow}</span><h2>${s.shots.title}</h2></div></div>
<div class="shots">${s.shots.items.map(([shot,cap])=>`<figure>${phone(lang,shot,{alt:cap})}<figcaption>${cap}</figcaption></figure>`).join('')}</div>
</div></section>
<section class="block"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${s.guidesBlock.eyebrow}</span><h2>${s.guidesBlock.title}</h2><p class="lead">${s.guidesBlock.lead}</p></div><a class="btn ghost" href="${url(s.paths.guides)}">${s.guidesBlock.all}${ICON.arrow}</a></div>
<div class="grid four">${guideCards}</div>
</div></section>
<section class="block band"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${s.libraryBlock.eyebrow}</span><h2>${s.libraryBlock.title}</h2><p class="lead">${s.libraryBlock.lead}</p></div><a class="btn ghost" href="${url(s.paths.exercises)}">${s.libraryBlock.cta}${ICON.arrow}</a></div>
<div class="grid three">${showcase.map(id=>`<a class="guide-card" href="${url(exPath(byId[id],lang))}">${plate(id,lang,{auto:true,button:false})}<h3>${esc(byId[id][lang].name)}</h3><div class="meta">${levelChip(byId[id],lang)}<span class="chip">${esc(byId[id][lang].category)}</span></div></a>`).join('')}</div>
</div></section>
${videos.some(v=>v.home)?`<section class="block" id="videos"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${SEO[lang].videos.eyebrow}</span><h2>${SEO[lang].videos.title}</h2></div>${config.social?.youtube?`<a class="btn ghost" href="${esc(config.social.youtube)}" rel="me noopener">YouTube${ICON.arrow}</a>`:''}</div>
<div class="yt-grid">${videos.filter(v=>v.home).slice(0,4).map(v=>videoCard(v,lang)).join('')}</div>
</div></section>`:''}
<section class="block"><div class="wrap privacy"><div class="shield">${ICON.shield}</div><div><span class="eyebrow">${s.privacy.eyebrow}</span><h2>${s.privacy.title}</h2><p class="lead" style="margin-top:14px">${s.privacy.lead}</p></div></div></section>
${c.blog.length?`<section class="block band"><div class="wrap">
<div class="block-head"><div><span class="eyebrow">${s.blogBlock.eyebrow}</span><h2>${s.blogBlock.title}</h2></div><a class="btn ghost" href="${url(s.paths.blog)}">${s.blogBlock.all}${ICON.arrow}</a></div>
<div class="grid">${c.blog.slice(0,3).map(p=>postCard(p,lang,'h3')).join('')}</div>
</div></section>`:''}
<section class="block"><div class="wrap">
<div class="block-head"><div><h2>${s.faqTitle}</h2></div></div>
<div class="faq">${s.faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>
${finalCta(lang)}`;
  add({lang,path:home(lang),alternates:homeAlternates,section:'home',
    title:{fr:'KALIST — Application de calisthenics et street workout',en:'KALIST — Calisthenics app: programs, skills and camera coach',es:'KALIST — App de calistenia con entrenador por cámara',de:'KALIST — Calisthenics-App: Skills, Pläne und Kamera-Coach'}[lang],
    description:{fr:`Application de calisthenics : programmes au poids du corps, ${movements.length} mouvements animés, parcours de figures et coach caméra sur votre téléphone.`,en:`Calisthenics app: bodyweight programs, ${movements.length} animated movements, skill paths from first pull-up to front lever, and an on-device camera coach.`,es:`App de calistenia: programas con el peso corporal, ${movements.length} movimientos animados, rutas de la primera dominada al front lever y entrenador con cámara.`,de:`Calisthenics-App: Trainingspläne mit dem Körpergewicht, ${movements.length} animierte Bewegungen, Skill-Pfade vom ersten Klimmzug zum Front Lever und Kamera-Coach.`}[lang],
    preload:`<link rel="preload" as="image" href="${url('/assets/img/hero-jour-1152.webp')}" imagesrcset="${url('/assets/img/hero-jour-720.webp')} 720w, ${url('/assets/img/hero-jour-1152.webp')} 1152w" imagesizes="(max-width:860px) 100vw, 620px" fetchpriority="high">`,
    ld:[{'@type':'MobileApplication','@id':abs('/#app'),name:'KALIST',operatingSystem:'Android',downloadUrl:config.stores.googlePlay,installUrl:config.stores.googlePlay,applicationCategory:'HealthApplication',inLanguage:['fr','en','es','de','zh'],description:s.tagline,publisher:{'@id':abs('/#org')},image:abs('/assets/img/kalist-logo-512.png'),
      offers:{'@type':'Offer',price:0,priceCurrency:'EUR'},screenshot:s.shots.items.map(([shot,cap])=>imageLd(`/assets/img/app-${lang==='fr'?'fr':'en'}-${shot}.webp`,600,1067,cap))},faqLd(s.faq),...videos.filter(v=>v.home).slice(0,4).map(v=>youtubeLd(v,lang))],
    videos:videos.filter(v=>v.home).slice(0,4),
    html});
}

function guideCard(g,lang,tag='h3'){
  const s=S(lang),steps=g.steps.length,first=byId[g.steps[0]],top=byId[g.steps.at(-1)],last=g.hero||g.image||top.id;
  return `<a class="guide-card" href="${url(g.path)}">${plate(last,lang,{button:false})}<div class="meta"><span class="chip lime">${steps} ${s.guide.steps}</span><span class="chip">${first.level===top.level?esc(top[lang].level):`${esc(first[lang].level)} → ${esc(top[lang].level)}`}</span></div><${tag}>${esc(g.short||g.title)}</${tag}><p>${esc(g.summary||g.description)}</p></a>`;
}
function postCard(p,lang,tag='h2'){
  const s=S(lang);
  return `<a class="post-card" href="${url(p.path)}">${p.cover?cover(p):plate(p.image||'pushup',lang,{button:false})}<div><time datetime="${p.date}">${s.date(p.date)}</time><${tag}>${esc(p.title)}</${tag}><p>${esc(p.description)}</p></div></a>`;
}

// ---------- Guides and blog articles ----------
for(const lang of LANGS){
  const s=S(lang);
  for(const kind of ['guides','blog']){
    for(const item of content[lang][kind]){
      const md=markdown(item.body,{lang,url:mdUrl,container:containers(lang,item),figure:mdFigure(lang),imageSize:mdImageSize});
      item.md=md;
      const alternates=Object.fromEntries(twins(item).map(x=>[x.lang,x.path]));
      const section=kind==='guides'?'guides':'blog';
      const trail=[[s.home,home(lang)],[s.crumbs[section],s.paths[section]],[item.short||item.title,item.path]];
      const hero=item.hero||item.image||(paths.find(x=>x.id===item.skill)?.steps.at(-1))||'pushup';
      const minutes=readMinutes(md.words);
      const toc=md.headings.filter(h=>h.level===2);
      // Blog : articles proches d'abord (tags communs), puis les plus récents. Guides : même famille d'abord (tags communs), puis les suivants de la liste.
      const sharedTags=x=>(x.tags||[]).filter(t=>(item.tags||[]).includes(t)).length;
      const related=kind==='guides'
        ? [...content[lang].guides.slice(content[lang].guides.indexOf(item)+1),...content[lang].guides.slice(0,content[lang].guides.indexOf(item))].sort((a,b)=>sharedTags(b)-sharedTags(a)).slice(0,3)
        : content[lang].blog.filter(x=>x!==item).sort((a,b)=>sharedTags(b)-sharedTags(a)).slice(0,3);
      // Précédent / suivant dans la collection (blog trié du plus récent au plus ancien).
      const coll=content[lang][kind],idx=coll.indexOf(item);
      const newer=idx>0?coll[idx-1]:null,older=idx>=0&&idx<coll.length-1?coll[idx+1]:null;
      const prevNext=kind==='blog'&&(older||newer)?`<nav class="prev-next" aria-label="${s.blog.navLabel}">${older?`<a href="${url(older.path)}" rel="prev"><span>← ${s.blog.prev}</span><strong>${esc(older.title)}</strong></a>`:'<span></span>'}${newer?`<a class="next" href="${url(newer.path)}" rel="next"><span>${s.blog.next} →</span><strong>${esc(newer.title)}</strong></a>`:''}</nav>`:'';
      const html=`
<header class="page-head"><div class="wrap">
${crumbs(lang,trail)}
<div class="article-hero"><div>
<span class="eyebrow">${kind==='guides'?s.guide.eyebrow:s.blog.eyebrow}</span>
<h1>${esc(item.title)}</h1>
<p class="lead">${esc(item.description)}</p>
<div class="meta-row">${item.steps?`<span class="chip lime">${item.steps.length} ${s.guide.steps}</span>`:''}<span class="chip">${minutes} ${s.guide.read}</span><span class="chip"><span>${s.guide.updated} <time datetime="${item.updated||item.date}">${s.date(item.updated||item.date)}</time></span></span></div>
</div>${item.cover?cover(item,{eager:true,credit:true}):plate(hero,lang,{auto:true,eager:true,large:true})}</div>
</div></header>
<div class="wrap article">
<article class="prose">${md.html}${prevNext}</article>
<aside>${toc.length>2?`<nav class="toc" aria-label="${s.guide.toc}"><strong>${s.guide.toc}</strong>${toc.map(h=>`<a href="#${h.id}">${esc(h.text)}</a>`).join('')}</nav>`:''}</aside>
</div>
<section class="block band"><div class="wrap">
<div class="block-head"><div><h2>${kind==='guides'?s.guide.related:s.blog.related}</h2></div><a class="btn ghost" href="${url(kind==='guides'?s.paths.guides:s.paths.blog)}">${kind==='guides'?s.guidesBlock.all:s.blog.all}${ICON.arrow}</a></div>
<div class="grid three">${related.map(g=>kind==='guides'?guideCard(g,lang):postCard(g,lang,'h3')).join('')}</div>
</div></section>${finalCta(lang)}`;
      add({lang,path:item.path,alternates,section,ogType:'article',
        title:`${item.seo_title||item.title} | KALIST`,ogTitle:item.title,description:item.description,
        imageAlt:item.cover_alt??(item.keyword?`${item.title} — ${item.keyword}`:item.title),
        ld:[{'@type':kind==='guides'?'Article':'BlogPosting',headline:item.title,description:item.description,inLanguage:lang,
          datePublished:item.date,dateModified:item.updated||item.date,mainEntityOfPage:abs(item.path),image:[item.cover?imageLd(`/assets/img/${item.cover}`,...sizes.get(`assets/img/${item.cover}`),item.cover_alt):imageLd(`/assets/media/${hero}-large.webp`,byId[hero].media.largeWidth,byId[hero].media.largeHeight,SEO[lang].hero(byId[hero][lang])),abs(ogImage(item.path,lang))],
          author:{'@type':'Organization',name:'KALIST',url:abs('/')},publisher:{'@id':abs('/#org')},keywords:[item.keyword,...(item.tags||[])].filter(Boolean).join(', ')},
          crumbsLd(trail),faqLd(faqOf(item.body)),...[...(item.videos??[])].map(v=>youtubeLd(v,lang))],
        videos:[...(item.videos??[])],html,item});
    }
  }
}

// ---------- Guide and blog indexes ----------
const MORE=['back-lever-progression','dragon-flag-progression','drapeau-humain-progression']; // progressions told in the blog (French slugs)
for(const lang of LANGS){
  const s=S(lang);
  const gp=s.paths.guides,bp=s.paths.blog;
  const more=MORE.map(slug=>content.fr.blog.find(x=>x.slug===slug)).flatMap(x=>x?twins(x).filter(y=>y.lang===lang):[]);
  const gTrail=[[s.home,home(lang)],[s.crumbs.guides,gp]],bTrail=[[s.home,home(lang)],[s.crumbs.blog,bp]];
  add({lang,path:gp,alternates:Object.fromEntries(LANGS.map(l=>[l,STRINGS[l].paths.guides])),section:'guides',
    title:{fr:'Guides de progression calisthenics | KALIST',en:'Calisthenics progression guides | KALIST',es:'Guías de progresión de calistenia | KALIST',de:'Calisthenics-Progressions-Anleitungen | KALIST'}[lang],
    description:{fr:'Quatorze progressions animées : première pompe, première traction, muscle-up, front lever, planche, handstand, L-sit, pistol squat, grand écart et plus.',en:'Fourteen animated progressions: first push-up, first pull-up, muscle-up, front lever, planche, handstand, L-sit, pistol squat, front split and more.',es:'Catorce progresiones animadas: primera flexión, primera dominada, muscle-up, front lever, planche, handstand, L-sit, pistol squat, spagat y más.',de:'Vierzehn animierte Progressionen: erster Liegestütz, erster Klimmzug, Muscle-up, Front Lever, Planche, Handstand, L-Sit, Pistol Squat, Spagat und mehr.'}[lang],
    ld:[crumbsLd(gTrail),{'@type':'CollectionPage',name:s.guidesBlock.title,inLanguage:lang,url:abs(gp),mainEntity:{'@type':'ItemList',numberOfItems:content[lang].guides.length,itemListElement:content[lang].guides.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.title,url:abs(g.path)}))}}],
    html:`<header class="page-head"><div class="wrap">${crumbs(lang,gTrail)}<span class="eyebrow">${s.guidesBlock.eyebrow}</span><h1>${{fr:'Guides de progression calisthenics',en:'Calisthenics progression guides',es:'Guías de progresión de calistenia',de:'Calisthenics-Progressions-Anleitungen'}[lang]}</h1><p class="lead">${s.guidesBlock.lead}</p></div></header>
<section class="block"><div class="wrap"><div class="grid four">${content[lang].guides.map(g=>guideCard(g,lang,'h2')).join('')}</div></div></section>
${more.length?`<section class="block band"><div class="wrap"><div class="block-head"><div><h2>${s.guidesBlock.more}</h2><p class="lead">${s.guidesBlock.moreLead}</p></div><a class="btn ghost" href="${url(bp)}">${s.blogBlock.all}${ICON.arrow}</a></div><div class="grid three">${more.map(x=>postCard(x,lang,'h3')).join('')}</div></div></section>`:''}${finalCta(lang)}`});
  add({lang,path:bp,alternates:Object.fromEntries(LANGS.map(l=>[l,STRINGS[l].paths.blog])),section:'blog',
    title:{fr:'Blog calisthenics et street workout | KALIST',en:'Calisthenics blog: advice and programs | KALIST',es:'Blog de calistenia y street workout | KALIST',de:'Calisthenics-Blog: Tipps und Trainingspläne | KALIST'}[lang],
    description:{fr:'Conseils de calisthenics et de street workout : débuter, s’entraîner à la maison sans matériel, réussir ses tractions et progresser au poids du corps.',en:'Calisthenics and street workout advice: get started, train at home without equipment, master pull-ups and progress with bodyweight training.',es:'Consejos de calistenia y street workout: empezar, entrenar en casa sin material, lograr tus dominadas y progresar con el peso corporal.',de:'Tipps zu Calisthenics und Street Workout: Einstieg, Training zu Hause ohne Geräte, Klimmzüge lernen und mit dem Körpergewicht besser werden.'}[lang],
    ld:[crumbsLd(bTrail),{'@type':'Blog',name:s.blog.eyebrow,inLanguage:lang,url:abs(bp),publisher:{'@id':abs('/#org')}}],
    html:`<header class="page-head"><div class="wrap">${crumbs(lang,bTrail)}<span class="eyebrow">${s.blogBlock.eyebrow}</span><h1>${s.blog.eyebrow}</h1><p class="lead">${esc({fr:'Débuter, s’entraîner à la maison, choisir ses exercices : des conseils concrets pour progresser au poids du corps.',en:'Getting started, training at home, choosing your exercises: practical advice to progress with bodyweight training.',es:'Empezar, entrenar en casa, elegir tus ejercicios: consejos prácticos para progresar con el peso corporal.',de:'Starten, zu Hause trainieren, Übungen wählen: praktische Tipps für Fortschritt mit dem eigenen Körpergewicht.'}[lang])}</p></div></header>
<section class="block"><div class="wrap"><div class="grid">${content[lang].blog.map(p=>postCard(p,lang)).join('')}</div></div></section>${finalCta(lang)}`});
}

// ---------- Exercise library ----------
for(const lang of LANGS){
  const s=S(lang),L=s.library,path=s.paths.exercises;
  const trail=[[s.home,home(lang)],[s.crumbs.exercises,path]];
  const cats=[...new Set(movements.map(m=>m.category))];
  const guideFor=id=>{const p=paths.find(x=>x.steps.includes(id));const g=p&&content[lang].guides.find(x=>x.skill===p.id);return g??content[lang].guides.find(x=>!x.skillPath&&x.steps.includes(id));};
  const levelNames=[0,1,2].map(l=>movements.find(m=>m.level===l)[lang].level);
  const cards=[0,1,2].map(level=>`<div class="level-head" data-level="${level}"><h2>${esc(levelNames[level])}</h2><span class="chip">${movements.filter(m=>m.level===level).length} ${L.count}</span></div>`+
    movements.filter(m=>m.level===level).map(m=>{const g=guideFor(m.id);return `<article class="move" id="${m.id}" data-cat="${m.category}" data-level="${m.level}">${plate(m.id,lang)}<h3><a href="${url(exPath(m,lang))}">${esc(m[lang].name)}</a></h3><div class="meta">${levelChip(m,lang)}<span class="chip">${esc(m[lang].category)}</span><span class="chip">${esc(m[lang].equipment)}</span></div><p>${esc(m[lang].cue)}</p><p class="muscles">${L.target}${colon(lang)}${targetText(m,lang)} · ${s.guide.muscles}${colon(lang)}${esc(m[lang].muscles.join(', '))}</p><a class="more" href="${url(exPath(m,lang))}">${s.exercise.see} →</a>${g?`<a class="more" href="${url(g.path)}">${L.partOf}${colon(lang)}${esc(g.short||g.title)} →</a>`:''}</article>`;}).join('')).join('');
  add({lang,path,alternates:Object.fromEntries(LANGS.map(l=>[l,STRINGS[l].paths.exercises])),section:'exercises',
    title:{fr:`Exercices de calisthenics : ${movements.length} mouvements animés | KALIST`,en:`Calisthenics exercises: ${movements.length} animated movements | KALIST`,es:`Ejercicios de calistenia: ${movements.length} movimientos animados | KALIST`,de:`Calisthenics-Übungen: ${movements.length} animierte Bewegungen | KALIST`}[lang],
    description:{fr:'Liste des exercices de calisthenics du débutant à l’avancé : pompes, tractions, dips, gainage, jambes, anneaux et figures, avec animation et muscles travaillés.',en:'Calisthenics exercise list from beginner to advanced: push-ups, pull-ups, dips, core, legs, rings and skills, each with an animation and the muscles worked.',es:'Ejercicios de calistenia de principiante a avanzado: flexiones, dominadas, fondos, core, piernas, anillas y figuras, con animación y músculos trabajados.',de:'Calisthenics-Übungen für Anfänger bis Fortgeschrittene: Liegestütze, Klimmzüge, Dips, Core, Beine, Ringe und Skills, mit Animation und Muskeln.'}[lang],
    ld:[crumbsLd(trail),{'@type':'CollectionPage',name:s.libraryBlock.title,inLanguage:lang,url:abs(path)}],
    html:`<header class="page-head"><div class="wrap">${crumbs(lang,trail)}<span class="eyebrow">${s.libraryBlock.eyebrow}</span><h1>${esc({fr:`Exercices de calisthenics : ${movements.length} mouvements animés`,en:`Calisthenics exercises: ${movements.length} animated movements`,es:`Ejercicios de calistenia: ${movements.length} movimientos animados`,de:`Calisthenics-Übungen: ${movements.length} animierte Bewegungen`}[lang])}</h1><p class="lead">${esc(s.libraryBlock.lead)}</p></div></header>
<section class="block" style="padding-top:40px"><div class="wrap">
<div role="group" aria-label="${L.category}" class="filters"><button type="button" data-filter="cat" data-value="all" aria-pressed="true">${L.all}</button>${cats.map(c=>`<button type="button" data-filter="cat" data-value="${c}" aria-pressed="false">${esc(movements.find(m=>m.category===c)[lang].category)}</button>`).join('')}</div>
<div role="group" aria-label="${L.level}" class="filters"><button type="button" data-filter="level" data-value="all" aria-pressed="true">${L.allLevels}</button>${levelNames.map((n,i)=>`<button type="button" data-filter="level" data-value="${i}" aria-pressed="false">${esc(n)}</button>`).join('')}</div>
<p class="result-count" data-count data-template="{n} ${L.count}" aria-live="polite">${movements.length} ${L.count}</p>
<div class="library" data-library>${cards}</div>
</div></section>${finalCta(lang)}`});
}

// ---------- One page per exercise ----------
// Text comes from the app (`npm run sync`): technique, mistakes, safety and the camera coach's checks.
const fit=(list,max)=>list.find(t=>t.length<=max)??list.at(-1);
// Blog articles about a movement: the article's own movement first, then articles that link to it, then those that show it.
function articlesAbout(m,lang){
  const score=a=>{let n=0;
    if(a.image===m.id||a.hero===m.id)n+=4;
    if(new RegExp(`/#${m.id}\\)`).test(a.body))n+=2;
    if([...a.body.matchAll(/^::: (?:moves|step) (.+)$/gm)].some(x=>x[1].split(',').map(i=>i.trim()).includes(m.id)))n+=1;
    if(a.body.includes(`/assets/media/${m.id}-peak.webp`))n+=1;
    return n;};
  return content[lang].blog.map(a=>[score(a),a]).filter(([n])=>n).sort((a,b)=>b[0]-a[0]).slice(0,3).map(([,a])=>a);
}
const EX_SEO={"dragon-flag": {"en": ["Dragon flag: technique, muscles & progressions | KALIST", "Dragon flag: the advanced core exercise made famous by Bruce Lee. Technique, muscles worked (abs, hip flexors), mistakes and progression to the full hold."], "fr": ["Dragon flag : technique, muscles et progression | KALIST", "Dragon flag : le gainage avancé rendu célèbre par Bruce Lee. Technique, muscles travaillés (abdominaux, fléchisseurs de hanche), erreurs et progression."], "es": ["Dragon flag: técnica, músculos y progresión | KALIST", "Dragon flag: el ejercicio avanzado de core popularizado por Bruce Lee. Técnica, músculos que trabajan (core, flexores de cadera), errores y progresión."], "de": ["Dragon Flag: Technik, Muskeln & Progression | KALIST", "Dragon Flag: die fortgeschrittene Rumpfübung, bekannt durch Bruce Lee. Technik, trainierte Muskeln (Rumpf, Hüftbeuger), Fehler und Progression."]}, "dead-bug": {"en": ["Dead bug exercise: technique, benefits & mistakes | KALIST", "Dead bug: the beginner core exercise that teaches lower-back control. Step-by-step technique, muscles worked, benefits and the mistakes to avoid."], "fr": ["Dead bug : technique, bienfaits et erreurs | KALIST", "Dead bug : l'exercice de gainage débutant qui apprend à contrôler le bas du dos. Technique pas à pas, muscles travaillés, bienfaits et erreurs à éviter."], "es": ["Dead bug: técnica, beneficios y errores | KALIST", "Dead bug: el ejercicio de core para principiantes que enseña a controlar la zona lumbar. Técnica paso a paso, músculos, beneficios y errores que evitar."], "de": ["Dead Bug: Technik, Vorteile & Fehler | KALIST", "Dead Bug: die Rumpfübung für Anfänger, die Kontrolle über den unteren Rücken lehrt. Technik Schritt für Schritt, Muskeln, Vorteile und Fehler."]}, "hollow": {"en": ["Hollow body hold: technique, benefits & progressions | KALIST", "Hollow body hold: the foundation position of calisthenics. Technique, muscles worked, hold targets and progressions toward the L-sit and front lever."], "fr": ["Hollow body : technique, bienfaits et progressions | KALIST", "Hollow body : la position de base du calisthenics. Technique, muscles travaillés, objectifs de maintien et progressions vers le L-sit et le front lever."], "es": ["Hollow body: técnica, beneficios y progresiones | KALIST", "Hollow body: la posición base de la calistenia. Técnica, músculos que trabajan, objetivos de mantenimiento y progresiones hacia el L-sit y el front lever."], "de": ["Hollow Body Hold: Technik, Vorteile & Progressionen | KALIST", "Hollow Body Hold: die Grundposition im Calisthenics. Technik, trainierte Muskeln, Halteziele und Progressionen zum L-Sit und Front Lever."]}, "low-bar-transition": {"en": ["Muscle-up transition: low-bar drill & technique | KALIST", "Muscle-up transition: learn the hardest part of the muscle-up with low-bar drills. Prerequisites (pull-ups, dips), technique and mistakes to avoid."], "fr": ["Transition du muscle-up : exercice à la barre basse | KALIST", "Transition du muscle-up : apprenez la partie la plus dure du muscle-up avec les exercices à barre basse. Prérequis (tractions, dips), technique et erreurs."], "es": ["Transición del muscle-up: ejercicios en barra baja | KALIST", "Transición del muscle-up: aprende la parte más difícil del muscle-up con ejercicios en barra baja. Requisitos (dominadas, fondos), técnica y errores."], "de": ["Muscle-Up-Übergang: Übung an der niedrigen Stange | KALIST", "Muscle-up-Übergang: Lerne den schwersten Teil des Muscle-Ups mit Übungen an der niedrigen Stange. Voraussetzungen (Klimmzüge, Dips), Technik und Fehler."]}, "lsit": {"en": ["L-sit: how to hold it, muscles & progressions | KALIST", "L-sit: the static hold on parallel bars that builds core and hip flexors. Technique, muscles worked, common mistakes and links to the full progression."], "fr": ["L-sit : technique, muscles et progressions | KALIST", "L-sit : le maintien statique aux barres parallèles qui renforce abdominaux et fléchisseurs de hanche. Technique, muscles, erreurs et progression complète."], "es": ["L-sit: técnica, músculos y progresiones | KALIST", "L-sit: la mantención estática en barras paralelas que fortalece core y flexores de cadera. Técnica, músculos que trabajan, errores y progresión completa."], "de": ["L-Sit: Technik, Muskeln & Progressionen | KALIST", "L-Sit: die statische Halteposition am Barren für Rumpf und Hüftbeuger. Technik, trainierte Muskeln, häufige Fehler und die komplette Progression."]}, "front-lever": {"en": ["Front lever: technique, muscles & how to learn it | KALIST", "Front lever: the advanced bar hold, body horizontal in one line. Technique, muscles worked (back, core, shoulders), mistakes and progression steps."], "fr": ["Front lever : technique, muscles et apprentissage | KALIST", "Front lever : le maintien avancé à la barre, corps horizontal en une ligne. Technique, muscles travaillés (dos, abdominaux, épaules), erreurs et étapes."], "es": ["Front lever: técnica, músculos y cómo aprenderlo | KALIST", "Front lever: la mantención avanzada en barra, con el cuerpo horizontal en una línea. Técnica, músculos (espalda, core, hombros), errores y progresión."], "de": ["Front Lever: Technik, Muskeln & lernen | KALIST", "Front Lever: fortgeschrittene Halteposition an der Stange, Körper waagerecht in einer Linie. Technik, Muskeln (Rücken, Rumpf, Schultern) und Progression."]}, "full-planche": {"en": ["Full planche: what it is, muscles & prerequisites | KALIST", "Full planche: the hardest planche hold, body floating horizontal on straight arms. Muscles worked, prerequisites and the progression path to get there."], "fr": ["Planche complète : définition, muscles et prérequis | KALIST", "Planche complète : la figure de planche la plus dure, corps horizontal sur bras tendus. Muscles travaillés, prérequis et chemin de progression pour y arriver."], "es": ["Plancha completa: qué es, músculos y requisitos | KALIST", "Plancha completa: la figura de plancha más difícil, con el cuerpo horizontal sobre los brazos extendidos. Músculos, requisitos y progresión para lograrla."], "de": ["Volle Planche: Definition, Muskeln & Voraussetzungen | KALIST", "Volle Planche: die schwerste Planche-Halteposition, Körper waagerecht auf gestreckten Armen. Trainierte Muskeln, Voraussetzungen und der Weg dorthin."]}};
const EX_LINKS={"dragon-flag": {"fr": ["/blog/dragon-flag-progression/", "Lire l'article complet : la progression du dragon flag pas à pas"], "en": ["/en/blog/dragon-flag-progression/", "Read the full article: the dragon flag progression step by step"], "es": ["/es/blog/progresion-dragon-flag/", "Lee el artículo completo: la progresión del dragon flag paso a paso"], "de": ["/de/blog/dragon-flag-progression/", "Zum vollständigen Artikel: die Dragon-Flag-Progression Schritt für Schritt"]}, "dead-bug": {"fr": ["/blog/hollow-body-gainage/", "À lire ensuite : les progressions du hollow body"], "en": ["/en/blog/hollow-body-hold-progressions/", "Read next: hollow body hold progressions"], "es": ["/es/blog/hollow-body-posicion-hueca/", "Leer a continuación: progresiones del hollow body"], "de": ["/de/blog/hollow-body-hold-uebung/", "Weiterlesen: Hollow-Body-Progressionen"]}, "hollow": {"fr": ["/blog/hollow-body-gainage/", "Lire l'article complet : les progressions du hollow body"], "en": ["/en/blog/hollow-body-hold-progressions/", "Read the full article: hollow body hold progressions"], "es": ["/es/blog/hollow-body-posicion-hueca/", "Lee el artículo completo: progresiones del hollow body"], "de": ["/de/blog/hollow-body-hold-uebung/", "Zum vollständigen Artikel: Hollow-Body-Progressionen"]}};

for(const lang of LANGS){
  const s=S(lang),E=s.exercise,lib=s.paths.exercises;
  for(const m of movements){
    const t=m[lang],name=t.name,path=exPath(m,lang);
    const trail=[[s.home,home(lang)],[s.crumbs.exercises,lib],[name,path]];
    const target=targetText(m,lang),muscles=t.muscles.map(x=>x.toLowerCase()).join(', ');
    const steps=t.steps;
    const inPaths=paths.filter(p=>p.steps.includes(m.id)).map(p=>{const i=p.steps.indexOf(m.id);return {p,i,prev:p.steps[i-1],next:p.steps[i+1],guide:content[lang].guides.find(g=>g.skill===p.id)};});
    const inGuides=content[lang].guides.filter(g=>!g.skillPath&&g.steps.includes(m.id)).map(g=>{const i=g.steps.indexOf(m.id);return {g,i,prev:inPaths.length?null:g.steps[i-1],next:inPaths.length?null:g.steps[i+1]};});
    for(const x of inGuides.slice(1))x.prev=x.next=null; // one pair of neighbours is enough
    const near=new Set([m.id,...inGuides.flatMap(x=>[x.prev,x.next]),...inPaths.flatMap(x=>[x.prev,x.next])]);
    const at=movements.indexOf(m);
    const related=movements.filter(x=>x.category===m.category&&!near.has(x.id))
      .sort((a,b)=>Math.abs(a.level-m.level)-Math.abs(b.level-m.level)||Math.abs(movements.indexOf(a)-at)-Math.abs(movements.indexOf(b)-at)).slice(0,3);
    const coach=t.coach.rows.length>0;
    const about=articlesAbout(m,lang),clips=videos.filter(v=>v.exercises?.includes(m.id));
    const sections=[
      ['steps',E.steps,`<ol>${steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`],
      ['muscles',E.muscles,`<p>${esc(E.musclesLead)}</p><ul>${t.muscles.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`],
      ['mistakes',E.mistakes,`<ul>${t.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="note"><p><strong>${E.safety}</strong> ${esc(t.safety)}</p></div>`],
      coach?['coach',E.coach,`<p>${esc(E.coachLead)}</p><p>${esc(t.coach.intro)}</p><ul class="coach-rows">${t.coach.rows.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`]:null,
      inPaths.length||inGuides.length?['progression',E.progression,inPaths.map(x=>`<p>${E.inPath(x.guide?`<a href="${url(x.guide.path)}">${esc(x.p[lang])}</a>`:esc(x.p[lang]),x.i+1,x.p.steps.length)}</p>${x.prev||x.next?`<div class="grid three moves-inline">${x.prev?moveCard(x.prev,lang,E.before):''}${x.next?moveCard(x.next,lang,E.after):''}</div>`:''}`).join('')+inGuides.map(x=>`<p>${E.inGuide(`<a href="${url(x.g.path)}">${esc(x.g.short)}</a>`,x.i+1,x.g.steps.length)}</p>${x.prev||x.next?`<div class="grid three moves-inline">${x.prev?moveCard(x.prev,lang,E.before):''}${x.next?moveCard(x.next,lang,E.after):''}</div>`:''}`).join('')]:null,
      clips.length?['videos',SEO[lang].videos.of(name),`<div class="yt-grid">${clips.map(v=>videoCard(v,lang)).join('')}</div>`]:null,
      about.length?['articles',SEO[lang].articles,`<ul>${about.map(a=>`<li><a href="${url(a.path)}">${esc(lang==='fr'?a.title.replace(/ ([:;?!»])/g,'\u00a0$1'):a.title)}</a></li>`).join('')}</ul>`]:null
    ].filter(Boolean);
    const anchor=id=>E.ids[id]??id;
    const html=`
<header class="page-head"><div class="wrap">
${crumbs(lang,trail)}
<div class="article-hero"><div>
<span class="eyebrow">${esc(E.eyebrow)} · ${esc(t.category)}</span>
<h1>${esc(name)}</h1>
<p class="lead">${esc(t.description)}</p>
<div class="meta-row">${levelChip(m,lang)}<span class="chip">${esc(t.equipment)}</span><span class="chip lime">${s.guide.target}${colon(lang)}${target}</span></div>
</div>${live(m.id,lang,plate(m.id,lang,{auto:true,eager:true,large:true}))}</div>
</div></header>
<div class="wrap article">
<article class="prose">
${sections.map(([id,title,body])=>`<h2 id="${anchor(id)}">${esc(title)}</h2>\n${body}`).join('\n')}${(EX_LINKS[m.id]&&EX_LINKS[m.id][lang])?`\n<p><a class="more" href="${url(EX_LINKS[m.id][lang][0])}">${esc(EX_LINKS[m.id][lang][1])} →</a></p>`:''}
<div class="in-app"><div><h3>${E.inApp}</h3><p>${coach?E.inAppCoach:E.inAppLead}</p>${storeCta(lang)}</div>${phone(lang,'mouvement',{alt:SEO[lang].appShot})}</div>
</article>
<aside><nav class="toc" aria-label="${s.guide.toc}"><strong>${s.guide.toc}</strong>${sections.map(([id,title])=>`<a href="#${anchor(id)}">${esc(title)}</a>`).join('')}</nav></aside>
</div>
${related.length?`<section class="block band"><div class="wrap">
<div class="block-head"><div><h2>${E.similar}</h2></div><a class="btn ghost" href="${url(lib)}">${s.libraryBlock.cta}${ICON.arrow}</a></div>
<div class="grid three">${related.map(x=>moveCard(x.id,lang)).join('')}</div>
</div></section>`:''}`;
    add({lang,path,alternates:Object.fromEntries(LANGS.map(l=>[l,exPath(m,l)])),section:'exercises',exercise:m,
      title:(EX_SEO[m.id]&&EX_SEO[m.id][lang])?EX_SEO[m.id][lang][0]:fit(E.titles(name),60),ogTitle:name,description:(EX_SEO[m.id]&&EX_SEO[m.id][lang])?EX_SEO[m.id][lang][1]:fit(E.descriptions({name,muscles,target,level:t.level.toLowerCase()}),160),
      image:`/assets/og/exercices/${m.id}.jpg`,imageAlt:SEO[lang].hero(t),videos:clips,
      ld:[{'@type':'WebPage','@id':abs(path)+'#page',url:abs(path),name,description:t.description,inLanguage:lang,isPartOf:{'@id':abs('/#website')},
        primaryImageOfPage:imageLd(`/assets/media/${m.id}-large.webp`,m.media.largeWidth,m.media.largeHeight,SEO[lang].hero(t)),video:clipLd(m,lang)},crumbsLd(trail),...clips.map(v=>youtubeLd(v,lang))],html});
  }
}

// ---------- Collection: weights, machines, straps, cardio ----------
// How many of its movements have their pages: 0, a number (the most searched first) or 'all'.
const collection=collectionPages({data:await readCollectionData(ROOT,process.env.SITE_COLLECTION??config.collectionPages),langs:LANGS,S,SEO,esc,url,abs,home,crumbs,crumbsLd,imageLd,storeCta,phone,finalCta,colon,add,ICON,live});
for(const page of pages)if(LANGS.some(l=>page.path===S(l).paths.exercises))page.html+=collection.entry(page.lang);

// ---------- Legal pages (same text as in the app) ----------
for(const file of ['privacy','terms','support','licences']){
  const raw=await readFile(join(ROOT,'content/legal',file+'.html'),'utf8');
  const title=raw.match(/<title>([^<]+)<\/title>/)[1];
  const articles=[...raw.matchAll(/<article[\s\S]*?<\/article>/g)].map((m,i)=>(i?m[0].replace(/<(\/?)h1>/g,'<$1h2 class="h1">').replace(/<h2 class="h1">/,'<h2 class="h1">'):m[0]).replace(/href="\.\/(\w+)\.html/g,(_,f)=>`href="${url('/legal/'+f+'.html')}`)).join('\n');
  const desc={privacy:'Politique de confidentialité de KALIST : données conservées sur l’appareil, caméra analysée localement, abonnements via RevenueCat.',terms:'Conditions d’utilisation et mentions légales de KALIST, application de calisthenics éditée par Boris Prempain — EI.',support:'Assistance KALIST : une question, un problème ou une idée ? Écrivez-nous à kalist.support@gmail.com, nous vous répondons.',licences:'Licences libres utilisées par KALIST : projets open source TalktoFit 3D Exercises et gym3d, sous licence MIT, avec le texte complet.'}[file];
  const trail=[[S('fr').home,'/'],[title.split(/ [|—·/] /).find(x=>x!=='KALIST')??title,`/legal/${file}.html`]];
  add({lang:'fr',ld:[crumbsLd(trail)],path:`/legal/${file}.html`,alternates:{fr:`/legal/${file}.html`},title,description:desc,
    html:`<div class="wrap legal">${crumbs('fr',trail)}<p class="langs"><a href="#fr">Français</a> · <a href="#en">English</a></p>${articles}</div>${finalCta('fr')}`});
}

// ---------- 404 ----------
add({lang:'fr',path:'/404.html',noindex:true,title:'Page introuvable | KALIST',description:'Page introuvable.',
  html:`<section class="block"><div class="wrap" style="text-align:center"><h1>404</h1><p class="lead" style="margin:18px auto">${S('fr').notFound.lead}<br>${S('en').notFound.lead}</p><div class="store" style="justify-content:center"><a class="btn primary" href="${url('/')}">${S('fr').notFound.back}</a><a class="btn ghost" href="${url('/en/')}">${S('en').notFound.back}</a><a class="btn ghost" href="${url('/es/')}">${S('es').notFound.back}</a><a class="btn ghost" href="${url('/de/')}">${S('de').notFound.back}</a></div></div></section>`});

// ---------- Write ----------
// Dates in the sitemap: a page keeps its date until its title, description or content really changes.
const signature=html=>[html.match(/<title>[^<]*/)?.[0],html.match(/<meta name="description"[^>]*>/)?.[0],html.match(/<main[\s\S]*<\/main>/)?.[0]].join('\n');
const pageFile=page=>page.path.endsWith('/')?join(OUT,page.path,'index.html'):join(OUT,page.path);
const oldDates=existsSync(join(OUT,'sitemap.xml'))?Object.fromEntries([...(await readFile(join(OUT,'sitemap.xml'),'utf8')).matchAll(/<loc>([^<]+)<\/loc><lastmod>([\d-]+)</g)].map(m=>[m[1],m[2]])):{};
for(const page of pages){const old=oldDates[abs(page.path)];if(old&&existsSync(pageFile(page))&&signature(await readFile(pageFile(page),'utf8'))===signature(layout(page)))page.unchangedSince=old;}
// The pictures of the collection go online with their page only.
const shown=new Set(pages.filter(p=>p.collection).map(p=>p.collection.id)),collectionShown=from=>{if(!/[\\/]assets[\\/](media|og)[\\/]collection/.test(from))return true;if(/collection$/.test(from))return shown.size>0;const name=from.split(/[\\/]/).at(-1).replace(/\.\w+$/,'');return shown.has(/[\\/]og[\\/]/.test(from)?name:name.replace(/-(start|peak|card)$/,''));};
await rm(OUT,{recursive:true,force:true});
await mkdir(join(OUT,'assets'),{recursive:true});
for(const dir of ['img','media','fonts','og','athlete3d'])if(existsSync(join(ROOT,'assets',dir)))await cp(join(ROOT,'assets',dir),join(OUT,'assets',dir),{recursive:true,filter:from=>collectionShown(from)});
await cp(join(ROOT,'src/site.css'),join(OUT,'assets/site.css'));
await cp(join(ROOT,'src/site.js'),join(OUT,'assets/site.js'));
await writeFile(join(OUT,'.nojekyll'),'');
// static/: files served as they are at the site root (Search Console verification file…).
if(existsSync(join(ROOT,'static')))await cp(join(ROOT,'static'),OUT,{recursive:true});
// Image credits (source at the repo root, since the build empties docs/): served at /credits-images.md.
if(existsSync(join(ROOT,'credits-images.md')))await cp(join(ROOT,'credits-images.md'),join(OUT,'credits-images.md'));
// Own domain: written for GitHub Pages' branch publishing (the rm() above empties docs/ on every build); harmless with Actions.
const host=new URL(config.siteUrl).hostname;
if(!host.endsWith('.github.io'))await writeFile(join(OUT,'CNAME'),host+'\n');
const pageHashes={};
for(const page of pages){
  const file=pageFile(page);
  await mkdir(dirname(file),{recursive:true});
  const html=layout(page);
  await writeFile(file,html);
  if(!page.noindex)pageHashes[page.path]=createHash('sha1').update(html).digest('hex').slice(0,12);
}
// IndexNow: what changed since the version online (scripts/indexnow.mjs), and the key file that proves the site is ours.
await writeFile(join(OUT,'page-hashes.json'),JSON.stringify(pageHashes,null,0));
if(config.indexNowKey)await writeFile(join(OUT,`${config.indexNowKey}.txt`),config.indexNowKey);
const indexed=pages.filter(p=>!p.noindex);
const lastmod=p=>p.item?.updated||p.item?.date||p.unchangedSince||today;
// Pictures of a page, for Google Images: everything shown in its content except the app screenshot repeated in the call to action.
const pageImages=p=>[...new Set([...(p.exercise?[p.image]:[]),...[...p.html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1].slice(config.basePath.length)).filter(src=>p.section==='home'||!/\/app-\w+-mouvement\./.test(src))])];
const xmlImages=p=>pageImages(p).map(src=>`<image:image><image:loc>${abs(src)}</image:loc></image:image>`).join('');
const xmlVideo=({thumb,title,text,where,seconds,date})=>`<video:video><video:thumbnail_loc>${thumb}</video:thumbnail_loc><video:title>${esc(title)}</video:title><video:description>${esc(text)}</video:description>${where}<video:duration>${Math.max(1,Math.round(seconds))}</video:duration><video:publication_date>${date}</video:publication_date></video:video>`;
const xmlVideos=p=>(p.exercise?xmlVideo({thumb:abs(p.image),title:SEO[p.lang].clip(p.exercise[p.lang].name),text:SEO[p.lang].clipText(p.exercise[p.lang]),where:`<video:content_loc>${abs(`/assets/media/${p.exercise.media.video}`)}</video:content_loc>`,seconds:p.exercise.media.seconds,date:CLIPS_ONLINE}):'')
  +(p.videos??[]).map(v=>xmlVideo({thumb:abs(`/assets/img/videos/${v.id}.jpg`),title:v.title[p.lang],text:v.text[p.lang],where:`<video:player_loc>https://www.youtube.com/embed/${v.id}</video:player_loc>`,seconds:v.seconds,date:v.date})).join('');
await writeFile(join(OUT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${indexed.map(p=>`<url><loc>${abs(p.path)}</loc><lastmod>${lastmod(p)}</lastmod>${Object.keys(p.alternates??{}).length>1?Object.entries(p.alternates).map(([l,a])=>`<xhtml:link rel="alternate" hreflang="${l}" href="${abs(a)}"/>`).join('')+`<xhtml:link rel="alternate" hreflang="x-default" href="${abs(p.alternates.fr)}"/>`:''}${xmlImages(p)}${xmlVideos(p)}</url>`).join('\n')}
</urlset>
`);
await writeFile(join(OUT,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
for(const lang of LANGS){
  const items=pages.filter(p=>p.item&&p.lang===lang).sort((a,b)=>(b.item.date||'').localeCompare(a.item.date||''));
  const feed=`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>KALIST — ${{fr:'Calisthenics : guides et blog',en:'Calisthenics guides and blog',es:'Calistenia: guías y blog',de:'Calisthenics: Anleitungen und Blog'}[lang]}</title>
<link>${abs(home(lang))}</link><description>${esc(S(lang).tagline)}</description><language>${lang}</language>
<atom:link href="${abs(lang==='fr'?'/feed.xml':`/${lang}/feed.xml`)}" rel="self" type="application/rss+xml"/>
${items.map(p=>`<item><title>${esc(p.item.title)}</title><link>${abs(p.path)}</link><guid>${abs(p.path)}</guid><pubDate>${new Date(p.item.date).toUTCString()}</pubDate><description>${esc(p.item.description)}</description></item>`).join('\n')}
</channel></rss>
`;
  await mkdir(join(OUT,home(lang)),{recursive:true});
  await writeFile(join(OUT,lang==='fr'?'feed.xml':`${lang}/feed.xml`),feed);
}
// Structured content for AI agents (AURA) and for llms.txt readers.
const articles=pages.filter(p=>p.item).map(p=>({lang:p.lang,type:p.item.kind==='guides'?'guide':'article',title:p.item.title,description:p.item.description,keyword:p.item.keyword||'',tags:p.item.tags||[],url:abs(p.path),translations:Object.fromEntries(Object.entries(p.alternates).filter(([l])=>l!==p.lang).map(([l,a])=>[l,abs(a)])),date:p.item.date,updated:p.item.updated||p.item.date,cover:p.item.cover?abs('/assets/img/'+p.item.cover):null,cover_alt:p.item.cover_alt||null,markdown:p.item.body.trim()}));
await writeFile(join(OUT,'content.json'),JSON.stringify({site:abs('/'),generated:today,app:'KALIST',articles,exercises:movements.map(m=>({id:m.id,urls:Object.fromEntries(LANGS.map(l=>[l,abs(exPath(m,l))])),url_fr:abs(exPath(m,'fr')),url_en:abs(exPath(m,'en')),url_es:abs(exPath(m,'es')),url_de:abs(exPath(m,'de')),...Object.fromEntries(LANGS.map(l=>[l,{name:m[l].name,level:m[l].level,category:m[l].category,equipment:m[l].equipment,cue:m[l].cue,description:m[l].description,steps:m[l].steps,mistakes:m[l].mistakes,safety:m[l].safety,muscles:m[l].muscles,target:targetText(m,l),coach:m[l].coach.rows}]))})),...(collection.index.length?{collection:collection.index}:{})},null,1));
const line=p=>`- [${p.item?.title??p.title.replace(/ \| KALIST$/,'')}](${abs(p.path)}): ${p.description}`;
await writeFile(join(OUT,'llms.txt'),`# KALIST

> ${S('en').tagline} ${S('fr').tagline} ${S('es').tagline} ${S('de').tagline}

KALIST is a calisthenics app available on Google Play for Android (${config.stores.googlePlay}); the iOS version is coming soon and is not yet on the App Store. Languages: French, English, Spanish, German, Simplified Chinese. Camera analysis runs on the device; no account, ads or tracking. Publisher: ${config.publisher}, contact ${config.email}.${ORG.sameAs.length>1?` Official accounts: ${ORG.sameAs.slice(1).join(', ')}.`:''} Structured content: ${abs('/content.json')}

## Guides (FR)
${pages.filter(p=>p.item?.kind==='guides'&&p.lang==='fr').map(line).join('\n')}

## Guides (EN)
${pages.filter(p=>p.item?.kind==='guides'&&p.lang==='en').map(line).join('\n')}

## Guías (ES)
${pages.filter(p=>p.item?.kind==='guides'&&p.lang==='es').map(line).join('\n')}

## Anleitungen (DE)
${pages.filter(p=>p.item?.kind==='guides'&&p.lang==='de').map(line).join('\n')}

## Blog
${pages.filter(p=>p.item?.kind==='blog').map(line).join('\n')}

## Reference
${pages.filter(p=>['exercises'].includes(p.section)&&!p.item&&!p.exercise&&!p.collection).map(line).join('\n')}

Each of the ${movements.length} exercises also has its own page in French, English, Spanish and German (technique, muscles, common mistakes, safety, the camera coach's checks and its place in the progressions): ${abs(S('fr').paths.exercises)}<slug>/, ${abs(S('en').paths.exercises)}<slug>/, ${abs(S('es').paths.exercises)}<slug>/ and ${abs(S('de').paths.exercises)}<slug>/. Full list with URLs in ${abs('/content.json')} (exercises[].urls).
`);
// Exercise pages reuse the library's share image (one picture per exercise would add hundreds of files).
if(!process.env.SITE_OUT)await writeFile(join(ROOT,'data/og-manifest.json'),JSON.stringify(pages.filter(p=>!p.noindex&&!p.exercise&&!p.collection&&!p.hub).map(p=>({key:ogKey(p.path),lang:p.lang,title:p.ogTitle??p.title.replace(/ \| KALIST$/,'').replace(/^KALIST — /,''),eyebrow:p.item?(p.item.kind==='guides'?S(p.lang).guide.eyebrow:S(p.lang).blog.eyebrow):p.section==='exercises'?S(p.lang).libraryBlock.eyebrow:'',image:p.item?(p.item.hero||p.item.image||paths.find(x=>x.id===p.item.skill)?.steps.at(-1)):null,cover:p.item?.cover??null})),null,1));
const size=async dir=>{let t=0;for(const e of await readdir(dir,{withFileTypes:true})){const f=join(dir,e.name);t+=e.isDirectory()?await size(f):(await stat(f)).size;}return t;};
console.log(`${pages.length} pages écrites dans ${process.env.SITE_OUT??config.out}/ (${Math.round(await size(OUT)/1e6)} Mo), ${indexed.length} dans le sitemap`);
