// Exact per-sample orthographic envelope. Two-sided triangles, no textures.
// Project into (x centre in pixels, y centre in pixels, depth in millimetres)
// one time before calling. The camera is at positive depth looking towards zero.
#include <algorithm>
#include <cmath>
#include <cstdint>
using std::min;
using std::max;
extern "C" std::int64_t raster(const double *p,const std::uint32_t *indices,
                               std::int64_t triangles,int res,double *depth) {
  std::fill(depth,depth+res*res,-INFINITY);
  std::int64_t border=0;
  for(std::int64_t i=0; i<triangles; ++i) {
    const double* a=p+3*indices[3*i];
    const double* b=p+3*indices[3*i+1];
    const double* c=p+3*indices[3*i+2];
    const double u=b[0]-a[0], v=b[1]-a[1], h=c[0]-a[0], k=c[1]-a[1];
    const double det=u*k-v*h;
    if(std::abs(det)<1.e-12) continue;
    const int l=int(std::ceil(min({a[0],b[0],c[0]}))), r=int(std::floor(max({a[0],b[0],c[0]})));
    const int t=int(std::ceil(min({a[1],b[1],c[1]}))), z=int(std::floor(max({a[1],b[1],c[1]})));
    if(l<0||r>=res||t<0||z>=res) ++border;
    for(int y=max(0,t);y<=min(z,res-1);y++) {
      for(int x=max(0,l);x<=min(r,res-1);x++) {
        const double dx=x-a[0],dy=y-a[1];
        const double q=(k*dx-h*dy)/det, s=(u*dy-v*dx)/det;
        if(q>=-1.e-9 && s>=-1.e-9 && q+s<=1.+1.e-9) {
          double &d=depth[y*res+x];
          d=max(d,a[2]+q*(b[2]-a[2])+s*(c[2]-a[2]));
        }
      }
    }
  }
  return border;
}
