import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const host=document.querySelector('#world')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(), camera=new T.OrthographicCamera(-9,9,7,-7,.1,90)
const sun=new T.DirectionalLight(0xfff0d2,2.38), sky=new T.HemisphereLight(0xfffaff,0x99c2e2,1.96)
sun.position.set(-7,14,7)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40})
sun.shadow.mapSize.set(1536,1536)
sun.shadow.normalBias=.023
sun.shadow.bias=-.00025
scene.add(sun,sky)
let seed=27
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function group(parent,x=0,y=0,z=0){
 const obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj
}
const root=group(scene),land=group(root),water=group(root)
const ink=0x163950,white=0xfff9e4,cream=0xffeabe,red=0xfe4930,orange=0xff9c16,wood=0xb76032,glass=0x3086a2
const paints=new Map()
function mesh(parent,shape,color,x,y,z){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.75,flatShading:true}))
 const m=new T.Mesh(shape,paints.get(color))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
function box(p,col,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),col,x,y,z)}
function cyl(p,col,x,y,z,rt,rb,h,n=12){return mesh(p,new T.CylinderGeometry(rt,rb,h,n),col,x,y,z)}
function rock(p,col,x,y,z,w,h=w,d=w,detail=0){
 const m=mesh(p,new T.DodecahedronGeometry(1,detail),col,x,y,z);m.scale.set(w,h,d);return m
}
function rod(p,col,a,b,r){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),dir=to.clone().sub(from)
 const m=cyl(p,col,...from.lerp(to,.5).toArray(),r,r,dir.length,7)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
}
// Combine static geometry once so the scenery costs only a few draw calls.
function bake(p){
 const parts=[]
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  g.deleteAttribute('uv')
  const colors=new Float32Array(g.attributes.position.count*3)
  for(let k=0;k<colors.length;k+=3)o.material.color.toArray(colors,k)
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 })
 p.clear()
 const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82}))
 m.castShadow=m.receiveShadow=true;p.add(m);return m
}
const TAU=Math.PI*2
function pine(p,x,z,h){
 cyl(p,wood,x,h*.22,z,.043*h,.07*h,.45*h,7)
 const leaf=[0x0a7360,0x238858,0x317956,0x128076][Math.floor(rand()*4)]
 for(let i=0;i<3;i++)cyl(p,i===2?0x48a758:leaf,x,h*(.46+i*.21),z,.01,h*(.27-i*.044),h*.52,8)
}
function island(x,z,r,y){
 const p=group(land,x,y,z)
 const tier=(col,t,b,h,top)=>cyl(p,col,0,top-h/2,0,t*r,b*r,h,18)
 tier(0xe4b26f,.99,1.13,.32,.23-y)
 tier(0xab7255,.96,1,y-.17,-.14)
 tier(0x6cb337,1.01,.94,.23,-.035)
 tier(0x9dd84a,1,1.02,.095,0)
 for(let j=0;j<32;j++){
  const a=j/32*TAU,dx=Math.sin(a),dz=Math.cos(a)
  const size=.12+rand()*.37
  rock(p,j%3?0xca9168:0x946756,dx*r*.93,-y*.65,dz*r*.93,size,y*(.22+rand()*.27),size)
  if(j%3===0)rock(p,0xbde54b,dx*r*.92,-.02,dz*r*.92,.23,.14,.25)
  if(j%2)rock(p,0xc2faf3,dx*r*1.1,.035-y,dz*r*1.1,.42,.047,.38)
  if(dz<-.32&&j%2===0)pine(p,dx*r*.82,dz*r*.82,.6+rand()*1.45)
  if(dz>0&&rand()>.32){
   const aX=dx*r*.84,aZ=dz*r*.84
   rock(p,0x499c44,aX,.08,aZ,.22,.2,.21)
   for(let k=0;k<4;k++)rock(p,k%2?white:orange,aX+rand()*.28,.24,aZ+rand()*.18,.052)
  }
 }
 return p
}
const lab=island(-.35,-2.2,3.14,1.62), light=island(4.58,1,1.92,1.17), hall=island(-4.23,1.74,2.04,.92)
function bridge(a,b){
 const delta=b.position.clone().sub(a.position)
 const n=Math.ceil(delta.length()*4.7)
 function at(t,s){
 const v=a.position.clone().lerp(b.position,t)
 v.y+=.125-Math.sin(t*Math.PI)*.42
 const ang=Math.atan2(delta.x,delta.z)
 v.x+=Math.cos(ang)*s;v.z-=Math.sin(ang)*s
 return v
 }
 for(let i=0;i<=n;i++){
  const t=i/n, v=at(t,0)
  box(land,i%2?0xe09448:0xffbc64,...v.toArray(),.78,.12,.20).rotation.y=Math.atan2(delta.x,delta.z)
  for(const s of [-.36,.36]){
   const e=at(t,s)
   if(i%4===0)cyl(land,wood,e.x,e.y+.13,e.z,.055,.06,.74,7)
   if(i){const f=at((i-1)/n,s);e.y+=.42;f.y+=.42;rod(land,0x78402b,e.toArray(),f.toArray(),.029)}
  }
 }
}
bridge(group(land,-2.94,.92,1.12),group(land,-2.05,1.62,-.28))
bridge(group(land,1.7,1.62,-.86),group(land,3.55,1.17,.43))
// Terraced research lab, rooftop compute blocks and radio antenna.
const building=group(lab,0,0,-.18);building.rotation.y=-.3
for(let j=0;j<3;j++){
 const w=3.04-j*.46,h=.78*j
 box(building,white,0,h+.13,0,w+.3,.27,2.28,.11)
 box(building,ink,0,h+.49,0,w,.62,2,.065)
 for(let i=0;i<6;i++)box(building,i===j?0x85eafa:glass,(i-2.5)*w/6,h+.52,1.006,w/6-.055,.49,.03)
 for(let i=0;i<4;i++)box(building,glass,w/2,h+.52,(i-1.5)*.5,.04,.5,.43)
}
box(building,white,0,2.39,0,2.49,.23,2.25,.08)
box(building,orange,0,.88,1.18,1.48,.12,.63)
box(building,ink,0,.43,1.18,.68,.86,.2)
for(let j=0;j<4;j++)box(building,cream,0,.16-j*.04,1.42+j*.18,1.22,.14,.23)
cyl(building,ink,.89,3,-.64,.022,.04,1.1)
rock(building,red,.89,3.54,-.64,.105)
const core=group(root,-.35,4.92,-2.2)
for(let i=0;i<8;i++)box(core,[0x805af2,0x8262ff,0xff9339,0xa7a3ff][i%4],(i%2-.5)*.51,((i>>1)%2-.5)*.51,((i>>2)-.5)*.51,.49,.49,.49,.064)
core.rotation.z=.24
for(let i=0;i<4;i++)pine(lab,i<2?-2.12:1.98,i%2-.32,i%2?1.25:1.9)
for(let i=0;i<6;i++)cyl(lab,0xffe2a5,-.04+i*.12,.013,1.32+i*.27,.29,.29,.035,9)
// Reading light and keeper's cottage
for(let i=0;i<5;i++)cyl(light,i%2?red:white,0,.32+.59*i,0,.68-.056*(i+1),.68-.056*i,.6,16)
cyl(light,ink,0,2.99,0,.69,.65,.16,20)
cyl(light,orange,0,3.4,0,.45,.45,.69)
for(let i=0;i<10;i++){
 const a=i*TAU/10
 cyl(light,ink,.46*Math.sin(a),3.4,.46*Math.cos(a),.026,.026,.72,6)
}
cyl(light,red,0,3.96,0,.06,.72,.52,16)
cyl(light,ink,0,4.28,0,.03,.04,.28)
rock(light,orange,0,4.44,0,.1)
for(let i=0;i<3;i++)box(light,ink,0,.37+i*.97,.65-i*.096,.24,.41,.09,.035)
pine(light,-1.1,.1,1.4);pine(light,1.16,-.42,1.54)
const beam=mesh(root,new T.ConeGeometry(.65,4.2,20,1,true),white,0,0,0)
beam.material=new T.MeshBasicMaterial({color:0xffe889,transparent:true,opacity:.2,depthWrite:false})
const glow=new T.PointLight(0xffa641,0,4)
glow.position.set(4.58,4.6,1.9)
root.add(glow)
const labLamp=new T.PointLight(0x80fdff,0,4)
labLamp.position.set(0,3.2,-.5)
root.add(labLamp)
const beacon=group(root,4.58,4.58,1);beacon.add(beam);beam.position.set(0,0,2.13);beam.rotation.x=-Math.PI/2
// Arcade with a giant joystick
const arcade=group(hall,0,0,-.18);arcade.rotation.y=.48
box(arcade,0xfd8732,0,.87,0,2.28,1.74,1.72,.15)
box(arcade,0xffcb47,0,1.74,0,2.49,.32,1.95,.12)
box(arcade,ink,0,.78,.856,1.72,1.45,.1,.06)
for(let i=-1;i<=1;i++)box(arcade,glass,i*.52,.79,.923,.45,1.25,.025)
for(let i=-4;i<=4;i++)box(arcade,i%2?white:0xff5846,i*.245,1.4,1.16,.25,.19,.72,.045).rotation.x=.27
cyl(arcade,ink,0,1.98,0,.42,.51,.22)
cyl(arcade,white,0,2.35,0,.103,.103,.75)
rock(arcade,red,0,2.82,0,.46,.46,.46,2)
for(const j of [-1,1]){pine(hall,j*1.39,0,1.52);cyl(arcade,red,j*.85,1.95,.42,.19,.19,.13)}
// Pier and sailboat
for(let i=0;i<9;i++)box(land,0xdd8c42,.85,.37,1+i*.28,1.03,.12,.26)
for(let i=0;i<3;i++)for(const x of [.39,1.32])cyl(land,wood,x,.23,1+i*1.13,.078,.09,.68)
const boat=group(root,-1.05,0,3.86)
box(boat,red,0,.26,0,1.94,.4,.71,.19)
box(boat,white,0,.43,0,1.88,.16,.72,.075)
cyl(boat,wood,0,1.43,0,.027,.038,2.14)
function sail(pts,col){
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 mesh(boat,new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false}),col,0,0,0)
}
sail([[.075,.75],[.075,2.38],[.88,.75]],white)
sail([[-.065,.74],[-.065,2.12],[-.83,.74]],0xffbf35)
box(boat,red,.21,2.46,0,.48,.23,.043)
boat.rotation.y=-.36
for(let i=0;i<21;i++){
 const a=TAU*i/21,x=Math.sin(a)*(6.5+rand()),z=Math.cos(a)*5
 const r=.09+rand()*.27
 rock(land,i%2?0x63858c:0x829e96,x,.08,z,r*1.21,r,r)
}
for(let i=0;i<176;i++){
 let x=rand()*18-9,z=rand()*14-7
 if(x*x/76+z*z/45<1)box(water,i%3?0x81e4e8:0xe7ffff,x,0,z,.09+rand()*.66,.027,.055)
}
const sea=cyl(root,0x4ececf,0,-.09,0,9,9,.135,72)
sea.scale.z=.78
sea.material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{night:{value:0}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform float night;void main(){float r=length(v.xz)/9.;gl_FragColor=vec4(mix(vec3(.19,.77,.81),vec3(.08,.32,.44),night),1.-smoothstep(.5,1.,r));}'})
sea.castShadow=false
const wet=bake(water);wet.castShadow=false
bake(land);bake(boat);bake(core)
// The plane banks along a circular route. Its nose points along local +X.
const plane=group(root),body=group(plane)
rock(body,red,0,0,0,1,.32,.32,2)
box(body,orange,.09,-.02,0,.57,.13,2.87,.065)
box(body,orange,-.79,.075,0,.38,.085,1.08,.04)
box(body,red,-.81,.24,0,.29,.46,.11,.05).rotation.z=.32
rock(body,ink,.085,.25,0,.37,.23,.215,2)
rock(body,0x87defc,.185,.29,0,.24,.18,.19,2)
for(const j of [-1,1]){
 box(body,white,.09,-.018,1.12*j,.58,.135,.15)
 box(body,white,-.81,.26,j*.058,.24,.075,.012)
}
cyl(body,white,.83,0,0,.24,.27,.17,16).rotation.z=-Math.PI/2
rock(body,ink,.99,0,0,.136)
bake(body)
const prop=box(plane,ink,.965,0,0,.055,1.12,.085,.025)
const trail=Array.from({length:17},()=>rock(root,white,0,0,0,.07))
const cloud=[]
for(const [x,y,z,s] of [[-6.2,4.6,-4,.75],[5,5.5,-4,.71],[6.8,.72,4,.43],[-6.75,.45,4.7,.45]]){
 const p=group(root,x,y,z)
 for(const [u,v,r] of [[-1,0,.59],[0,.29,.93],[.82,.06,.67],[1.34,-.09,.42]])rock(p,0xffffff,u,v,0,r,r*.83,r*.82,1)
 p.scale.setScalar(s);bake(p).castShadow=false;cloud.push([p,x])
}
const pins=[...host.querySelectorAll('.pin')]
const positions=[[-.35,5.7,-2.2],[4.58,5.76,1],[-4.23,4.28,1.74]].map(v=>new T.Vector3(...v))
const stops=[-2.61,1.31,-1.29]
let time=0,angle=1.1,target=1.1,station=-1,tx=0,ty=0,night=0
let dirty=true,previous=0,visible=true,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches
host.prepend(renderer.domElement)
host.classList.add('ready')
function resize(){
 dirty=true
 const w=host.clientWidth,h=host.clientHeight
 renderer.setSize(w,h)
 const width=Math.max(16.1,12.1*w/h)
 camera.left=-width/2;camera.right=width/2;camera.top=width*h/w/2;camera.bottom=-camera.top
 camera.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(host)
resize()
const motion=document.querySelector('#motion')
function updateMotion(){motion.setAttribute('aria-pressed',String(paused));motion.title=paused?'Play animation':'Pause animation';motion.setAttribute('aria-label',motion.title)}
motion.onclick=()=>{paused=!paused;dirty=true;updateMotion();window.dispatchEvent(new CustomEvent('motionchange',{detail:paused}))}
updateMotion()
document.querySelector('#theme').onclick=e=>{
 dirty=true;night=1-night;glow.intensity=night*6;labLamp.intensity=night*5;document.body.classList.toggle('dusk',!!night)
 e.currentTarget.setAttribute('aria-pressed',String(!!night))
 sky.intensity=night?1.15:1.96;sun.intensity=night?1.18:2.38
 sun.color.setHex(night?0xafa6ff:0xfff0d2);sky.color.setHex(night?0x889dff:0xfffaff)
 sea.material.uniforms.night.value=night
}
function go(i){
 dirty=true;station=(i+3)%3
 const next=stops[station]
 target=angle+Math.atan2(Math.sin(next-angle),Math.cos(next-angle))
 if(paused)angle=target
 pins.forEach((p,n)=>p.classList.toggle('selected',n===station))
 const dest=document.querySelector('#destination')
 dest.textContent=pins[station].textContent+' ↗';dest.href=pins[station].getAttribute('href')
}
document.querySelector('#prev').onclick=()=>go(station<0?2:station-1)
document.querySelector('#next').onclick=()=>go(station+1)
document.querySelector('#destination').onclick=e=>{if(station<0){e.preventDefault();go(0)}}
pins.forEach((p,n)=>{p.onfocus=()=>go(n);p.onclick=()=>go(n)})
// Pick the landmark under the pointer using simple invisible hit volumes.
const targets=[[-.35,2.8,-2.2,4.4,4.5,3.9],[4.58,2.53,1,3,5.1,2.8],[-4.23,1.9,1.74,3.4,3.6,2.9]].map(([x,y,z,w,h,d])=>{
 const hit=box(root,ink,x,y,z,w,h,d)
 hit.visible=false
 return hit
})
const ray=new T.Raycaster()
function pick(e){
 const r=host.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
 return targets.indexOf(ray.intersectObjects(targets,false)[0]?.object)
}
renderer.domElement.onclick=e=>{
 const i=pick(e)
 if(i>=0)pins[i].click()
}
renderer.domElement.onpointermove=e=>{renderer.domElement.style.cursor=pick(e)<0?'':'pointer'}
host.onpointermove=e=>{const r=host.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*.26;ty=((e.clientY-r.top)/r.height-.5)*.09}
host.onpointerleave=()=>{tx=ty=0}
document.addEventListener('keydown',e=>{
 if(!visible||document.querySelector("dialog[open]")||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea,select'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(station<0?e.key==='ArrowLeft'?2:0:station+(e.key==='ArrowLeft'?-1:1))}
})
function path(a){return [6.64*Math.sin(a),3.35-.72*Math.cos(a),5.82*Math.cos(a)]}

new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(host)
function draw(now){
 requestAnimationFrame(draw)
 if(!visible||now-previous<24||paused&&!dirty)return
 dirty=false
 const dt=Math.min(.055,(now-previous)/1000);previous=now
 if(!paused)time+=dt
 if(station<0&&!paused)target-=dt*.235
 angle+=(target-angle)*(1-Math.exp(-dt*3))
 root.rotation.y=paused?0:T.MathUtils.lerp(root.rotation.y,tx,.065)
 root.rotation.x=paused?0:T.MathUtils.lerp(root.rotation.x,ty,.065)
 camera.position.set(0,13.9,22);camera.lookAt(0,1.9,0)
 core.rotation.y=time*.86;core.position.y=4.92+Math.sin(time*2)*.13
 boat.position.y=Math.sin(time*2)*.075;boat.rotation.x=Math.sin(time*1.3)*.08
 beacon.rotation.y=time*.88;beam.visible=!!night
 cloud.forEach(([p,x],i)=>p.position.x=x+Math.sin(i+time*.35)*.46)
 water.position.x=Math.sin(time*.7)*.26
 plane.position.set(...path(angle))
 plane.rotation.order='YXZ';plane.rotation.y=angle+(target>angle&&station>=0?0:Math.PI);plane.rotation.z=.12*Math.cos(angle*2);plane.rotation.x=.31
 prop.rotation.x=time*19
 trail.forEach((o,i)=>{o.position.set(...path(angle+.22+i*.081));o.scale.setScalar(.077-i*.003);o.visible=station<0})
 renderer.render(scene,camera)
 pins.forEach((p,i)=>{
  const v=positions[i].clone().applyMatrix4(root.matrixWorld).project(camera)
  p.style.left=(v.x+1)*50+'%';p.style.top=(1-v.y)*50+'%'
 })
}
requestAnimationFrame(draw)
