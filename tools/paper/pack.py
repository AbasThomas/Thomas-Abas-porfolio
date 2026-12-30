import numpy as np, gzip, struct
v=np.load('v.npy'); f=np.load('f.npy'); reg=np.load('reg.npy'); nv=len(v)
key={}; tri=np.zeros_like(f)
for t in range(len(f)):
    for e in range(3): tri[t,e]=key.setdefault((int(f[t,e]),int(reg[t])),len(key))
m=np.array([k[0] for k in key],np.uint16)
b=struct.pack('<4H',nv,len(m),len(f),0)+np.round(v*20000).astype('<i2').tobytes()+m.astype('<u2').tobytes()+tri.astype('<u2').tobytes()
c=np.fromfile('crumple.f32',np.float32).reshape(-1,nv,3); a=np.fromfile('ao.u8',np.uint8).reshape(-1,nv,2)
NF=len(c); q=np.round(c*16000).astype(np.int32)
d=q.copy(); d[1:]=q[1:]-q[:-1]
z=((d<<1)^(d>>31)).astype(np.uint16) # zigzag, planar bytes compress far better
p=struct.pack('<2H',NF,nv)
z=z.transpose(0,2,1)
p+=(z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
ad=a.astype(np.int16).copy(); ad[1:]-=a[:-1]; p+=(ad&255).astype(np.uint8).transpose(0,2,1).tobytes()
open('sheet.bin','wb').write(gzip.compress(b,9)); open('crumple.bin','wb').write(gzip.compress(p,9))
import os; print(nv,len(m),len(f),NF,os.path.getsize('sheet.bin'),os.path.getsize('crumple.bin'))
