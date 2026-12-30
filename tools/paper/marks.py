import numpy as np, cv2
rng=np.random.default_rng(5)
# grain: tileable paper fibre, stored as black/white with alpha
n=256
def blur(a,sx,sy): 
    a=np.tile(a,(3,3)); a=cv2.GaussianBlur(a,(0,0),sigmaX=sx,sigmaY=sy); return a[n:2*n,n:2*n]
g=blur(rng.normal(size=(n,n)).astype(np.float32),.7,.7); g/=g.std()
c=blur(rng.normal(size=(n,n)).astype(np.float32),9,9); c/=c.std()
fib=np.zeros((n,n),np.float32)
for _ in range(120):
    x,y=rng.uniform(0,n,2);a=rng.uniform(0,np.pi);L=rng.uniform(5,16);k=rng.uniform(-.3,.3);s=rng.choice([-1,1])*rng.uniform(.4,1)
    P=[]
    for t in np.linspace(0,1,8): P.append((x+np.cos(a+k*t)*L*t,y+np.sin(a+k*t)*L*t))
    P=np.array(P)
    for ox in(-n,0,n):
        for oy in(-n,0,n):
            t=np.zeros((n,n),np.float32); q=((P+[ox,oy])*16).astype(np.int32)
            if (q.max(0)<0).any() or (q.min(0)>n*16).any(): continue
            cv2.polylines(t,[q],False,1.,1,cv2.LINE_AA,4); fib+=t*s
v=g*.011+c*.002+fib*.02
def bw(v,name,scale=1):
    a=np.clip(np.abs(v)*255*scale,0,255); im=np.zeros(v.shape+(4,),np.uint8); im[...,:3]=np.where(v[...,None]>0,255,np.array([20,34,46]))[...,:3]; im[...,3]=a; cv2.imwrite(name,im)
bw(v,'grain.png')
# fold memory
W,Ht=1000,1414
yy,xx=np.mgrid[0:Ht,0:W].astype(np.float32)
fade=np.clip((Ht*.97-yy)/(Ht*.32),0,1); fade=fade*fade*(3-2*fade)
def crease(p,q,amp,w=2.2):
    p=np.array(p,float);q=np.array(q,float);d=q-p;L=np.hypot(*d);d/=L;nx,ny=-d[1],d[0]
    s=(xx-p[0])*nx+(yy-p[1])*ny;t=(xx-p[0])*d[0]+(yy-p[1])*d[1]
    m=((t>0)&(t<L)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.5)
    side=np.sign(nx*-.6+ny*-.8) or 1
    e=(-np.exp(-(s/w)**2)*1.0+np.exp(-((s-side*w*2)/(w*1.4))**2)*.55)
    broad=np.tanh(s/14)*np.exp(-(s/46)**2)*-side*.28
    return (e+broad)*m*amp
wob=blur(rng.normal(size=(n,n)).astype(np.float32),6,6); wob/=wob.std(); wob=np.tile(wob,(6,4))[:Ht,:W]
v1=(crease((0,Ht/3),(W,Ht/3),.085)+crease((0,2*Ht/3),(W,2*Ht/3),.07))*(1+.25*wob)
import math
def ray(th,s):
    dx,dy=math.sin(th),math.cos(th); t=min(500/dx if dx>1e-6 else 9e9, Ht/dy if dy>1e-6 else 9e9); return (500+s*dx*t,dy*t)
v2=crease((500,0),(500,Ht),.07)
for a,am in((22.5,.05),(45,.075),(67.5,.05),(6.5,.05)):
    for s in(1,-1): v2+=crease((500,0),ray(math.radians(a),s),am)
v2*=np.clip(yy/60,.2,1)*(1+.25*wob)
from scipy.spatial import cKDTree
# same crease cells the simulation folds along
H=math.sqrt(2);top=H/2;rg=np.random.default_rng(11);sd=[]
while len(sd)<58:
    c_=rg.uniform([-.5,-top],[.5,top]);r=rg.uniform(.075,.15)
    if all(math.dist(c_,q)>r for q in sd): sd.append(tuple(c_))
sd=np.array(sd)
P=np.stack([(xx+.5)/W-.5,top-(yy+.5)/W],-1).reshape(-1,2)
dd,ii=cKDTree(sd).query(P,k=2); tilt=rg.normal(size=(58,2)); 
cell=(tilt[ii[:,0]]@np.array([-.6,.8])).reshape(Ht,W).astype(np.float32)
rel=P-sd[ii[:,0]]; curve=((rel*rg.normal(size=(58,2))[ii[:,0]]).sum(1)*7).reshape(Ht,W).astype(np.float32)
edge=(dd[:,1]-dd[:,0]).reshape(Ht,W).astype(np.float32)
shade=cv2.GaussianBlur(cell+curve,(0,0),2.2)
v3=shade*.021-np.exp(-(edge/.0045)**2)*.05*(1+.5*wob)+np.exp(-((edge-.011)/.006)**2)*.022
for i,v in enumerate((v1,v2,v3)): bw((v*fade).astype(np.float32),f'crease{i+1}.png')
