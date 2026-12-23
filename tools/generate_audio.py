#!/usr/bin/env python3
"""Generate reusable Sanae Chan recordings once. No key in repository."""
import argparse, getpass, hashlib, json, os, pathlib, urllib.request, urllib.error, sys
ROOT=pathlib.Path(__file__).resolve().parent.parent
SOURCE=ROOT/"audio"/"scripts.json"
OUT=ROOT/"audio"
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--generate",action="store_true",help="Explicitly authorize paid generation")
    p.add_argument("--limit",type=int,default=1,help="Maximum new clips to generate (default: one)")
    p.add_argument("--max-credits",type=float,default=10,help="Estimated credit cap per run")
    p.add_argument("--clip",help="Only generate this clip, e.g. 37-upright")
    p.add_argument("--starter",action="store_true",help="Use the 44-clip private evaluation pack")
    args=p.parse_args()
    source=ROOT/"audio"/"starter-scripts.json" if args.starter else SOURCE
    out=ROOT/"private-audio" if args.starter else OUT
    src=json.loads(source.read_text(encoding="utf-8"))
    if args.limit<1 or args.max_credits<0: p.error("Invalid limit or cap")
    mpath=out/"manifest.json"
    manifest=json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else {"voice":"sanaechan","clips":{}}
    todo=[]
    for clip in src["clips"]:
        ident=clip["id"]
        if args.clip and ident!=args.clip: continue
        target=out/(ident+".mp3")
        digest=hashlib.sha256(json.dumps([src["voice"],src["model"],src["speed"],clip["text"]],ensure_ascii=False).encode()).hexdigest()
        prior=manifest["clips"].get(ident,{})
        if target.is_file() and target.stat().st_size>128 and prior.get("hash")==digest: continue
        todo.append((clip,target,digest))
    if args.clip and not any(c["id"]==args.clip for c in src["clips"]): p.error("Unknown clip")
    estimate=lambda c:max(.1,len(c["text"])/100)
    print(f"Remaining: {len(todo)} clips; estimated {sum(estimate(c) for c,_,_ in todo):.2f} credits")
    selected=todo[:args.limit]
    budget=sum(estimate(c) for c,_,_ in selected)
    print(f"Selected: {len(selected)} clips; estimated {budget:.2f} credits")
    if not args.generate:
        print("Dry run only. No API call. Use --generate to authorize.")
        return
    if not selected: return
    if budget>args.max_credits: p.error("Estimated cost exceeds --max-credits")
    key=os.environ.get("PAXA_API_KEY") or getpass.getpass("Paxa API key (hidden): ")
    if not key.strip(): p.error("Missing API key")
    out.mkdir(parents=True,exist_ok=True)
    spent=0.0
    for clip,target,digest in selected:
        if spent+estimate(clip)>args.max_credits:
            print("Budget cap reached; stopped before next request.")
            break
        payload={"text":clip["text"],"voice":src["voice"],"model":src["model"],"speed":src["speed"],"format":"mp3","stream":False,"language":"th"}
        req=urllib.request.Request("https://api.paxalabs.com/v1/tts",data=json.dumps(payload,ensure_ascii=False).encode("utf-8"),headers={"Authorization":"Bearer "+key.strip(),"Content-Type":"application/json","Idempotency-Key":"arcana-"+digest},method="POST")
        try:
            with urllib.request.urlopen(req,timeout=90) as res:
                if not res.headers.get("Content-Type","").lower().startswith("audio/mpeg"): raise ValueError("Response is not MP3")
                audio=res.read()
                charged=res.headers.get("x-credits-charged")
            if len(audio)<128 or not (audio.startswith(b"ID3") or (audio[0]==255 and audio[1]&224==224)): raise ValueError("Invalid MP3")
            cost=float(charged) if charged is not None else estimate(clip)
            spent+=cost
            tmp=target.with_suffix(".mp3.tmp")
            tmp.write_bytes(audio); tmp.replace(target)
            manifest["clips"][clip["id"]]={"file":target.name,"hash":digest}
            tmp=mpath.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8");tmp.replace(mpath)
            print(f"Saved {target.name}; credits {cost:.2f}; running total {spent:.2f}")
        except urllib.error.HTTPError as exc:
            print(f"HTTP {exc.code}; stopped, no automatic retry. Check provider billing before retrying.",file=sys.stderr)
            return 1
        except Exception as exc:
            print(f"Stopped: {type(exc).__name__}. Check provider billing before retrying.",file=sys.stderr)
            return 1
    return 0
if __name__=="__main__":
    sys.exit(main() or 0)
