import json,base64,urllib.request,sys
V={"n":"nPczCjzI2devNBz1zQrb","m":"XrExE9yKIg1WjnnlVkGX","r":"TX3LPaxmHKxFdv7VOQHJ","b":"pqHfZKP75CvOlQylNhV4"}
lines=json.load(open("lines.json"))
ONLY=[int(x) for x in sys.argv[1:]]
for i,(s,t) in enumerate(lines):
    if ONLY and i not in ONLY: continue
    body=json.dumps({"text":t,"model_id":"eleven_v4","language_code":"de","voice_settings":{"stability":0.45,"similarity_boost":0.8,"style":0.35}}).encode()
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[s]}/with-timestamps?output_format=mp3_44100_128",data=body,headers={"xi-api-key":"sk_dummy","Content-Type":"application/json"})
    try: d=json.load(urllib.request.urlopen(req,timeout=120))
    except urllib.error.HTTPError as e: print(i,e.read()[:300]); sys.exit(1)
    open(f"l{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"],open(f"l{i:02d}.json","w"))
    print(i, d["alignment"]["character_end_times_seconds"][-1])
