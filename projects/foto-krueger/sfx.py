import json,urllib.request,concurrent.futures as cf,sys
Q=dict(
 drone=("Dark horror ambience drone, deep sub bass rumble with faint distant metallic groans, abandoned building at night, no melody",22,.5),
 tension=("Horror tension riser, dissonant strings slowly swelling, building dread, no drums",12,.5),
 flash=("Vintage camera flash bulb pop with shutter click, sharp, close",1.5,.7),
 charge=("Old camera flash capacitor charging whine, rising high pitch",2.5,.6),
 eject=("Instant camera ejecting photo, mechanical motor whirr, close",2,.7),
 sting=("Extremely loud horror jumpscare sting, screeching strings hit with deep boom",3,.6),
 chase=("Intense horror chase music, pounding low drums and frantic dissonant strings, fast",12,.5),
 steps=("Two people running fast on creaky wooden floor in corridor, panicked footsteps",5,.6),
 slam=("Heavy metal door bursting open with loud bang and rusty screech",2.5,.6),
 rattle=("Rattling a locked heavy metal door push bar frantically",2,.7),
 car=("Inside car driving at night in rain, engine hum, rain on windshield, wipers",16,.6),
 carstart=("Car engine starts hastily and accelerates away with tire squeal on wet road",3,.6),
 breath=("Scared person trembling shaky breathing in the dark, close, quiet",5,.6),
 creak=("Slow single wooden floorboard creak in dark hallway, footsteps approaching slowly",5,.6),
 whoosh=("Fast camera whip whoosh",1,.6))
def go(k):
  t,d,p=Q[k];r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",json.dumps(dict(text=t,duration_seconds=d,prompt_influence=p)).encode(),{"xi-api-key":"x","content-type":"application/json"})
  try:open(f"sfx/{k}.mp3","wb").write(urllib.request.urlopen(r,timeout=100).read());return k,"ok"
  except Exception as e:return k,str(e),getattr(e,'read',lambda:b'')()[:200]
with cf.ThreadPoolExecutor(3) as ex:
  for x in ex.map(go,sys.argv[1:] or Q):print(*x)
