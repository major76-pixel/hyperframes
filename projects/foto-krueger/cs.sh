cd /tmp/claude-0/s/740019913496/scratchpad; ven/bin/python - "$@" <<'P'
import sys,os
from PIL import Image
D=os.environ.get('D','fr');a,b,st=map(int,sys.argv[1:4]);f=[i for i in range(a,b,st) if os.path.exists(f'{D}/{i:05d}.jpg')];c=8;r=(len(f)+c-1)//c
s=Image.new('RGB',(c*240,r*427))
for k,i in enumerate(f):s.paste(Image.open(f'{D}/{i:05d}.jpg').resize((240,427)),(k%c*240,k//c*427))
s.save('cs.png')
P
