// Each outdoor public threshold is shared by physical approach, ray pick,
// map travel and return. "Facing" is the direction looking OUT of the room.
// Do not add institutional logins, private meetings or residences here.
export const entrances={
 library:[-16,0,1,3.45,26],foyer:[16,0,3,3.45,27],lab:[22,21,3,2.71,28],
 registrar:[-7.82,23.5,0,2.73,29],arrival:[5.48,23.5,0,2.61,30],sorting:[10.16,23.5,0,2.61,31],
 tea:[0,-14,0,2.65,16],rear:[4,-26,2,2.72,17],
 shed:[-19.53,24.95,2,2.711,32],
 script:[-24,-54.55,0,2.55,33],pavilion:[-5,-54.775,0,2.56,34],
 stars:[19,-59.95,0,2.59,35],commune:[35,-46,0,2.55,36],fog:[-48,-55.2,0,2.46,37]
};
export const groups=[
 ['The Quadrangle',[3,'library','foyer','tea',9,'rally',7,8,4,5]],
 ['Teaching & Commons',['ink','fold','lecture','gallery','commons']],
 ['The study of nature',['lab',14,10,'shed',42,22]],
 ['Ink and paper',['script','press','lexicon','axioms',11]],
 ['Hills and water',[12,38,'pavilion',39,'fog',40,'stars',41,'commune']],
 ['Arrival',[0,13,1,2,'registrar','arrival','sorting',15,6,17]],
 ['Take a seat',[20,21,22,23,24,25,43,44,45,46]]
];
export const neighbors={ink:'foyer',fold:'foyer',lecture:'foyer',gallery:'foyer',commons:'foyer',press:'script',lexicon:'script',axioms:'script'};
const edges=Object.entries(entrances).map(([key,[x,z,turn,w]])=>[key,x,z,Math.round(Math.sin(turn*Math.PI/2)),Math.round(Math.cos(turn*Math.PI/2)),w]);
export function approaching({x,z,seat},a,b){
 if(!seat)for(const [id,px,pz,u,v,w] of edges){
   const A=x-px,B=z-pz,k=A*u+B*v;
   if(a*u+b*v<0&&k>=.06&&k<=(id==='shed'?2.455:.616)&&Math.abs(A*v-B*u)<w*.455)return id;
 }
}
export const seating=n=>Number.isInteger(n)&&(n>=20&&n<=25||n>=43&&n<=46);
