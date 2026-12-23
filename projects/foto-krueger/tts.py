import json,base64,urllib.request,concurrent.futures as cf,sys
V={"M":"Igbv47LyIpSi4uRxWzlV","D":"Eg3QT8irxkeRRCznvYga","F":"g0tHfBSvEn2aMW4K9kAL"}
def go(l):
  id,s,t=l
  r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[s]}/with-timestamps?output_format=mp3_44100_128",json.dumps({"text":t,"model_id":"eleven_v4","language_code":"de","seed":7}).encode(),{"xi-api-key":"x","content-type":"application/json"})
  try: d=json.load(urllib.request.urlopen(r,timeout=110))
  except Exception as e: return id,str(e),getattr(e,'read',lambda:b'')()[:300]
  open(f"vo/{id}.mp3","wb").write(base64.b64decode(d.pop("audio_base64"))); json.dump(d,open(f"vo/{id}.json","w")); return id,"ok",d["alignment"]["character_end_times_seconds"][-1]
with cf.ThreadPoolExecutor(3) as ex:
  for x in ex.map(go,[l for l in json.load(open("lines.json")) if len(sys.argv)<2 or l[0] in sys.argv[1:]]): print(*x)
