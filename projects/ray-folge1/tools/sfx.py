import json,urllib.request,sys
from concurrent.futures import ThreadPoolExecutor
S={
"bed":("Seamless loop of instrumental documentary explainer background music: curious plucky pizzicato strings and marimba melody, soft piano, light hip-hop drum groove, 100 BPM, optimistic with slight tension, no vocals",30,True),
"whoosh":("fast cinematic whoosh transition swish",1.0,False),
"cash":("cash register cha-ching coins",1.5,False),
"ping":("smartphone message notification ping",1.0,False),
"scrub":("sponge scrubbing car with soapy water and bubbles",3.0,False),
"shutter":("camera shutter clicks three times",1.5,False),
"pop":("short cartoon UI pop click",0.6,False),
"riser":("short tension riser swell into hit",2.5,False),
"keys":("fast laptop keyboard typing and mouse clicks",2.0,False),
"stamp":("heavy rubber stamp thud impact",0.8,False),
"vacuum":("car vacuum cleaner short burst",2.0,False),
}
def go(k):
    p,d,l=S[k]
    b=json.dumps({"text":p,"duration_seconds":d,"loop":l,"prompt_influence":0.5,"model_id":"eleven_text_to_sound_v2"}).encode()
    r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",data=b,headers={"xi-api-key":"sk_dummy","Content-Type":"application/json"})
    try: open(k+".mp3","wb").write(urllib.request.urlopen(r,timeout=180).read()); return k+" ok"
    except urllib.error.HTTPError as e: return k+" "+e.read()[:200].decode()
import os
S={k:v for k,v in S.items() if not (os.path.exists(k+".mp3") and os.path.getsize(k+".mp3")>0)}
with ThreadPoolExecutor(3) as ex:
    for x in ex.map(go,S): print(x)
