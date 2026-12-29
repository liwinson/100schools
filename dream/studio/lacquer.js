// A continuous painting split between two physically framed cabinet panels.
export function hangLacquer(T,scene,add,box,cyl) {
  const positions=[],uv=[],indices=[];
  for(let panel=0;panel<2;panel++) {
    const x=panel?2.88:-2.88, y=1.80, z=-5.087, r=.86;
    box(x,y,z-.035,1.86,1.86,.10,0x49372f);
    for(const s of [-1,1]) {
      box(x+s*.899,y,z+.026,.052,1.84,.053,0x87634b);
      box(x,y+s*.899,z+.026,1.84,.052,.053,0x87634b);
      box(x+s*.866,y,z+.037,.010,1.73,.012,0xc19761);
      box(x,y+s*.866,z+.037,1.73,.010,.012,0xc19761);
      for(const t of [-1,1]) cyl(x+s*.899,y+t*.899,z+.060,.013,.008,0xc19761,1,Math.PI/2,0,8);
    }
    const k=positions.length/3;
    positions.push(x-r,y-r,z+.023,x+r,y-r,z+.023,x+r,y+r,z+.023,x-r,y+r,z+.023);
    const u=panel*.5;uv.push(u,0,u+.5,0,u+.5,1,u,1);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({color:0x25463c,toneMapped:false});
  add(g,mat,'Heron and kingfisher lacquer diptych');
  if(typeof document!=='undefined') new T.TextureLoader().load('./lotus-lacquer.webp',tex=>{
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;mat.map=tex;mat.color.setHex(0xeee3ce);
    mat.needsUpdate=true;scene.dispatchEvent({type:'artready',asset:'lacquer'});
  });
}
