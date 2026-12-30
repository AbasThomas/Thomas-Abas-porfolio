import numpy as np, triangle, math
H=math.sqrt(2)
top=H/2
segs=[]; pts=[]
def ray(th): # from nose, th from vertical-down, toward +x ; end on boundary
    dx,dy=math.sin(th),-math.cos(th)
    t=1e9
    if dx>1e-9: t=min(t,.5/dx)
    if dy<-1e-9: t=min(t,H/-dy)
    return (dx*t,top+dy*t)
from shapely.geometry import LineString
from shapely.ops import unary_union, polygonize
lines=[LineString([(-.5,-top),(.5,-top),(.5,top),(-.5,top),(-.5,-top)])]
W=6.5
for a in [0,W,22.5,45-W,45,45+W,67.5,90-W]:
    for s in (1,-1):
        if a==0 and s==-1: continue
        x,y=ray(math.radians(a)); lines.append(LineString([(0,top),(s*x,y)]))
for k in (1/6,-1/6): lines.append(LineString([(-.5,H*k),(.5,H*k)]))
plane_lines=list(lines)
# crumple crease network: Voronoi ridges, uneven cell sizes
from scipy.spatial import Voronoi
rg=np.random.default_rng(11)
sd=[]
while len(sd)<58:
    c=rg.uniform([-.5,-top],[.5,top]); r=rg.uniform(.075,.15)
    if all(math.dist(c,q)>r for q in sd): sd.append(tuple(c))
sd=np.array(sd); m=[sd]
for ax,l in ((0,.5),(0,-.5),(1,top),(1,-top)):
    q=sd.copy(); q[:,ax]=2*l-q[:,ax]; m.append(q)
vo=Voronoi(np.vstack(m))
from shapely.geometry import box
bx=box(-.5,-top,.5,top); vl=[]
for a,b in vo.ridge_vertices:
    if a<0 or b<0: continue
    g=LineString([vo.vertices[a],vo.vertices[b]]).intersection(bx)
    if g.length>.004: vl.append(g)
lines+=vl
from shapely import set_precision
u=set_precision(unary_union(lines),2e-3); u=unary_union(u)
P={};S=set()
def pid(p):
    k=(round(p[0],7),round(p[1],7))
    return P.setdefault(k,len(P))
for g in u.geoms:
    c=list(g.coords)
    for a,b in zip(c[:-1],c[1:]):
        L=math.dist(a,b); n=max(1,int(L/.03))
        prev=pid(a)
        for i in range(1,n+1):
            q=pid((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)); 
            if q!=prev: S.add((min(prev,q),max(prev,q)))
            prev=q
V=np.array(sorted(P,key=P.get)); S=np.array(sorted(S))
rng=np.random.default_rng(3)
# jittered interior points so crumples never look like a grid
ex=[]
for x in np.arange(-.48,.49,.025):
    for y in np.arange(-top+.02,top-.01,.025):
        ex.append((x+rng.uniform(-.0095,.0095),y+rng.uniform(-.0095,.0095)))
ex=np.array(ex)
from shapely.geometry import MultiLineString, Point
ml=unary_union(lines)
ex=np.array([p for p in ex if abs(p[0])<.49 and abs(p[1])<top-.01 and ml.distance(Point(p))>.0105])
t=triangle.triangulate({'vertices':np.vstack([V,ex]),'segments':S},'p')
v=t['vertices']; f=t['triangles']
a=v[f[:,1]]-v[f[:,0]]; b=v[f[:,2]]-v[f[:,0]]
ar=a[:,0]*b[:,1]-a[:,1]*b[:,0]; f[ar<0]=f[ar<0][:,::-1]; f=f[np.abs(ar)>1e-7]
print(len(v),len(f))
# put every crease vertex exactly back on its fold line
sn=0
for i,(x,y) in enumerate(v):
    a,b=abs(x),top-y; r=math.hypot(a,b)
    if r<1e-6: v[i]=(0,top); continue
    best=None
    for A in (0,W,22.5,45-W,45,45+W,67.5,90-W):
        q=math.radians(A); off=a*math.cos(q)-b*math.sin(q)
        if a*math.sin(q)+b*math.cos(q)>0 and abs(off)<.0026 and (best is None or abs(off)<abs(best[1])): best=(q,off)
    if best and best[1]!=0:
        q,off=best; a-=off*math.cos(q); b+=off*math.sin(q); sn+=1
        a=min(a,.5); v[i]=(math.copysign(a,x) if a>1e-9 else 0,max(-top,top-b))
print('snapped',sn)
# regions between creases, so normals can break at a fold and stay smooth inside a facet
con=set(map(tuple,np.sort(S,1).tolist()))
par=list(range(len(f)))
def find(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
ed={}
for i,t_ in enumerate(f):
    for e in range(3):
        k=tuple(sorted((int(t_[e]),int(t_[(e+1)%3]))))
        if k in ed and k not in con: par[find(i)]=find(ed[k])
        ed.setdefault(k,i)
reg=np.array([find(i) for i in range(len(f))]); _,reg=np.unique(reg,return_inverse=True)
print('regions',reg.max()+1)
# Voronoi cell per vertex/tri decides which edges are soft in the crumple
cen=v[f].mean(1); from scipy.spatial import cKDTree
cell=cKDTree(sd).query(cen)[1]; cell.astype(np.int32).tofile('cell.i32')
np.save('reg.npy',reg)
np.save('v.npy',v); np.save('f.npy',f)
v.astype(np.float32).tofile('v.f32'); f.astype(np.int32).tofile('f.i32')
