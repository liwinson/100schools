// Sun disks, diffuse openness and lanterns. Source positions are exported
// directly from the empty public environment and the walked height mesh.
// Output uses two bytes for each corner, plus one texture for continuous land.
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

struct Fixture{V p;float v;};
static vector<Fixture> bulbs;
static const V sun=V{-.772f,.393f,.499f}.unit();
const float circle=6.2831853f;
struct Shade{float occ,lit,fire;};
float lamp(V p,V n){
  float sum=0;
  for(const auto &l:bulbs){
     const auto a=l.p-p;const float d2=a.dot(a);
     if(d2>15.f||d2<.012f||a.dot(n)<=0.f)continue;
     const auto d=sqrtf(d2);const V u=a*(1.f/d);
     const float energy=l.v*l.v*(1.f-d2/15.f)*n.dot(u)*.62f/(.29f+d2);
     if(energy>.005f)sum+=energy*ray(p,u,d-.284f);
  }
  return min(sum,1.f);
}
Shade solve(V p,V n,int quality,unsigned id,bool floor){
 if(n.dot(n)<.15f)return {.55f,0,0};
 n=n.unit();p=p+n*(floor?.025f:.0041f);
 const V x=n.cross(fabsf(n.y)>.721f?V{.92f,.1f,.08f}:V{0,1,0}).unit(),y=n.cross(x);
 const V u=sun.cross({0,1,0}).unit(),v=sun.cross(u);
 float avg=0,lit=0;
 const float random=seed(id)*circle;
 const int k=max(6,(quality*3)/4);
 for(int j=0;j<quality;j++){
    const float f=(j+seed(id))/quality,a=random+j*2.39996323f;
    const V dir=x*cosf(a)+y*sinf(a);
    const V d=n*sqrtf(1-f)+dir*sqrtf(f);
    RTCRayHit rh={{p.x,p.y,p.z,.0007f,d.x,d.y,d.z,0,12.f,~0u,0,0},{}};
    rh.hit.geomID=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(scene,&rh);
    const float t=rh.ray.tfar;
    avg+=rh.hit.geomID==RTC_INVALID_GEOMETRY_ID?1.f:.625f*t/(t+.94f);
 }
 if(sun.dot(n)>0)for(int j=0;j<k;j++){
    const float a=random+j*2.39996323f,t=.085f*sqrtf((j+.4f)/k);
    lit+=ray(p,sun+(u*cosf(a)+v*sinf(a))*t,51.f);
 }
 return {avg/quality,lit/k,lamp(p,n)};
}
static unsigned char clamp8(float a){return (unsigned char)min(255.f,max(0.f,a+.5f));}
int main(int argc,char** argv){
 if(argc!=6)return 1;
 FILE *f=fopen(argv[1],"rb");if(!f)return 2;
 const int count=readOne<int>(f),nl=readOne<int>(f),sx=readOne<int>(f),sz=readOne<int>(f);
 const int H=atoi(argv[4]),W=H,quality=atoi(argv[5]);
 assert(count>0 && count%3==0 && nl>=0 && sx>4 && sz>4 && H>=128 && H<=6144 && quality>0);
 const auto corners=readMany<Point>(f,count);bulbs=readMany<Fixture>(f,nl);
 const auto floor=readMany<V>(f,sx*sz);assert(fgetc(f)==EOF);fclose(f);
 int nv=count+sx*sz;
 vector<V> pos(nv+1);
 vector<Tri> solid;
 for(int i=0;i<count;i++){
    pos[i]=corners[i].p;if(i%3==2)solid.push_back({uint32_t(i-2),uint32_t(i-1),uint32_t(i)});
 }
 for(int j=0;j<sz;j++)for(int i=0;i<sx;i++){
    uint32_t a=count+j*sx+i,b=a-1,c=a-sx,d=c-1;
    pos[a]=floor[j*sx+i];if(i&&j){solid.push_back({d,b,c});solid.push_back({c,b,a});}
 }
 RTCDevice dev=rtcNewDevice(nullptr);if(!dev)return 3;
 scene=rtcNewScene(dev);
 RTCGeometry mesh=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,pos.data(),0,sizeof(V),nv);
 rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,solid.data(),0,sizeof(Tri),solid.size());
 rtcCommitGeometry(mesh);rtcAttachGeometry(scene,mesh);rtcReleaseGeometry(mesh);rtcCommitScene(scene);

 fprintf(stderr,"Valley • %zu raysource triangles / %d corners / %d x %d / %d lights\n",solid.size(),count,W,H,nl);
 vector<unsigned char> palette(count*2);
 #pragma omp parallel for schedule(dynamic,128)
 for(int i=0;i<count;i++){
    const int j=i-i%3;
    const V cent=(pos[j]+pos[j+1]+pos[j+2])*(1.f/3);
    const V inset=cent-pos[i];
    const V p=pos[i]+inset*min(.127f,.109f/sqrtf(.00001f+inset.dot(inset)));
    auto q=solve(p,corners[i].n,quality+4,i+3,false);
    palette[2*i]=clamp8(q.occ*255);
    palette[2*i+1]=clamp8(15*q.lit)|(clamp8(15*q.fire)<<4);
 }
 FILE *g=fopen(argv[3],"wb");if(!g)return 4;fwrite(palette.data(),1,palette.size(),g);fclose(g);
 vector<unsigned char> result(W*H*3);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++){
    const float z=-74+(j+.5f)*128.f/H;
    int row=0,col=0;
    while(row<sz-2&&floor[(row+1)*sx].z<z)row++;
    for(int i=0;i<W;i++){
       const float x=-64+(i+.5f)*128.f/W;
       while(col<sx-2&&floor[col+1].x<x)col++;
       const int idx=j*W+i,x0=row*sx+col;
       V a=floor[x0],b=floor[x0+sx],c=floor[x0+1],d=floor[x0+sx+1];
       const float u=(x-a.x)/(c.x-a.x),v=(z-a.z)/(b.z-a.z);
       V p,n;
       if(u+v<=1){p=a+(c-a)*u+(b-a)*v;n=(b-a).cross(c-a).unit();}
       else{p=d+(b-d)*(1-u)+(c-d)*(1-v);n=(c-d).cross(b-d).unit();}
       const auto s=solve(p,n,quality,idx+905,true);
       const float tilt=max(.0f,n.dot(sun)),open=.175f+s.occ*.442f,burn=s.lit*tilt;
       result[3*idx]=clamp8((open+1.25f*burn+1.77f*s.fire)*127.5f);
       result[3*idx+1]=clamp8((open*1.041f+.858f*burn+1.02f*s.fire)*127.5f);
       result[3*idx+2]=clamp8((open*1.19f+.442f*burn+.45f*s.fire)*127.5f);
    }
 }
 rtcReleaseScene(scene);rtcReleaseDevice(dev);
 g=fopen(argv[2],"wb");if(!g)return 5;fwrite(result.data(),1,result.size(),g);fclose(g);
}
