import numpy as np, cv2, math
v=np.load('v.npy');f=np.load('f.npy');nv=len(v)
c=np.fromfile('crumple.f32',np.float32).reshape(-1,nv,3)
W,Ht=1000,1414;top=math.sqrt(2)/2
px=np.stack([(v[:,0]+.5)*W,(top-v[:,1])*W],-1)
def fn(P):
    n=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
N=fn(c[5]); L=np.array([-.5,.62,.6])
sh=(N@L)-.6
img=np.zeros((Ht,W),np.float32)
for t in range(len(f)): cv2.fillConvexPoly(img,np.round(px[f[t]]*16).astype(np.int32),float(sh[t]),cv2.LINE_8,4)
img=cv2.GaussianBlur(img,(0,0),5); hp=img-cv2.GaussianBlur(img,(0,0),70); hp/=hp.std()
F=fn(c[-1]);ed={}
line=np.zeros((Ht,W),np.float32);hi=np.zeros((Ht,W),np.float32)
for t in range(len(f)):
    for e in range(3):
        a,b=int(f[t,e]),int(f[t,(e+1)%3]);k=(min(a,b),max(a,b))
        if k in ed:
            d=1-F[t]@F[ed[k]]
            if d>.55:
                s=min(1,(d-.55)/1.1); p,q=px[a],px[b]
                for im,o in((line,0),(hi,2.2)):
                    t_=np.zeros((0,)) ; cv2.line(im,tuple(int(z*16) for z in p+o),tuple(int(z*16) for z in q+o),float(.35+.65*s),2,cv2.LINE_AA,4)
        else: ed[k]=t
line=cv2.GaussianBlur(line,(0,0),1.0);hi=cv2.GaussianBlur(hi,(0,0),1.3)
yy=np.mgrid[0:Ht,0:W][0].astype(np.float32)
fade=np.clip((Ht*.97-yy)/(Ht*.32),0,1);fade=fade*fade*(3-2*fade)
z=(np.clip(hp,-2.2,2.2)*.017-line*.05+hi*.026)*fade
a=np.clip(np.abs(z)*255,0,255);im=np.zeros(z.shape+(4,),np.uint8);im[...,:3]=np.where(z[...,None]>0,255,np.array([20,34,46]));im[...,3]=a;cv2.imwrite('crease3.png',im)
# engraved portrait: line weight follows tone
g=cv2.imread('face.png',0).astype(np.float32)/255
h,w=g.shape
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
# lift him off the background
m=np.full((h,w),cv2.GC_BGD,np.uint8); src=cv2.cvtColor((g*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)
col=cv2.resize(cv2.imread('me.jpg')[452:662,250:425],None,fx=5,fy=5,interpolation=cv2.INTER_CUBIC)
small=cv2.resize(col,None,fx=.4,fy=.4);ms=np.full(small.shape[:2],cv2.GC_PR_BGD,np.uint8);H_,W_=ms.shape
cv2.ellipse(ms,(int(W_*.475),int(H_*.29)),(int(W_*.15),int(H_*.185)),0,0,360,cv2.GC_FGD,-1)
cv2.rectangle(ms,(int(W_*.12),int(H_*.62)),(int(W_*.85),H_),cv2.GC_FGD,-1)
cv2.rectangle(ms,(0,0),(W_,int(H_*.07)),cv2.GC_BGD,-1);cv2.rectangle(ms,(0,0),(int(W_*.2),int(H_*.45)),cv2.GC_BGD,-1);cv2.rectangle(ms,(int(W_*.75),0),(W_,int(H_*.45)),cv2.GC_BGD,-1)
cv2.grabCut(small,ms,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
fg=((ms==1)|(ms==3)).astype(np.float32);fg=cv2.GaussianBlur(cv2.resize(fg,(w,h)),(0,0),4)
t=np.clip((g-.06)/.86,0,1)**.82
loc=t-cv2.GaussianBlur(t,(0,0),22);t=np.clip(t+loc*.9,0,1)
ink=1-t
ink=ink*fg+(1-fg)*(.20+.10*(yy/h))
P=8.6
form=cv2.GaussianBlur(t,(0,0),16)*26
ph=(yy+form+3*np.sin(xx/90))/P*2*np.pi; l1=.5+.5*np.cos(ph)
ph2=(yy*.62-xx*.78+form)/P*2*np.pi; l2=.5+.5*np.cos(ph2)
def scr(l,k): return np.clip((k-l)*4.2+.5,0,1)
o=np.maximum(scr(1-l1,np.clip(ink*1.18,0,1)),scr(1-l2,np.clip((ink-.52)*1.7,0,1)))
o=np.where(ink<.1,o*ink/.1,o)
a=(o*255).astype(np.uint8)
im=np.zeros((h,w,4),np.uint8);im[...,:3]=(38,40,46);im[...,3]=a;cv2.imwrite('engraved.png',im)
