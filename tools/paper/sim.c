#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float F; typedef struct{F x,y,z;} V;
static V add(V a,V b){return (V){a.x+b.x,a.y+b.y,a.z+b.z};} static V sub(V a,V b){return (V){a.x-b.x,a.y-b.y,a.z-b.z};}
static V mul(V a,F s){return (V){a.x*s,a.y*s,a.z*s};} static F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static V cr(V a,V b){return (V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} static F len(V a){return sqrtf(dot(a,a));}
#define MV 6000
#define MF 12000
int nv,nf; V p[MV],q[MV],v[MV],r0[MV]; int f[MF][3];
int ne,ea[40000],eb[40000]; F el[40000];
int nb,ba[40000],bb[40000],bc[40000],bd[40000]; F bl[40000],bl0[40000],bk[40000]; int cellid[MF];
static F rnd(){return rand()/(F)RAND_MAX;}
static F noise(V p,F t,int k){ // smooth low-frequency noise
  F s=0; for(int i=0;i<5;i++){F a=k*1.7f+i*2.399f; F w=2.2f+i*1.7f; s+=sinf(w*(cosf(a)*p.x+sinf(a)*p.y)*2.f+a*7+t*(1+i*.3f))/(1+i*.45f);} return s;}
int main(int ac,char**av){
  FILE*g=fopen("v.f32","rb"); static F tmp[2*MV]; nv=fread(tmp,8,MV,g); fclose(g);
  g=fopen("f.i32","rb"); nf=fread(f,12,MF,g); fclose(g); srand(atoi(av[1])); g=fopen("cell.i32","rb"); fread(cellid,4,MF,g); fclose(g);
  int NF=atoi(av[2]); F Rend=atof(av[3]); F kb=atof(av[4]), yieldd=atof(av[5]);
  for(int i=0;i<nv;i++){p[i]=(V){tmp[2*i],tmp[2*i+1],0}; r0[i]=p[i];}
  // edges
  static int hk[1<<17][4],ht[1<<17]; int H=(1<<17)-1; memset(hk,-1,sizeof hk);
  for(int t=0;t<nf;t++)for(int e=0;e<3;e++){int a=f[t][e],b=f[t][(e+1)%3],c=f[t][(e+2)%3];int lo=a<b?a:b,hi=a<b?b:a;unsigned h=(lo*73856093u^hi*19349663u)&H;
    while(hk[h][0]!=-1&&!(hk[h][0]==lo&&hk[h][1]==hi))h=(h+1)&H;
    if(hk[h][0]==-1){hk[h][0]=lo;hk[h][1]=hi;hk[h][2]=c;ht[h]=t;ea[ne]=lo;eb[ne]=hi;el[ne]=len(sub(p[lo],p[hi]));ne++;}
    else{ba[nb]=hk[h][2];bb[nb]=c;bc[nb]=lo;bd[nb]=hi;bk[nb]=cellid[ht[h]]==cellid[t]?1.f:.06f;bl0[nb]=bl[nb]=len(sub(p[hk[h][2]],p[c]));nb++;}}
  fprintf(stderr,"v%d f%d e%d b%d\n",nv,nf,ne,nb);
  F d=.0165f; F cell=d; 
  static int head[1<<16],nxt[MV];
  int sub_per=60; F dt=1.f/60/12; g=fopen("crumple.f32","wb");
  fwrite(p,sizeof(V),nv,g);
  int total=(NF-1)*sub_per;
  for(int s=0;s<total;s++){
    F t=s/(F)total;
    F R; { F e=t; R=.90f*powf(Rend/.90f, powf(e/.93f>1?1:e/.93f,.92f)); }
    F amp=(t<.12f?t/.12f:1)*(t>.7f?0:1);
    for(int i=0;i<nv;i++){ q[i]=p[i];
      F n=noise(r0[i],t*3.f,3);
      V c={0,0,0}; F rr=len(p[i])+1e-6f;
      V a={0,0,n*5.f*amp}; // hands pushing unevenly
      a=add(a,mul(p[i],-3.f*amp/ (rr)*.6f));
      v[i]=mul(add(v[i],mul(a,dt)),.985f); p[i]=add(p[i],mul(v[i],dt)); (void)c;}
    for(int it=0;it<14;it++){
      for(int e=0;e<ne;e++){int a=ea[e],b=eb[e];V D=sub(p[b],p[a]);F L=len(D)+1e-9f;V c=mul(D,.5f*(L-el[e])/L*.95f);p[a]=add(p[a],c);p[b]=sub(p[b],c);}
      for(int e=0;e<nb;e++){int a=ba[e],b=bb[e];V D=sub(p[b],p[a]);F L=len(D)+1e-9f;F C=L-bl[e];if(C>0)C*=.3f;V c=mul(D,.25f*C/L*kb*bk[e]);p[a]=add(p[a],c);p[b]=sub(p[b],c);
         V m=mul(c,-1); p[bc[e]]=add(p[bc[e]],mul(m,0)); }
      // container: a slightly lumpy, squeezing hand
      for(int i=0;i<nv;i++){F L=len(p[i])+1e-9f;V u=mul(p[i],1/L);
        F lump=1+.13f*sinf(3.1f*u.x+1.3f+t*3)*sinf(2.7f*u.y+.4f)+.09f*sinf(4.3f*u.z+2.1f+2*u.x)+.07f*sinf(6.1f*u.y+3*u.z+t*2)*cosf(5.2f*u.x-2*u.z);
        F Ri=R*(t<.3f?1+(lump-1)*t/.3f:lump); if(L>Ri)p[i]=mul(p[i],(L+(Ri-L)*.5f)/L);}
      if(it%3==2){ // self collision
        memset(head,-1,sizeof head);
        #define HC(x,y,z) (((unsigned)((x)*73856093)^(unsigned)((y)*19349663)^(unsigned)((z)*83492791))&65535)
        for(int i=0;i<nv;i++){int x=floorf(p[i].x/cell),y=floorf(p[i].y/cell),z=floorf(p[i].z/cell);unsigned h=HC(x,y,z);nxt[i]=head[h];head[h]=i;}
        for(int i=0;i<nv;i++){int x=floorf(p[i].x/cell),y=floorf(p[i].y/cell),z=floorf(p[i].z/cell);
          for(int X=x-1;X<=x+1;X++)for(int Y=y-1;Y<=y+1;Y++)for(int Z=z-1;Z<=z+1;Z++)for(int j=head[HC(X,Y,Z)];j>=0;j=nxt[j])if(j>i){
            V D=sub(p[j],p[i]);F L2=dot(D,D);if(L2<d*d&&L2>1e-12f){V R0=sub(r0[j],r0[i]);if(dot(R0,R0)<4*d*d)continue;F L=sqrtf(L2);V c=mul(D,.5f*(d-L)/L*.7f);p[i]=sub(p[i],c);p[j]=add(p[j],c);}}}
      }
    }
    F mv=0; for(int i=0;i<nv;i++){v[i]=mul(sub(p[i],q[i]),1/dt);F L=len(v[i]);if(L>6)v[i]=mul(v[i],6/L);mv+=L;}
    // paper remembers: past the yield point a fold becomes a crease
    for(int e=0;e<nb;e++){F L=len(sub(p[ba[e]],p[bb[e]]));if(bk[e]>.5f&&L<bl[e]*(1-yieldd))bl[e]+=(L/(1-yieldd)-bl[e])*.12f;}
    V c={0,0,0};for(int i=0;i<nv;i++)c=add(c,p[i]);c=mul(c,1.f/nv);for(int i=0;i<nv;i++){p[i]=sub(p[i],mul(c,.02f));}
    if((s+1)%sub_per==0)fwrite(p,sizeof(V),nv,g);
  }
  fclose(g); return 0;}
