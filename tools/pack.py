# Run from dist with Python 3 and numpy. Retain raw fallback files.
import numpy as np,gzip,json,struct,glob,pathlib
def pack(f):
 b=pathlib.Path(f).read_bytes();fields=[];data=[]
 def field(off,n,width,cols,quant=0):
  if not n:return
  a=np.frombuffer(b,'<f4' if quant else '<u'+str(width),count=n*cols,offset=off).reshape(n,cols)
  base=scale=None
  if quant:
   base=a.min(axis=0).astype(float);scale=(a.max(axis=0)-base)/quant
   a=np.rint((a-base)/np.where(scale==0,1,scale)).astype('uint16')
  d=np.diff(a,axis=0,prepend=np.zeros((1,cols),dtype=a.dtype))
  plain=a.view('u1').reshape(n,-1).T.tobytes();delta=d.view('u1').reshape(n,-1).T.tobytes()
  diff=len(gzip.compress(delta,1))<len(gzip.compress(plain,1))
  data.append(delta if diff else plain)
  fields.append([off,n,width,cols,int(diff)]+([base.tolist(),scale.tolist()] if quant else []))
 if f.endswith('glb'):
  l=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+l]);o=l+28
  field(0,o,1,1)
  for a in d['accessors']:
   v=d['bufferViews'][a['bufferView']];assert not a.get('byteOffset') and not v.get('byteStride')
   i=o+v.get('byteOffset',0)
   if a['type']=='VEC3':field(i,a['count'],4,3,65535 if 'min' in a else 4095)
   elif a['type']=='VEC2':field(i,a['count'],4,2,65535)
   else:
    assert a['type']=='SCALAR'
    field(i,a['count'],2 if a['componentType']==5123 else 4,1)
 else:
  o=0
  while o<len(b):
   cat='Honey' in f or 'Pearl' in f;village='alpine' in f
   h=8 if cat or village else 20
   n,l=struct.unpack_from('<II',b,o+h-8);field(o,h,1,1);o+=h
   if cat:
    field(o,n,2,3);field(o+6*n,n,1,3);field(o+9*n,n,1,3);o+=12*n;w=4
   elif village:field(o,n,2,4);o+=8*n;w=2
   else:field(o,n,2,3);o+=6*n;w=4 if n>=65536 else 2
   field(o,l,w,1);o+=w*l
  assert o==len(b)
 meta=json.dumps([len(b),fields],separators=(',',':')).encode()
 out=b'CAT2'+gzip.compress(struct.pack('<I',len(meta))+meta+b''.join(data),6,mtime=0)
 pathlib.Path(f+'.v27.bin').write_bytes(out)
 print(f,len(b),len(out))
for f in ['models/01_Honey.bin', 'models/02_Pearl.bin', 'models/18.glb', 'models/20.glb', 'models/28.glb', 'models/29.glb', 'models/Door.bin', 'models/Rosette.bin', 'models/SnowKey.bin', 'models/alpine.bin', 'models/coffer.glb', 'models/ginger.glb', 'models/mitten.glb', 'models/pine.glb', 'models/snowflake.glb', 'models/stocking.glb']:pack(f)
