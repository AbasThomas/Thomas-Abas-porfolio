import cv2,numpy as np
im=cv2.imread('my_image.jpeg');H,W=im.shape[:2]
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);f=im.astype(int)
near=lambda c,t:(np.abs(f-np.array(c)[::-1]).max(-1)<t)
bg=near((0xef,0xff,0xd8),14).astype(np.uint8)
n,l=cv2.connectedComponents(bg);bgm=np.zeros_like(bg)
for i in set(l[0,:])|set(l[:,0])|set(l[:,-1]): 
    if i: bgm|=(l==i).astype(np.uint8)
fig=1-bgm; fig=cv2.morphologyEx(fig,cv2.MORPH_OPEN,np.ones((3,3)))
g=((hsv[...,0]>35)&(hsv[...,0]<95)&(hsv[...,1]>70)&(fig>0)).astype(np.uint8); g[520:]=0
# ignore the glasses: hat stops above the brows between the hair
yy,xx=np.mgrid[0:H,0:W]
g[(yy>405)&(xx>440)&(xx<800)]=0
g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3)))
n,l,s,_=cv2.connectedComponentsWithStats(g); hat=np.zeros_like(g)
for i in range(1,n):
    if s[i,4]>1500: hat|=(l==i).astype(np.uint8)
# the band is black and sits between crown and brim
cr=np.array([[372,360],[395,250],[640,268],[770,300],[782,330],[640,322],[480,332]],np.int32)
band=np.zeros_like(hat);cv2.fillConvexPoly(band,cv2.convexHull(cr),1);hat|=(band&(im.max(-1)<60).astype(np.uint8))
hat=cv2.morphologyEx(hat,cv2.MORPH_CLOSE,np.ones((9,9)));
c,_=cv2.findContours(hat,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);hat[:]=0;cv2.drawContours(hat,[max(c,key=cv2.contourArea)],-1,1,-1)
hat=cv2.dilate(hat,np.ones((3,3)))&fig
np.save('hat.npy',hat)
soft=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)
def save(rgb,a,n): cv2.imwrite(n,np.dstack([rgb,(np.clip(a,0,1)*255).astype(np.uint8)]))
save(im,soft(hat)*np.maximum(soft(fig),0),'hat.png')
# head without the hat: hair closed over the top
base=im.copy();a=fig.copy();a[hat>0]=0
m=np.zeros_like(a)
cv2.ellipse(m,(615,400),(196,188),0,180,360,1,-1)
rng=np.random.default_rng(3)
for t in np.linspace(182,358,26):
    x=615+190*np.cos(np.radians(t));y=402+182*np.sin(np.radians(t));cv2.circle(m,(int(x),int(y)),int(rng.uniform(20,30)),1,-1)
fill=(m>0)&(hat>0); base[hat>0]=(38,38,38)
hl=np.zeros_like(a)
for t in np.linspace(195,345,15):
    x=615+150*np.cos(np.radians(t));y=402+140*np.sin(np.radians(t));cv2.ellipse(base,(int(x),int(y)),(24,18),int(t),200,330,(58,56,52),2,cv2.LINE_AA)
a[fill]=1
# forehead strip the hat used to shade
save(np.where((a>0)[...,None],base,base),soft(a),'head.png')
o=np.full((H,W*3,3),(226,240,235),np.uint8)
for i,(n,dy,r) in enumerate([('head.png',0,0),('hat.png',0,0),('both',-70,-7)]):
    def put(nm,M=None):
        p=cv2.imread(nm,-1)
        if M is not None:p=cv2.warpAffine(p,M,(W,H))
        k=p[...,3:]/255.;o[:,i*W:(i+1)*W]=(o[:,i*W:(i+1)*W]*(1-k)+p[...,:3]*k).astype(np.uint8)
    if n!='both':put(n)
    else:
        put('head.png');M=cv2.getRotationMatrix2D((400,480),8,1);M[1,2]-=46;put('hat.png',M)
cv2.imwrite('chk.png',cv2.resize(o,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
cv2.imwrite('eyes.png',cv2.resize(im[400:560,460:820],None,fx=4,fy=4))
# layers for the site
p=cv2.imread('head.png',-1);k=(p[...,3]>40).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(k);big=1+np.argmax(s[1:,4]);p[...,3]=np.where((l==big)|(p[...,3]<=0),p[...,3],0)
p[cv2.dilate((l==big).astype(np.uint8),np.ones((3,3)))==0]=0
brim=np.zeros((H,W),np.uint8);ys,xs=np.where((hat>0)&(yy>330));h=cv2.convexHull(np.stack([xs,ys],-1).astype(np.int32));cv2.fillPoly(brim,[h],1)
b=np.dstack([np.full((H,W,3),(0x27,0x39,0x1a),np.uint8),(soft(brim)*255).astype(np.uint8)])
from PIL import Image
out='/home/claude/site/public/assets/thomas/';import os;os.makedirs(out,exist_ok=True)
for a_,nm in((p,'head'),(cv2.imread('hat.png',-1),'hat'),(b,'brim')):
    i=Image.fromarray(cv2.cvtColor(a_,cv2.COLOR_BGRA2RGBA));i=i.resize((760,760),Image.LANCZOS);i.save(out+nm+'.webp',quality=90,method=6);print(nm,os.path.getsize(out+nm+'.webp'))
