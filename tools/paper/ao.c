#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
static float p[64][6000][3]; static int f[12000][3]; static unsigned char ao[64][6000][2];
int main(int ac,char**av){int nv,nf;FILE*g=fopen("f.i32","rb");nf=fread(f,12,12000,g);fclose(g);g=fopen("v.f32","rb");fseek(g,0,2);nv=ftell(g)/8;fclose(g);
 g=fopen(av[1],"rb");int NF=0;while(fread(p[NF],12*nv,1,g))NF++;fclose(g);
 const int R=40; float dir[R][3];for(int i=0;i<R;i++){float z=1-2*(i+.5f)/R,a=i*2.399963f,r=sqrtf(1-z*z);dir[i][0]=r*cosf(a);dir[i][1]=r*sinf(a);dir[i][2]=z;}
 #pragma omp parallel for schedule(dynamic)
 for(int k=0;k<NF;k++){float(*P)[3]=p[k];static __thread float N[6000][3];memset(N,0,sizeof N);
  static __thread float A[9][12000];
  for(int t=0;t<nf;t++){float*a=P[f[t][0]],*b=P[f[t][1]],*c=P[f[t][2]];float u[3],w[3];for(int i=0;i<3;i++){u[i]=b[i]-a[i];w[i]=c[i]-a[i];A[i][t]=a[i];A[3+i][t]=u[i];A[6+i][t]=w[i];}
   float n[3]={u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]};for(int e=0;e<3;e++)for(int i=0;i<3;i++)N[f[t][e]][i]+=n[i];}
  for(int v=0;v<nv;v++){float l=1/sqrtf(N[v][0]*N[v][0]+N[v][1]*N[v][1]+N[v][2]*N[v][2]+1e-20f);float n[3]={N[v][0]*l,N[v][1]*l,N[v][2]*l};
   for(int s=0;s<2;s++){float sg=s?-1:1,o[3];for(int i=0;i<3;i++)o[i]=P[v][i]+n[i]*sg*.006f;float sum=0,wt=0;
    for(int r=0;r<R;r++){float d0=dir[r][0],d1=dir[r][1],d2=dir[r][2];float c=(d0*n[0]+d1*n[1]+d2*n[2])*sg;if(c<=.05f)continue;wt+=c;float best=.55f;
     #pragma omp simd reduction(min:best)
     for(int t=0;t<nf;t++){float e1x=A[3][t],e1y=A[4][t],e1z=A[5][t],e2x=A[6][t],e2y=A[7][t],e2z=A[8][t];
      float px=d1*e2z-d2*e2y,py=d2*e2x-d0*e2z,pz=d0*e2y-d1*e2x;float det=e1x*px+e1y*py+e1z*pz;float inv=1/(det+(det>=0?1e-12f:-1e-12f));
      float tx=o[0]-A[0][t],ty=o[1]-A[1][t],tz=o[2]-A[2][t];float u=(tx*px+ty*py+tz*pz)*inv;
      float qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x;float vv=(d0*qx+d1*qy+d2*qz)*inv;float T=(e2x*qx+e2y*qy+e2z*qz)*inv;
      int hit=(u>=0)&(vv>=0)&(u+vv<=1)&(T>.004f);float h=hit?T:1e9f;best=best<h?best:h;}
     float open=best/.55f; sum+=c*(best>=.55f?1:.75f*open*open);}
    ao[k][v][s]=(unsigned char)(255*sum/wt);}}
  // one smoothing pass
  for(int it=0;it<2;it++)for(int s=0;s<2;s++){static __thread float ac_[6000],n_[6000];memset(ac_,0,sizeof ac_);memset(n_,0,sizeof n_);for(int t=0;t<nf;t++)for(int e=0;e<3;e++)for(int q=0;q<3;q++){ac_[f[t][e]]+=ao[k][f[t][q]][s];n_[f[t][e]]+=1;}for(int v=0;v<nv;v++)ao[k][v][s]=(unsigned char)(ac_[v]/n_[v]);}
 }
 g=fopen("ao.u8","wb");for(int k=0;k<NF;k++)fwrite(ao[k],2,nv,g);fclose(g);fprintf(stderr,"%d frames\n",NF);}
