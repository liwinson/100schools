// Dream • Offline diffuse transport for an empty school and its furnishings.
// Build with g++ -O3 -fopenmp -std=c++17 academy-light.cpp -lembree4 -o bake
// The shipped program uses the WebP atlas. No native dependency in the browser.
#include <embree4/rtcore.h>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <cassert>
#include <algorithm>
#include <vector>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float s)const{return {x*s,y*s,z*s};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(max(1.e-18f,dot(*this))));}
};
struct Tri{uint32_t a,b,c;};
struct Light{V p,energy;float r;};
struct Point{V p,n;};
struct U{float x,y;};
struct Chart{int x,y,w,h;};
template<class T>T readOne(FILE* f){T v; if(fread(&v,sizeof(T),1,f)!=1)abort();return v;}
template<class T>vector<T> readMany(FILE*f,int n){vector<T> v(n);if(fread(v.data(),sizeof(T),n,f)!=unsigned(n))abort();return v;}
static RTCScene scene;
inline float ray(V p,V d,float len){
 RTCRay r={p.x,p.y,p.z,.0006f, d.x,d.y,d.z,0,len,~0u,0,0};
 rtcOccluded1(scene,&r);return r.tfar<0.f?0.f:1.f;
}
inline float seed(uint32_t& state){
 state=state*747796405u+2891336453u;
 uint32_t word=((state>>((state>>28u)+4u))^state)*277803737u;
 return ((word>>22u)^word)*(1.f/4294967296.f);
}
static vector<Light> lights;
static V sky,sun,wind,base;
static const float turn=6.283185307179586f;
static int quality;
V render(const Point &q,uint32_t id){
 const V normal=q.n;
 if(normal.dot(normal)<.8f)return V{.54,.47,.43};
 const V p=q.p+normal*.0025f;
 V u=normal.cross(fabs(normal.y)>.7f?V{1,0,0}:V{0,1,0}).unit(),v=normal.cross(u);
 V sum={0,0,0};int samples=quality;
 // Cosine-weighted diffuse view factor and a first bounce from the actual hit.
 float shift=seed(id)*turn;
 for(int k=0;k<samples;k++){
    float a=shift+2.3999632f*k,r2=(k+seed(id))/samples,r=sqrtf(r2);
    V d=normal*sqrtf(1-r2)+u*(r*cosf(a))+v*(r*sinf(a));
    RTCRayHit rh={{p.x,p.y,p.z,.0004f,d.x,d.y,d.z,0,38.f,~0u,0,0},{}};
    rh.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(scene,&rh);
    if(rh.hit.geomID==RTC_INVALID_GEOMETRY_ID){
      sum=sum+sky*(1.03f+max(.0f,d.y)*.53f);
    }else{
      float t=rh.ray.tfar,occl=.10f+.90f*t/(t+.35f);
      V hit={rh.hit.Ng_x,rh.hit.Ng_y,rh.hit.Ng_z};hit=hit.unit();
      V bounce=base*(.85f+.19f*max(.0f,hit.y)+.18f*max(0.f,normal.y));
      V hp=p+d*t+hit*.003f;
      float ksun=max(.0f,hit.dot(wind));
      if(ksun>.025f && sun.x>0 && ray(hp,wind,30))bounce=bounce+sun*(ksun*.235f);
      sum=sum+bounce*occl;
    }
 }
 sum=sum*(1.f/samples)+V{.055f,.045f,.043f};
 // Openings, screens and fretwork cast soft-edged shadow bars.
 float nd=max(0.f,normal.dot(wind));
 if(nd>.001f&&sun.x>0){
    float direct=0;int ns=max(5,samples/2);
    for(int i=0;i<ns;i++){
       V l=wind+V{seed(id)-.5f,seed(id)-.5f,seed(id)-.5f}*.031f;
       direct+=ray(p,l,45);
    }
    sum=sum+sun*(direct/float(ns)*nd);
 }
 for(const auto &l:lights){
   V diff=l.p-p; float d2=diff.dot(diff),D=sqrtf(max(1.e-9f,d2));
   float r0=l.r;
   if(normal.dot(diff)<-r0||l.energy.x+l.energy.z<.004f*d2)continue;
   int ns=clamp(int(quality*min(.50f,1.6f*r0/(D+.2f))),1,quality);
   float intensity=0;
   for(int k=0;k<ns;k++){
      float a=turn*seed(id),y=seed(id)*2.f-1.f,s=sqrtf(max(0.f,1.f-y*y));
      V dir=diff+V{s*cosf(a),y,s*sinf(a)}*r0;
      float distance=sqrtf(dir.dot(dir)),cosine=max(0.f,normal.dot(dir)/max(.01f,distance));
      if(cosine>0)intensity+=cosine*ray(p,dir,.99965f);
   }
   sum=sum+l.energy*(intensity/ns/(d2+.8f*r0*r0+.13f));
 }
 return sum;
}
int main(int argc,char** argv){
 if(argc<4)return 1;
 FILE* f=fopen(argv[1],"rb");if(!f)return 1;
 quality=clamp(atoi(argv[3]),4,256);
 int W=readOne<int>(f),H=readOne<int>(f),nv=readOne<int>(f),nt=readOne<int>(f),nc=readOne<int>(f),nl=readOne<int>(f);
 sky=readOne<V>(f);wind=readOne<V>(f).unit();sun=readOne<V>(f);base=readOne<V>(f);
 auto pos=readMany<V>(f,nv);auto norm=readMany<V>(f,nv);auto uv=readMany<U>(f,nv);
 auto ix=readMany<Tri>(f,nt);auto stamps=readMany<V>(f,nv);
 auto tiles=readMany<Chart>(f,nc);lights=readMany<Light>(f,nl);
 fclose(f);vector<Point> points(W*H);vector<V> glow(W*H);vector<Tri> solid;solid.reserve(nt);
 for(const auto& t:ix){
   int kind=roundf(stamps[t.a].z);
   if(kind!=4&&kind!=15&&kind!=17&&kind!=20&&kind!=22)solid.push_back(t);
   U a=uv[t.a],b=uv[t.b],c=uv[t.c];
   float x=a.x*W,y=a.y*H,sx=(b.x-a.x)*W,sy=(b.y-a.y)*H,tx=(c.x-a.x)*W,ty=(c.y-a.y)*H;
   float area=sx*ty-sy*tx;if(fabs(area)<1e-8f)continue;
   for(int j=max(0,int(min({a.y,b.y,c.y})*H));j<min(H,int(max({a.y,b.y,c.y})*H+1));j++)
   for(int i=max(0,int(min({a.x,b.x,c.x})*W));i<min(W,int(max({a.x,b.x,c.x})*W+1));i++){
     float u=((i+.5f-x)*ty-(j+.5f-y)*tx)/area, v=((j+.5f-y)*sx-(i+.5f-x)*sy)/area;
     if(u<-.0002f||v<-.0002f||u+v>1.0002f)continue;
     float w=1-u-v;
     auto n=(norm[t.a]*w+norm[t.b]*u+norm[t.c]*v).unit();
     if(n.dot(n)<.8f)continue;
     points[j*W+i]={pos[t.a]*w+pos[t.b]*u+pos[t.c]*v,n};
   }
 }
 RTCDevice dev=rtcNewDevice(nullptr);if(!dev)return 3;
 scene=rtcNewScene(dev);
 RTCGeometry mesh=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,pos.data(),0,sizeof(V),nv);
 rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,solid.data(),0,sizeof(Tri),solid.size());
 rtcCommitGeometry(mesh);rtcAttachGeometry(scene,mesh);rtcReleaseGeometry(mesh);rtcCommitScene(scene);
 fprintf(stderr,"%s • %d triangles / %d receivers / %d x %d • %d lights\n",argv[1],nt,nc,W,H,nl);
 #pragma omp parallel for schedule(dynamic,128)
 for(int i=0;i<W*H;i++)if(points[i].n.dot(points[i].n)>.5f)glow[i]=render(points[i],i+351);
 rtcReleaseScene(scene);rtcReleaseDevice(dev);
 vector<unsigned char> result(W*H*3);
 #pragma omp parallel for schedule(dynamic,32)
 for(int tile=0;tile<nc;tile++){
   const auto &c=tiles[tile];
   // Edge-aware filter. Never carry light between adjacent UV islands.
   for(int j=0;j<c.h;j++)for(int i=0;i<c.w;i++){
     int x=clamp(i,1,c.w-2),y=clamp(j,1,c.h-2),q=(y+c.y)*W+x+c.x;
     V s=glow[q];float w=s.x>0?1.f:0.f;
     for(int yy=max(1,y-1);yy<=min(c.h-2,y+1);yy++)
     for(int xx=max(1,x-1);xx<=min(c.w-2,x+1);xx++){
       int ix=(yy+c.y)*W+xx+c.x;if(ix==q||glow[ix].x==0)continue;
       float dp=points[ix].n.dot(points[q].n);
       if(glow[q].x>0&&dp<.5f)continue;
       V diff=glow[ix]-glow[q];float gain=(xx==x||yy==y?.73f:.47f)/(1.f+diff.dot(diff)*.85f);
       s=s+glow[ix]*gain;w+=gain;
     }
     if(w<.01f)s=base;else s=s*(1.f/w);
     auto enc=[](float v)->unsigned char{return clamp(int(.5f+116.055f*log1pf(v)),0,255);};
     int ix=((j+c.y)*W+c.x+i)*3;
     result[ix]=enc(s.x);result[ix+1]=enc(s.y);result[ix+2]=enc(s.z);
   }
 }
 f=fopen(argv[2],"wb");if(!f)return 4;
 fwrite(result.data(),1,result.size(),f);fclose(f);
}