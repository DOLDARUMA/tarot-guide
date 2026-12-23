/* ARCANA — local fortune card exporter */
(function(root){
'use strict';
const INK='#382c36',RED='#863f43',GOLD='#b38c56',FONT='system-ui, "Noto Sans Thai", Tahoma, sans-serif';
function wrap(ctx,value,width){
 const text=String(value??'').replace(/\r\n?/g,'\n');
 const segments=(s,g)=>{try{return Array.from(new Intl.Segmenter('th',{granularity:g}).segment(s),x=>x.segment)}catch{return Array.from(s)}};
 const lines=[];
 for(const para of text.split('\n')){
  let line='';
  for(const word of segments(para,'word')){
   if(!line&&!word.trim())continue;
   if(ctx.measureText(line+word).width<=width){line+=word;continue}
   if(line.trim()){lines.push(line.trimEnd());line=''}
   if(!word.trim())continue;
   if(ctx.measureText(word).width<=width){line=word;continue}
   for(const ch of segments(word,'grapheme')){
    if(line&&ctx.measureText(line+ch).width>width){lines.push(line.trimEnd());line=''}
    line+=ch;
   }
  }
  if(line.trim())lines.push(line.trimEnd());else if(!para.trim())lines.push('');
 }
 return lines.length?lines:[''];
}
function box(ctx,x,y,w,h,r,fill,stroke){
 r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}
}
function star(ctx,x,y,r,color){
 ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,rr=i%2?r*.25:r;const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py)}ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function imageFor(url){
 return new Promise(resolve=>{
  if(!/^https:\/\/upload\.wikimedia\.org\//.test(url||'')){resolve(null);return}
  const im=new Image();let done=false;
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);im.onload=im.onerror=null;resolve(v)};
  const timer=setTimeout(()=>finish(null),5000);
  im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';im.onload=()=>finish(im.naturalWidth>0?im:null);im.onerror=()=>finish(null);im.src=url;
 });
}
function cardArt(ctx,c,img,x,y,w,h){
 box(ctx,x,y,w,h,10,'#292139',GOLD);
 ctx.save();ctx.translate(x+w/2,y+h/2);if(c.rev)ctx.rotate(Math.PI);
 if(img){const z=Math.min((w-12)/img.naturalWidth,(h-12)/img.naturalHeight);ctx.drawImage(img,-img.naturalWidth*z/2,-img.naturalHeight*z/2,img.naturalWidth*z,img.naturalHeight*z)}
 else{box(ctx,-w/2+6,-h/2+6,w-12,h-12,5,'#34283e',GOLD);star(ctx,0,-h*.05,w*.27,'#e7c68c');ctx.font='600 22px Georgia,serif';ctx.fillStyle='#f7e5bf';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(c.rank||c.id),0,h*.26,w-15)}
 ctx.restore();
}
function render(canvas,data,format,images,include){
 const story=format==='story',W=1080,ctx=canvas.getContext('2d');
 if(!ctx)throw Error('ไม่รองรับการสร้างภาพ');
 const margin=story?100:80,inner=W-2*margin;
 function layout(scale,paint,offset){
  let y=offset||0;
  const sp=n=>n*scale;
  function txt(value,size,color,weight,align='left',width=inner,x=margin){
   const sz=Math.max(15,size*scale);ctx.font=weight+' '+sz+'px '+FONT;const lines=wrap(ctx,value,width),lh=sz*1.55;
   if(paint){ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle=color;lines.forEach((line,i)=>ctx.fillText(line,x,y+i*lh))}
   y+=lines.length*lh;
  }
  const center=(v,sz,col,w='400')=>txt(v,sz,col,w,'center',inner,W/2);
  function rule(){y+=sp(12);if(paint){ctx.strokeStyle='#c5aa84';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(margin,y);ctx.lineTo(W-margin,y);ctx.stroke();star(ctx,W/2,y,8,GOLD)}y+=sp(17)}
  center('✦  A R C A N A  ✦',29,RED,'700');center('T A R O T   F O R T U N E',17,RED,'500');y+=sp(12);
  center(data.summary.title,48,RED,'700');center('เรื่อง'+data.theme+'  ·  '+data.cards.length+' ใบ',25,INK,'500');
  if(include&&data.question){y+=sp(6);center(data.question,26,INK)}
  rule();
  const count=data.cards.length,gap=16,cell=Math.min((inner-gap*(count-1))/count,count===1?310:count===3?250:168),total=cell*count+gap*(count-1),first=(W-total)/2;
  const cw=Math.min(cell-8,(count===1?166:count===3?148:138)*scale),ch=cw*1.55,top=y,ns=Math.max(17,24*scale),rs=Math.max(15,18*scale);
  let maxNames=0,maxRoles=0;
  for(let i=0;i<count;i++){
   const c=data.cards[i],cx=first+i*(cell+gap)+cell/2;
   if(paint)cardArt(ctx,c,images[i],cx-cw/2,top,cw,ch);
   ctx.font='700 '+ns+'px '+FONT;const lines=wrap(ctx,c.name,cell-4);maxNames=Math.max(maxNames,lines.length*ns*1.5);
   if(paint){ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=INK;lines.forEach((l,j)=>ctx.fillText(l,cx,top+ch+sp(8)+j*ns*1.5))}
   ctx.font='400 '+rs+'px '+FONT;maxRoles=Math.max(maxRoles,wrap(ctx,c.role,cell-4).length*rs*1.5);
  }
  const oy=top+ch+sp(8)+maxNames+sp(4),os=Math.max(17,21*scale),ry=oy+os*1.5+sp(3);
  if(paint)for(let i=0;i<count;i++){
   const c=data.cards[i],cx=first+i*(cell+gap)+cell/2;
   ctx.textAlign='center';ctx.textBaseline='top';ctx.font='600 '+os+'px '+FONT;ctx.fillStyle=c.rev?RED:'#526b58';ctx.fillText(c.rev?'↓ กลับหัว':'↑ ตั้งตรง',cx,oy,cell);
   ctx.font='400 '+rs+'px '+FONT;ctx.fillStyle='#745744';wrap(ctx,c.role,cell-4).forEach((l,j)=>ctx.fillText(l,cx,ry+j*rs*1.5));
  }
  y=ry+maxRoles+sp(8);rule();
  for(const [k,v] of [['ภาพรวม',data.summary.story],['สิ่งที่ควรระวัง',data.summary.caution],['แนวโน้ม',data.summary.outlook],['คำแนะนำ',data.summary.action]]){
   txt(k,29,RED,'700');txt(v,31,INK,'400');y+=sp(12);
  }
  rule();center(data.summary.closing,26,RED,'500');y+=sp(9);
  if(paint){ctx.save();ctx.translate(W/2,y+sp(19));ctx.rotate(-.12);box(ctx,-sp(18),-sp(18),sp(36),sp(36),2,null,RED);star(ctx,0,0,sp(11),RED);ctx.restore()}
  y+=sp(44);center('คำอ่านตามสัญลักษณ์ไพ่ · ไม่ใช่การรับประกันอนาคต',18,'#745744');y+=sp(5);
  center('doldaruma.github.io/tarot-guide  ·  #ARCANA',22,RED,'600');
  if(images.some(Boolean))center('Rider–Waite–Smith · Wikimedia Commons',16,'#745744');
  return y;
 }
 let scale=1,content=layout(scale,false,0);
 if(story){while(content>1540&&scale>.64){scale=Math.max(.64,scale-.04);content=layout(scale,false,0)}if(content>1540)throw Error('ข้อความยาวเกินพื้นที่สตอรี่ กรุณาเลือกการ์ดโพสต์หรือซ่อนคำถาม')}
 const H=story?1920:Math.max(1350,Math.ceil(content+164));
 if(H>8192)throw Error('ข้อความยาวเกินไปสำหรับภาพ กรุณาซ่อนคำถาม');
 canvas.width=W;canvas.height=H;
 const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#392b47');grad.addColorStop(.5,'#161a2e');grad.addColorStop(1,'#39283c');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 const outer=story?50:30,top=story?100:30,offset=(H-content)/2;
 const paper=ctx.createLinearGradient(outer,top,W-outer,H-top);paper.addColorStop(0,'#fff8ea');paper.addColorStop(1,'#eee0c6');
 box(ctx,outer,top,W-outer*2,H-top*2,24,paper,GOLD);box(ctx,outer+15,top+15,W-outer*2-30,H-top*2-30,16,null,'#ceb18a');
 for(const [x,y] of [[outer+29,top+29],[W-outer-29,top+29],[outer+29,H-top-29],[W-outer-29,H-top-29]])star(ctx,x,y,12,GOLD);
 layout(scale,true,offset);return {width:W,height:H,scale,artwork:images.filter(Boolean).length};
}
function mount(el,data){
 const q=id=>el.querySelector('#'+id),format=q('fortuneFormat'),include=q('fortuneIncludeQuestion'),preview=q('fortunePreview'),status=q('fortuneCopyStatus'),copy=q('copyFortune'),share=q('shareFortune'),download=q('downloadFortune'),textCopy=q('copyFortuneText');
 if(!format||!include||!preview||!status||!copy||!share||!download||!textCopy)return;
 let gen=0,ready=null;
 const canvas=document.createElement('canvas'),art=Promise.all(data.cards.map(c=>imageFor(c.img))),fonts=Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(r=>setTimeout(r,1200))]);
 const live=()=>el.contains(preview)&&preview.isConnected;
 const enable=on=>{copy.disabled=share.disabled=download.disabled=!on};
 async function build(){
  const seq=++gen;ready=null;enable(false);preview.hidden=true;status.textContent='กำลังเตรียมภาพ…';
  try{
   const [images]=await Promise.all([art,fonts]);if(seq!==gen||!live())return;
   let meta=render(canvas,data,format.value,images,include.checked),url;
   try{url=canvas.toDataURL('image/png')}catch(e){if(e.name!=='SecurityError')throw e;meta=render(canvas,data,format.value,images.map(()=>null),include.checked);url=canvas.toDataURL('image/png')}
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('สร้าง PNG ไม่สำเร็จ')),'image/png'));
   if(seq!==gen||!live())return;
   const filename='ARCANA-Fortune-'+format.value+'.png';
   ready={blob,file:new File([blob],filename,{type:'image/png'}),filename};preview.src=url;preview.hidden=false;enable(true);
   status.textContent='พร้อมแชร์ '+meta.width+' × '+meta.height+' px'+(meta.artwork<data.cards.length?' · บางภาพไพ่โหลดไม่ได้ ใช้สัญลักษณ์พร้อมชื่อไพ่แทน':'');
  }catch(e){if(seq===gen&&live())status.textContent=e.message||'สร้างภาพไม่สำเร็จ'}
 }
 format.onchange=include.onchange=build;
 copy.onclick=async()=>{if(!ready)return;try{if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw Error();await navigator.clipboard.write([new ClipboardItem({'image/png':ready.blob})]);status.textContent='คัดลอกรูปภาพแล้ว'}catch{status.textContent='คัดลอกรูปไม่ได้ในเบราว์เซอร์นี้ กรุณาบันทึก PNG'}};
 share.onclick=async()=>{if(!ready)return;const p={files:[ready.file]};try{if(!navigator.share||!navigator.canShare||!navigator.canShare(p)){status.textContent='เครื่องนี้ไม่รองรับแชร์ไฟล์โดยตรง กรุณาบันทึก PNG แล้วเปิดแอปที่ต้องการ';return}await navigator.share(p);status.textContent='ส่งภาพไปยังเมนูแชร์แล้ว'}catch(e){if(e.name!=='AbortError')status.textContent='แชร์ไม่ได้ กรุณาบันทึก PNG แล้วเลือกภาพในแอปที่ต้องการ'}};
 download.onclick=()=>{if(!ready)return;const url=URL.createObjectURL(ready.blob),a=document.createElement('a');a.href=url;a.download=ready.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='ส่งคำขอบันทึก PNG แล้ว หากเปิดเป็นภาพให้กดค้างเพื่อบันทึก'};
 textCopy.onclick=async()=>{try{const lines=[data.summary.title,'เรื่อง'+data.theme+(include.checked&&data.question?' · '+data.question:''),...data.cards.map(c=>c.name+' ('+(c.rev?'กลับหัว':'ตั้งตรง')+')'),...['story','caution','outlook','action','closing'].map(k=>data.summary[k]),'ARCANA · https://doldaruma.github.io/tarot-guide/'];await navigator.clipboard.writeText(lines.join('\n\n'));status.textContent='คัดลอกข้อความแล้ว'}catch{status.textContent='เลือกข้อความบนใบคำทำนายเพื่อคัดลอกได้'}};
 build();
}
root.arcanaFortuneShare={mount,render,wrap};
})(typeof window!=='undefined'?window:globalThis);
