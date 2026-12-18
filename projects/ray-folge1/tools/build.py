import json,subprocess,re
L=json.load(open("lines.json"))
T=1.2; t=0.15; out=[]; parts=[]
gaps={2:0.3,4:0.3,5:0.3,7:0.2,9:0.3,11:0.25,12:0.3,13:0.35}
for i,(s,txt) in enumerate(L):
    a=json.load(open(f"l{i:02d}.json"))
    ch,st,en=a["characters"],a["character_start_times_seconds"],a["character_end_times_seconds"]
    # speech bounds
    first=next(k for k,c in enumerate(ch) if c.strip()); s0=max(0,st[first]-0.03); e0=en[-1]+0.05
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"l{i:02d}.mp3","-ss",str(s0),"-to",str(e0),"-af",f"atempo={T}","-ar","44100","-ac","2",f"t{i:02d}.wav"],check=True)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"t{i:02d}.wav"]))
    t+=gaps.get(i,0.15)
    words=[];cur="";ws=None
    for c,a1,b1 in zip(ch,st,en):
        if c.isspace():
            if cur: words.append([cur,ws,pe]); cur=""
        else:
            if not cur: ws=a1
            cur+=c; pe=b1
    if cur: words.append([cur,ws,pe])
    words=[[w,round(t+(a1-s0)/T,3),round(t+(b1-s0)/T,3)] for w,a1,b1 in words]
    out.append({"i":i,"spk":s,"text":txt,"start":round(t,3),"end":round(t+d,3),"words":words})
    parts.append((t,f"t{i:02d}.wav")); t+=d
print("speech end",t)
json.dump(out,open("timing.json","w"),ensure_ascii=False,indent=1)
inp=[];flt=[]
for k,(st0,f) in enumerate(parts):
    inp+=["-i",f]; ms=int(st0*1000); flt.append(f"[{k}]adelay={ms}|{ms}[a{k}]")
flt.append("".join(f"[a{k}]" for k in range(len(parts)))+f"amix=inputs={len(parts)}:normalize=0[o]")
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(flt),"-map","[o]","-ar","44100","vo.wav"],check=True)
