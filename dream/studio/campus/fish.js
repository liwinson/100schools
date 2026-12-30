// Shoals underneath the surface. All four ellipses and their small wakes
// stay clear of the stone lip. A body wave travels from the gills into
// each forked tail. One indexed strip set, shared pose clock, no skin atlas.
export function underwater(T,kit,clock){
 const floor=kit.add(new T.Mesh(new T.PlaneGeometry(43,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x1c5448})));
 floor.position.set(0,-.73,-40.5);
 const xyz=[],colors=[],paths=[],time=[],tri=[];
 const tea=0xbe4115,pearl=0xfff5cf,ink=0x321e24,sun=0xffb359;
 const row=[
    [-4.11,-34.51,2.05,1.04, .194,.36,1.18,0],
    [-4.61,-34.6,2.25,1.36, .163,.7,.85,1],
    [-4.4,-34.35,2.13,1.32, .181,1.14,.92,2],
    [3.67,-34.96,2.74,1.26,-.137,2.31,1.07,1],
    [4.46,-35.02,2.59,1.63,-.159,1.86,1.24,0],
    [-17.36,-39.47,1.26,2.71,.147,4.21,1.36,2],
    [-17.28,-39.29,1.73,2.11,.178,4.79,.86,0],
    [15.34,-45.71,2.374,1.36,.221,3.31,.966,0],
    [15.91,-45.94,2.018,1.469,.208,2.94,1.307,2]
 ];
 for(const [cx,cz,rx,rz,s,p,f,kind] of row){
   const cv=new T.Color();
   const point=(x,y,z,col,b)=>{
      xyz.push(f*x,f*y,f*z);
      cv.set(col);colors.push(cv.r*b,cv.g*b,cv.b*b);
      paths.push(cx,cz,rx,rz);time.push(s,p,f);
      return xyz.length/3-1;
   };
   const axis=[
     [.34,.014,.021],[.296,.055,.053],[.234,.084,.077],[.143,.097,.093],
     [.04,.101,.102],[-.083,.078,.083],[-.175,.063,.067],[-.252,.041,.053],[-.328,.022,.035]
   ];
   const n=10;
   for(let j=0;j<axis.length;j++){
     const [z,rad,h]=axis[j];
     for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n;
        const col=kind===0?j===2||j===3&&i>4||j===5?pearl:tea:kind===1?j<4||j===6&&i>6?sun:pearl:j<3||j===7||j===4&&i>4?tea:j===6?ink:pearl;
        const k=point(rad*Math.cos(a),h*Math.sin(a)*.839,z,col,.891+.348*Math.sin(a));
        if(j){
          const m=i===n-1?k+1-n:k+1;
          tri.push(k-n,k,m,m,m-n,k-n);
        }
     }
   }
   for(const d of [-1,1]){
      const fin=kind===1?pearl:sun;
      let a=point(.066*d,.01,.157,fin,.83),b=point(.174*d,-.021,.047,pearl,.914),c=point(.085*d,-.034,-.026,fin,.73);
      tri.push(a,b,c);
      a=point(0,d*.019,-.313,fin,.67);b=point(.052,d*.119,-.485,pearl,.94);c=point(-.014,0,-.413,fin,.899);
      tri.push(a,b,c);
      a=point(d*.087,.018,.253,ink,1);b=point(d*.092,.038,.227,ink,1);c=point(d*.087,.006,.227,ink,1);tri.push(a,b,c);
   }
 }
 const g=new T.BufferGeometry();
 for(const [k,arr,n] of [['position',xyz,3],['tint',colors,3],['path',paths,4],['beat',time,3]])g.setAttribute(k,new T.Float32BufferAttribute(arr,n));
 g.setIndex(tri);g.boundingSphere=new T.Sphere(new T.Vector3(0,0,-40.5),21.79);
 const mat=new T.ShaderMaterial({
    uniforms:{clock},side:T.DoubleSide,toneMapped:false,
    vertexShader:`attribute vec4 path;attribute vec3 tint;attribute vec3 beat;
     uniform float clock;varying vec3 pigment;
     void main(){
       float f=clock*beat.x+beat.y;
       float u=.33-position.z/beat.z;
       float tail=.009+.119*u*u;
       vec2 dir=normalize(vec2(-path.z*sin(f),path.w*cos(f))*sign(beat.x));
       vec2 p=path.xy+vec2(path.z*cos(f),path.w*sin(f));
       float lateral=tail*sin(4.616*clock+beat.y*4.12-6.17*u);
       p+=dir*position.z+vec2(-dir.y,dir.x)*(position.x+lateral);
       vec3 loc=vec3(p.x,-.232+position.y+.061*sin(2.44*f),p.y);
       pigment=tint*(1.18+.162*sin(4.98*p.y+.64*clock))+.009;
       gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
     }`,
    fragmentShader:`varying vec3 pigment;
     void main(){gl_FragColor=vec4(pigment,1.);
       #include <colorspace_fragment>
    }`
 });
 const mesh=kit.add(new T.Mesh(g,mat));mesh.name='Koi';
}
