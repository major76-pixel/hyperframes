cd /tmp/claude-0/s/740019913496/scratchpad; rm -rf st; bash b.sh && IFS=';' read -ra A <<< "$1"; for x in "${A[@]}"; do timeout 110 node cap.cjs still "$x" st $2 2>&1 & done; wait; ven/bin/python -c "
from PIL import Image;import glob
f=sorted(glob.glob('st/*.jpg'));f=[x for x in f if '_' not in x];n=len(f);c=min(n,5);r=(n+c-1)//c
s=Image.new('RGB',(c*400,r*711))
for i,x in enumerate(f):s.paste(Image.open(x).resize((400,711)),((i%c)*400,i//c*711))
s.save('sheet.png')"
