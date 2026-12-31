// The pages of the collection: one per movement and one per kind of equipment, in four languages. Called by scripts/build.mjs.
import {readFile} from 'node:fs/promises';
import {HUBS,TEXT,hubOf,progressOf,shareName} from './collection-text.mjs';
import {POPULAR} from './collection-order.mjs';
const fit=(list,max)=>list.find(t=>t.length<=max)??list.at(-1);
export async function readCollectionData(root,wanted){
  const all=JSON.parse(await readFile(root+'/data/collection.json','utf8')),plans=JSON.parse(await readFile(root+'/data/collection-plans.json','utf8')),rank=new Map(POPULAR.map((id,i)=>[id,i]));
  for(const id of POPULAR)if(!all.some(m=>m.id===id))throw Error(`src/collection-order.mjs : mouvement inconnu « ${id} »`);
  // The most searched movements first: publishing in waves takes the first ones.
  const order=all.map((m,i)=>[rank.get(m.id)??1e3+m.level*1e3+i,m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const list=wanted==='all'?order:order.slice(0,Number(wanted)||0);return {list,plans,total:all.length};
}
export function collectionPages({data,langs,S,SEO,esc,url,abs,home,crumbs,crumbsLd,imageLd,storeCta,phone,finalCta,colon,add,ICON,live}){
  const {list,plans}=data,byId=new Map(list.map(m=>[m.id,m])),PIC='/assets/media/collection/';
  const path=(m,lang)=>`${S(lang).paths.exercises}${m.slug[lang]}/`,hubPath=(h,lang)=>`${S(lang).paths.exercises}${h.slug[lang]}/`,members=h=>list.filter(m=>h.has.includes(m.equipment)),hubs=HUBS.filter(h=>members(h).length);
  const facts=(m,lang)=>{const t=m[lang],main=t.muscles.filter((_,i)=>shareName(m.shares[i])===0),help=t.muscles.filter((_,i)=>shareName(m.shares[i])===1);return {name:t.name,equipment:t.equipment,none:m.equipment==='none',level:TEXT[lang].levels[m.level],main:main.length?main:t.muscles.slice(0,1),help:main.length?help:t.muscles.slice(1,3),muscles:t.muscles.slice(0,3)};};
  const pic=(m,kind,alt,{eager=false,size=800}={})=>`<img src="${url(`${PIC}${m.id}-${kind}.webp`)}" alt="${esc(alt)}" width="${size}" height="${size}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
  const tile=(m,lang,level='h3',gear=true)=>`<article class="move cm-tile"><a class="cm-pic" href="${url(path(m,lang))}" tabindex="-1" aria-hidden="true">${pic(m,'card',TEXT[lang].alt.peak(facts(m,lang)),{size:360})}</a><${level}><a href="${url(path(m,lang))}">${esc(m[lang].name)}</a></${level}><div class="meta"><span class="chip lv${m.level}">${esc(TEXT[lang].levels[m.level])}</span>${gear?`<span class="chip">${esc(m[lang].equipment)}</span>`:''}</div></article>`;
  for(const lang of langs){
    const s=S(lang),X=TEXT[lang],E=s.exercise,lib=s.paths.exercises;
    for(const m of list){
      const t=m[lang],f=facts(m,lang),hub=hubOf(m),here=path(m,lang),trail=[[s.home,home(lang)],[s.crumbs.exercises,lib],[hub.title[lang],hubPath(hub,lang)],[t.name,here]];
      // Same gesture first, then the closest movements with the same equipment.
      const near=[...m.variants.map(id=>byId.get(id)).filter(Boolean)],rest=list.filter(o=>o!==m&&!near.includes(o)&&hubOf(o)===hub&&o.category===m.category).sort((a,b)=>Math.abs(a.level-m.level)-Math.abs(b.level-m.level)||b[lang].muscles.filter(x=>t.muscles.includes(x)).length-a[lang].muscles.filter(x=>t.muscles.includes(x)).length);
      const others=[...near,...rest].slice(0,4),used=m.plans.map(id=>plans[id]?.[lang]).filter(Boolean);
      const sections=[
        ['how',X.how(t.name),`<ol>${t.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`],
        ['muscles',X.muscles,`<p>${esc(X.musclesLead)}</p><ul class="cm-share">${t.muscles.map((x,i)=>`<li><span>${esc(x)}</span><em>${X.share[shareName(m.shares[i])]}</em><i style="--share:${Math.round(m.shares[i]*100)}%"></i></li>`).join('')}</ul>`],
        ['mistakes',X.mistakes,`<ul>${t.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="note"><p><strong>${X.safety}</strong> ${esc(t.safety)}</p></div>`],
        ['dose',X.dose,`<p>${esc(X.doseText(m))} ${esc(X.progress[progressOf(m)])}</p>`],
        ['app',X.app,`<p>${esc(X.camera[m.camera].replace(/\.$/,''))}${m.camera==='none'?'.':`${colon(lang)}${esc(X.views[m.view])}. ${esc(X.experimental)}`}</p>${used.length?`<p>${esc(X.plans)} ${esc(used.join(', '))}.</p>`:''}`]
      ];
      const alternates=Object.fromEntries(langs.map(l=>[l,path(m,l)]));
      const html=`
<header class="page-head"><div class="wrap">
${crumbs(lang,trail)}
<div class="article-hero cm-hero"><div>
<span class="eyebrow">${esc(E.eyebrow)} · ${esc(t.category)}</span>
<h1>${esc(t.name)}</h1>
<p class="lead">${esc(X.lead(f))}</p>
<div class="meta-row"><span class="chip lv${m.level}">${esc(f.level)}</span><span class="chip">${esc(t.equipment)}</span></div>
</div>${live(m.id,lang,`<div class="cm-pair"><figure>${pic(m,'start',X.alt.start(f),{eager:true})}<figcaption>${esc(X.start)}</figcaption></figure><figure>${pic(m,'peak',X.alt.peak(f),{eager:true})}<figcaption>${esc(X.peak)}</figcaption></figure></div>`)}</div>
</div></header>
<div class="wrap article">
<article class="prose">
${sections.map(([id,title,body])=>`<h2 id="${id}">${esc(title)}</h2>\n${body}`).join('\n')}
<div class="in-app"><div><h3>${E.inApp}</h3><p>${m.camera==='none'?E.inAppLead:E.inAppCoach}</p>${storeCta(lang)}</div>${phone(lang,'mouvement',{alt:SEO[lang].appShot})}</div>
</article>
<aside><nav class="toc" aria-label="${s.guide.toc}"><strong>${s.guide.toc}</strong>${sections.map(([id,title])=>`<a href="#${id}">${esc(title)}</a>`).join('')}</nav></aside>
</div>
${others.length?`<section class="block band"><div class="wrap"><div class="block-head"><div><h2>${X.variants}</h2>${near.length?`<p class="lead">${esc(X.variantsLead)}</p>`:''}</div><a class="btn ghost" href="${url(hubPath(hub,lang))}">${esc(hub.title[lang])}${ICON.arrow}</a></div><div class="cm-grid">${others.map(o=>tile(o,lang)).join('')}</div></div></section>`:''}`;
      add({lang,path:here,alternates,section:'exercises',collection:m,title:fit(X.title(t.name),62),ogTitle:t.name,description:fit(X.description(f),158),image:`/assets/og/collection/${m.id}.jpg`,imageAlt:X.alt.peak(f),
        ld:[{'@type':'WebPage','@id':abs(here)+'#page',url:abs(here),name:t.name,description:X.lead(f),inLanguage:lang,isPartOf:{'@id':abs('/#website')},primaryImageOfPage:imageLd(`${PIC}${m.id}-peak.webp`,800,800,X.alt.peak(f))},crumbsLd(trail)],html});
    }
    for(const h of hubs){
      const here=hubPath(h,lang),title=h.title[lang],mine=members(h),trail=[[s.home,home(lang)],[s.crumbs.exercises,lib],[title,here]],cats=[...new Set(mine.map(m=>m.category))].sort((a,b)=>mine.filter(m=>m.category===b).length-mine.filter(m=>m.category===a).length);
      const html=`<header class="page-head"><div class="wrap">${crumbs(lang,trail)}<span class="eyebrow">${esc(X.count(mine.length))}</span><h1>${esc(title)}</h1><p class="lead">${esc(h.text[lang])}</p></div></header>
<section class="block" style="padding-top:28px"><div class="wrap">${cats.map(c=>{const g=mine.filter(m=>m.category===c).sort((a,b)=>a.level-b.level);return `<div class="level-head"><h2>${esc(g[0][lang].category)}</h2><span class="chip">${esc(X.count(g.length))}</span></div><div class="cm-grid">${g.map(m=>tile(m,lang,'h3',h.has.length>1)).join('')}</div>`;}).join('')}</div></section>
<section class="block band"><div class="wrap"><div class="block-head"><div><h2>${esc(X.hubs)}</h2></div><a class="btn ghost" href="${url(lib)}">${esc(X.all)}${ICON.arrow}</a></div><ul class="cm-hubs">${hubs.filter(o=>o!==h).map(o=>`<li><a href="${url(hubPath(o,lang))}">${esc(o.title[lang])}</a></li>`).join('')}</ul></div></section>${finalCta(lang)}`;
      add({lang,path:here,alternates:Object.fromEntries(langs.map(l=>[l,hubPath(h,l)])),section:'exercises',hub:h,title:fit(X.hubTitle(title,mine.length),64),description:fit(X.hubDescription(title,mine.length),160),image:`/assets/og/collection/${mine[0].id}.jpg`,imageAlt:X.alt.peak(facts(mine[0],lang)),
        ld:[crumbsLd(trail),{'@type':'CollectionPage',name:title,description:h.text[lang],inLanguage:lang,url:abs(here),mainEntity:{'@type':'ItemList',numberOfItems:mine.length,itemListElement:mine.slice(0,30).map((m,i)=>({'@type':'ListItem',position:i+1,name:m[lang].name,url:abs(path(m,lang))}))}}],html});
    }
  }
  // The block that leads to these pages from the exercise library.
  const entry=lang=>hubs.length?`<section class="block band"><div class="wrap"><div class="block-head"><div><h2>${esc(TEXT[lang].hubs)}</h2><p class="lead">${esc(TEXT[lang].hubsLead)}</p></div></div><ul class="cm-hubs">${hubs.map(h=>`<li><a href="${url(hubPath(h,lang))}">${esc(h.title[lang])}</a><span>${esc(TEXT[lang].count(members(h).length))}</span></li>`).join('')}</ul></div></section>`:'';
  const index=list.map(m=>({id:m.id,urls:Object.fromEntries(langs.map(l=>[l,abs(path(m,l))])),...Object.fromEntries(langs.map(l=>[l,{name:m[l].name,muscles:m[l].muscles,steps:m[l].steps}]))}));
  return {entry,index};
}
