import subprocess,re,json
o=subprocess.run("ffmpeg -i vo.mp3 -af silencedetect=n=-38dB:d=0.3 -f null -",shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r"silence_start: ([\d.-]+)",o)];en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",o)]
D=70.948; cuts=[]
for s,e in zip(st,en):
    s=max(s,0); keep=.34
    if e<D-.5 and e-s>keep+.04: cuts.append((s+keep*.5, e-keep*.5))
seg=[];p=0
for a,b in cuts: seg.append((p,a));p=b
seg.append((p,D))
f="".join(f"[0]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={b-a-.008:.4f}:d=0.008[s{i}];" for i,(a,b) in enumerate(seg))
f+="".join(f"[s{i}]" for i in range(len(seg)))+f"concat=n={len(seg)}:v=0:a=1"
subprocess.run(["ffmpeg","-v","error","-y","-i","vo.mp3","-filter_complex",f,"-ar","48000","vot.wav"],check=True)
def m(t): return t-sum(min(max(t-a,0),b-a) for a,b in cuts)
w=json.load(open("words.json"))
for x in w: x["s"]=round(m(x["s"]),3);x["e"]=round(m(x["e"]),3)
json.dump(w,open("wt.json","w"),ensure_ascii=False)
print(sum(b-a for a,b in cuts)); print(" ".join(f'{x["w"]}@{x["s"]:.2f}' for x in w), w[-1]["e"])
