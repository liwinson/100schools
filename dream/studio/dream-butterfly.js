import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tableZ } from './layout.js';

const width = 256, height = 288, tau = Math.PI * 2;

// Draw one wing pair as an illustration. The hindwing sits under the forewing.
function wingTexture(T) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 2; canvas.height = height * 2;
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  const path = data => new Path2D(data);
  const hind = path('M 7,118 C 44,116 116,113 177,124 C 193,143 195,160 185,167 Q 190,179 176,185 Q 180,201 165,202 Q 163,213 153,215 C 155,232 163,261 154,278 C 146,277 139,255 129,233 Q 124,217 117,214 Q 104,226 94,215 Q 80,223 74,213 Q 59,223 52,206 Q 39,206 35,195 C 22,171 15,145 7,118 Z');
  const fore = path('M 5,137 Q 7,111 19,92 C 62,59 147,18 238,8 C 247,7 251,10 248,15 Q 228,38 227,48 Q 216,60 218,68 Q 202,84 204,93 Q 186,109 189,118 Q 172,134 173,141 Q 157,151 146,154 C 111,157 51,145 5,137 Z');
  let seed = 9371;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

  function lobe(outline, isFore) {
    c.save(); c.clip(outline);
    const charcoal = c.createLinearGradient(14, 112, 203, 168);
    charcoal.addColorStop(0, '#1b4950'); charcoal.addColorStop(.51, '#143a46'); charcoal.addColorStop(1, '#182731');
    c.fillStyle = charcoal; c.fillRect(0, 0, width, height);
    const band = isFore
      ? path('M 62,144 C 100,114 145,55 225,16 C 214,30 199,49 186,68 C 145,113 136,133 124,154 Z')
      : path('M 54,142 C 104,132 152,122 172,130 C 154,151 118,180 86,205 C 79,187 67,165 54,142 Z');
    const mineral = c.createLinearGradient(72, 186, 218, 37);
    mineral.addColorStop(0, '#2a8991'); mineral.addColorStop(.27, '#5bd6b6');
    mineral.addColorStop(.57, '#c1ddb0'); mineral.addColorStop(.80, '#63b3a5'); mineral.addColorStop(1, '#77a29b');
    c.fillStyle = mineral; c.fill(band);

    // Individual scales break up the ink and the iridescent band at close range.
    for (let i = 0; i < 6400; i++) {
      const x = random() * width, y = random() * height;
      c.fillStyle = i % 4 ? 'rgba(168,229,192,.21)' : 'rgba(1,25,48,.34)';
      c.fillRect(x, y, .55 + random() * .85, .35 + random() * .75);
    }
    const tips = isFore ? [[236,15],[221,49],[209,72],[198,94],[182,119],[168,142],[146,151]] :
      [[179,152],[180,168],[167,190],[149,210],[152,265],[121,208],[94,210],[69,203],[47,192]];
    for (const [x,y] of tips) {
      c.beginPath(); c.moveTo(8,126);
      c.quadraticCurveTo(43 + .35*x, 119 + (y-120)*.25, x,y);
      c.strokeStyle = '#25464c'; c.lineWidth = 1.9; c.stroke();
      c.translate(0,.8); c.lineWidth = .65; c.strokeStyle = 'rgba(202,232,197,.69)'; c.stroke(); c.translate(0,-.8);
    }
    c.beginPath(); c.moveTo(11,126); c.quadraticCurveTo(59,86,113,77);
    c.bezierCurveTo(117,86,109,101,91,110); c.quadraticCurveTo(50,114,11,126);
    if (isFore) { c.strokeStyle = '#214753'; c.lineWidth = 2; c.stroke(); }
    for (let i = 0; i < 6; i++) {
      const x = isFore ? 225-i*14 : 176-i*19, y = isFore ? 37+i*19 : 158+Math.sin(i*.53)*44;
      c.beginPath(); c.ellipse(x,y, isFore ? 4.6 : 5, 1.7, isFore ? -.99 : -.35, 0,tau);
      c.fillStyle = isFore ? '#d7d6a8' : '#8ac7c1'; c.fill();
    }
    if (!isFore) {
      for (const [x,y,size] of [[62,194,7],[84,199,5],[148,196,4]]) {
        for (const [r,dx,dy,color] of [[1,0,0,'#d1965d'],[.73,-.6,-1,'#6c3747'],[.43,-1,-2,'#203746'],[.19,-1.5,-2.8,'#95e0d1']]) {
          c.beginPath(); c.ellipse(x+dx,y+dy,size*r,size*.78*r,-.35,0,tau); c.fillStyle=color; c.fill();
        }
      }
    }
    c.lineWidth = 2; c.strokeStyle = '#1f3034'; c.stroke(outline);
    c.restore();
  }
  lobe(hind,false); lobe(fore,true);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 2;
  return texture;
}

function wing(T, side, material) {
  const pos = [], tex = [], index = [], across = 7, along = 10;
  for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) {
    const u = i/across, v = j/along;
    pos.push(side*(.003 + u*.098), .0045*Math.sin(Math.PI*u) - .002*u*v, (v-.43)*.132);
    tex.push(u, 1-v);
  }
  for (let j = 0; j < along; j++) for (let i = 0; i < across; i++) {
    const a=j*(across+1)+i, b=a+1, c=a+across+1, d=c+1;
    if (side > 0) index.push(a,c,b,b,c,d); else index.push(a,b,c,b,d,c);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  g.setIndex(index); g.computeVertexNormals(); g.computeBoundingSphere();
  return new T.Mesh(g,material);
}

function anatomy(T) {
  const pieces = [];
  function tint(g, hex) {
    const color = new T.Color(hex), normals = g.getAttribute('normal'), colors = [];
    for (let i=0;i<normals.count;i++) {
      const light=.78+.20*normals.getY(i)+.09*normals.getX(i);
      colors.push(color.r*light,color.g*light,color.b*light);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3)); pieces.push(g);
  }
  function ellipsoid(x,y,z,rx,ry,rz,color) {
    tint(new T.SphereGeometry(1,8,6).scale(rx,ry,rz).translate(x,y,z),color);
  }
  function joint(a,b,r1,r2,color) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const direction = to.clone().sub(from);
    const g = new T.CylinderGeometry(r2,r1,direction.length(),5,1);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize()));
    g.translate((from.x+to.x)/2,(from.y+to.y)/2,(from.z+to.z)/2); tint(g,color);
  }
  ellipsoid(0,.001,-.014,.0055,.0047,.006,0x355851);
  ellipsoid(0,0,-.002,.006,.0051,.011,0x355049);
  ellipsoid(0,-.0005,.014,.0041,.0036,.0155,0x39443c);
  for (let i=0;i<5;i++) {
    const z=.007+i*.004, f=Math.sqrt(1-((z-.014)/.016)**2);
    ellipsoid(0,-.0004,z,.00422*f,.00372*f,.00106,0x9f9367);
  }
  for (const s of [-1,1]) {
    ellipsoid(s*.004,.001,-.016,.0024,.0028,.0032,0x172b36);
    ellipsoid(s*.005,.0026,-.017,.001,.0011,.0011,0xaed9be);
    const start=[s*.003,.003,-.017], elbow=[s*.008,.011,-.026], tip=[s*.013,.014,-.032];
    joint(start,elbow,.0007,.00055,0x4c4a3b); joint(elbow,tip,.00055,.0008,0x4c4a3b);
    ellipsoid(...tip,.00115,.00125,.0019,0x947f5a);
    for (const [z,reach] of [[-.008,-.01],[0,.002],[.006,.014]]) {
      const hip=[s*.003,-.002,z], knee=[s*.009,-.005,z+reach*.4], foot=[s*.012,-.0088,z+reach];
      joint(hip,knee,.00075,.00065,0x625641); joint(knee,foot,.00065,.00036,0x9b865a);
    }
  }
  const g=mergeGeometries(pieces,false); pieces.forEach(piece=>piece.dispose());
  return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
}

export function createDreamButterfly(T,scene) {
  const root = new T.Group(); root.name = 'Swallowtail on the tea cloth';
  const material = new T.ShaderMaterial({
    uniforms: { pigment: { value: wingTexture(T) } }, side:T.DoubleSide, transparent:true,
    depthWrite:false, forceSinglePass:true, toneMapped:false,
    vertexShader:`varying vec2 tex; varying vec3 N,eye;
      void main(){tex=uv;vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 tex; varying vec3 N,eye; uniform sampler2D pigment;
      void main(){vec4 c=texture2D(pigment,tex);if(c.a<.16) discard;
        float incidence=abs(dot(normalize(N),normalize(eye)));
        float jewel=smoothstep(.07,.47,c.g-c.r*.49);
        vec3 chroma=mix(c.rgb,c.rgb*vec3(.75,.88,1.14)+vec3(.011,.034,.043),jewel*(1.-incidence)*.56);
        if(!gl_FrontFacing) chroma=mix(chroma,chroma*vec3(.88,.84,.83)+vec3(.026,.022,.012),.48);
        gl_FragColor=vec4(chroma,c.a*(.95-.095*jewel));
        #include <colorspace_fragment>
      }`
  });
  const left=wing(T,-1,material), right=wing(T,1,material);
  root.add(anatomy(T),left,right); scene.add(root);
  const perch = new T.Vector3(.283,.521,tableZ+.034); // six tarsi touch the folded linen on the boat
  const period = 20400, liftAt = 11900, duration = 6500;
  const smooth = u => u*u*(3-2*u);
  let first, last = -Infinity, seated = false, resting = false;

  function frame(time,moving=true) {
    if (first === undefined || time < first) first = time;
    if (!moving && seated) return false;
    if (moving && !seated && time >= last && time-last < 50) return false;
    if (moving && seated) first=time;
    last=time; seated=!moving;
    const t=moving ? (time-first)%period : 0;
    const airborne = t>liftAt && t<liftAt+duration;
    const flutter = moving && t>1600 && t<6600;
    if (!airborne && !flutter && resting) return false;
    resting=!airborne && !flutter;
    let aperture=.49, yaw=-.25, roll=0, pitch=0;
    root.position.copy(perch);
    if (airborne) {
      const u=(t-liftAt)/duration, envelope=Math.sin(Math.PI*u)**2, turn=tau*smooth(u);
      root.position.x += .46*(1-Math.cos(turn))*.5;
      root.position.z += -.14*Math.sin(turn)+.03*envelope*Math.sin(2*turn);
      root.position.y += .32*envelope+.026*envelope*Math.sin(2*turn);
      // The loop turns from the cloth towards the teapot, then lands in its original heading.
      yaw-=turn; roll=.15*envelope*Math.sin(turn); pitch=.13*envelope*Math.sin(2*turn);
      aperture+=envelope*(.17+.64*Math.sin(tau*3.8*(t-liftAt)/1000));
    } else if (flutter) {
      aperture+=.65*Math.sin(Math.PI*(t-1600)/5000)**2;
    }
    root.rotation.set(pitch,yaw,roll,'YXZ');
    left.rotation.z=-aperture; right.rotation.z=aperture;
    return true;
  }
  frame(0,false);
  return { frame };
}
