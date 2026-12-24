(function(root){
'use strict';
const MOODS={"hope":["ความหวัง · เริ่มต้นใหม่",[["แสงสุดท้าย","Bodyslam","th"],["ฤดูที่แตกต่าง","Boyd Kosiyabong","th"],["Live and Learn","Boyd Kosiyabong feat. กมลา สุโกศล","th"],["A Sky Full of Stars","Coldplay","en"],["Here Comes the Sun","The Beatles","en"],["Unwritten","Natasha Bedingfield","en"]]],"love":["รัก · ความอบอุ่น",[["คู่ชีวิต","COCKTAIL","th"],["รักแรกพบ","Tattoo Colour","th"],["เธอทั้งนั้น","Groove Riders","th"],["double take","dhruv","en"],["Best Part","Daniel Caesar feat. H.E.R.","en"],["Until I Found You","Stephen Sanchez","en"]]],"memory":["ความคิดถึง · ความทรงจำ",[["ดาวตก (Wish)","WANYAi feat. Z9","th"],["ถ้าเราเจอกันอีก","Tilly Birds","th"],["ความทรงจำ","Musketeers","th"],["Photograph","Ed Sheeran","en"],["Somewhere Only We Know","Keane","en"],["The Night We Met","Lord Huron","en"]]],"hurt":["ความผิดหวัง · เยียวยาใจ",[["เจ็บจนพอ","WANYAi","th"],["ลืมไปแล้วว่าลืมยังไง (Fade)","Jeff Satur","th"],["ถ้าเขาจะรัก (ยืนเฉยๆเขาก็รัก)","First Anuwat","th"],["Someone Like You","Adele","en"],["Fix You","Coldplay","en"],["Let Her Go","Passenger","en"]]],"unsure":["ความลังเล · ความไม่ชัดเจน",[["คิด(แต่ไม่)ถึง","Tilly Birds","th"],["ฝนตกไหม","Three Man Down","th"],["ไม่บอกเธอ","Bedroom Audio","th"],["ocean eyes","Billie Eilish","en"],["lovely","Billie Eilish & Khalid","en"],["The Scientist","Coldplay","en"]]],"brave":["ความกล้า · มุ่งมั่น",[["ความเชื่อ","Bodyslam","th"],["เรือเล็กควรออกจากฝั่ง","Bodyslam","th"],["ชีวิตยังคงสวยงาม","Bodyslam","th"],["Unstoppable","Sia","en"],["Hall of Fame","The Script feat. will.i.am","en"],["Roar","Katy Perry","en"]]],"calm":["ความสงบ · ดูแลตัวเอง",[["ปล่อย","ป๊อบ ปองกูล","th"],["ฤดูที่ฉันเหงา","Flure","th"],["ร่มสีเทา","วัชราวลี","th"],["Better Together","Jack Johnson","en"],["Vienna","Billy Joel","en"],["Let It Be","The Beatles","en"]]],"joy":["ความสำเร็จ · พลังบวก",[["ยินดีที่ไม่รู้จัก","25hours","th"],["โชคดีที่มีเธอ","Bodyslam","th"],["วันหนึ่งฉันเดินเข้าป่า","Max Jenmana","th"],["Good Life","OneRepublic","en"],["On Top of the World","Imagine Dragons","en"],["Happy","Pharrell Williams","en"]]]};
const TAGS=[["hope","unsure"],["brave","unsure"],["calm","unsure"],["love","calm"],["brave","unsure"],["calm","unsure"],["love","hurt"],["brave","unsure"],["brave","hurt"],["calm","memory"],["hope","unsure"],["calm","unsure"],["calm","unsure"],["hope","memory"],["calm","unsure"],["unsure","hope"],["hurt","unsure"],["hope","hurt"],["unsure","hope"],["joy","hope"],["hope","memory"],["joy","unsure"],["hope","unsure"],["brave","unsure"],["hope","unsure"],["joy","memory"],["brave","calm"],["joy","unsure"],["brave","hurt"],["brave","unsure"],["brave","hurt"],["brave","calm"],["hope","unsure"],["brave","unsure"],["brave","hurt"],["brave","unsure"],["love","hurt"],["love","hurt"],["joy","unsure"],["calm","hope"],["hurt","hope"],["memory","unsure"],["unsure","calm"],["memory","unsure"],["joy","unsure"],["love","hurt"],["love","unsure"],["love","unsure"],["love","calm"],["calm","hurt"],["hope","unsure"],["unsure","calm"],["hurt","hope"],["calm","unsure"],["hurt","calm"],["hope","unsure"],["unsure","calm"],["unsure","hope"],["hurt","calm"],["hurt","hope"],["unsure","unsure"],["brave","unsure"],["calm","hurt"],["brave","unsure"],["hope","unsure"],["calm","unsure"],["brave","unsure"],["calm","unsure"],["hurt","hope"],["love","unsure"],["hope","unsure"],["brave","unsure"],["joy","unsure"],["joy","unsure"],["hope","unsure"],["brave","unsure"],["calm","hurt"],["joy","unsure"]];

function classify(picked,theme){
 const scores={};
 const a=picked.filter(p=>Number.isInteger(p.id)&&p.id>=0&&p.id<78);
 a.forEach((p,i)=>{const mood=TAGS[p.id][p.rev?1:0];let weight=1;if(i===0)weight+=.3;if(i===a.length-1)weight+=.6;if(a.length===5&&i===3)weight+=.4;scores[mood]=(scores[mood]||0)+weight;});
 if(theme==='love'&&scores.love)scores.love+=.2;
 if((theme==='work'||theme==='money')&&scores.brave)scores.brave+=.2;
 return Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0]||'calm';
}
function songs(mood,language='all',offset=0){
 const pool=MOODS[mood][1].filter(t=>language==='all'||t[2]===language);
 // Mix both languages by alternating rather than clustering.
 const mixed=language==='all'?[pool[0],pool[3],pool[1],pool[4],pool[2],pool[5]]:pool;
 return Array.from({length:Math.min(3,mixed.length)},(_,i)=>mixed[(i+offset)%mixed.length]);
}
function searchURL(song){return 'https://music.youtube.com/search?q='+encodeURIComponent(song[0]+' '+song[1]);}
function mount(el,picked,theme){
 if(!el)return;
 const mood=classify(picked,theme);let language='all',offset=0;
 const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 el.replaceChildren();
 const head=make('div','soundtrack-heading');head.append(make('div','eyebrow','ARCANA · SOUNDTRACK'),make('h3','','บทเพลงที่เข้ากับคำทำนาย'),make('p','soundtrack-mood','♪ '+MOODS[mood][0]));el.append(head);
 const controls=make('div','soundtrack-controls');const filter=make('select');filter.setAttribute('aria-label','ภาษาเพลง');
 for(const [v,t] of [['all','ไทย + สากล'],['th','เพลงไทย'],['en','เพลงสากล']]){const o=make('option','',t);o.value=v;filter.append(o)}
 const shuffle=make('button','','↻ เปลี่ยนเพลง');shuffle.type='button';controls.append(filter,shuffle);el.append(controls);
 const list=make('div','soundtrack-list'),status=make('p','muted');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(list,status);
 const hint=make('p','muted','ค้นหาเพลงบน YouTube Music จากช่องศิลปินหรือค่ายเพลง แล้วคัดลอกชื่อไปเลือกใน Music Sticker ของ Instagram Story · เพลงอาจไม่มีให้ใช้ในบางบัญชีหรือภูมิภาค · ภาพแชร์ไม่มีไฟล์เสียงเพลง');el.append(hint);
 function render(){
  list.replaceChildren();status.textContent='';
  for(const track of songs(mood,language,offset)){
   const row=make('div','soundtrack-row'),art=make('div','soundtrack-art','♫'),body=make('div','soundtrack-body');
   art.setAttribute('aria-hidden','true');body.append(make('strong','',track[0]),make('span','muted',track[1]));
   const actions=make('div','soundtrack-actions'),link=make('a','','ค้นหาใน YouTube Music');link.href=searchURL(track);link.target='_blank';link.rel='noopener noreferrer';
   const copy=make('button','','คัดลอกชื่อ');copy.type='button';copy.onclick=async()=>{const value=track[0]+' – '+track[1];try{await navigator.clipboard.writeText(value);status.textContent='คัดลอกแล้ว: '+value}catch{status.textContent='ชื่อเพลง: '+value+' (เลือกข้อความเพื่อคัดลอก)'}};
   actions.append(link,copy);body.append(actions);row.append(art,body);list.append(row);
  }
  shuffle.disabled=language!=='all';shuffle.title=language!=='all'?'แสดงครบ 3 เพลงในภาษานี้แล้ว':'เปลี่ยนเป็นอีก 3 เพลงในมู้ดเดียวกัน';
 }
 filter.onchange=()=>{language=filter.value;offset=0;render()};shuffle.onclick=()=>{offset=(offset+3)%6;render()};render();
}
root.arcanaSoundtrack={classify,songs,searchURL,mount};
})(typeof window!=='undefined'?window:globalThis);
