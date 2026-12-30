// Exterior authoring palette. The numerical finishes are constant per triangle.
// Every village, courtyard wing and gate shares the same physical texture scale.
const materials = new Map();
function register(id, colors) { for (const color of colors) materials.set(color, id); }
register(5, [0xf1d6a4,0xf6e5c6,0xdab58b,0xd8d3ae,0xddd3bd,0xc3ae8b,0xdfd0af]);
register(6, [0x543d31,0x764327,0xbc7542,0x985734,0x82492e,0x4c3429,0x251d22,0x462725,0x75432c,0x904628,0xa33d25,0xad6736,0x482917,
  0x6c281d,0x914028,0x553821,0x373022,0x823e24,0x452524,0x9b4626,0x68341f,
  0x39262a,0x5e392b,0x302026,0x653625,0x743720,0x3e2826,0x673c2a,0x855238,
  0x684839,0x995538,0xc08f61,0x8c5735,0x94603c,0xb2743f,0x844329,0x624433,
  0xb17141,0x64432d,0x553727,0xb4784b,0xbc8556,0xc08961,0xb57e55,0xc59564,
  0x513425,0x72472e,0x734d36,0x875238,0x552c22,0x9e512b,0xb33d24,0x75432b,0xb68151,0xc4915b,0xa46945,0x69592f,0x75472e,0x683e23,0xaf7941,0xab6534,0xb97640]);
register(7, [0x394653,0x637382,0x202d38,0x596976,0x455266,0x3f515e,0x34605b,
  0x4e6060,0x304551,0x576766,0x3d5262,0x315461,0x305953,0x374555,0x34505a,
  0x436760,0x35414d,0x5f6669,0x273f4e,0x495368,0x8bc3aa,0x405257,0x354851,0x56676b,0x373d48,0x262c36]);
register(8, [0xffe7aa,0xf6d195,0xcde0ca,0xffde93,0xffd685,0xe5d591,0xffedbc,0xf5d9a1]);
register(9, [0xd49445,0xf3c06c,0xb17a39,0xe2a654,0x9a7750,0x936031,0xf2bf57]);
// The soil here uses the same seamless noise field as the bank's mineral relief.
register(11, [0x835a3d,0x9a6b44,0x603f2b,0x865839]);
export function exteriorFinish(color, width, height, depth) {
  const id=materials.get(color)||0;
  return id===6 && Math.max(width,depth)>height*1.8 ? 10 : id;
}

// A 1,536-square material atlas packs tone and two signed relief derivatives.
// Sample within each mipmapped quadrant, using gradients before the wrap.
// All relief is shaded in the exterior's existing low golden sunlight.
export const facadeShader = `
uniform sampler2D facadeMatter;
vec3 surfaceTex(vec2 cell,vec2 metres,float scale){
  vec2 coord=metres*scale;
  vec2 st=.003+fract(coord)*.994;
  return textureGrad(facadeMatter,(cell+st)*.5,dFdx(coord)*.497,dFdy(coord)*.497).rgb;
}
float craftFinish(vec2 uv, float kind, vec3 point){
  bool wood=(kind>5.5&&kind<6.5)||kind>9.5;
  bool ceramic=kind>6.5&&kind<7.5;
  bool sheet=kind>7.5&&kind<8.5;
  bool bronze=kind>8.5&&kind<9.5;
  vec2 cell=wood?vec2(1.,0.):sheet?vec2(1.,1.):(ceramic||bronze)?vec2(0.,1.):vec2(0.);
  vec2 metres=kind>9.5?uv.yx:uv;
  float frequency=wood?.89:sheet?1.52:bronze?2.1:ceramic?1.40:1.06;
  vec3 grain=surfaceTex(cell,metres,frequency);
  vec3 broad=surfaceTex(cell,metres*.32+vec2(.19,.41),frequency);
  float tone=(grain.r-.50)*(wood?1.59:sheet?.83:1.39)+(broad.r-.50)*(wood?.51:.82);
  float relief=dot(grain.gb-.5,vec2(-.86,1.35))*(sheet?.60:1.02);
  float finish=1.+1.14*tone+1.19*relief;
  if(ceramic||bronze){
    vec3 eye=normalize(cameraPosition-point);
    float polish=pow(clamp(dot(eye,normalize(vec3(-.44,.60,.67))),0.,1.),9.);
    finish+=polish*(.045+.16*smoothstep(.36,.68,grain.r));
  }
  return clamp(finish,.42,1.66);
}`;
