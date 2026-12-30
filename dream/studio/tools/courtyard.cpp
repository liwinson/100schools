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
static RTCScene scene,canopy;
struct Leaf{V p;float u,v,atlas;};
static_assert(sizeof(Leaf)==24);
static vector<Leaf> leaves;
static vector<unsigned char> masks;
constexpr int dim=1024;
// Two independent scenes. Real cutouts filter the direct light. The open
// sky still scatters into the shade. Separate the two so a dozen overlapping
// plum sprays never become a black roof or a square pane of shadow.
inline float throughLeaves(V origin,V dir,float farClip){
  RTCRayHit rh={{origin.x,origin.y,origin.z,.006f,dir.x,dir.y,dir.z,0.f,farClip,~0u,0,0},{}};
  float pass=1.f;
  for(int n=0;n<12;n++){
    rh.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rh.ray.tfar=farClip;
    rtcIntersect1(canopy,&rh);
    if(rh.hit.geomID==RTC_INVALID_GEOMETRY_ID)break;
    const Leaf* tr=leaves.data()+3*rh.hit.primID;
    const float a=rh.hit.u,b=rh.hit.v,c=1.f-a-b;
    const float u=c*tr[0].u+a*tr[1].u+b*tr[2].u;
    const float v=c*tr[0].v+a*tr[1].v+b*tr[2].v;
    const int x=clamp(int(u*dim),0,dim-1),y=clamp(int(v*dim),0,dim-1);
    const auto alpha=masks[(int(tr[0].atlas)*dim+y)*dim+x];
    if(alpha>113){
       pass*=.42f;
       if(pass<.08f)break;
    }
    rh.ray.tnear=rh.ray.tfar+.001f;
    if(rh.ray.tnear>=farClip)break;
  }
  return pass;
}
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
    if(rh.hit.geomID==RTC_INVALID_GEOMETRY_ID){
       // Short-range shade on the ground under a plant, soft in every direction.
       avg+=floor?.759f+.241f*throughLeaves(p,d,6.f):1.f;
    }else avg+=.625f*t/(t+.94f);
 }
 if(sun.dot(n)>0)for(int j=0;j<k;j++){
    const float a=random+j*2.39996323f,t=.06f*sqrtf((j+.4f)/k);
    const auto dir=sun+(u*cosf(a)+v*sinf(a))*t;
    if(ray(p,dir,51.f)>0.f)lit+=.131f+.869f*throughLeaves(p,dir,51.f);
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
 const auto floor=readMany<V>(f,sx*sz);
 if(readOne<uint32_t>(f)!=0x53484144u)return 6;
 const uint32_t leafCount=readOne<uint32_t>(f);
 if(leafCount==0||leafCount%3||leafCount>3000000)return 7;
 leaves=readMany<Leaf>(f,leafCount);
 masks=readMany<unsigned char>(f,dim*dim*2);
 for(auto &v:leaves)if(v.atlas!=0.f&&v.atlas!=1.f)return 8;
 const uint32_t probeCount=readOne<uint32_t>(f);
 if(!probeCount||probeCount>3072||probeCount%3)return 9;
 const auto probes=readMany<V>(f,probeCount);
 assert(fgetc(f)==EOF);fclose(f);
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

 canopy=rtcNewScene(dev);
 vector<Tri> cutouts;
 for(uint32_t i=0;i<leafCount;i+=3)cutouts.push_back({i,i+1,i+2});
 RTCGeometry plants=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(plants,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,leaves.data(),0,sizeof(Leaf),leafCount);
 rtcSetSharedGeometryBuffer(plants,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,cutouts.data(),0,sizeof(Tri),cutouts.size());
 rtcCommitGeometry(plants);rtcAttachGeometry(canopy,plants);rtcReleaseGeometry(plants);
 rtcCommitScene(canopy);
 // Model light only. The character is deliberately absent from the scenery
 // being tested. Five samples at each height soften a hard leaf or eave edge.
 FILE *day=fopen("build/sun/residents.rgb","wb");if(!day)return 10;
 for(uint32_t i=0;i<probeCount;++i){
    float exposure=0,sky=0,bulb=0;
    const V offsets[5]={{0,0,0},{.16f,0,0},{-.16f,0,0},{0,0,.16f},{0,0,-.16f}};
    for(unsigned j=0;j<5;j++){
       auto s=solve(probes[i]+offsets[j],{0,1,0},64,610201+i*5+j,true);
       exposure+=s.lit;sky+=s.occ;bulb+=s.fire;
    }
    fputc(clamp8(exposure*51.f),day);
    fputc(clamp8(sky*51.f),day);
    fputc(clamp8(bulb*51.f),day);
 }
 if(fclose(day))return 11;
 fprintf(stderr,"Canopy • %zu triangles filtering direct sunlight, two cutout atlases\n",cutouts.size());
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
 rtcReleaseScene(canopy);rtcReleaseScene(scene);rtcReleaseDevice(dev);
 g=fopen(argv[2],"wb");if(!g)return 5;fwrite(result.data(),1,result.size(),g);fclose(g);
}
