import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

export function createCat(THREE,scene){
 const cat=new THREE.Group();
 cat.name="CatColonyPlayer";
 cat.position.set(0,0,5);
 scene.add(cat);

 let model=null;
 let mixer=null;
 const parts={};
 const loader=new GLTFLoader();

 loader.load("./assets/models/cat-player.glb?v=2",gltf=>{
  model=gltf.scene;
  model.name="TravellingCatPlayer";
  model.traverse(node=>{
   if(node.isMesh){
    node.castShadow=true;
    node.receiveShadow=true;
    if(node.material){
     const materials=Array.isArray(node.material)?node.material:[node.material];
     for(const material of materials){
      material.side=THREE.FrontSide;
      material.needsUpdate=true;
     }
    }
    parts[node.name]=node;
   }
  });

  // Normalize the imported asset to the game's character scale and ground level.
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const largest=Math.max(size.x,size.y,size.z);
  if(Number.isFinite(largest)&&largest>0){
   model.scale.setScalar(1.55/largest);
   model.position.set(-center.x*model.scale.x,-bounds.min.y*model.scale.y,-center.z*model.scale.z);
  }

  cat.add(model);
  if(gltf.animations&&gltf.animations.length){
   mixer=new THREE.AnimationMixer(model);
   gltf.animations.forEach(clip=>mixer.clipAction(clip).play());
  }
 },undefined,error=>{
  console.error("Travelling Cat player model could not be loaded:",error);
 });

 function animate(t,moving,grounded){
  if(mixer)mixer.update(1/60);
  if(!model)return;
  model.position.y=(moving&&grounded?Math.abs(Math.sin(t*13))*.025:Math.sin(t*2)*.006);
  if(parts.Tail)parts.Tail.rotation.z=Math.sin(t*2.4)*.12;
  const swing=moving&&grounded?.32:0;
  for(const [name,phase] of [["FrontLeftLeg",0],["BackRightLeg",0],["FrontRightLeg",Math.PI],["BackLeftLeg",Math.PI]]){
   if(parts[name])parts[name].rotation.x=Math.sin(t*13+phase)*swing;
  }
 }

 return {group:cat,body:null,animate};
}