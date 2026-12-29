import json,base64,urllib.request,sys
T="""In dieser Stadt schwebt über jedem Kopf ein Licht. Und wenn du lügst, wird es rot. Der Bäcker sagt: „Die Brötchen sind von heute." Rot. Mein Lehrer sagt: „Es gibt keine dummen Fragen." Rot. Und unser Bürgermeister? Der trägt seit drei Jahren einen sehr hohen Hut.

Nur bei meiner Mama war das Licht noch nie rot. Kein einziges Mal. Bis gestern. Da hab ich auf dem Dachboden ein altes Foto gefunden. Mama, Papa und ein Junge. Er sah genauso aus wie ich. Aber auf der Rückseite stand: neunzehnhundertsiebenundachtzig. Ich hab gefragt: „Mama, wer ist das?" Sie hat gesagt: „Niemand." Rot.

In der Nacht hat sie sich aus dem Haus geschlichen. Ich bin ihrem Licht gefolgt. Durch die leeren Straßen, raus aus der Stadt, bis zu der alten Fabrik. Drinnen standen hunderte Glasröhren. Und in jeder Röhre war ein Junge. Mit meinem Gesicht. Und über keinem einzigen schwebte ein Licht.

Ich bin nach Hause gerannt und hab mich vor den Spiegel gestellt. Ich hab gesagt: „Ich heiße Ben." Blau. „Ich bin zwölf Jahre alt." Rot. „Ich bin ein Mensch." """
r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB/with-timestamps?output_format=mp3_44100_128",json.dumps(dict(text=T,model_id="eleven_multilingual_v2",voice_settings=dict(stability=.38,similarity_boost=.8,style=.35,speed=1.1))).encode(),{"xi-api-key":"sk_dummy","Content-Type":"application/json"})
try: d=json.load(urllib.request.urlopen(r,timeout=100))
except urllib.error.HTTPError as e: sys.exit(e.read())
open("vo.mp3","wb").write(base64.b64decode(d["audio_base64"]))
a=d["alignment"];w=[];cur=None
for c,s,e in zip(a["characters"],a["character_start_times_seconds"],a["character_end_times_seconds"]):
    if c.isspace(): cur=None;continue
    if cur is None: cur=dict(w="",s=s,e=e);w.append(cur)
    cur["w"]+=c;cur["e"]=e
json.dump(w,open("words.json","w"),ensure_ascii=False)
print(" ".join(f'{x["w"]}@{x["s"]:.2f}' for x in w))
