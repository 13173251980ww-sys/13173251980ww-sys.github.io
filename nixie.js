import * as T from './three.js'
import {RoundedBoxGeometry} from './rounded.js'
import {RoomEnvironment} from './room.js'
const pi=Math.PI,tau=pi*2
export function clock(canvas){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1100/830,.04,120),render=new T.WebGLRenderer({canvas,alpha:true,preserveDrawingBuffer:true,antialias:true})
 render.setSize(1375,1038,false)
 let env=new T.PMREMGenerator(render),room=new RoomEnvironment()
 scene.environment=env.fromScene(room,.028).texture;scene.environmentIntensity=.78
 room.dispose();env.dispose()
 const key=new T.DirectionalLight(0xfff2df,2.4),fill=new T.DirectionalLight(0xffdbc1,1.1)
 key.position.set(5,8,7);fill.position.set(-5,4,-2)
 scene.add(key,fill,new T.HemisphereLight(0xfdecdb,0x976044,.46))
 const mat=(color,metalness=.2,roughness=.38,params={})=>new T.MeshStandardMaterial({color,metalness,roughness,...params})
 const brass=mat(0xa57647,.8,.24),brass2=mat(0xe6b985,.84,.22),dark=mat(0x282522,.64,.24),rust=mat(0x754535,.65,.28),black=mat(0x100e0b,.21,.37),board=mat(0x213735,.31,.49),cream=mat(0xbca383,.85,.33),lit=new T.MeshBasicMaterial({color:0xff953a}),red=mat(0x83180f,.38,.2)
 const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 const obj=(parent,geo,material,x=0,y=0,z=0)=>{let m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m}
 const box=(parent,material,w,h,d,x,y,z,r=0)=>obj(parent,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),material,x,y,z)
 const cyl=(parent,material,r,h,x,y,z,n=36)=>obj(parent,new T.CylinderGeometry(r,r,h,n),material,x,y,z)
 const ring=(parent,material,r,s,y,x=0,z=0)=>{let o=obj(parent,new T.TorusGeometry(r,s,8,56),material,x,y,z);o.rotation.x=pi/2;return o}
 const ball=(parent,material,r,x,y,z)=>obj(parent,new T.SphereGeometry(r,18,12),material,x,y,z)
 function paint(w,h,fn){
  let tmp=document.createElement('canvas');tmp.width=w;tmp.height=h
  let c=tmp.getContext('2d')
  fn(c,w,h)
  let tex=new T.CanvasTexture(tmp);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 let seed=1721;const rnd=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return(seed>>>0)/4294967296}
 const walnut=paint(1024,384,(c,w,h)=>{
  c.fillStyle='#633622';c.fillRect(0,0,w,h)
  for(let i=0;i<3300;i++){
    let y=rnd()*(h+40)-20,t=rnd()*.22+.07
    c.beginPath();c.strokeStyle=rnd()<.45?'rgba(39,12,5,'+t+')':'rgba(190,113,75,'+t+')'
    c.lineWidth=rnd()*1.36+.22
    let v=rnd()*5
    for(let j=0;j<=100;j++){let x=j*w/100;c.lineTo(x,y+5*Math.sin(.006*x+y*.02)+12*Math.cos(.009*x+y*.049)+Math.sin(x*.011+v)*1.1+rnd()*1.1)}
    c.stroke()
  }
 })
 const wood=mat(0xffffff,.09,.41,{map:walnut,bumpMap:walnut,bumpScale:.006})
 const main=group(scene),plinth=group(main),pcb=group(main),lid=group(main),cathodes=group(main),covers=group(main),rods=group(main)
 const label=paint(960,192,(c,w,h)=>{
   c.fillStyle='#c5a676';c.fillRect(0,0,w,h);c.strokeStyle='#6c4f37';c.lineWidth=4;c.strokeRect(15,15,w-30,h-30)
   c.fillStyle='#291a13';c.font='bold 75px Georgia';c.textAlign='center';c.fillText('A M A D E U S',480,103)
   c.font='32px Mono';c.fillText('N I X I E    /    0 1',480,157)
 })
 box(plinth,dark,8.47,.20,2.63,0,-1.70,0,.095)
 box(plinth,brass,8.58,.08,2.72,0,-1.60,0,.035)
 box(plinth,wood,8.61,.92,2.76,0,-1.14,0,.114)
 box(plinth,brass2,8.56,.05,2.73,0,-.781,0,.025)
 box(plinth,brass,2.87,.58,.09,0,-1.18,1.395,.043)
 obj(plinth,new T.PlaneGeometry(2.76,.51),mat(0xffffff,.48,.5,{map:label}),0,-1.18,1.442)
 for(let x of [-1.22,1.22])bolt(plinth,x,-1.18,1.45,true,.049)
 for(const x of [-3.72,3.72])for(const z of [-.94,.94]){
   cyl(plinth,black,.23,.15,x,-1.87,z);cyl(plinth,brass,.255,.09,x,-1.79,z)
 }
 for(let x of [-3.55,-3.07,-2.59,2.59,3.07,3.55]){
   cyl(plinth,brass,.139,.07,x,-1.19,1.40).rotation.x=pi/2
   if(x===3.55){ball(plinth,red,.113,x,-1.19,1.441);ball(plinth,lit,.06,x,-1.19,1.51)}
   else{cyl(plinth,dark,.114,.13,x,-1.19,1.48).rotation.x=pi/2;cyl(plinth,brass2,.087,.015,x,-1.19,1.547).rotation.x=pi/2}
 }
 for(let side of [-1,1]){
  box(plinth,brass, .046,.68,1.92,4.31*side,-1.172,0,.025)
  box(plinth,dark, .05,.60,1.82,4.326*side,-1.172,0,.021)
  for(let k=-5;k<=5;k++)box(plinth,black,.05,.33,.07,4.35*side,-1.172,k*.134,.012)
  for(let z of [-.8,.8])cyl(plinth,brass2,.057,.06,4.35*side,-1.172,z).rotation.z=pi/2
 }
 for(let k=-17;k<=17;k++)box(plinth,black,.097,.39,.027,k*.155,-1.16,-1.38,.01)
 box(pcb,board,8.20,.08,2.38,0,-.65,0,.025)
 for(let side of [-1,1]){
  for(let j=0;j<9;j++)box(pcb,brass,.008+7.95-j*.11,.008,.014,0,-.608,side*(.728+j*.041))
  for(let i=-4;i<=4;i++){
   let x=i*.81
   box(pcb,black,.42,.1,.26,x,-.545,side*.82,.03)
   for(let n=0;n<6;n++)box(pcb,cream,.028,.025,.36,x+(n-2.5)*.06,-.575,side*.82)
   cyl(pcb,rust,.097,.31,x+.305,-.519,side*.82)
   cyl(pcb,cream,.088,.015,x+.305,-.364,side*.82)
  }
 }
 box(lid,dark,8.52,.24,2.67,0,-.498,0,.10)
 box(lid,brass,8.33,.064,2.53,0,-.37,0,.035)
 box(lid,black,8.24,.06,2.44,0,-.33,0,.029)
 for(let x of [-3.91,3.91])for(let z of [-1.03,1.03]){
   bolt(lid,x,-.297,z,false,.078)
   cyl(rods,brass,.055,1.42,x,-.90,z)
   cyl(pcb,brass2,.117,.22,x,-.59,z,6)
 }
 function bolt(g,x,y,z,front,r){
   let h=group(g,x,y,z);if(front)h.rotation.x=pi/2
   cyl(h,brass2,r,.038,0,.02,0,20)
   box(h,dark,r*1.37,.008,r*.23,0,.04,0).rotation.y=rnd()*3
 }
 const mesh=paint(256,512,(c,w,h)=>{
  c.lineWidth=2.5;c.strokeStyle='#d99766'
  for(let i=-1;i<13;i++)for(let j=-1;j<20;j++){
    let x=i*24,y=(j+.5*(i&1))*27.7
    c.beginPath();for(let k=0;k<=6;k++)c.lineTo(x+16*Math.cos(k*pi/3),y+16*Math.sin(k*pi/3));c.stroke()
  }
 })
 const grid=new T.MeshBasicMaterial({map:mesh,transparent:true,opacity:.24,depthWrite:false})
 const glass=mat(0xc1ad94,.27,.105,{transparent:true,opacity:.245,envMapIntensity:1.95,depthWrite:false})
 const shade=paint(512,512,(c,w,h)=>{
   const g=c.createRadialGradient(256,256,0,256,256,252);g.addColorStop(0,'#2b160ce0');g.addColorStop(.45,'#38241b9f');g.addColorStop(.8,'#3d281721');g.addColorStop(1,'#49362500');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const shadow=obj(main,new T.PlaneGeometry(12.7,5.7),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.67}),.1,-1.968,.01);shadow.rotation.x=-pi/2
 const sheen=paint(256,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(let [p,a] of [[0,0],[.1,.54],[.4,.18],[.82,.33],[1,0]])g.addColorStop(p,'rgba(255,250,238,'+a+')')
   c.fillStyle=g;c.fillRect(15,0,21,512);c.fillRect(44,0,6,512);c.fillRect(224,0,9,512)
 })
 const gleam=new T.MeshBasicMaterial({map:sheen,transparent:true,opacity:.93,depthWrite:false})
 const numbers=Array.from({length:10},(_,i)=>paint(256,464,(c,w,h)=>{
   c.textAlign='center';c.textBaseline='middle';c.translate(128,242);c.scale(1,1.35)
   c.font='325px "Segoe UI Light","Segoe UI",Arial';c.fillStyle='#ff4a00';c.shadowColor='#ff3300'
   for(let blur of [60,29,15,7]){c.shadowBlur=blur;c.fillText(i,0,-12)}
   c.fillStyle='#ffefad';c.fillText(i,0,-12)
 }))
 const glassShape=[[0,-.03],[.46,-.03],[.498,.01],[.518,.1],[.52,.27],[.52,1.87],[.516,1.95],[.50,2.02],[.465,2.10],[.407,2.167],[.33,2.211],[.22,2.24],[.11,2.255],[.072,2.275],[.035,2.36],[0,2.385]].map(p=>new T.Vector2(...p))
 const bulbGeo=new T.LatheGeometry(glassShape,60)
 const sprites=[]
 const at=[-3.29,-2.08,-.602,.602,2.08,3.29]
 at.forEach((x,i)=>{
  let g=group(lid,x,-.3,0),inner=group(cathodes,x,0,0),cover=group(covers,x,0,0)
  cyl(g,brass,.593,.07,0,.042,0);cyl(g,black,.57,.219,0,.17,0);cyl(g,brass2,.556,.062,0,.292,0);cyl(g,black,.481,.014,0,.327,0);ring(g,brass,.448,.016,.34);for(let n=0;n<10;n++){cyl(g,brass,.045,.021,.347*Math.cos(n*tau/10),.335,.347*Math.sin(n*tau/10),12);cyl(g,black,.026,.023,.347*Math.cos(n*tau/10),.337,.347*Math.sin(n*tau/10),12)}
  ring(g,rust,.528,.026,.178);ring(g,brass,.537,.017,.113)
  for(let n=0;n<10;n++)cyl(inner,brass2,.021,.41,.347*Math.cos(n*tau/10),-.13,.347*Math.sin(n*tau/10),8)
  cyl(inner,black,.442,.06,0,.085,0)
  for(let a of [-1,1]){cyl(inner,cream,.028,1.92,a*.365,1.07,0,12);cyl(inner,brass,.063,.091,a*.365,1.99,0,12)}
  cyl(inner,dark,.384,1.808,0,1.04,-.085)
  cyl(inner,brass,.433,.04,0,1.958,0);cyl(inner,dark,.33,.026,0,1.981,0);ring(inner,rust,.205,.013,2);ring(inner,brass,.11,.008,2)
  for(let y of [.15,.27,1.84,1.99])ring(inner,brass,.425,.02,y)
  const meter=obj(inner,new T.CylinderGeometry(.421,.421,1.58,48,1,true,-1.25,2.5),grid,0,1.055,-.02)
  let light=new T.MeshBasicMaterial({map:numbers[i],transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false})
  const digit=obj(inner,new T.CylinderGeometry(.435,.435,1.63,48,1,true,-1.075,2.15),light,0,1.05,0)
  digit.renderOrder=2;meter.renderOrder=1;sprites.push(light)
  obj(cover,bulbGeo,glass).renderOrder=3
  obj(cover,new T.CylinderGeometry(.523,.523,1.978,36,1,true,-1.24,2.45),gleam,0,1.025,0).renderOrder=4
  ring(cover,cream,.50,.009,.15)
  ring(cover,cream,.517,.007,1.954)
  ball(cover,cream,.029,0,2.352,0)
 })
 for(let x of [-1.338,1.338]){
   cyl(lid,brass,.103,.15,x,-.22,.38)
   cyl(cathodes,dark,.034,1.8,x,.716,.38)
   for(let y of [.71,1.33]){ball(cathodes,lit,.077,x,y,.39);ball(covers,glass,.105,x,y,.39)}
 }
 function draw(t,angle,tilt,k,film){
  let time=film?new Date(2026,11,22,21,36,Math.floor(t)+7):new Date()
  const digits=[time.getHours(),time.getMinutes(),time.getSeconds()].map(n=>String(n).padStart(2,'0')).join('')
  sprites.forEach((m,i)=>{m.map=numbers[+digits[i]]})
  const rise=-.08-1.04*k
  const s=Math.abs(Math.sin(angle)),c=Math.abs(Math.cos(angle)),sa=Math.sin(tilt),ca=Math.cos(tilt)
  let z=17.46+k*8.8
  // Keep the lid, feet, and glass tips inside the drawing sheet, even edge-on.
  for(const [w,d,h] of [[4.38,1.4,-1.95-1.48*k],[4.38,1.4,-.3+.35*k],[3.86,.54,2.39+3.48*k]]){
    for(const side of [-1,1]){
      const depth=(w*s+d*c)*side,y=h+rise
      const fy=y*ca-depth*sa,forward=depth*ca+y*sa
      z=Math.max(z,Math.abs(fy)/(.239*(fy<0?.835:.859))+forward)
    }
  }
  camera.position.set(0,Math.sin(tilt)*z,Math.cos(tilt)*z);camera.lookAt(0,.01,0)
  main.rotation.y=angle;main.position.y=rise
  plinth.position.y=-1.48*k
  shadow.position.y=-1.968-1.49*k
  pcb.position.y=-.39*k;lid.position.y=.35*k;rods.position.y=-.93*k
  cathodes.position.y=1.104*k
  covers.position.y=3.48*k
  render.render(scene,camera)
 }
 return {draw}
}

