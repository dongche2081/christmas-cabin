# Original arrangements of traditional carols. Run from dist.
import ctypes as c,numpy as np,random,subprocess
lib=c.CDLL('libfluidsynth.so.3')
for name in ['new_fluid_settings','new_fluid_synth']:getattr(lib,name).restype=c.c_void_p
ptr=c.c_void_p
s=ptr(lib.new_fluid_settings())
lib.fluid_settings_setint(s,b'synth.chorus.active',0)
lib.fluid_settings_setnum(s,b'synth.sample-rate',c.c_double(44100))
chords=dict(C=[48,55,64,67,72],F=[41,53,60,65,69],G=[43,55,62,65,71],A=[45,52,60,64,69],D=[50,57,62,65,69],E=[40,52,59,64,67])
random.seed(24)
def render(num,bpm,beats,lead,score):
 a=ptr(lib.new_fluid_synth(s))
 assert lib.fluid_synth_sfload(a,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
 for i,v in enumerate([lead,0,32,49,8]):lib.fluid_synth_program_change(a,i,v)
 events=[]
 def note(start,ch,n,length,vol):
  if not n:return
  t=round((.14+start*60/bpm+random.uniform(-.016,.016))*44100)
  events.extend([(t,1,ch,n,vol+random.randint(-3,3)),(t+int(length*44100*60/bpm),0,ch,n,0)])
 for i,bar in enumerate(score.split('|')):
  code,*line=bar.split()
  pos=i*beats
  root,l,m,h,k=chords[code]
  note(pos,2,root-12 if root>=48 else root,beats*.83,40)
  for j,n in enumerate([l,m,h,k,h,m] if beats==3 else [l,m,h,m,k,h,m,h]):
   note(pos+j*.5,1,n,.92,45 if j%2==0 else 36)
  for n in [l,m,h]:note(pos,3,n,beats*.98,26)
  for j,token in enumerate(line):
   pitch,_,d=token.partition(':')
   n=int(pitch)
   d=float(d or 1)
   note(pos,0,n,.94*d,74 if j==0 else 67)
   if j==0 and i%4==2 and n:note(pos,4,n+12,1,34)
   pos+=d
  assert pos<=(i+1)*beats,bar
 buf=np.zeros((max(events)[0]+44100*3,2),dtype='int16')
 t=0
 for end,on,ch,n,v in sorted(events)+[(len(buf),0,0,0,0)]:
  if end>t:
   p=ptr(buf.ctypes.data+t*4)
   lib.fluid_synth_write_s16(a,end-t,p,0,2,p,1,2)
  t=end
  if on:lib.fluid_synth_noteon(a,ch,n,v)
  elif n:lib.fluid_synth_noteoff(a,ch,n)
 lib.delete_fluid_synth(a)
 subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','-','-af','highpass=f=48,lowpass=f=8700,loudnorm=I=-19:TP=-2:LRA=9','-ar','44100','-b:a','96k',f'audio/noel-{num}.mp3'],input=buf.tobytes(),check=True)
render(1,74,3,0,'C|G|C 67:1.5 69:0.5 67|C 64:3|A 67:1.5 69:0.5 67|C 64:3|G 74:2 74|G 71:3|C 72:2 72|C 67:3|F 69:2 69|F 72:1.5 71:0.5 69|C 67:1.5 69:0.5 67|C 64:3|F 69:2 69|F 72:1.5 71:0.5 69|C 67:1.5 69:0.5 67|A 64:3|G 74:2 74|G 77:1.5 74:0.5 71|C 72:3|A 76:3|C 72 67 64|G 67:1.5 65:0.5 62|C 60:3|C')
render(2,85,3,24,'C|G 0:2 67|C 72:1.5 72:0.5 72|D 74:1.5 76:0.5 76|G 76 74 76|C 77 71 74|C 72:2 67|C 72:1.5 72:0.5 72|D 74:1.5 76:0.5 76|G 76 74 76|G 77 71 74|C 72:2 79|C 79 76 81|C 79:1.5 79:0.5 77|G 77 74 79|G 77:1.5 77:0.5 76|C 76 72 77|A 76:1.5 76:0.5 74|G 74 71 74|C 72:2 67|C 72:1.5 72:0.5 72|D 74:1.5 76:0.5 76|G 76 74 76|G 77 71 74|C 72:3|C')
part='C 79:1.5 77:0.5 76 74|C 72 74 76 72|G 74:0.5 76:0.5 77:0.5 74:0.5 76:1.5 74:0.5|C 72 71 72:2|'
render(3,96,4,0,'C|G|'+part*2+'G 74:1.5 76:0.5 77 74|C 76:1.5 77:0.5 79 74|A 76:0.5 78:0.5 79 81:0.5 83:0.5 84|G 83 81 79:2|C 79:1.5 77:0.5 76 74|C 72 74 76 72|F 81:0.5 81:0.5 81:0.5 81:0.5 79:1.5 77:0.5|C 76 74 72:2|C')
