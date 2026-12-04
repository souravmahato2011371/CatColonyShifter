import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createCat(THREE,scene){
 const group=new THREE.Group();
 group.name="ShifterPlayer";
 group.position.set(0,0,5);
 group.visible=true;
 scene.add(group);

 // Always show a playable Shifter while the detailed Cat Witch GLB loads.
 const fallback=new THREE.Group();
 fallback.name="ShifterFallback";
 const fur=new THREE.MeshStandardMaterial({color:0x596c83,roughness:.82});
 const pale=new THREE.MeshStandardMaterial({color:0xe8d8bb,roughness:.9});
 const robe=new THREE.MeshStandardMaterial({color:0x35475d,roughness:.9});
 const gold=new THREE.MeshStandardMaterial({color:0xe6bd68,metalness:.35,roughness:.45});
 const dark=new THREE.MeshStandardMaterial({color:0x202832,roughness:.6});
 function part(geometry,material,x,y,z,sx=1,sy=1,sz=1){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);
  mesh.castShadow=true;mesh.receiveShadow=true;fallback.add(mesh);return mesh;
 }
 part(new THREE.SphereGeometry(.34,18,14),robe,0,.55,0,1,1.15,.9);
 part(new THREE.SphereGeometry(.29,18,14),fur,0,1.03,-.04,1,1,.95);
 for(const side of [-1,1]){
  const ear=part(new THREE.ConeGeometry(.13,.36,8),fur,side*.19,1.38,-.03);
  ear.rotation.z=-side*.18;
  part(new THREE.ConeGeometry(.065,.23,8),pale,side*.19,1.39,-.045,.8,1,.8);
  part(new THREE.SphereGeometry(.045,10,8),dark,side*.105,1.06,-.305);
  part(new THREE.SphereGeometry(.035,10,8),gold,side*.105,1.06,-.34);
  part(new THREE.SphereGeometry(.13,12,8),fur,side*.23,.22,.02,1,.8,1);
 }
 part(new THREE.SphereGeometry(.045,10,8),pale,0,.96,-.32,1,.8,.8);
 part(new THREE.ConeGeometry(.24,.48,7),robe,0,1.65,.02,1,1,.85).rotation.z=Math.PI;
 part(new THREE.TorusGeometry(.105,.025,6,12),gold,0,.78,-.285,1,1,1);
 const tailCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,.38,.22),new THREE.Vector3(.28,.34,.43),
  new THREE.Vector3(.48,.55,.48),new THREE.Vector3(.42,.76,.38)
 ]);
 const tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,12,.065,7,false),fur);
 tail.castShadow=true;fallback.add(tail);
 group.add(fallback);

 let model=null,mixer=null;
 const loader=new GLTFLoader();
 const modelUrl=new URL("../../assets/models/cat_witch.glb",import.meta.url).href;
 loader.load(modelUrl,gltf=>{
  const loaded=gltf.scene;
  loaded.name="CatWitchShifter";
  loaded.visible=true;
  loaded.traverse(node=>{
   node.visible=true;
   if(node.isMesh){
    node.castShadow=true;node.receiveShadow=true;
    if(node.material){
     const materials=Array.isArray(node.material)?node.material:[node.material];
     for(const material of materials)material.needsUpdate=true;
    }
   }
  });
  loaded.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(loaded);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(largest)||largest<=0.0001){
   console.error("Cat Witch GLB has no measurable geometry; keeping visible fallback.",{size,bounds});
   return;
  }
  const scale=1.65/largest;
  loaded.scale.multiplyScalar(scale);
  loaded.position.x-=center.x*scale;
  loaded.position.y-=bounds.min.y*scale;
  loaded.position.z-=center.z*scale;
  group.add(loaded);
  model=loaded;
  fallback.visible=false;
  if(gltf.animations&&gltf.animations.length){
   mixer=new THREE.AnimationMixer(model);
   mixer.clipAction(gltf.animations[0]).reset().play();
  }
  console.info("Cat Witch player model loaded.",{url:modelUrl,animations:gltf.animations?.length||0,bounds:size});
 },undefined,error=>{
  console.error("Cat Witch player model failed to load; using visible Shifter fallback:",modelUrl,error);
  window.dispatchEvent(new CustomEvent("ccs:asset-error",{detail:{asset:"Cat Witch",url:modelUrl}}));
 });
 let idleTime=0;
 function animate(t,moving,grounded,dt=1/60){
  if(mixer)mixer.update(dt);
  if(fallback.visible){
   idleTime+=dt;
   fallback.position.y=grounded?(moving?Math.abs(Math.sin(t*12))*.045:Math.sin(idleTime*2)*.025):0;
   fallback.rotation.z=moving?Math.sin(t*12)*.035:0;
   tail.rotation.x=Math.sin(idleTime*3)*.16;
  }
 }
 return {group,body:null,animate};
}
