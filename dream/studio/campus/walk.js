// The host stores a position for this visit only. Blood owns landing,
// swept paths, anchored stops and the paired seated / rise positions.
export const names=["Front Gate","Atrium","Signpost","Quadrangle","Library","Teaching & Commons","Tea House","West bypass","East bypass","Pond patio","Mixed garden","Two Star Bridge","North bank","Bus stop","Measuring Yard","Atrium map","Return to Quad","Rear landing","Latecomer’s Bench","Garden entrance","West tea seat","East tea seat","Garden bench","Latecomer’s Bench","Courtside","Courtside"];
export function makeWalk(w){
  if(w.campus_abi(0)!==1)throw Error('Campus ABI mismatch');
  let x,z,seat=0,turn=0,low=false;
  function snap(){return {x:x/100,z:z/100,turn,seat,low,eye:seat?1.16:low?1.21:1.58,campus:true};}
  function land(n,s=0){if(n===-1)return false;x=(n&16383)-6400;z=((n>>>14)&16383)-6400;turn=n>>>28;seat=s;return true;}
  function jump(id){return id>=20?land(w.campus_seat(id,0),id):land(w.campus_stop(id));}
  function clear(a,b){return w.campus_segment(x,z,a,b)===1;}
  function dispatch(op,a,b){
    if(op===4){turn=(turn+a+12)%12;return true;}
    if(op===6){low=!!a;return true;}
    if(op===5&&seat)return land(w.campus_seat(seat,1));
    if(op===3)return jump(a);
    if(op===1&&!seat){
      const u=x,v=z;
      if(a&&clear(x+a,z))x+=a;
      if(b&&clear(x,z+b))z+=b;
      return x!==u||z!==v;
    }
    if(op===2){
      if(seat)return land(w.campus_seat(seat,1));
      if(clear(a,b)){x=a;z=b;return true;}
    }
    return false;
  }
  function title(){
    if(seat)return names[seat];
    if(z>3100)return x<-510?'Bus stop':'Front Gate';
    if(z>2460)return 'Front Gate';
    if(z<-4950)return 'North bank';
    if(x<-2070&&z<-3180)return 'Two Star Bridge';
    if(z<-2636)return 'Pond patio';
    if(z<=-2636&&Math.abs(x-400)<150)return 'Rear landing';
    if(z<-1360&&Math.abs(x)>630)return x<0?'West path':'East path';
    if(z>1170&&x<-1500)return 'Mixed garden';
    if(z>1450&&x>1320)return 'Measuring Yard';
    if(z>=1650)return 'Atrium';
    if(z>1100)return 'Enchanted Signpost';
    if(z<-960&&Math.abs(x)<630)return 'Tea House doorstep';
    if(x<=-830&&Math.abs(z)<310)return 'Library walk';
    if(x>=830&&Math.abs(z)<310)return 'Commons walk';
    return 'Quadrangle';
  }
  jump(0);return {snap,dispatch,clear,title,jump};
}

export function doorMarkers(T,scene,targets){
  function door(x,y,z,turn,title,destination){
    const c=document.createElement('canvas');c.width=512;c.height=160;
    const pen=c.getContext('2d');
    pen.fillStyle='#173b36';pen.fillRect(0,0,512,160);
    pen.strokeStyle='#dcb373';pen.lineWidth=4;pen.strokeRect(7,7,498,146);
    pen.textAlign='center';pen.fillStyle='#ffe7ae';pen.font='bold 56px Georgia,serif';pen.fillText(title,256,77,480);
    pen.font='500 30px system-ui';pen.fillText('OUTSIDE   ↗',256,127);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(1.45,.454),new T.MeshBasicMaterial({map:tex}));
    sign.position.set(x,y,z);sign.rotation.y=turn;sign.userData.destination=destination;
    scene.add(sign);targets.push(sign);sign.updateMatrixWorld();
  }
  door(4.05,1.68,-4.88,0,'Pond patio',17);
  door(0,1.9,7.70,Math.PI,'Quadrangle',16);
}

// Small north-up wayfinder. The separate illustrated atlas remains unaltered.
export function drawCampusPlan(ctx,w,h,s,yaw){
  const k=Math.min(w/89,h/103);ctx.translate(w/2,h/2+7*k);ctx.scale(k,k);
  function rect(x,z,u,v,c){ctx.fillStyle=c;ctx.fillRect(x-u/2,z-v/2,u,v);}
  rect(0,-7,88,102,'#bec592');rect(0,-40.5,40,17,'#538e94');rect(-25,-38.5,10,5,'#538e94');
  rect(-27,21,23,18,'#648b59');
  for(const [x,z,u,v] of [[0,0,23,26],[0,25,6,26],[0,-27,19,7],[0,-14,20,27],[-24,-38,2,10],[0,0,37,4],[-27,21,3,19],[-22,21,34,3]])rect(x,z,u,v,'#f3deb7');
  for(const [x,z,u,v] of [[-23,0,14,20],[26,0,20,24],[0,-20,13.2,12],[29,21,14,12],[-7.75,20,9.5,7],[7.75,20,9.5,7]])rect(x,z,u,v,'#594238');
  rect(0,0,9,18,'#829b61');rect(0,0,9,.7,'#374b42');
  ctx.font='bold 5px system-ui';ctx.fillStyle='#8b3621';ctx.textAlign='center';
  for(const [u,v,a] of [[-14,1,Math.PI/2],[14,1,-Math.PI/2],[0,-12,Math.PI],[4,-28,0],[0,29,0]]){
    ctx.save();ctx.translate(u,v);ctx.rotate(a);ctx.fillText('▲',0,1.5);ctx.restore();
  }
  ctx.fillStyle='#163c39';ctx.fillText('N',37,-47);
  ctx.translate(s.x,s.z);ctx.rotate(-s.turn*Math.PI/6-yaw);
  ctx.beginPath();ctx.moveTo(0,-4.4);ctx.lineTo(2.6,2.8);ctx.lineTo(0,1.5);ctx.lineTo(-2.6,2.8);ctx.closePath();ctx.strokeStyle='#fff';ctx.lineWidth=.85;ctx.stroke();ctx.fillStyle='#c43f25';ctx.fill();
}
