# Voice-over: one file per line plus word start times (the proxy adds the ElevenLabs key)
# usage: tts.py [line ...]   SEED=n for another take
import json,subprocess,sys,concurrent.futures as cf,os,base64
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=json.load(open("script.json")); V="pNInz6obpgDQGcFmaJgB" # Adam
SEED=int(os.environ.get("SEED","7"))
def go(i):
    k,t=L[i]
    b={"text":t,"model_id":"eleven_multilingual_v2","seed":SEED,"voice_settings":{"stability":.5,"similarity_boost":.8,"style":.15,"speed":1.0},
       "previous_text":L[i-1][1] if i else "","next_text":L[i+1][1] if i+1<len(L) else ""}
    r=json.loads(subprocess.check_output(["curl","-sS","--fail-with-body","-H","content-type: application/json","-d",json.dumps(b),
      f"https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128"]))
    open(f"audio/{k}.mp3","wb").write(base64.b64decode(r["audio_base64"]))
    a=r["alignment"];w=[];new=True
    for c,s,e in zip(a["characters"],a["character_start_times_seconds"],a["character_end_times_seconds"]):
        if c==" ":new=True;continue
        if new:w.append([round(s,3),round(e,3)]);new=False
        w[-1][1]=round(e,3)
    return k,w
want=sys.argv[1:]
A=json.load(open("words.json")) if os.path.exists("words.json") else {}
with cf.ThreadPoolExecutor(3) as e:
    for k,w in e.map(go,[i for i in range(len(L)) if not want or L[i][0] in want]): A[k]=w
json.dump(A,open("words.json","w"))
