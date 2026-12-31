// npm run icons — the small icon of the site (browser tabs, search results), in headless Chrome:
// assets/img/icon.svg, favicon-32.png, favicon-96.png and static/favicon.ico (16, 32, 48).
import {writeFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openChrome} from './chrome.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const MARK='M9 0H19.4L15 14.5 0.9 26.4ZM33.4 0H47.9L8 35C5.84 36.89 2.98 36.78 1.18 34.73C-.62 32.67-.33 29.76 1.82 27.87ZM24.6 30 32.1 23.65 41.5 36.75H29.7ZM43 32.35a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0-8.8 0Z';
// The mark takes 77 % of the width: readable at 16 pixels, and whole inside the circle Google cuts.
const k=512*.77/51.8,x=(512-51.8*k)/2,y=(512-36.75*k)/2;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="104" fill="#0b0d0e"/><path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})" d="${MARK}" fill="#c5f85c"/></svg>`;
const large='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg width="2048" height="2048" ')),png={};
const chrome=await openChrome({width:600,height:600});
try{
  await chrome.load('data:text/html,<title>icons</title>');
  for(const n of [16,32,48,96])png[n]=Buffer.from((await chrome.evaluate(`(async()=>{const i=new Image();i.src=${JSON.stringify(large)};await i.decode();const c=document.createElement('canvas');c.width=c.height=${n};const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,${n},${n});return c.toDataURL('image/png');})()`)).split(',')[1],'base64');
}finally{await chrome.close();}
const sizes=[16,32,48],head=Buffer.alloc(6+16*sizes.length);head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4);let at=head.length;
sizes.forEach((n,i)=>{const o=6+16*i;head[o]=head[o+1]=n;head.writeUInt16LE(1,o+4);head.writeUInt16LE(32,o+6);head.writeUInt32LE(png[n].length,o+8);head.writeUInt32LE(at,o+12);at+=png[n].length;});
await writeFile(join(ROOT,'assets/img/icon.svg'),svg+'\n');
for(const n of [32,96])await writeFile(join(ROOT,`assets/img/favicon-${n}.png`),png[n]);
await writeFile(join(ROOT,'static/favicon.ico'),Buffer.concat([head,...sizes.map(n=>png[n])]));
console.log('icon.svg, favicon-32.png, favicon-96.png et favicon.ico écrits');
