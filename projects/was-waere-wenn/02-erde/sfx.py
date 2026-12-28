import json,subprocess,concurrent.futures as cf
S={"glass":("huge panorama window shattering violently, glass explosion, close, cinematic",3),
"quake":("massive earthquake jolt, city shaking, deep violent rumble, concrete cracking",6),
"collapse":("distant buildings collapsing, concrete debris crashing, deep rumble",8),
"float":("muffled eerie quiet high altitude air, soft hollow airy tone, no music",10),
"whoosh":("extremely fast deep whoosh passing by, cinematic",2),
"metal":("giant steel structure groaning, bending and tearing, metal stress, cinematic",5),
"wave":("gigantic tsunami wave roaring and crashing onto the coast, close",7),
"polar":("calm arctic wind on ice, very quiet, gentle",6),
"bear":("polar bear short bored grunt and snort",1.5),
"gasp":("man gasping in panic, short frightened breath, close",2),
"fallwind":("strong wind rushing past ears while falling, rising",7),
"impact":("colossal heavy metal impact, deep boom, debris",4),
"cars":("cars sliding and crashing, car alarms, distant, chaotic",7)}
def go(k):
    t,d=S[k]
    subprocess.run(["curl","-sS","--fail-with-body","-o",f"sfx/{k}.mp3","-H","content-type: application/json","-d",json.dumps({"text":t,"duration_seconds":d,"prompt_influence":.5}),"https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128"],check=False)
    return k,subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"sfx/{k}.mp3"],text=True,capture_output=True).stdout.strip()
with cf.ThreadPoolExecutor(3) as e:
    for r in e.map(go,S): print(*r)
