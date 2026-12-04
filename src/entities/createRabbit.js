import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createRabbit(THREE,scene){
 const group=new THREE.Group();
 group.name="WorldRabbit";
 group.position.set(-4,0,-2.5);
 group.visible=true;
 scene.add(group);

 // Keep a visible in-game rabbit while the rigged GLB loads, and as a safe fallback.
 const fallback=new THREE.Group();
 fallback.name="RabbitFallback";
 const fur=new THREE.MeshStandardMaterial({color:0xe8dfce,roughness:.9});
 const innerEar=new THREE.MeshStandardMaterial({color:0xd98f91,roughness:.9});
 function part(geometry,material,x,y,z,sx=1,sy=1,sz=1){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);
  mesh.castShadow=true;mesh.receiveShadow=true;fallback.add(mesh);return mesh;
 }
 part(new THREE.SphereGeometry(.29,16,12),fur,0,.37,0,1,.9,1.2);
 part(new THREE.SphereGeometry(.2,16,12),fur,0,.69,-.17,1,1,.95);
 part(new THREE.SphereGeometry(.055,10,8),new THREE.MeshStandardMaterial({color:0x28252a}),-.075,.72,-.345);
 part(new THREE.SphereGeometry(.055,10,8),new THREE.MeshStandardMaterial({color:0x28252a}),.075,.72,-.345);
 part(new THREE.SphereGeometry(.035,10,8),innerEar,0,.65,-.365,1,.7,.7);
 for(const side of [-1,1]){
  const ear=part(new THREE.CapsuleGeometry(.075,.34,4,8),fur,side*.105,1.02,-.14,.82,1,.8);
  ear.rotation.z=-side*.12;
  const pink=part(new THREE.CapsuleGeometry(.035,.23,4,8),innerEar,side*.105,1.035,-.205,.8,1,.7);
  pink.rotation.z=-side*.12;
  part(new THREE.SphereGeometry(.11,12,8),fur,side*.19,.17,.02,1,.8,1);
 }
 part(new THREE.SphereGeometry(.11,12,8),fur,0,.25,.29,1,1,1);
 group.add(fallback);

 let model=null,mixer=null;
 const loader=new GLTFLoader();
 const modelUrl=new URL("../../assets/models/rabbit_rigged.glb",import.meta.url).href;
 loader.load(modelUrl,gltf=>{
  const loaded=gltf.scene;
  loaded.name="InGameRabbit";
  loaded.visible=true;
  loaded.traverse(node=>{
   node.visible=true;
   if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}
  });
  loaded.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(loaded);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(largest)||largest<=0.0001){
   console.error("Rabbit GLB has no measurable geometry; keeping fallback.",{size});
   return;
  }
  const scale=1.05/largest;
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
  console.info("In-game rabbit model loaded.",{url:modelUrl,animations:gltf.animations?.length||0,size});
 },undefined,error=>{
  console.error("In-game rabbit model failed to load; using visible fallback:",modelUrl,error);
 });

 const home=new THREE.Vector3(-4,0,-2.5);
 const target=new THREE.Vector3();
 let nextWander=0;
 function update(t,dt){
  if(mixer)mixer.update(dt);
  if(t>=nextWander){
   const angle=Math.random()*Math.PI*2;
   const radius=1+Math.random()*2.1;
   target.set(THREE.MathUtils.clamp(home.x+Math.cos(angle)*radius,-7.5,7.5),0,THREE.MathUtils.clamp(home.z+Math.sin(angle)*radius,-7.5,7.5));
   nextWander=t+2.5+Math.random()*3.5;
  }
  const dx=target.x-group.position.x,dz=target.z-group.position.z;
  const distance=Math.hypot(dx,dz);
  if(distance>.12){
   const step=Math.min(distance,dt*.7);
   group.position.x+=dx/distance*step;
   group.position.z+=dz/distance*step;
   group.rotation.y=Math.atan2(dx,-dz);
  }
 }
 return {group,update};
}
