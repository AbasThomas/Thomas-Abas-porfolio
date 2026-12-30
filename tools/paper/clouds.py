import cairocffi as c,numpy as np,cv2,math,os
from PIL import Image
out='/home/claude/site/public/sky/';os.makedirs(out,exist_ok=True)
rng=np.random.default_rng(4)
shapes=[[(150,250,88),(265,175,118),(400,205,104),(520,150,96),(640,235,100),(745,275,66)],
        [(120,262,64),(225,222,86),(345,160,112),(480,225,92),(590,268,60)],
        [(140,255,78),(270,200,100),(395,238,84),(520,175,116),(665,205,112),(800,250,84),(895,285,52)],
        [(110,270,54),(205,232,76),(310,262,60)]]
for i,sh in enumerate(shapes):
    W=max(x+r for x,_,r in sh)+70;H=430;S=1
    def layer(dx,dy,grow,base):
        s=c.ImageSurface(c.FORMAT_A8,int(W),H);k=c.Context(s)
        for x,y,r in sh:
            k.arc(x+dx,y+dy,r+grow,0,7);k.fill()
        x0=min(x-r*.55 for x,_,r in sh);x1=max(x+r*.55 for x,_,r in sh)
        k.rectangle(x0+dx,255+dy,x1-x0,base-255);k.fill()
        a=np.frombuffer(s.get_data(),np.uint8).reshape(H,s.get_stride())[:,:int(W)].astype(np.float32)/255
        m=np.ones_like(a);m[int(base+dy):]=0;return a*m
    back=layer(0,0,0,335);fr=layer(24,58,-22,335-58)
    # rounded lower corners: soften then threshold
    def rnd(a,s=13):
        b=cv2.GaussianBlur(a,(0,0),s);return np.clip((b-.5)*26+.5,0,1)
    def solid(a):   # no holes: gaps between puffs read as eyes
        m=(a>.5).astype(np.uint8);k,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(m,k,-1,1,-1);return m.astype(np.float32)
    back=rnd(solid(back));fr=rnd(solid(fr))*back
    img=np.zeros((H,int(W),4),np.float32)
    def over(col,a):
        global img
        a=a[...,None];col=np.array(col,np.float32)/255
        o=a+img[...,3:]*(1-a);img[...,:3]=np.where(o>0,(col*a+img[...,:3]*img[...,3:]*(1-a))/np.maximum(o,1e-5),0);img[...,3:]=o
    sd=lambda a,dx,dy,b:cv2.GaussianBlur(np.roll(np.roll(a,dy,0),dx,1),(0,0),b)
    over((18,58,66),sd(back,7,15,11)*.26);over((18,58,66),sd(back,2,4,2.5)*.14)
    over((236,244,243),back);over((255,255,255),np.clip(back-np.roll(np.roll(back,3,0),3,1),0,1)*.9)
    over((30,80,88),sd(fr,5,10,8)*back*.20);over((250,252,246),fr);over((255,255,255),np.clip(fr-np.roll(np.roll(fr,3,0),3,1),0,1))
    g=cv2.GaussianBlur(rng.normal(size=img.shape[:2]).astype(np.float32),(0,0),.8);img[...,:3]=np.clip(img[...,:3]+g[...,None]*.012,0,1)
    Image.fromarray((img*255).astype(np.uint8)).save(f'{out}cloud{i+1}.webp',quality=86,method=6);print(i,int(W),H,os.path.getsize(f'{out}cloud{i+1}.webp'))
