import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createCat(THREE,scene){
 const group=new THREE.Group();
 group.name="ShifterPlayer";
 group.position.set(0,0,5);
 group.visible=true;
 scene.add(group);

 let model=null,mixer=null;
 const loader=new GLTFLoader();
 const modelUrl=new URL("../../assets/models/cat_witch.glb",import.meta.url).href;
 loader.load(modelUrl,gltf=>{
  model=gltf.scene;
  model.name="CatWitchShifter";
  model.visible=true;
  model.traverse(node=>{
   node.visible=true;
   if(node.isMesh){
    node.castShadow=true;
    node.receiveShadow=true;
    if(node.material){
     const materials=Array.isArray(node.material)?node.material:[node.material];
     for(const material of materials)material.needsUpdate=true;
    }
   }
  });
  model.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(Number.isFinite(largest)&&largest>0.0001){
   const scale=1.65/largest;
   model.scale.multiplyScalar(scale);
   model.position.x-=center.x*scale;
   model.position.y-=bounds.min.y*scale;
   model.position.z-=center.z*scale;
  }else{
   console.error("Cat Witch GLB loaded but has no measurable geometry.",{size,bounds});
  }
  group.add(model);
  group.updateMatrixWorld(true);
  if(gltf.animations&&gltf.animations.length){
   mixer=new THREE.AnimationMixer(model);
   mixer.clipAction(gltf.animations[0]).reset().play();
  }
  console.info("Cat Witch player model loaded.",{url:modelUrl,animations:gltf.animations?.length||0,bounds:size});
 },undefined,error=>{
  console.error("Cat Witch player model failed to load:",modelUrl,error);
  window.dispatchEvent(new CustomEvent("ccs:asset-error",{detail:{asset:"Cat Witch",url:modelUrl}}));
 });
 function animate(t,moving,grounded,dt=1/60){
  if(mixer)mixer.update(dt);
 }
 return {group,body:null,animate};
}
