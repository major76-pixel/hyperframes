import json,re,html
T=json.load(open('tools/timing.json'))
MAP={"fünfhundert":"500","neunzehn":"19","elfhundertneunundneunzig":"1.199","tausend":"1.000","zweihundertzehntausend":"210.000","zwei":"2","drei":"3","euro":"€"}
Y={"ray","500","1.199","business","chance","lösung","kommentare","mama","corsa","opel","polo","vw","2"}
R={"miete","zerkratzt","dreckig","210.000","kilometer","schwerer","sorgen","nachricht"}
G={"1.000","bar","besserer","zustand","beliebt","mehr"}
chunks=[]
for L in T:
    ws=L['words']; cur=[]
    for j,(w,a,b) in enumerate(ws):
        cur.append((w,a,b))
        txt=' '.join(x[0] for x in cur)
        nxt=ws[j+1][0] if j+1<len(ws) else None
        if nxt and re.sub(r"[.,:?!]","",nxt).lower()=="euro": continue
        if w[-1] in '.,:?!' or len(cur)>=3 or len(txt)>=14 or (nxt and len(txt)+len(nxt)>17):
            chunks.append(cur); cur=[]
    if cur: chunks.append(cur)
out=[]
for i,c in enumerate(chunks):
    st=0 if i==0 else c[0][1]-0.04
    en=chunks[i+1][0][1]-0.04 if i+1<len(chunks) else 60.4
    en=min(en,c[-1][2]+0.6)
    spans=[]
    for w,a,b in c:
        core=re.sub(r"[.,:?!]","",w); p=w[len(core):]
        disp=MAP.get(core.lower(),core)
        k=disp.lower()
        cls="y" if k in Y else "r" if k in R else "g" if k in G else ""
        s=f'<span class="{cls}">{html.escape(disp.upper())}</span>' if cls else html.escape(disp.upper())
        if p in (",","?",":","!"): s+=p
        spans.append(s)
    text=' '.join(spans).replace(" €","&nbsp;€")
    out.append((round(st,3),round(en-st,3),text))
s=open('compositions/captions.html').read()
head=s.split('  <div id="root"')[0]
divs="\n".join(f'    <div id="cap-{i}" class="clip cap" data-start="{a}" data-duration="{d}" data-track-index="{i%2}"><div class="cap-in">{t}</div></div>' for i,(a,d,t) in enumerate(out))
tw="\n".join(f'      tl.fromTo("#cap-{i} .cap-in", {{ scale: 0.82, y: 14 }}, {{ scale: 1, y: 0, duration: 0.12, ease: "back.out(2.5)" }}, {a});' for i,(a,d,t) in enumerate(out))
open('compositions/captions.html','w').write(head+f'''  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920" data-duration="60.4">
{divs}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
{tw}
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
''')
for o in out: print(o[0], o[2])
