// Deploy as a Cloudflare Worker. Store PAXA_API_KEY and ARCANA_ACCESS_CODE as secrets.
const ORIGINS=new Set(['https://doldaruma.github.io','https://arcana-tarot-1pi.pages.dev']);
export default {
 async fetch(request,env){
  const origin=request.headers.get('Origin');
  const headers={'Access-Control-Allow-Origin':ORIGINS.has(origin)?origin:'null','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Vary':'Origin','Cache-Control':'no-store'};
  const json=(status,error)=>new Response(JSON.stringify({error}),{status,headers:{...headers,'Content-Type':'application/json'}});
  if(!ORIGINS.has(origin))return json(403,'origin_not_allowed');
  if(new URL(request.url).pathname!=='/tts')return json(404,'not_found');
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(request.method!=='POST')return json(405,'method_not_allowed');
  if(!env.PAXA_API_KEY||!env.ARCANA_ACCESS_CODE)return json(503,'not_configured');
  if(request.headers.get('Authorization')!=='Bearer '+env.ARCANA_ACCESS_CODE)return json(401,'unauthorized');
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return json(415,'content_type');
  let body;try{const raw=await request.text();if(raw.length>22000)return json(413,'request_too_long');body=JSON.parse(raw)}catch{return json(400,'invalid_json')}
  const message=typeof body?.text==='string'?body.text.trim():'';
  if(!message||Array.from(message).length>4900)return json(400,'invalid_text');
  // Fixed voice and model; never accept an arbitrary model, API URL or key from the client.
  try{
   const res=await fetch('https://api.paxalabs.com/v1/tts',{method:'POST',headers:{Authorization:'Bearer '+env.PAXA_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({text:'[calm] '+message,voice:'sanaechan',model:'paxa-tts-flash-v2',format:'mp3',stream:false,speed:.85,language:'th',temperature:.5}),signal:AbortSignal.timeout(40000)});
   if(!res.ok){if(res.body)await res.body.cancel();return json([400,401,402,403,429].includes(res.status)?res.status:502,'voice_provider_error')}
   if(!/^audio\/mpeg/i.test(res.headers.get('Content-Type')||'')){if(res.body)await res.body.cancel();return json(502,'invalid_audio')}
   return new Response(res.body,{headers:{...headers,'Content-Type':'audio/mpeg'}});
  }catch{return json(502,'provider_unavailable')}
 }
};