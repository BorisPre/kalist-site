// Works out the key poses away from the screen, so nothing the athlete touches ever stutters.
import {Body,readPack} from './mesh.js?v=c1a29145';
let body=null,turn=0;
const buffers=o=>Object.values(o).flatMap(v=>ArrayBuffer.isView(v)?[v.buffer]:v&&typeof v==='object'&&!Array.isArray(v)?buffers(v):[]);
onmessage=async({data})=>{
  try{
    if(data.body){body=new Body(data.body);const still=body.still();postMessage({still},[...new Set(buffers(still))].filter(b=>b!==data.body&&!shared(still,b)));return;}
    const mine=++turn,move=readPack(data.move);
    for(const key of data.order){
      if(mine!==turn)return; // another movement was asked for
      const pose=body.pose(move,key);postMessage({job:data.job,key,pose},[pose.skin.buffer,pose.shorts.buffer,pose.head.buffer]);
      await new Promise(next=>setTimeout(next));
    }
  }catch(error){postMessage({job:data.job,error:String(error)});}
};
// The body keeps using its own tables: only copies may leave.
function shared(still,buffer){return [still.uv,still.index,still.rough,still.shorts.index].some(v=>v.buffer===buffer);}
