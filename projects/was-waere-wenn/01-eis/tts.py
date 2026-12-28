# Voice-over: one file per line (the proxy adds the ElevenLabs key)
import json,subprocess,sys,concurrent.futures as cf,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=json.load(open("script.json")); V="Eg3QT8irxkeRRCznvYga"
def go(i):
    k,t=L[i]
    b={"text":t,"model_id":"eleven_multilingual_v2","seed":7,"voice_settings":{"stability":.42,"similarity_boost":.8,"style":.25,"speed":1.0},
       "previous_text":L[i-1][1] if i else "","next_text":L[i+1][1] if i+1<len(L) else ""}
    subprocess.run(["curl","-sS","--fail-with-body","-o",f"audio/{k}.mp3","-H","content-type: application/json","-d",json.dumps(b),
      f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128"],check=True)
    d=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"audio/{k}.mp3"],text=True)
    return k,float(d)
want=sys.argv[1:]
with cf.ThreadPoolExecutor(3) as e:
    for r in e.map(go,[i for i in range(len(L)) if not want or L[i][0] in want]): print(*r)
