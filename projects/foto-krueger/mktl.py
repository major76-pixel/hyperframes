import json,re
starts=dict(m1=.15,d1=2.85,m2=6.2,m3=10.4,d2=15.1,m4=16.6,m5=19.2,d3=21.6,d4=24.3,m6=27.75,f1=30.2,m7=32.3,d5=36.2,m8=38.95,d6=40.75,m9=45.0,d7=49.3,m10=51.7,d8=53.7,m11=57.2,f2=58.65)
lead=dict(d3=.11,d8=.1,f1=.15,f2=.15,m11=.2,m4=.11,m5=.2,m7=.2)
who=dict(M="MILA",D="DU",F="???");out=[]
for id,s,t in json.load(open('lines.json')):
    a=json.load(open(f'vo/{id}.json'))['alignment'];ch=a['characters'];st=a['character_start_times_seconds'];en=a['character_end_times_seconds'];l=lead.get(id,0)
    dep=0;C=[]
    for c,x,y in zip(ch,st,en):
        if c=='[':dep=1
        if not dep:C.append([c,round(starts[id]+x-l,3),round(starts[id]+y-l,3)])
        if c==']':dep=0
    words=[];w=None
    for c,x,y in C:
        if c.isspace():w=None;continue
        if w is None:w=[c,x,y];words.append(w)
        else:w[0]+=c;w[2]=y
    chunks=[];cur=[]
    for w in words:
        if cur and len(' '.join(z[0] for z in cur+[w]))>30:chunks.append(cur);cur=[]
        cur.append(w)
        if w[0][-1] in '.!?,' and len(cur)>1 :chunks.append(cur);cur=[]
    if cur:chunks.append(cur)
    cap=[[' '.join(z[0] for z in c),c[0][1],c[-1][2]] for c in chunks]
    for i in range(len(cap)-1):cap[i][2]=cap[i+1][1]
    cap[-1][2]+=.3
    out.append(dict(id=id,who=s,name=who[s],start=starts[id],lead=l,end=C[-1][2],chars=C,cap=cap))
json.dump(out,open('app/assets/tl.json','w'),ensure_ascii=False)
for o in out:print(o['id'],o['start'],round(o['end'],2),[c[0] for c in o['cap']])
