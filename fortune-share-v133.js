/* ARCANA — local fortune card exporter */
(function(root){
'use strict';
const PALETTES={"classic":{"name":"กระดาษคำทำนาย","desc":"ครีม · แดงหม่น","bg":["#392b47","#161a2e","#39283c"],"paper":["#fff8ea","#eee0c6"],"ink":"#382c36","accent":"#863f43","gold":"#b38c56","rule":"#c5aa84","muted":"#745744","upright":"#526b58","frame":"#292139","decor":"#e4bf80","motif":"classic"},"midnight":{"name":"จักรวาลราตรี","desc":"น้ำเงินลึก · เงินดาว","bg":["#080d24","#111936","#25183d"],"paper":["#202d49","#10182f"],"ink":"#f2edf9","accent":"#e4d2ff","gold":"#b8c7ed","rule":"#7d91bd","muted":"#c8cee3","upright":"#9de0c7","frame":"#0b1025","decor":"#d1d9ff","motif":"stars"},"zen":{"name":"โอเมะมิคุจิ","desc":"งาช้าง · แดงชาด","bg":["#85373b","#532326","#a54b46"],"paper":["#fffdf6","#f4ecdf"],"ink":"#322d2c","accent":"#8b2e35","gold":"#a65d56","rule":"#d6aaa0","muted":"#72534e","upright":"#456a55","frame":"#733138","decor":"#e9cbbb","motif":"waves"},"gold":{"name":"ทองลึกลับ","desc":"ดำ · ทองโบราณ","bg":["#101014","#32261a","#0c0b10"],"paper":["#28231f","#151315"],"ink":"#f9efdc","accent":"#f2d391","gold":"#c6a15c","rule":"#9c7a45","muted":"#d3c0a3","upright":"#b4d4af","frame":"#101014","decor":"#eacb87","motif":"rays"}};

/* Contextual mood is an editorial interpretation, not a probability or prediction. */
const CARD_TONES=[
 '+-','+-','00','+-','+-','00','+-','+-','+-','0-','0-','0-','0-','0-','+-','-+','--','+-','-0','+0','0-','+0',
 '+-','0-','+0','+-','-0','+-','0-','+-','0-','-0','+-','+-','+-','+-',
 '+-','+-','+-','0+','-+','00','00','00','+-','+-','+-','+-','+-','+-',
 '+-','00','-+','00','-0','+-','-0','-+','-0','-+','0-','0-','0-','0-',
 '+-','0-','+-','00','-+','+-','0-','+-','+-','+-','+-','+-','+-','+-'
];
const TOPIC_TONES={
 love:{'2:0':0,'9:0':0,'13:0':0,'26:0':-1,'41:0':0,'43:0':-1,'67:0':-1,'72:0':1},
 money:{'10:0':0,'24:0':1,'25:0':0,'33:0':0,'38:0':0,'47:0':0,'67:0':1,'70:0':0},
 work:{'4:0':1,'11:0':0,'20:0':1,'26:0':0,'43:0':0,'61:0':0,'67:0':0},
 general:{}
};
const MOOD_LABELS={positive:['POSITIVE','แนวโน้มเชิงบวก'],neutral:['NEUTRAL','ช่วงทบทวน / ผสมผสาน'],negative:['NEGATIVE','ช่วงที่ควรระวัง']};
const TOPIC_LABELS={love:'ความรัก',money:'การเงิน',work:'การงาน',general:'ภาพรวม'};
function moodFor(cards,theme='general',type){
 const n=cards.length,weights=n===5?[1,.65,.75,1,1.6]:n===3?(type==='time'?[.65,1.2,1.6]:[1,.8,1.6]):[1];
 let sum=0,total=0;
 cards.forEach((c,i)=>{const rev=c.rev?1:0,t=CARD_TONES[Number(c.id)]?.[rev]||'0',score=TOPIC_TONES[theme]?.[c.id+':'+rev]??(t==='+'?1:t==='-'?-1:0),w=weights[i]||1;sum+=score*w;total+=w});
 const average=total?sum/total:0;return average>=.35?'positive':average<=-.35?'negative':'neutral';
}
const themeData={
 love:{
  positive:['กุหลาบแห่งความหวัง',['#4e203b','#2a1832','#a54b68'],['#fff2ec','#f0d7d9'],'#553044','#8c3b60','#b68058','#d5a2b4','#77515f','#775067','rose'],
  neutral:['จันทร์และกลีบกุหลาบ',['#3c344e','#222438','#67516b'],['#f5edf5','#e2d7e6'],'#42364e','#73577f','#a68ba9','#bda8c5','#675b71','#544362','rose'],
  negative:['กุหลาบในเงาจันทร์',['#2d142a','#140e22','#43213d'],['#322131','#1f1728'],'#f4e5ee','#f1b8ca','#c29196','#8b607c','#d5c0ce','#19121d','rose']
 },
 money:{
  positive:['สวนเหรียญทอง',['#16433a','#162d2a','#42603e'],['#fff6d9','#e5ead0'],'#314535','#375b3f','#a87d39','#b0b997','#53644f','#203c32','coin'],
  neutral:['ตาชั่งแห่งสมดุล',['#35463e','#242d2a','#666348'],['#f4efda','#dfdfcb'],'#3a433a','#51634b','#9c8557','#b6b79e','#5f675a','#30382f','coin'],
  negative:['เหรียญใต้เงาหมอก',['#1e2b2a','#101b20','#35423b'],['#263630','#172724'],'#edf0dd','#d6d7a6','#b2a16b','#718673','#c0cbbc','#121f1c','coin']
 },
 work:{
  positive:['รุ่งอรุณแห่งความก้าวหน้า',['#16445d','#183242','#3d6579'],['#f0f8f5','#dbe7e8'],'#254454','#24657a','#a98656','#91b3bd','#4e6472','#183647','path'],
  neutral:['เข็มทิศแห่งการเลือก',['#384a60','#242d3e','#626375'],['#edf0f4','#d6dce5'],'#344257','#576c89','#a18e72','#a4b0c3','#5c697c','#253347','path'],
  negative:['เส้นทางผ่านพายุ',['#263747','#111b2b','#38424f'],['#263445','#171f30'],'#e5edf6','#b5d2e6','#b0a6a3','#6e8298','#bec9d8','#121b29','path']
 },
 general:{
  positive:['แสงดาวแห่งการเริ่มใหม่',['#52356e','#262343','#766394'],['#fff5e7','#ece0f1'],'#483750','#76528d','#b4935a','#c4acd1','#75627f','#362747','celestial'],
  neutral:['วงโคจรแห่งการทบทวน',['#41405e','#23263f','#54556f'],['#ede9f4','#d7d7e8'],'#43435d','#62648c','#a69cae','#b3b1cb','#64647a','#292942','celestial'],
  negative:['ค่ำคืนแห่งการเปลี่ยนผ่าน',['#291d43','#101226','#44344e'],['#30263e','#1c1b31'],'#eee6f8','#d7bde9','#b69dbb','#88789e','#c9bdd6','#171426','celestial']
 }
};
for(const [topic,moods] of Object.entries(themeData))for(const [mood,a] of Object.entries(moods)){
 const [name,bg,paper,ink,accent,gold,rule,muted,frame,motif]=a;
 PALETTES[topic+'-'+mood]={name,desc:TOPIC_LABELS[topic]+' · '+MOOD_LABELS[mood][0],bg,paper,ink,accent,gold,rule,muted,frame,decor:gold,upright:mood==='negative'?'#a8d4bd':'#466a53',motif,topic,mood};
}
function resolveDesign(data,design){
 const theme=Object.hasOwn(TOPIC_LABELS,data.themeKey)?data.themeKey:'general';
 return design==='auto'?theme+'-'+moodFor(data.cards,theme,data.spreadType):design;
}
/* A small symbolic signature for each of the 22 trumps, plus the four suits. */
const MAJOR_SYMBOLS=['feather','infinity','moon','rose','crown','key','heart','wheel','infinity','lantern','wheel','scale','hourglass','leaf','cup','chain','lightning','star','moon','sun','bell','orbit'];
function hiddenSymbol(id){return id<22?MAJOR_SYMBOLS[id]:id<36?'wand':id<50?'cup':id<64?'sword':'coin'}
function glyph(ctx,kind,x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=.105;ctx.lineCap='round';ctx.lineJoin='round';
 const path=points=>{ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke()};
 const circle=(a,b,c)=>{ctx.beginPath();ctx.arc(a,b,c,0,Math.PI*2);ctx.stroke()};
 const curve=commands=>{ctx.beginPath();for(const [k,...args] of commands)ctx[k](...args);ctx.stroke()};
 if(kind==='heart'||kind==='rose'){curve([['moveTo',0,.8],['bezierCurveTo',-1.4,-.2,-.75,-1,0,-.45],['bezierCurveTo',.75,-1,1.4,-.2,0,.8]]);if(kind==='rose'){circle(0,-.1,.2);path([[0,.8],[-.32,1.05],[0,.8],[.32,1.05]])}}
 else if(kind==='coin'||kind==='wheel'||kind==='sun'||kind==='orbit'){circle(0,0,.7);if(kind==='coin'){const pts=Array.from({length:6},(_,i)=>[Math.cos(i*4*Math.PI/5-Math.PI/2)*.56,Math.sin(i*4*Math.PI/5-Math.PI/2)*.56]);path(pts)}else if(kind==='orbit'){ctx.beginPath();ctx.ellipse(0,0,1.1,.35,-.45,0,Math.PI*2);ctx.stroke()}else for(let i=0;i<8;i++){const a=i*Math.PI/4;path([[Math.cos(a)*.76,Math.sin(a)*.76],[Math.cos(a),Math.sin(a)]])}}
 else if(kind==='moon'){curve([['moveTo',.35,-.8],['bezierCurveTo',-1.2,-.85,-1.15,.9,.4,.8],['bezierCurveTo',-.35,.38,-.35,-.38,.35,-.8]])}
 else if(kind==='star'){path(Array.from({length:9},(_,i)=>{const a=i*Math.PI/4-Math.PI/2,q=i%2?.25:1;return [Math.cos(a)*q,Math.sin(a)*q]}))}
 else if(kind==='lightning'){path([[.2,-1],[-.6,.1],[.05,.1],[-.2,1],[.7,-.18],[.05,-.18],[.2,-1]])}
 else if(kind==='cup'){curve([['moveTo',-.65,-.65],['bezierCurveTo',-.65,.2,.65,.2,.65,-.65],['lineTo',-.65,-.65]]);path([[0,0],[0,.65],[-.45,.65],[.45,.65]])}
 else if(kind==='sword'||kind==='wand'||kind==='key'){path([[0,-.85],[0,.85]]);if(kind==='sword'){path([[-.4,.35],[.4,.35]]);path([[-.15,-.6],[0,-.85],[.15,-.6]])}else if(kind==='key'){circle(0,-.55,.32);path([[0,.55],[.35,.55],[.35,.8],[0,.8]])}else{path([[0,-.35],[-.4,-.6],[0,-.1],[.4,-.35]])}}
 else if(kind==='crown'){path([[-.8,-.3],[-.4,.1],[0,-.75],[.4,.1],[.8,-.3],[.65,.65],[-.65,.65],[-.8,-.3]])}
 else if(kind==='scale'){path([[0,-.8],[0,.8],[-.5,.8],[.5,.8]]);path([[-.8,-.4],[.8,-.4]]);for(const d of [-1,1])path([[d*.65,-.4],[d*.95,.35],[d*.35,.35],[d*.65,-.4]])}
 else if(kind==='infinity'||kind==='chain'){curve([['moveTo',0,0],['bezierCurveTo',-.9,-1,-1,.9,0,0],['bezierCurveTo',.9,-1,1,.9,0,0]])}
 else if(kind==='hourglass'){path([[-.6,-.8],[.6,-.8],[-.6,.8],[.6,.8],[-.6,-.8]])}
 else if(kind==='lantern'||kind==='bell'){path([[-.4,-.65],[.4,-.65],[.6,.6],[-.6,.6],[-.4,-.65]]);circle(0,-.82,.15);if(kind==='lantern')path([[0,-.4],[0,.35]])}
 else{curve([['moveTo',-.65,.8],['bezierCurveTo',-.65,-.65,.65,-1,.8,-.8],['bezierCurveTo',.9,.25,-.2,.65,-.65,.8]]);path([[-.65,.8],[.5,-.6]])}
 ctx.restore();
}

const FONT='system-ui, "Noto Sans Thai", Tahoma, sans-serif';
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
async function imageFor(card){
 const id=Number(card.id);if(!Number.isInteger(id)||id<0||id>77)return null;
 const src=new URL('./cards/'+String(id).padStart(2,'0')+'.jpg',document.baseURI);
 function load(url){return new Promise(resolve=>{
  const im=new Image();let done=false;
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);im.onload=im.onerror=null;resolve(v)};
  const timer=setTimeout(()=>finish(null),8000);
  im.onload=()=>finish(im.naturalWidth>0&&im.naturalHeight>0?im:null);im.onerror=()=>finish(null);im.src=url;
 })}
 const first=await load(src.href);if(first)return first;
 // Retry from the same origin with a new URL, avoiding stale failed cache entries.
 src.searchParams.set('arcana','120');
 return load(src.href);
}
function cardArt(ctx,c,img,x,y,w,h,p){
 if(!img||!img.naturalWidth||!img.naturalHeight)throw Error('ภาพหน้าของไพ่ยังโหลดไม่ครบ');
 box(ctx,x,y,w,h,10,p.frame,p.gold);
 ctx.save();ctx.translate(x+w/2,y+h/2);if(c.rev)ctx.rotate(Math.PI);
 const z=Math.min((w-12)/img.naturalWidth,(h-12)/img.naturalHeight);
 ctx.drawImage(img,-img.naturalWidth*z/2,-img.naturalHeight*z/2,img.naturalWidth*z,img.naturalHeight*z);
 ctx.restore();
}
function render(canvas,data,format,images,include,design='classic'){
 const resolved=resolveDesign(data,design),p=PALETTES[resolved]||PALETTES.classic,{ink:INK,accent:RED,gold:GOLD}=p;
 const mood=moodFor(data.cards,data.themeKey,data.spreadType),moodText=MOOD_LABELS[mood];
 if(images.length!==data.cards.length||images.some(im=>!im||!im.naturalWidth||!im.naturalHeight))throw Error('ภาพไพ่ยังโหลดไม่ครบ กรุณากดสร้างภาพใหม่');
 const story=format==='story',W=1080,ctx=canvas.getContext('2d');
 if(!ctx)throw Error('ไม่รองรับการสร้างภาพ');
 const margin=story?88:76,inner=W-2*margin;
 function layout(scale,paint,offset){
  let y=offset||0;
  const sp=n=>n*scale;
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const panel=mix(p.paper[0],p.ink,.045),focus=mix(p.paper[0],p.accent,.11);
  function measure(value,size,weight,width){
   const sz=Math.max(17,size*scale);ctx.font=weight+' '+sz+'px '+FONT;
   const lines=wrap(ctx,value,width);return{sz,lines,lh:sz*1.42,height:lines.length*sz*1.42};
  }
  function textAt(value,size,color,weight,align,width,x,top){
   const m=measure(value,size,weight,width);
   if(paint){ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle=color;m.lines.forEach((line,i)=>ctx.fillText(line,x,top+i*m.lh))}
   return m.height;
  }
  function txt(value,size,color,weight,align='left',width=inner,x=margin){
   y+=textAt(value,size,color,weight,align,width,x,y);
  }
  const center=(v,sz,col,w='400')=>txt(v,sz,col,w,'center',inner,W/2);
  const count=data.cards.length;
  center('✦  A R C A N A  ✦',28,RED,'700');
  y+=sp(3);
  center(data.date?'ไพ่ประจำวัน':'ใบคำทำนายของคุณ',49,INK,'700');
  center(data.date?data.theme+' · '+data.date:'เรื่อง'+data.theme+'  ·  '+count+' ใบ',32,RED,'600');
  y+=sp(9);
  // A concise mood band with a readable Thai label; the overall reading determines the mood.
  const moodLine=moodText[0]+' · '+moodText[1],mh=measure(moodLine,25,'600',inner-30).height+sp(14);
  if(paint)box(ctx,margin,y,inner,mh,sp(12),focus,p.rule);
  textAt(moodLine,25,INK,'600','center',inner-30,W/2,y+sp(7));y+=mh+sp(14);
  if(include&&data.question){center(data.question,30,INK,'500');y+=sp(10)}
  if(count===1){
   // One-card layout: place the name and orientation beside the card, rather than stacking tiny captions.
   const c=data.cards[0],pad=sp(18),cw=Math.min(174*scale,inner*.29),ch=cw*1.68,tx=margin+pad+cw+sp(27),tw=margin+inner-pad-tx;
   const nm=measure(c.name,44,'700',tw),ori=measure(c.rev?'↓ กลับหัว':'↑ ตั้งตรง',32,'600',tw),role=measure(c.role,28,'500',tw);
   const detailH=nm.height+sp(8)+ori.height+sp(9)+role.height,hh=Math.max(ch,detailH)+2*pad;
   if(paint){box(ctx,margin,y,inner,hh,sp(16),panel,p.rule);cardArt(ctx,c,images[0],margin+pad,y+(hh-ch)/2,cw,ch,p)}
   let ty=y+(hh-detailH)/2;
   ty+=textAt(c.name,44,INK,'700','left',tw,tx,ty)+sp(8);
   ty+=textAt(c.rev?'↓ กลับหัว':'↑ ตั้งตรง',32,c.rev?RED:p.upright,'600','left',tw,tx,ty)+sp(9);
   textAt(c.role,28,p.muted,'500','left',tw,tx,ty);
   y+=hh+sp(14);
  }else{
   // Equal columns preserve card order for both three-card spreads and the five-card spread.
   const gap=sp(12),cell=(inner-gap*(count-1))/count,cw=Math.min(cell-12,(count===3?158:124)*scale),ch=cw*1.68,top=y;
   const ns=count===3?29:25,rs=count===3?25:21,os=count===3?25:21;
   let names=0,roles=0,orient=0;
   for(let i=0;i<count;i++){
    const c=data.cards[i],cx=margin+i*(cell+gap)+cell/2;
    if(paint)cardArt(ctx,c,images[i],cx-cw/2,top,cw,ch,p);
    names=Math.max(names,measure(c.name,ns,'700',cell-4).height);
    orient=Math.max(orient,measure(c.rev?'↓ กลับหัว':'↑ ตั้งตรง',os,'600',cell-4).height);
    roles=Math.max(roles,measure(c.role,rs,'500',cell-4).height);
   }
   const ny=top+ch+sp(8),oy=ny+names+sp(3),ry=oy+orient+sp(3);
   for(let i=0;i<count;i++){
    const c=data.cards[i],cx=margin+i*(cell+gap)+cell/2;
    textAt(c.name,ns,INK,'700','center',cell-4,cx,ny);
    textAt(c.rev?'↓ กลับหัว':'↑ ตั้งตรง',os,c.rev?RED:p.upright,'600','center',cell-4,cx,oy);
    textAt(c.role,rs,p.muted,'500','center',cell-4,cx,ry);
   }
   y=ry+roles+sp(16);
  }
  const sections=[['01','ภาพรวม',data.summary.story],['02','สิ่งที่ควรระวัง',data.summary.caution],['03','แนวโน้ม',data.summary.outlook],['04','คำแนะนำ',data.summary.action]];
  // Four clearly separated reading blocks. Text is always wrapped, never truncated.
  for(const [num,label,value] of sections){
   const pad=sp(16),iconW=sp(46),tx=margin+pad+iconW,tw=inner-pad*2-iconW;
   const titleH=measure(label,32,'700',tw).height,bodyH=measure(value,40,'500',tw).height;
   const hh=2*pad+titleH+sp(5)+bodyH;
   if(paint){
    box(ctx,margin,y,inner,hh,sp(14),num==='04'?focus:panel,p.rule);
    box(ctx,margin+sp(5),y+sp(13),sp(5),Math.max(sp(16),hh-sp(26)),sp(2),RED,null);
    box(ctx,margin+pad,y+pad+sp(3),sp(34),sp(34),sp(8),RED,null);
    textAt(num,19,p.paper[0],'700','center',sp(34),margin+pad+sp(17),y+pad+sp(6));
   }
   textAt(label,32,RED,'700','left',tw,tx,y+pad);
   textAt(value,40,INK,'500','left',tw,tx,y+pad+titleH+sp(5));
   y+=hh+sp(10);
  }
  y+=sp(3);
  center(data.summary.closing,27,RED,'600');
  y+=sp(12);
  if(data.song&&data.song.title&&data.song.artist){
   const pad=sp(12),sx=margin+sp(72),sw=inner-sp(90),titleH=measure(data.song.title,32,'700',sw).height,artistH=measure(data.song.artist,25,'500',sw).height;
   const labelH=measure('เพลงประกอบคำทำนาย',22,'600',sw).height,hh=2*pad+labelH+titleH+artistH;
   if(paint){box(ctx,margin,y,inner,hh,sp(12),panel,p.rule);box(ctx,margin+pad,y+(hh-sp(48))/2,sp(48),sp(48),sp(10),RED,null);textAt('♫',32,p.paper[0],'700','center',sp(48),margin+pad+sp(24),y+(hh-sp(48))/2+sp(3))}
   let ty=y+pad;ty+=textAt('เพลงประกอบคำทำนาย',22,p.muted,'600','left',sw,sx,ty);ty+=textAt(data.song.title,32,INK,'700','left',sw,sx,ty);textAt(data.song.artist,25,p.muted,'500','left',sw,sx,ty);
   y+=hh+sp(12);
  }
  center('doldaruma.github.io/tarot-guide  ·  #ARCANA',22,RED,'700');
  center('คำอ่านตามสัญลักษณ์ไพ่ · ไม่ใช่การรับประกันอนาคต',18,p.muted);
  center('Rider–Waite–Smith · Pamela Colman Smith',16,p.muted);
  return y;
 }
 // Use available vertical space for larger text. Long readings remain complete; offer post format if story is too crowded.
 let scale=1,content=layout(scale,false,0);
 if(story){
  while(content>1610&&scale>.76){scale=Math.max(.76,scale-.025);content=layout(scale,false,0)}
  if(content>1610)throw Error('คำทำนายยาวเกินพื้นที่สตอรี่ เลือกการ์ดโพสต์เพื่ออ่านตัวอักษรขนาดใหญ่โดยไม่ตัดข้อความ');
  while(scale<1.15){const next=Math.min(1.15,scale+.025),candidate=layout(next,false,0);if(candidate>1610)break;scale=next;content=candidate}
 }
 const H=story?1920:Math.max(1350,Math.ceil(content+164));
 if(H>8192)throw Error('ข้อความยาวเกินไปสำหรับภาพ กรุณาซ่อนคำถาม');
 canvas.width=W;canvas.height=H;
 const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,p.bg[0]);grad.addColorStop(.5,p.bg[1]);grad.addColorStop(1,p.bg[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 const outer=story?42:30,offset=(H-content)/2,top=Math.min(story?108:30,Math.max(24,offset-44));
 // Fine celestial details on the dark outer field.
 for(let k=0;k<(p.motif==='waves'?24:96);k++){const x=12+((k*137.51)%1056),y=12+((k*233.13)%(H-24));if(x<outer-5||x>W-outer+5||y<top-8||y>H-top+8){ctx.globalAlpha=.35+(k%5)*.12;star(ctx,x,y,k%11===0?7:2.4,p.decor)}}ctx.globalAlpha=1;
 const paper=ctx.createLinearGradient(outer,top,W-outer,H-top);paper.addColorStop(0,p.paper[0]);paper.addColorStop(1,p.paper[1]);
 box(ctx,outer,top,W-outer*2,H-top*2,24,paper,GOLD);box(ctx,outer+15,top+15,W-outer*2-30,H-top*2-30,16,null,p.rule);
 for(const [x,y] of [[outer+29,top+29],[W-outer-29,top+29],[outer+29,H-top-29],[W-outer-29,H-top-29]])star(ctx,x,y,12,GOLD);

 // Keep ornaments inside the border and outside the text column.
 function strokePath(points,color,width=1.5){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 const corners=[[outer+32,top+32,1,1],[W-outer-32,top+32,-1,1],[outer+32,H-top-32,1,-1],[W-outer-32,H-top-32,-1,-1]];
 for(const [x,y,sx,sy] of corners){
  ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);ctx.strokeStyle=p.gold;ctx.lineWidth=1.8;
  if(p.topic){
   const k={love:'rose',money:'coin',work:'sword',general:'star'}[p.topic];glyph(ctx,k,28,26,17,p.gold);glyph(ctx,k,76,11,9,p.rule);glyph(ctx,k,11,76,9,p.rule);
   ctx.beginPath();ctx.moveTo(8,65);ctx.bezierCurveTo(42,54,43,21,108,10);ctx.stroke();ctx.beginPath();ctx.moveTo(65,8);ctx.bezierCurveTo(54,42,21,43,10,108);ctx.stroke();
  }else if(p.motif==='classic'){
   ctx.beginPath();ctx.moveTo(12,0);ctx.bezierCurveTo(76,4,52,44,102,35);ctx.bezierCurveTo(70,31,95,4,128,0);ctx.stroke();
   ctx.beginPath();ctx.moveTo(0,12);ctx.bezierCurveTo(4,76,44,52,35,102);ctx.bezierCurveTo(31,70,4,95,0,128);ctx.stroke();
   star(ctx,54,18,5,p.gold);star(ctx,18,54,5,p.gold);
  }else if(p.motif==='stars'){
   strokePath([[7,20],[42,8],[76,30],[113,12]],p.rule);
   [[7,20],[42,8],[76,30],[113,12]].forEach(([a,b],k)=>star(ctx,a,b,k%2?6:4,p.gold));
   strokePath([[20,7],[8,42],[30,76],[12,113]],p.rule);
   star(ctx,8,42,5,p.gold);star(ctx,12,113,5,p.gold);
  }else if(p.motif==='waves'){
   for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(12+k*24,11,18,Math.PI,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(11,12+k*24,18,-Math.PI/2,Math.PI/2);ctx.stroke()}
   box(ctx,2,2,12,12,1,p.accent,null);
  }else{
   strokePath([[0,98],[0,0],[98,0]],p.gold,2);strokePath([[10,68],[10,10],[68,10]],p.rule);
   strokePath([[14,14],[45,4],[4,45],[14,14]],p.gold,1.3);
   for(let k=0;k<5;k++)strokePath([[12,12],[20+k*13,30-k*4]],p.gold,1);
  }
  ctx.restore();
 }
 function crescent(x,y,r){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=p.gold;ctx.fill();ctx.beginPath();ctx.arc(r*.37,-r*.24,r*.85,0,Math.PI*2);ctx.fillStyle=p.paper[0];ctx.fill();ctx.restore()}
 function emblem(y,r){
  if(p.topic){glyph(ctx,{love:'rose',money:'coin',work:'sword',general:mood==='positive'?'sun':mood==='neutral'?'orbit':'moon'}[p.topic],W/2,y,r,p.gold)}else if(p.motif==='waves'){
   ctx.beginPath();ctx.arc(W/2,y,r,0,Math.PI*2);ctx.fillStyle=p.accent;ctx.fill();
   for(let k=0;k<3;k++)strokePath([[W/2-r-60,y+12+k*7],[W/2+r+60,y+12+k*7]],p.rule);
  }else if(p.motif==='rays'){
   ctx.beginPath();ctx.arc(W/2,y,r*.52,0,Math.PI*2);ctx.strokeStyle=p.gold;ctx.stroke();
   for(let k=0;k<16;k++){const a=k*Math.PI/8;strokePath([[W/2+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65],[W/2+Math.cos(a)*r,y+Math.sin(a)*r]],p.gold)}
   star(ctx,W/2,y,r*.35,p.gold);
  }else if(p.motif==='stars'){
   ctx.beginPath();ctx.ellipse(W/2,y,r*1.8,r*.48,-.25,0,Math.PI*2);ctx.strokeStyle=p.rule;ctx.stroke();star(ctx,W/2,y,r,p.gold);
  }else crescent(W/2,y,r);
 }
 const space=offset-top;if(space>95){const cy=top+space*.46;emblem(cy,Math.min(42,space*.24));for(const d of [-1,1]){star(ctx,W/2+d*92,cy,13,p.gold);star(ctx,W/2+d*135,cy+14,5,p.gold);strokePath([[W/2+d*155,cy],[W/2+d*230,cy]],p.rule)}}
 if(space>95){const fy=H-top-space*.42;strokePath([[W/2-170,fy],[W/2-32,fy]],p.rule);strokePath([[W/2+32,fy],[W/2+170,fy]],p.rule);star(ctx,W/2,fy,18,p.gold);star(ctx,W/2-198,fy,5,p.gold);star(ctx,W/2+198,fy,5,p.gold)}
 if(p.topic){
  // Tiny signatures sit in the outer band, never covering the cards or reading.
  const count=data.cards.length;
  const spacing=Math.min(128,(H-350)/Math.max(1,count)),startY=H/2-(count-1)*spacing/2;
  ctx.globalAlpha=mood==='negative'?.65:.82;
  data.cards.forEach((c,i)=>{const x=outer/2,y=startY+i*spacing;glyph(ctx,hiddenSymbol(c.id),x,y,story?10:8,p.decor);const mark=Number(c.id);if(mark>=22){const rank=(mark-22)%14+1;for(let n=0;n<Math.min(rank,4);n++)star(ctx,x-7+n*4.7,y+16,1.5,p.decor)}});
  const num=mood==='positive'?9:mood==='neutral'?5:3;
  for(let i=0;i<num;i++){const y=top+100+(H-2*top-200)*(i+.5)/num;glyph(ctx,p.topic==='love'?'heart':p.topic==='money'?'coin':p.topic==='work'?'wand':'star',W-outer/2,y,story?7:6,p.decor)}
  ctx.globalAlpha=1;
 }
 layout(scale,true,offset);return {width:W,height:H,scale,artwork:images.filter(Boolean).length,design:resolved,mood};
}
function mount(el,data,prefix=''){
 const q=id=>el.querySelector('#'+prefix+id),format=q('fortuneFormat'),include=q('fortuneIncludeQuestion'),preview=q('fortunePreview'),status=q('fortuneCopyStatus'),copy=q('copyFortune'),share=q('shareFortune'),download=q('downloadFortune'),textCopy=q('copyFortuneText');
 if(!format||!include||!preview||!status||!copy||!share||!download||!textCopy)return;
 const fallback=q('fortuneTextFallback'),picker=q('fortuneThemePicker');let gen=0,ready=null,design='auto';try{const saved=localStorage.getItem('arcana-fortune-design');if(['auto','classic','midnight','zen','gold'].includes(saved))design=saved}catch{}
 let selectedSong=null;
 const soundtrack=root.arcanaSoundtrack;
 if(soundtrack){
  const mood=soundtrack.classify(data.cards,data.themeKey||'general');
  const tracks=[...soundtrack.songs(mood,'all',0),...soundtrack.songs(mood,'all',3)];
  const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
  const holder=make('div','fortune-song-picker'),label=make('label','','♫ เพลงประกอบสตอรี่ (แสดงบนภาพ)');
  const choice=make('select');choice.id=prefix+'fortuneSong';label.htmlFor=choice.id;
  const none=make('option','','ไม่แสดงเพลงบนภาพ');none.value='';choice.append(none);
  tracks.forEach((t,i)=>{const option=make('option','',t[0]+' — '+t[1]);option.value=String(i);choice.append(option)});
  choice.value=tracks.length?'0':'';
  const actions=make('div','soundtrack-actions'),link=make('a','','ค้นหาใน YouTube Music'),copyName=make('button','','คัดลอกชื่อเพลง');
  link.target='_blank';link.rel='noopener noreferrer';copyName.type='button';
  const songStatus=make('p','muted song-status');songStatus.setAttribute('role','status');songStatus.setAttribute('aria-live','polite');
  const hint=make('p','muted','ชื่อเพลงและศิลปินจะติดไปกับภาพ PNG นำชื่อไปค้นหาใน Music Sticker ของ Instagram ได้ เพลงอาจไม่มีในบางบัญชีหรือภูมิภาค');
  actions.append(link,copyName);holder.append(label,choice,actions,hint,songStatus);
  preview.before(holder);
  const sync=()=>{const t=choice.value===''?null:tracks[Number(choice.value)];selectedSong=t?{title:t[0],artist:t[1]}:null;link.hidden=copyName.hidden=!t;if(t)link.href=soundtrack.searchURL(t);else link.removeAttribute('href');songStatus.textContent='';};
  sync();choice.onchange=()=>{sync();build()};
  copyName.onclick=async()=>{if(!selectedSong)return;const value=selectedSong.title+' – '+selectedSong.artist;try{await navigator.clipboard.writeText(value);songStatus.textContent='คัดลอกชื่อเพลงแล้ว: '+value}catch{songStatus.textContent='เลือกข้อความนี้เพื่อคัดลอก: '+value}};
 }
 const canvas=document.createElement('canvas'),fonts=Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(r=>setTimeout(r,1200))]);
 const live=()=>el.contains(preview)&&preview.isConnected;
 const enable=on=>{copy.disabled=share.disabled=download.disabled=!on};
 if(picker){
  const suggested=PALETTES[resolveDesign(data,'auto')];
  const sel=document.createElement('select');sel.id=prefix+'fortuneDesign';sel.setAttribute('aria-label','เลือกธีมใบคำทำนาย');
  for(const [id,name] of [['auto','อัตโนมัติ · '+suggested.name+' · '+MOOD_LABELS[suggested.mood][0]],...['classic','midnight','zen','gold'].map(k=>[k,PALETTES[k].name])]){
   const opt=document.createElement('option');opt.value=id;opt.textContent=name;sel.appendChild(opt);
  }
  sel.value=design;picker.replaceChildren(sel);picker.style.display='block';
  sel.onchange=()=>{design=sel.value;try{localStorage.setItem('arcana-fortune-design',design)}catch{}build()};
 }
 async function build(){
  const seq=++gen;ready=null;enable(false);preview.hidden=true;status.textContent='กำลังเตรียมภาพ…';if(fallback&&data.readQuiet)fallback.open=true;
  try{
   const [images]=await Promise.all([Promise.all(data.cards.map(imageFor)),fonts]);if(seq!==gen||!live())return;if(images.some(x=>!x))throw Error('โหลดภาพไพ่ไม่ครบ กรุณาตรวจอินเทอร์เน็ตแล้วกดลองใหม่');
   let meta=render(canvas,{...data,song:selectedSong},format.value,images,include.checked,design),url;
   url=canvas.toDataURL('image/png');
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('สร้าง PNG ไม่สำเร็จ')),'image/png'));
   if(seq!==gen||!live())return;
   const filename=(data.date?'ARCANA-Daily-':'ARCANA-Fortune-')+meta.design+'-'+format.value+'.png';
   ready={blob,file:new File([blob],filename,{type:'image/png'}),filename};preview.src=url;preview.hidden=false;enable(true);
   status.textContent='พร้อมแชร์ '+meta.width+' × '+meta.height+' px · ภาพหน้าของไพ่ครบ '+meta.artwork+'/'+data.cards.length+' ใบ · v1.33';
  }catch(e){if(seq===gen&&live()){status.textContent=e.message||'สร้างภาพไม่สำเร็จ';if(fallback)fallback.open=true}}
 }
 format.onchange=include.onchange=build;const retry=q('retryFortune');if(retry)retry.onclick=build;
 copy.onclick=async()=>{if(!ready)return;try{if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw Error();await navigator.clipboard.write([new ClipboardItem({'image/png':ready.blob})]);status.textContent='คัดลอกรูปภาพแล้ว'}catch{status.textContent='คัดลอกรูปไม่ได้ในเบราว์เซอร์นี้ กรุณาบันทึก PNG'}};
 share.onclick=async()=>{if(!ready)return;const p={files:[ready.file]};try{if(!navigator.share||!navigator.canShare||!navigator.canShare(p)){status.textContent='เครื่องนี้ไม่รองรับแชร์ไฟล์โดยตรง กรุณาบันทึก PNG แล้วเปิดแอปที่ต้องการ';return}await navigator.share(p);status.textContent='ส่งภาพไปยังเมนูแชร์แล้ว'}catch(e){if(e.name!=='AbortError')status.textContent='แชร์ไม่ได้ กรุณาบันทึก PNG แล้วเลือกภาพในแอปที่ต้องการ'}};
 download.onclick=()=>{if(!ready)return;const url=URL.createObjectURL(ready.blob),a=document.createElement('a');a.href=url;a.download=ready.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='ส่งคำขอบันทึก PNG แล้ว หากเปิดเป็นภาพให้กดค้างเพื่อบันทึก'};
 textCopy.onclick=async()=>{try{const lines=[data.summary.title,(data.date?data.theme+' · '+data.date:'เรื่อง'+data.theme)+(include.checked&&data.question?' · '+data.question:''),...data.cards.map(c=>c.name+' ('+(c.rev?'กลับหัว':'ตั้งตรง')+')'),...['story','caution','outlook','action','closing'].map(k=>data.summary[k]),...(selectedSong?['♫ '+selectedSong.title+' – '+selectedSong.artist]:[]),'ARCANA · https://doldaruma.github.io/tarot-guide/'];await navigator.clipboard.writeText(lines.join('\n\n'));status.textContent='คัดลอกข้อความแล้ว'}catch{status.textContent='เลือกข้อความบนใบคำทำนายเพื่อคัดลอกได้'}};
 build();
}
root.arcanaFortuneShare={mount,render,wrap,palettes:PALETTES,moodFor,resolveDesign};
})(typeof window!=='undefined'?window:globalThis);
