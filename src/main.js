import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9ec);
scene.fog = new THREE.Fog(0x91c9ec, 90, 260);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x637b55, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-40, 80, 35); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat = (color, roughness=0.85) => new THREE.MeshStandardMaterial({color, roughness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500,500), mat(0x4f9852));
ground.rotation.x=-Math.PI/2; ground.position.y=-0.12; ground.receiveShadow=true; scene.add(ground);

const roadMat=mat(0x303943), lineMat=mat(0xf4e8b2), sidewalkMat=mat(0x9b9b95);
function box(w,h,d,material,x,y,z, parent=scene){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
// City blocks and roads
for(let i=-4;i<=4;i++){
 const p=i*34;
 box(13,.08,310,roadMat,p,.02,0);
 box(310,.08,13,roadMat,0,.025,p);
 for(let j=-9;j<=9;j++){
   box(.18,.025,2.5,lineMat,p,.08,j*16);
   box(2.5,.025,.18,lineMat,j*16,.08,p);
 }
}
// Sidewalks and city buildings
const buildingColors=[0xd6c6a8,0xb8c6d1,0xd8b7a5,0x9eafbd,0xe0d5bd,0xb7c9a5];
for(let gx=-4;gx<4;gx++) for(let gz=-4;gz<4;gz++){
 const cx=gx*34+17, cz=gz*34+17;
 for(let k=0;k<4;k++){
  const x=cx+(k%2)*11-5.5, z=cz+Math.floor(k/2)*11-5.5;
  const h=8+Math.random()*19, w=7+Math.random()*2, d=7+Math.random()*2;
  const b=box(w,h,d,mat(buildingColors[Math.floor(Math.random()*buildingColors.length)]),x,h/2,z);
  // windows on front
  for(let yy=2.5;yy<h-1;yy+=3.2) for(let xx=-w/2+1.2;xx<w/2-.5;xx+=2.2){
    box(.95,1.35,.08,mat(0x5d91ad),x+xx,yy,z+d/2+.06);
  }
 }
}
// Trees along roads
for(let i=-9;i<=9;i++) for(const axis of ['x','z']){
 const t=i*16;
 for(const side of [-1,1]){
  const x=axis==='x'?t:side*9, z=axis==='x'?side*9:t;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2,7),mat(0x765035)); trunk.position.set(x,1,z); trunk.castShadow=true; scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,7),mat(0x287b3d)); crown.position.set(x,3,z); crown.castShadow=true; scene.add(crown);
 }
}
// Player car
const car=new THREE.Group(); scene.add(car);
const body=box(2.15,.75,4.2,mat(0xc52e2e),0,.85,0,car);
box(1.65,.8,2.05,mat(0x9fc7d8,.35),0,1.55,-.25,car);
for(const x of [-1.12,1.12]) for(const z of [-1.35,1.35]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,16),mat(0x17191d));
 wheel.rotation.z=Math.PI/2; wheel.position.set(x,.48,z); wheel.castShadow=true; car.add(wheel);
}
for(const x of [-.72,.72]) box(.38,.18,.08,mat(0xfff1bd),x,.95,2.12,car);
car.position.set(0,0,0);

// Coins placed around the roads
const coins=[];
const coinMat=new THREE.MeshStandardMaterial({color:0xffcf33,metalness:.65,roughness:.25});
for(let i=0;i<36;i++){
 const coin=new THREE.Mesh(new THREE.TorusGeometry(.55,.16,8,16),coinMat);
 const x=(Math.floor(Math.random()*8)-4)*34+(Math.random()>.5?8:-8);
 const z=(Math.floor(Math.random()*8)-4)*34+(Math.random()>.5?8:-8);
 coin.position.set(x,1.15,z); coin.rotation.x=Math.PI/2; scene.add(coin); coins.push(coin);
}
let money=0, speed=0, heading=0;
const pressed=new Set();
addEventListener('keydown',e=>{pressed.add(e.key); if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();});
addEventListener('keyup',e=>pressed.delete(e.key));
document.querySelectorAll('#controls button').forEach(btn=>{
 const key=btn.dataset.key;
 btn.addEventListener('pointerdown',e=>{e.preventDefault();pressed.add(key);btn.setPointerCapture(e.pointerId)});
 const off=e=>{e.preventDefault();pressed.delete(key)};
 btn.addEventListener('pointerup',off); btn.addEventListener('pointercancel',off); btn.addEventListener('lostpointercapture',off);
});
const moneyEl=document.getElementById('money'), speedEl=document.getElementById('speed');
const cameraTarget=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);
 const forward=pressed.has('ArrowUp')||pressed.has('w')||pressed.has('W');
 const back=pressed.has('ArrowDown')||pressed.has('s')||pressed.has('S');
 const left=pressed.has('ArrowLeft')||pressed.has('a')||pressed.has('A');
 const right=pressed.has('ArrowRight')||pressed.has('d')||pressed.has('D');
 if(forward) speed=Math.min(speed+.012,.48); else if(back) speed=Math.max(speed-.018,-.2); else speed*=.985;
 if(left) heading+=.027*(Math.abs(speed)+.2); if(right) heading-=.027*(Math.abs(speed)+.2);
 car.rotation.y=heading;
 car.position.x+=Math.sin(heading)*speed;
 car.position.z+=Math.cos(heading)*speed;
 car.position.x=Math.max(-145,Math.min(145,car.position.x));
 car.position.z=Math.max(-145,Math.min(145,car.position.z));
 coins.forEach(c=>{
  c.rotation.z+=.035;
  if(c.visible && c.position.distanceTo(car.position)<2.2){c.visible=false;money+=10;moneyEl.textContent=money;}
 });
 speedEl.textContent=Math.round(Math.abs(speed)*180);
 const behind=new THREE.Vector3(Math.sin(heading)*-9,5.5,Math.cos(heading)*-9);
 camera.position.lerp(new THREE.Vector3(car.position.x+behind.x,behind.y,car.position.z+behind.z),.09);
 cameraTarget.set(car.position.x,1.1,car.position.z);
 camera.lookAt(cameraTarget);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
document.getElementById('loading').style.display='none';
