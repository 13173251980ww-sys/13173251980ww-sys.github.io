import {initLive} from './live.js'
import {artwork} from './plans.js'

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const root=$('#stage'),portrait=$('#character'),views=all('.sheet'),nav=all('nav button'),mark=$('#navmark')
const clip=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),ease=x=>(x=clip(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t,cos=Math.cos,sin=Math.sin
const data=[
 ['帧同步格斗','GAME','Lockstep Duel','Unity   /   KCP   /   ASP.NET Core','和好友来一场 1 对 1 格斗。出拳、闪避、发射火球，靠输入预测和回滚，让两台手机上的对局保持同步。',[['客户端代码','game_vs'],['后端代码','game_vs_backend']]],
 ['八骏观闻途','AI','Offer DigitalElf','Live2D   /   LangGraph   /   Vue','上传简历，和数字面试官做一次模拟面试。用语音或文字作答，再从报告里回看追问和逐题反馈。',[['项目代码','offer-digitalelf']]],
 ['长记忆养成','GAME  +  AI','Long-term Memory','Unity   /   C#','如果下一次见面，角色还记得上次聊到哪儿，养成游戏会有什么不同？这是我对角色长期记忆的探索。',[['项目代码','game_cultivation']]],
 ['丧尸围城','GAME','Siege Defense','Unity   /   NavMesh   /   C#','一边操控角色战斗，一边布置和升级炮塔。在一波波丧尸进攻中守住核心建筑。',[['项目代码','SSWC']]]
]
let page=0,prev=0,arrival=-10,project=0,lastWork=-2,shown=0,tap=-8,phrase=0,now=0,px=0,py=0,tx=0,ty=0,expanded=false,spin=false,exStart=-3,exFrom=0,angle=-.42,tilt=.29,drag=null,sound=false,scale=1,mobile=false,init=0,firstFrame=-1,rotX=0,rotY=0,quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
const modes=['INTRODUCTION','SELECTED WORKS','INTERACTIVE LAB','ABOUT ME']
let art=artwork(),puppet,machine
const phrases=['你好。一起看看 Amadeus 的作品吧。','点开实验室，试试把辉光钟拆开。','你觉得，记忆可以保存多久？']
const workList=$('.workList')
data.forEach(([title,type],i)=>{
 let b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small><strong>'+title+'</strong><span>'+type+'</span><svg><use href="#arr"/></svg>';b.onclick=()=>pick(i);workList.append(b)
})
function place(){
 mobile=innerWidth/innerHeight<1.09
 root.classList.toggle('mobile',mobile)
 let h=mobile?clip(780*innerHeight/innerWidth,1270,1860):1080
 let w=mobile?780:clip(1080*innerWidth/innerHeight,1600,2230)
 scale=Math.min(innerWidth/w,innerHeight/h)
 root.style.setProperty('--mobileH',h+'px');root.style.width=w+'px';root.style.height=h+'px';root.style.setProperty('--scale',scale)
 root.style.setProperty('--ratio',w/1920);root.style.setProperty('--rh',h/1630)
 root.classList.toggle('compact',!mobile&&w<1800)
 root.classList.toggle('short',mobile&&h<1460)
 if(views[0])layoutMark(1)
}
function layoutMark(k){
 const a=nav[prev],b=nav[page]
 mark.style.width=mix(a.offsetWidth,b.offsetWidth,k)+'px'
 mark.style.transform='translateX('+mix(a.offsetLeft,b.offsetLeft,k)+'px)'
}
window.addEventListener('resize',place)
function populate(i){
 shown=i
 const [name,category,title,tech,copy,links]=data[i]
 $('#sketch').style.backgroundPosition=(i%2*100)+'% '+(i>=2?100:0)+'%'
 $('#fig').textContent='FIG. 0'+(i+1)
 $('#workTitle').textContent=title
 $('#tech').textContent=tech
 $('#description p').textContent=copy
 $('#repos').innerHTML=links.map(([label,repo])=>'<a href="https://github.com/13173251980ww-sys/'+repo+'" target="_blank" rel="noopener">'+label+'<svg><use href="#ext"/></svg></a>').join('')
}
function pick(i,force=false){
 if(i===project&&!force)return
 project=i;lastWork=force||quiet?-5:now
 all('.workList button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 if(force||quiet)populate(i)
}
function go(i){
 if(i===page||i<0||i>3)return
 prev=page;page=i;arrival=quiet?now-2:now
 tap=-8;drag=null
 nav.forEach((b,j)=>b.setAttribute('aria-current',i===j))
 $('#no').textContent='0'+(page+1)
 $('#chapter').textContent=modes[page]
 $('#scroll span').textContent=page===3?'回到首页':'向下滚动'
 $('#scroll').setAttribute('aria-label',page===3?'回到首页':'向下滚动')
 $('#next').setAttribute('aria-label',page===3?'回到首页':'下一页')
 $('#touch').disabled=i!==0
 portrait.style.pointerEvents='none'
 views.forEach((v,j)=>v.inert=j!==page)
 if(i===2&&!machine)loadClock()
 if(i===1)pick(0,true)
}
let loadingClock=false
async function loadClock(){
 if(loadingClock||machine)return
 loadingClock=true
 try{
  const {clock}=await import("./nixie.js")
  machine=clock($("#three"))
 }catch{

    $('#turn').hidden=true;$('#turn').style.display='none'
    $('.clockCaption').textContent='静态预览'
    $('.labCopy p').textContent='当前环境不支持 3D，可切换查看组装图与拆解图。'
    $('#machine').style.pointerEvents='none'
    let lastState
    machine={draw:(t,a,b,k)=>{const state=k>.5?'open.webp':'whole.webp';if(state!==lastState){$('#three').style.background='center / contain no-repeat url('+state+')';lastState=state}}}
 }finally{loadingClock=false}
}
function greet(){
 if(page||now-tap<.4)return
 tap=now
 $('#hello span').textContent=phrases[phrase++%phrases.length]
}
function expansion(){return mix(exFrom,Number(expanded),ease((now-exStart)/1.15))}
function explode(){
 exFrom=expansion();exStart=quiet?now-2:now;expanded=!expanded
 $('#explode span').textContent=expanded?'重新组装':'拆解模型'
 $('#explode').setAttribute('aria-pressed',expanded)
}
function rotation(){
 spin=!spin;$('#turn').textContent=spin?'暂停旋转':'自动旋转'
 $('#turn').setAttribute('aria-pressed',spin)
}
let player;
function audioToggle(){
 sound=!sound;$('#sound').setAttribute('aria-pressed',sound)
 $('#sound').title=sound?'关闭声音':'开启声音'
 $('#sound').setAttribute('aria-label',$('#sound').title)
 {
   player??=new Audio('theme.mp3');player.loop=true;player.volume=.55
   if(sound)player.play().catch(()=>{sound=false;$('#sound').setAttribute('aria-pressed',false)})
   else player.pause()
 }
}
function selectNext(){go((page+1)%4)}
$('#sound').onclick=audioToggle
$('#explode').onclick=explode;$('#turn').onclick=rotation
$('#touch').onclick=greet
$('#next').onclick=selectNext;$('#scroll').onclick=selectNext
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 const actions={ArrowDown:()=>go(page+1),PageDown:()=>go(page+1),ArrowUp:()=>go(page-1),PageUp:()=>go(page-1),Home:()=>go(0),End:()=>go(3),Escape:()=>go(0)}
 if(actions[e.key]){actions[e.key]();e.preventDefault()}
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
  let dir=e.key==='ArrowRight'?1:-1
  if(page===1)pick((project+dir+4)%4)
  else if(page===2)angle+=dir*.3
  else go(page+dir)
 }
})
let scrollTime=-2,swipe=null
window.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)<16||now-scrollTime<.94)return
 scrollTime=now;go(page+Math.sign(e.deltaY))
},{passive:true})
window.addEventListener('pointerdown',e=>{
 if(e.target===$('#three')&&page===2){
   drag=[e.clientX,e.clientY,angle,tilt];e.target.setPointerCapture(e.pointerId)
   if(spin)rotation()
 }else if(e.pointerType==='touch')swipe=[e.clientX,e.clientY]
})
window.addEventListener('pointerup',e=>{
 if(swipe&&!drag&&Math.abs(e.clientY-swipe[1])>50&&Math.abs(e.clientX-swipe[0])<90)go(page+Math.sign(swipe[1]-e.clientY))
 drag=swipe=null
})
window.addEventListener('pointercancel',()=>{drag=swipe=null})
function point(x,y){tx=clip((x-.65)*2.2,-1,1);ty=clip((y-.32)*2.4,-1,1)}
function dragTo(dx,dy){if(!drag)return;angle=drag[2]+dx*.0058;tilt=clip(drag[3]+dy*.004,-.08,.94)}
window.addEventListener('pointermove',e=>{
 
 point(e.clientX/innerWidth,e.clientY/innerHeight)
 if(drag)dragTo((e.clientX-drag[0])/scale,(e.clientY-drag[1])/scale)
})
document.documentElement.onpointerleave=()=>{tx=ty=0}

function render(t){
 let dt=clip(t-now,0,.15);now=t
 let blend=1-Math.exp(-dt*5.6)
 px+=((quiet?0:tx)-px)*blend;py+=((quiet?0:ty)-py)*blend
 let step=t-arrival,k=ease(step/.93),reveal=quiet?1:ease(t/.83),incoming=ease((step-.26)/.62)
 layoutMark(k)
 if(t<1.8&&!quiet){
   const fadeIn=(n,v)=>{n.style.opacity=v;n.style.translate='0 '+(1-v)*16+'px'}
   all('.homeCopy > *').forEach((n,j)=>fadeIn(n,ease((t-.065*j)/.74)))
   $('.tag').style.opacity=ease((t-.64)/.85)
 }else{
   all('.homeCopy > *,.tag').forEach(n=>{n.style.opacity=1;n.style.translate='none'})
 }
 $('#next i').style.transform='scaleX('+mix(prev+1,page+1,k)+')'
 let dir=page>prev?1:-1
 views.forEach((v,i)=>{
  const current=i===page
  v.hidden=!current&&(i!==prev||step>.48)
  if(v.hidden)return
  const a=current?incoming:1-ease(step/.4)
  v.style.opacity=a*reveal
  v.style.transform='translateY('+((1-a)*(current?1:-1)*dir*48+(1-reveal)*20)+'px)'
 })
 const isPortrait=i=>i===0||i===3
 let presence=page===prev?1:isPortrait(page)?(isPortrait(prev)?1:ease((step-.21)/.74)):(isPortrait(prev)?1-ease(step/.59):0)
 let about=mix(+(prev===3),+(page===3),k)
 $('#signature').style.opacity=1-presence;portrait.style.display=presence>.001?'block':'none'
 portrait.style.opacity=presence*(.42+.58*reveal)
 portrait.style.transform=mobile?'translateY('+(-42*about)+'px) scale('+(1+about*.04)+')':'translate('+(90*(1-presence)+about*46)+'px,'+(12*(1-reveal)+about*71)+'px) scale('+(1+about*.22+(1-reveal)*.056)+')'
 $('#touch').style.pointerEvents=page===0?'auto':'none'
 if(presence>.001&&puppet)puppet.play(quiet?0:t,px,py,t-tap,quiet?1:ease((t-.44)/.29))
 art(quiet?0:t,presence,px,py)
 const dialog=$('#hello'),age=t-tap,show=ease((age-.12)/.34)*ease((2.92-age)/.41)
 dialog.style.opacity=show;dialog.style.transform='translateY('+((1-show)*14)+'px)'
 let since=t-lastWork
 if(shown!==project&&since>=.21)populate(project)
 const vis=since<.21?1-ease(since/.21):ease((since-.21)/.44)
 for(let node of [$('.drawing'),$('#description')]){
  node.style.opacity=vis
  node.style.transform='translate(-50%,'+(1-vis)*(since<.21?-16:19)+'px)'
 }
 if(machine&&(!views[2].hidden)){
  if(spin)angle+=dt*.45
  machine.draw(t,angle+(drag||quiet||spin?0:.067*sin(t*1.25)),tilt,expansion(),false)
 }
 all('#sound i').forEach((el,i)=>el.style.transform='scaleY('+(sound&&!quiet?.45+Math.abs(sin(i*1.33+t*5))*.92:1)+')')
}
async function start(){
 nav[0].setAttribute('aria-current',true);pick(0,true);place()
 portrait.classList.add('poster')
 initLive($('#live'),$('#paper')).then(x=>{
   puppet=x
   portrait.classList.remove('poster')
 }).catch(e=>{
   console.warn('Live2D unavailable',e.message)
   $('#paper').hidden=true
   $('#live').hidden=true
 })
 document.fonts.ready.then(place)
 render(0)
 window.appReady=true
 root.classList.add('ready');{let started=performance.now();let frame=ts=>{if(ts-firstFrame>1000/60-.7){render((ts-started)*.001);firstFrame=ts}requestAnimationFrame(frame)};requestAnimationFrame(frame)}
}
start()
