/* Verified STORE ZIP; public static audio, no TTS requests. */
(function(root){
'use strict';
const URL_PATH='./audio/ARCANA-SanaeChan-Oracle-244.zip',SIZE=19016500,CENTRAL=19002471;
let full=null,index=null,pending=null;const clips=new Map();
const decode=u=>String.fromCharCode(...u);
async function range(start,end){
 if(full)return full.slice(start,end+1);
 const r=await fetch(URL_PATH,{headers:{Range:'bytes='+start+'-'+end},cache:'no-store'});
 if(r.status!==206&&r.status!==200)throw Error('ยังไม่พบคลังเสียง ZIP กลาง');
 const b=await r.arrayBuffer();
 if(r.status===200){
  if(b.byteLength!==SIZE)throw Error('ขนาดคลังเสียงไม่ตรงกับชุดที่ตรวจสอบ');
  full=b;return b.slice(start,end+1);
 }
 if(r.headers.get('Content-Range')!=='bytes '+start+'-'+end+'/'+SIZE||b.byteLength!==end-start+1)throw Error('ช่วงข้อมูล ZIP ไม่ถูกต้อง');
 return b;
}
function parse(b){
 const d=new DataView(b),u=new Uint8Array(b),out=new Map();let p=0;
 while(p+46<=b.byteLength&&d.getUint32(p,true)===0x02014b50){
  const flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),crc=d.getUint32(p+16,true),size=d.getUint32(p+20,true),raw=d.getUint32(p+24,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),offset=d.getUint32(p+42,true);
  if(nl>80||p+46+nl+xl+cl>b.byteLength)throw Error('ชื่อคลิปไม่ถูกต้อง');
  const name=decode(u.subarray(p+46,p+46+nl)),id=name.replace(/\.mp3$/,'');
  if(flags||method||size!==raw||xl||!root.arcanaOracleVoiceId(id)||name!==id+'.mp3'||out.has(id)||size<128||offset+30+nl+size>CENTRAL)throw Error('รายการเสียง ZIP ไม่ถูกต้อง');
  out.set(id,{offset,nl,size,crc,name});p+=46+nl+xl+cl;
 }
 if(out.size!==244||p+22!==b.byteLength||d.getUint32(p,true)!==0x06054b50||d.getUint16(p+10,true)!==244||d.getUint32(p+16,true)!==CENTRAL)throw Error('คลังเสียงไม่ครบ 244 คลิป');
 return out;
}
function prepare(){if(index)return Promise.resolve([...index.keys()]);if(!pending)pending=range(CENTRAL,SIZE-1).then(b=>{index=parse(b);return [...index.keys()]}).catch(()=>[]).finally(()=>{pending=null});return pending}
function crc32(bytes){let c=-1;for(const x of bytes){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0}
async function get(id){
 if(clips.has(id))return clips.get(id);
 await prepare();const e=index?.get(id);if(!e)throw Error('ไม่พบคลิปในคลังเสียงกลาง');
 const b=await range(e.offset,e.offset+30+e.nl+e.size-1),d=new DataView(b),u=new Uint8Array(b);
 if(d.getUint32(0,true)!==0x04034b50||d.getUint16(6,true)||d.getUint16(8,true)||d.getUint16(26,true)!==e.nl||d.getUint16(28,true)||decode(u.subarray(30,30+e.nl))!==e.name)throw Error('หัวไฟล์คลิปไม่ถูกต้อง');
 const audio=u.subarray(30+e.nl);
 if(crc32(audio)!==e.crc||!((audio[0]===73&&audio[1]===68&&audio[2]===51)||(audio[0]===255&&(audio[1]&224)===224)))throw Error('ไฟล์เสียงเสียหาย');
 const blob=new Blob([audio],{type:'audio/mpeg'});clips.set(id,blob);return blob;
}
root.arcanaOraclePack={prepare,get};
})(window);
