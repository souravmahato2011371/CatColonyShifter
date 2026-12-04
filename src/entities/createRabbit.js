import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createRabbit(THREE,scene){
 const group=new THREE.Group();
 group.name="WorldRabbit";
 group.position.set(-4,0,-2.5);
 group.visible=true;
 scene.add(group);
 let model=null,mixer=null;
 const loader=new GLTFLoader();
 const modelUrl=new URL("../../assets/models/rabbit_rigged.glb",import.meta.url).href;
 loader.load(modelUrl,gltf=>{
  model=gltf.scene;
  model.name="InGameRabbit";
  model.visible=true;
  model.traverse(node=>{
   node.visible=true;
   if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}
  });
  model.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(Number.isFinite(largest)&&largest>0.0001){
   const scale=1.05/largest;
   model.scale.multiplyScalar(scale);
   model.position.x-=center.x*scale;
   model.position.y-=bounds.min.y*scale;
   model.position.z-=center.z*scale;
  }
  group.add(model);
  group.updateMatrixWorld(true);
  if(gltf.animations&&gltf.animations.length){
   mixer=new THREE.AnimationMixer(model);
   mixer.clipAction(gltf.animations[0]).reset().play();
  }
  console.info("In-game rabbit model loaded.",{url:modelUrl,animations:gltf.animations?.length||0});
 },undefined,error=>{
  console.error("In-game rabbit model failed to load:",modelUrl,error);
 });
 const home=new THREE.Vector3(-4,0,-2.5);
 const target=new THREE.Vector3();
 let nextWander=0;
 function update(t,dt){
  if(mixer)mixer.update(dt);
  if(!model)return;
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
