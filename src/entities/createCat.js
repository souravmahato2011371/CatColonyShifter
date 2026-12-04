import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createCat(THREE,scene){
 const group=new THREE.Group();
 group.name="ShifterPlayer";
 group.position.set(0,0,5);
 scene.add(group);

 let model=null,mixer=null;
 const loader=new GLTFLoader();
 loader.load("./assets/models/cat_witch.glb?v=1",gltf=>{
  model=gltf.scene;
  model.name="CatWitchShifter";
  model.traverse(node=>{
   if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}
  });
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(Number.isFinite(largest)&&largest>0){
   const scale=1.65/largest;
   model.scale.setScalar(scale);
   model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  }
  group.add(model);
  if(gltf.animations?.length){
   mixer=new THREE.AnimationMixer(model);
   gltf.animations.forEach(clip=>mixer.clipAction(clip).play());
  }
 },undefined,error=>{
  console.error("Cat Witch Shifter model failed to load. Check assets/models/cat_witch.glb",error);
 });
 function animate(t,moving,grounded,dt=1/60){
  if(mixer)mixer.update(dt);
  if(model&&!mixer)model.position.y=moving&&grounded?Math.abs(Math.sin(t*12))*.018:0;
 }
 return {group,body:null,animate};
}
