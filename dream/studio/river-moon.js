// A backlit river landscape in two pieces: the canted upper pediment and the round jade window.
// They share the garden's actual panorama and one material. The cabinet brushwork sits in front.
export function riverMoonInlay(T,scene,add){
  const positions=[], uv=[], portions=[], indices=[];
  function vertex(x,y,z,u,v,portion){
    positions.push(x,y,z);uv.push(u,v);portions.push(portion);return portions.length-1;
  }
  const centerY=1.79, circleZ=-5.032, radius=1.137;
  const c=vertex(0,centerY,circleZ,.5,.5,1), sides=96;
  for(let i=0;i<sides;i++){
    const t=2*Math.PI*i/sides,dx=Math.cos(t),dy=Math.sin(t);
    vertex(radius*dx,centerY+radius*dy,circleZ,.5+.5*dx,.5+.5*dy,1);
  }
  for(let i=0;i<sides;i++)indices.push(c,1+i,1+(i+1)%sides);
  const pedimentZ=-5.37, base=3.035, span=6.30;
  for(let i=0;i<=48;i++){
    const u=i/48,x=span*(2*u-1),ax=Math.abs(x);
    const crown=4.445-.122*ax-.0117*x*x-.185;
    const k=vertex(x,base,pedimentZ,u,0,0);
    vertex(x,crown,pedimentZ,u,(crown-base)/1.225,0);
    if(i)indices.push(k-2,k,k+1,k-2,k+1,k-1);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.setAttribute('inPortion',new T.Float32BufferAttribute(portions,1));mesh.setIndex(indices);
  const painting=scene.getObjectByName('Painted Jiangnan lakeshore')?.material;
  if(!painting)return;
  const art=new T.ShaderMaterial({
    uniforms:{river:{value:painting.map}},
    toneMapped:false,
    vertexShader:`
      attribute float inPortion; varying float isLens; varying vec2 artUV;
      void main(){ isLens=inPortion;artUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform sampler2D river; varying float isLens; varying vec2 artUV;
      float stroke(float d,float width){float aa=max(fwidth(d),.0004);return 1.-smoothstep(width-aa*.45,width+aa*.65,abs(d));}
      void main(){
        vec2 u=artUV;
        vec3 col;
        if(isLens>.5){
          vec2 point=(u-.5)*2.;
          float rim=length(point);
          vec3 shore=texture2D(river,vec2(.448+(u.x-.5)*.345,.03+.93*u.y)).rgb;
          // Darken the centre just enough for the physical gilt calligraphy, keeping the bridge legible.
          float central=exp(-4.9*dot(point,point));
          col=shore*vec3(.66,1.04,1.19)*(1.25-.58*central);
          col+=vec3(.005,.020,.030);
          float fade=smoothstep(.90,.97,rim);col=mix(col,vec3(.036,.052,.047),fade*.64);
          // Inlaid mother-of-pearl moon, the thin gilt rim and reflected light in the river.
          float disc=length((u-vec2(.30,.75))*2.);
          col+=vec3(.13,.19,.23)*exp(-13.*disc);
          col=mix(col,vec3(1.03,.90,.62),1.-smoothstep(.087,.091,disc));
          col+=vec3(1.34,.72,.22)*stroke(rim-.964,.012);
          col+=vec3(.45,.67,.57)*stroke(rim-.992,.005);
        }else{
          vec3 shore=texture2D(river,vec2(.02+.96*u.x,.26+u.y*.64)).rgb;
          float luma=dot(shore,vec3(.21,.72,.07));
          // Broad, jewel-toned sky across the roof with travelling layers of hand-inlaid brass peaks.
          col=mix(shore*vec3(.55,.97,1.26),vec3(.048,.16,.205)*(.22+2.*luma),.32);
          col*=1.22;
          float hill=.132+.086*sin(11.*u.x+.3)+.038*sin(27.*u.x-1.2)+.025*sin(52.*u.x);
          const vec3 gold=vec3(.66,.40,.14);
          float vein=stroke(u.y-hill,.008);
          float distant=stroke(u.y-(hill+.096+.058*cos(18.*u.x)),.0035);
          col=mix(col,col*.66+vec3(.004,.021,.025),1.-smoothstep(hill-.012,hill+.012,u.y));
          col+=gold*(.89*vein+.50*distant)+vec3(.74,.53,.27)*stroke(u.y-.027,.009);
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  add(mesh,art,'Night ferry landscape and luminous river-moon inlay');
  if(typeof document!=='undefined'){
    const onArt=event=>{
      if(event.asset==='garden'){
        art.uniforms.river.value=painting.map;
        scene.removeEventListener('artready',onArt);
      }
    };
    scene.addEventListener('artready',onArt);
  }
}
