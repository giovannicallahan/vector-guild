"""Render an offline 16-second lesson with deterministic cards over the supplied silent shot.
Run from the project root with an empty output folder, the shot, the studio WAV and FFmpeg.
The only audio stream comes from the separately verified local recording.
"""
import argparse, os, json, subprocess as sp, hashlib
from pathlib import Path
from functools import lru_cache
from PIL import Image, ImageFont, ImageDraw
import math
ap=argparse.ArgumentParser()
ap.add_argument('shot',type=Path)
ap.add_argument('wav',type=Path)
ap.add_argument('output',type=Path)
args=ap.parse_args()
ff=os.environ.get('FFMPEG','ffmpeg')
args.output.mkdir(exist_ok=False,parents=True)
data=json.loads(sp.check_output(['node','-e',"""const {P}=require('./qa/stem/statistics-load.cjs');
 const {records,labels}=P.config('frequency',0); process.stdout.write(JSON.stringify({records,labels}))"""]))
records,labels=data['records'],data['labels']
assert len(records)==10 and len(labels)==3 and set(records)==set(labels)
ink=(240,248,255)
sub=(180,211,228)
colors=[(129,245,219),(255,211,135),(182,190,255)]
count=len(records)
groups=[(labels.index(c),records[:i].count(c)) for i,c in enumerate(records)]
assert len(set(groups))==len(records)
cue=['Request log','Group by telescope','Frequency table','Predict the tallest bar']
@lru_cache(None)
def font(n,b=True):
 return ImageFont.truetype(os.environ.get('TITLE_FONT','/System/Library/Fonts/Avenir Next.ttc'),n,index=0 if b else 2)
def ease(t):
 x=min(1,max(0,t));return x*x*(3-2*x)
def blend(a,b,k):return round(a+(b-a)*k)
def text(x,y,s,n,c=ink,anchor='mm',bold=True):
 draw.text((round(x),round(y)),s,font=font(n,bold),fill=c,anchor=anchor)
def rectangle(x,y,w,h,r,fill,edge=None,border=1):
 draw.rounded_rectangle((x,y,x+w,y+h),r,fill,edge,width=border)
def line(x,y,xx,yy,c,width=2):
 draw.line((x,y,xx,yy),c,width=width)
def layer(bg,alpha):
 global draw,canvas
 canvas=Image.new('RGBA',bg.size)
 draw=ImageDraw.Draw(canvas)
 if alpha==0:return
def apply(bg,alpha):
 if alpha<1:canvas.putalpha(canvas.getchannel('A').point(lambda value:round(alpha*value)))
 bg.paste(canvas,(0,0),canvas)
def frame(bg,i):
 t=i/24
 if i<12:return bg
 seq=i//96
 # Thin instrument bezel. No axis values or answer totals are shown.
 fade=ease((t-.5)/.55)
 # Finish lifting the header and progress marks before revealing the three bins.
 top=blend(428,174,ease((t-3.12)/.84))
 layer(bg,fade)
 rectangle(48,top+8,1184,665-top,26,(1,4,12,156))
 rectangle(47,top,1186,662-top,25,(4,16,30,228),(125,188,215,138),2)
 line(83,top+83,1196,top+83,(124,177,210,99))
 text(88,top+44,cue[seq],40,ink,'lm')
 for j in range(4):
  rectangle(938+j*65,top+40,54,7,3,(124,245,225) if j<=seq else (84,110,139))
 apply(bg,fade)
 layer(bg,1)
 b=ease((t-4.05)/.87)
 # Separate the stacks vertically first. Only then deal cards along their own row.
 vertical=ease((t-8.0)/.50)
 c=ease((t-8.5)/.68)
 if seq==1:
  for j,label in enumerate(labels):
   x=260+380*j
   rectangle(x-165,288,330,326,23,(26,51,76,156),(68,105,135),2)
   text(x,336,'Scope '+label,37,colors[j])
 if seq==2 and c==1:
  # Labels and answer cells appear only once the cards clear their columns.
  for x,heading in [(180,'Scope'),(614,'Requests'),(1065,'Count')]:text(x,300,heading,34,sub)
  for j,label in enumerate(labels):
   y=382+97*j
   line(86,y-50,1194,y-50,(51,80,104))
   text(175,y,label,48,colors[j])
   rectangle(1006,y-34,118,68,12,(10,26,45),(124,160,189),2)
   text(1065,y,'?',42,sub)
 if seq<=2:
  # The second beat fans the cards into groups. Keep their printed R identifiers throughout.
  for q,(j,k) in enumerate(groups):
   x=blend(154+108*q,205+380*j+k*27,b)
   y=blend(578,463+k*15,b)
   x=blend(x,368+k*121,c)
   y=blend(y,382+97*j,vertical)
   if t<.77+.218*q:continue
   y+=round(27*(1-ease((t-.77-.218*q)/.30)))
   h=blend(112,80,vertical)
   accent=colors[j]
   rectangle(x-48,y-h//2+5,96,h,13,(0,6,14,186))
   rectangle(x-48,y-h//2,96,h,12,(20,43,64),accent,2)
   text(x,y-h*.235,'R'+str(q+1),23,sub)
   text(x,y+h*.155,labels[j],round(47-8*vertical),accent)
 else:
  text(90,302,'Requests',32,sub,'lm')
  for y in range(354,546,48):
   line(160,y,1126,y,(48,76,103))
  line(160,344,160,547,sub,3);line(160,547,1127,547,sub,3)
  for j,label in enumerate(labels):
   x=338+310*j
   text(x,598,'Scope '+label,37,colors[j])
   text(x,445,'?',64,colors[j])
 apply(bg,1)
 return bg
movie=args.output/'frequency.mp4'
src=sp.Popen([ff,'-nostdin','-loglevel','error','-i',args.shot,'-an','-map','0:v:0','-vf','fps=24,scale=1280:720','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],stdout=sp.PIPE)
enc=sp.Popen([ff,'-nostdin','-n','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','pipe:0','-i',args.wav,'-map','0:v','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-threads','3','-profile:v','high','-level:v','3.1','-preset','fast','-maxrate','4M','-bufsize','8M','-crf','17','-g','48','-keyint_min','24','-c:a','aac','-b:a','96k','-movflags','+faststart','-t','16',movie],stdin=sp.PIPE)
for i in range(384):
 if i<96:
  raw=src.stdout.read(1280*720*3)
  assert len(raw)==1280*720*3
  still=Image.frombytes('RGB',(1280,720),raw)
  if i==95:still.save(args.output/'observatory.webp',quality=94)
 im=frame(still.copy(),i)
 if i%96==81:im.save(args.output/f'frequency-{i//96+1}.webp',quality=94)
 if i==78:im.resize((768,432),Image.Resampling.LANCZOS).save(args.output/'frequency.webp',quality=95)
 enc.stdin.write(im.tobytes())
enc.stdin.close()
assert src.stdout.read()==b'' and src.wait()==enc.wait()==0
aud=lambda path:sp.check_output([ff,'-v','error','-i',path,'-map','0:a:0','-ac','1','-ar','22050','-f','s16le','pipe:1'])
import numpy as np
a,b=(np.frombuffer(aud(f),dtype='<i2') for f in (args.wav,movie))
assert len(a)==352800 and len(b)-len(a) in range(1025)
match=float(np.corrcoef(a,b[:len(a)])[0,1])
assert match>.994
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checks={**data,'sha256':sha(movie),'shotSha256':sha(args.shot),'trackSha256':sha(args.wav),'correlation':round(match,6),'frames':384,'seconds':16}
(args.output/'production.json').write_text(json.dumps(checks,indent=2))
print(checks)
