import json,subprocess,concurrent.futures as cf
S={"icebreak":("frozen lake ice cracking sharply then breaking apart, person plunging into water, big splash, close, cinematic",4),
"crack":("deep frozen lake ice cracking and booming, sharp splitting crack, cinematic",3),
"creak":("thin ice slowly creaking and groaning under weight, tense, close",4),
"under":("underwater ambience, muffled deep rumble, freezing water, bubbles, submerged",10),
"bubbles":("person exhaling bubbles underwater, close",3),
"gasp":("man bursting through the water surface and gasping desperately for air, coughing, shivering breaths",5),
"pant":("man panting with fast shivering cold breaths, close, exhausted",8),
"splash":("person kicking and splashing in icy water, struggling, close",4),
"drag":("wet body dragging and crawling over snow and ice, close",4),
"run":("person running fast on crunchy snow, approaching",6),
"wind":("cold winter wind over a frozen lake at dusk, desolate, no music",12)}
def go(k):
    t,d=S[k]
    subprocess.run(["curl","-sS","--fail-with-body","-o",f"sfx/{k}.mp3","-H","content-type: application/json","-d",json.dumps({"text":t,"duration_seconds":d,"prompt_influence":.5}),"https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128"],check=False)
    return k,subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"sfx/{k}.mp3"],text=True,capture_output=True).stdout.strip()
with cf.ThreadPoolExecutor(3) as e:
    for r in e.map(go,S): print(*r)
