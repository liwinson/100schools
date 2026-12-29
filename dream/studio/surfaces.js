const textileURL = './textiles-and-walnut-23f333e17a74.webp'
const rainMaterialURL = './rain-materials.webp'
const rainAtlases = new WeakMap()

function makeSwatch(THREE, url, loaded) {
  const placeholder = new THREE.DataTexture(new Uint8Array([134,126,110,255]),1,1)
  placeholder.needsUpdate = true
  const uniform = {value: placeholder}
  if (typeof document !== 'undefined') new THREE.TextureLoader().load(url, texture => {
    texture.flipY = false
    texture.colorSpace = THREE.NoColorSpace
    texture.anisotropy = 4
    uniform.value = texture
    placeholder.dispose()
    loaded?.()
  })
  return uniform
}

export function getRainAtlas(THREE, scene) {
  if (!rainAtlases.has(THREE)) {
    rainAtlases.set(THREE, makeSwatch(THREE, rainMaterialURL, () =>
      scene?.dispatchEvent({type:'artready',asset:'rainMaterials'})))
  }
  return rainAtlases.get(THREE)
}

// One inexpensive, box-projected probe shared by the room and pottery.
// The sky panes and the near pair of hanging lights subtend real angles as the eye moves.
export const pavilionLighting = `
uniform sampler2D uRainMaterials;
vec3 pavilionSwatch(sampler2D atlas, vec2 quadrant, vec2 uv){
    const float inner=.486;
    vec2 xy=quadrant+.007+fract(uv)*inner;
    return textureGrad(atlas,xy,dFdx(uv)*inner,dFdy(uv)*inner).rgb;
}
float pavilionBars(float x, float span) {return abs(fract(x/span+.5)-.5)*span;}
vec3 tableLamp(vec3 p) {return vec3(p.x<0.?-1.58:1.58,2.51,1.54);}
vec3 shelfLamp(vec3 p) {return vec3(p.x<0.?-4.47:4.47,2.64,-3.54);}
vec3 pavilionDiffuse(vec3 p, vec3 n){
    vec3 a=tableLamp(p)-p, b=shelfLamp(p)-p;
    float sky=clamp(.51+.32*n.y+.17*abs(n.x),.20,.98);
    vec3 lighting=vec3(.52,.57,.64)+sky*vec3(.23,.45,.61);
    float tea=max(.22,dot(n,normalize(a)))/(1.+.35*dot(a,a));
    float shelf=max(.23,dot(n,normalize(b)))/(1.+.43*dot(b,b));
    lighting+=vec3(1.74,.64,.18)*(tea+shelf);
    // Last amber daylight enters low through the western lattice.
    float travel=max(0.,p.x+6.6), y=p.y+.31*travel, z=p.z-.39*travel;
    float edge=.035+.012*travel;
    float aperture=smoothstep(.68-edge,.68+edge,y)*(1.-smoothstep(2.48-edge,2.48+edge,y))
        *smoothstep(-5.8,-5.5,z)*(1.-smoothstep(6.0,6.3,z));
    float lattice=smoothstep(.026-edge,.026+edge,pavilionBars(z-.25,.31))*
        smoothstep(.09-edge,.09+edge,pavilionBars(z+5.75,2.4));
    lighting+=vec3(.69,.36,.12)*aperture*lattice*max(0.,dot(n,normalize(vec3(-1.,.31,-.39))));
    return lighting;
}
float lanternProbe(vec3 d,vec3 r,float rough){
    float t=dot(d,r), radius=.23+rough*.27*length(d);
    vec3 miss=d-r*t;
    return exp(-dot(miss,miss)/(radius*radius))*smoothstep(.0,.35,t)/(1.+rough*rough*.27*dot(d,d));
}
vec3 pavilionProbe(vec3 p,vec3 r,float rough){
    float side=r.x<0.?-1.:1.;
    float t=(6.60-p.x*side)/max(abs(r.x),.05);
    vec2 yz=p.yz+t*r.yz;
    float blur=.055+min(t,15.)*rough*.14;
    float opening=smoothstep(.68-blur,.68+blur,yz.x)*(1.-smoothstep(2.48-blur,2.48+blur,yz.x))*
        smoothstep(-5.80-blur,-5.80+blur,yz.y)*(1.-smoothstep(6.25-blur,6.25+blur,yz.y));
    float mullion=smoothstep(.085-blur*.42,.085+blur*.85,pavilionBars(yz.y+5.75,2.4))*
        smoothstep(.035-blur*.4,.035+blur*.6,abs(yz.x-1.69));
    float pane=.40+.60*mullion;
    vec3 horizon=mix(vec3(.30,.66,.92),vec3(.65,1.02,1.20),smoothstep(.72,2.42,yz.x));
    vec3 dome=vec3(.10,.20,.26)*(.30+.70*max(0.,r.y));
    vec3 warm=vec3(2.65,.95,.24)*(lanternProbe(tableLamp(p)-p,r,rough)+lanternProbe(shelfLamp(p)-p,r,rough));
    return dome+opening*pane*horizon*smoothstep(.04,.24,abs(r.x))*step(0.,t)+warm;
}
`

export function diningMaterials(THREE, scene) {
  const textiles = makeSwatch(THREE, textileURL, () => scene.dispatchEvent({type:'artready',asset:'wood'}))
  const rain = getRainAtlas(THREE,scene)
  return function dress(material) {
    material.onBeforeCompile = shader => {
      shader.uniforms.uSwatches = textiles
      shader.uniforms.uRainMaterials = rain
      shader.vertexShader = `attribute vec3 craft; varying vec3 vCraft,vSite,vSurfaceNormal;
` + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vSite=(modelMatrix*vec4(position,1.)).xyz; vCraft=craft; vSurfaceNormal=mat3(modelMatrix)*normal;`)
      shader.fragmentShader = pavilionLighting + `uniform sampler2D uSwatches; varying vec3 vCraft,vSite,vSurfaceNormal;
` + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + finishSurface)
    }
    return material
  }
}

const finishSurface=`
    vec3 N=normalize(vSurfaceNormal), V=normalize(cameraPosition-vSite);
    float kind=vCraft.z, rough=.70, coat=0., relief=.0;
    vec2 uv=vCraft.xy;
    vec3 pigment=diffuseColor.rgb, metalTone=vec3(1.);
    if ((kind>.5&&kind<2.5)||(kind>8.5&&kind<9.5)){
        vec3 walnut=pavilionSwatch(uRainMaterials,vec2(.5,0.),uv);
        float grain=dot(walnut,vec3(.34,.52,.14));
        pigment *= clamp(pow((walnut+.08)/vec3(.57,.41,.29),vec3(1.38)),vec3(.45),vec3(1.55));
        rough=clamp(.53-grain*.58,.19,.49); coat=kind>8.5?.30:.57; relief=grain*.0007;
        if (kind>1.5&&kind<2.5) pigment*=mix(.53,1.,smoothstep(.002,.014,pavilionBars(uv.y,.63)));
    }else if(kind>2.5&&kind<3.5){
        pigment*=clamp(pavilionSwatch(uSwatches,vec2(.5,0.),uv).g*1.9,.59,1.43);
    }else if(kind>3.5&&kind<5.5){
        vec3 stitch=pavilionSwatch(uSwatches,vec2(kind>4.5?.5:0.,.5),uv);
        pigment=pow(stitch,vec3(2.16))*(.79+.29*max(0.,N.y));
    }else if(kind>5.5&&kind<6.5){
        float fiber=pavilionSwatch(uSwatches,vec2(.5,0.),uv).r;
        float rim=sqrt(max(0.,1.-N.y*N.y));
        pigment=vec3(1.26,.61,.175)*(.55+.49*rim)*(.81+.32*fiber);
    }else if(kind>6.5&&kind<7.5){
        vec3 brass=pavilionSwatch(uRainMaterials,vec2(.5,.5),uv);
        float green=clamp((brass.g-brass.r+.17)*3.,0.,1.);
        pigment=mix(pigment*.48,vec3(.054,.17,.135),green*.70)*(.63+brass.g);
        metalTone=mix(vec3(.86,.52,.18),vec3(.34,.63,.55),green);
        rough=.20+.29*green; coat=1.72-green*.65; relief=brass.g*.0006;
    }else if(kind>7.5&&kind<8.5){
        vec3 stone=pavilionSwatch(uRainMaterials,vec2(0.),uv);
        pigment*=clamp(.57+stone.g*.98,.68,1.29);
        relief=stone.g*.0022; rough=.72; coat=.095;
    }else if(kind>9.5&&kind<10.5){
        vec2 slab=vSite.xz/vec2(1.16,.59);
        slab.x+=mod(floor(slab.y),2.)*.5;
        vec2 cell=floor(slab), within=fract(slab);
        float seed=fract(sin(dot(cell,vec2(17.13,39.77)))*4375.83);
        vec2 scale=vec2(.88,.59);
        vec3 slate=pavilionSwatch(uRainMaterials,vec2(0.),vSite.xz*scale+vec2(seed,.61*seed));
        float raw=dot(slate,vec3(.27,.56,.17));
        vec2 edge=min(within,1.-within)*vec2(1.16,.59);
        float seam=min(edge.x,edge.y);
        float face=smoothstep(.003,.014+min(.015,fwidth(seam)*.45),seam);
        float bevel=face*(1.-smoothstep(.014,.022,seam));
        float ao=clamp(dot(pigment,vec3(.2126,.7152,.0722)),.12,1.);
        pigment=vec3(.144,.172,.166)*(.35+raw*1.49)*(.86+.24*seed)*(.18+.82*ao);
        pigment*=mix(.36,1.,face); pigment+=bevel*vec3(.023,.034,.035)*ao;
        rough=clamp(.51-.28*raw+.19*(1.-face),.23,.70);
        coat=face*(.28+.31*raw)*(.30+.70*ao); relief=(raw*.0009+face*.0011);
    }
    if(kind>5.5&&kind<6.5){ diffuseColor.rgb=pigment; }
    else {
        // A height perturbation measured against world-space pixel footprints holds up in stereo.
        vec3 dq1=dFdx(vSite), dq2=dFdy(vSite);
        vec3 gx=cross(dq2,N),gy=cross(N,dq1);
        float area=dot(dq1,gx);
        vec3 tilt=sign(area)*(gx*dFdx(relief)+gy*dFdy(relief))/max(abs(area),.000001);
        N=normalize(N-tilt/(1.+2.8*length(tilt)));
        diffuseColor.rgb=pigment*pavilionDiffuse(vSite,N);
        if(coat>.0){
            float f=.074+.78*pow(1.-clamp(dot(N,V),0.,1.),4.0);
            if(kind>6.5&&kind<7.5) f=.31+.58*pow(1.-clamp(dot(N,V),0.,1.),3.);
            diffuseColor.rgb+=coat*f*metalTone*pavilionProbe(vSite,reflect(-V,N),rough);
        }
    }
`
