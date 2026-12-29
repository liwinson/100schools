import {MeshBVH, acceleratedRaycast, CENTER} from "three-mesh-bvh";

// Preserve the original visible surface and object identity. Only the large
// static triangle batches need an index. Small seat and floor meshes stay direct.
export function indexRoom(targets) {
    for(const mesh of targets) {
        if(!mesh.isMesh || mesh.isInstancedMesh || (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count)<3000) continue;
        mesh.geometry.boundsTree=new MeshBVH(mesh.geometry,{strategy:CENTER,indirect:true});
        mesh.raycast=acceleratedRaycast;
    }
}
