import {asset} from '../academy/files.js';
// Spherical vista. The nearby ridges are fully modeled walkable land. This
// layer begins beyond the valley and stays centered on the observer.
export async function horizon(T,scene){
 const texture=await new T.TextureLoader().loadAsync(asset('peaks.webp'));
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.MirroredRepeatWrapping;
 const sky=new T.ShaderMaterial({
   uniforms:{paint:{value:texture}},
   fog:false,depthWrite:false,
   vertexShader:`varying vec2 t;
    void main(){
      t=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.z=gl_Position.w;
    }`,
   fragmentShader:`varying vec2 t;uniform sampler2D paint;
    void main(){
      float latitude=t.y-.5;
      float a=.168+latitude*2.884;
      vec2 p=vec2((t.x+.078)*2.,clamp(a,.001,.999));
      vec3 sky=texture2D(paint,p).rgb;
      sky=mix(sky,vec3(.088,.211,.442),smoothstep(.831,1.124,a));
      vec3 distant=mix(vec3(.023,.089,.082),vec3(.219,.315,.36),smoothstep(-.048,.283,a));
      sky=mix(distant,sky,smoothstep(-.03,.319,a));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
 });
 const globe=new T.Mesh(new T.SphereGeometry(160,72,40).scale(-1,1,1),sky);
 globe.name='Huangshan · sea of clouds';globe.renderOrder=650;
 globe.frustumCulled=false;scene.add(globe);scene.background=new T.Color(0xbcd6dc);scene.fog=new T.FogExp2(0xb8d1d1,.0136);
 return globe;
}
