export function artwork(){
 let seed=3471;const r=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const s=document.querySelector('#plans')
 const red='#983c32'
 let out='<g stroke="currentColor" fill="none">'
 function path(d,op=.35,w=1,c='currentColor',dash=''){out+='<path opacity="'+op+'" d="'+d+'" stroke-width="'+w+'" stroke="'+c+'" stroke-dasharray="'+dash+'"/>'}
 function line(x,y,u,v,...z){path('M'+x+' '+y+'L'+u+' '+v,...z)}
 function plus(x,y,a=9,c='currentColor',op=.55){line(x-a,y,x+a,y,op,1,c);line(x,y-a,x,y+a,op,1,c)}
 function ring(x,y,a,op=.25,c='currentColor',dash='',sw=1){out+='<circle cx="'+x+'" cy="'+y+'" r="'+a+'" opacity="'+op+'" stroke="'+c+'" stroke-dasharray="'+dash+'" stroke-width="'+sw+'"/>'}
 function label(x,y,str,op=.55,c='currentColor',f='Mono',size=13){out+='<text x="'+x+'" y="'+y+'" stroke="none" fill="'+c+'" font-family="'+f+'" font-size="'+size+'" opacity="'+op+'">'+str+'</text>'}
 for(let x of [95,1825]){for(let y of [135,944])plus(x,y,8,red,.76);line(x,157,x,922,.25,.6,'currentColor','2 9')}
 line(122,135,1799,135,.34,.8);line(122,944,1799,944,.34,.8)
 for(let x of [160,1760]){line(x,106,x,176,.15);line(x,916,x,970,.15)}
 for(let i=0;i<21;i++){let y=440+i*10;line(83,y,83+(i%5===0?12:5),y,.44,1)}
 line(74,540,96,540,.8,2,red)
 for(let x of [122,1786])for(let i=0;i<4;i++)line(x+i*4,128,x+5+i*4,139,.4,.9)
 out+='<g id="under">'
 for(let k=0;k<45;k++){
  let x=980+r()*872,y=r()*1080,w=r()*245+12,h=r()*270,op=.08+r()*.18;
  path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w*.42,op,.67)
  if(k%4===0){plus(x,y);line(x-22,y+h,x+w+23,y+h,.18,.5);label(x+5,y-5,'Δ '+(x/100).toFixed(3),.36,'#645043','Hand',15)}
 }
 for(const [x,y] of [[1170,891],[1669,697],[1030,242],[1570,830],[1800,422]]){
   line(x-135,y+35,x+55,y-83,.22);line(x-45,y-91,x-45,y+127,.19)
   for(let i=0;i<5;i++)line(x+i*6,y,x+22+i*6,y-32,.25,.8)
   ring(x-45,y-21,9,.34,red)
 }
 out+='</g><g id="orbit" transform="translate(1341 514)">'
 for(let j of [337,343,397,425])ring(0,0,j,j===343?.45:.26,j===343?red:'currentColor',j===397?'1 9':j===337?'66 3 1 3':'',j===397?2:.85)
 for(let i=0;i<180;i++){
   let t=i*Math.PI/90,a=347+(i%15===0?24:i%5===0?9:3)
   line(344*Math.cos(t),344*Math.sin(t),a*Math.cos(t),a*Math.sin(t),i%5?.32:.68,i%5?.85:1,i%5?'currentColor':red)
 }
 for(let i=0;i<6;i++){
   let t=(i+.12)*Math.PI/3;let x=Math.cos(t)*397,y=Math.sin(t)*397
   plus(x,y,10,red,.64);ring(x,y,6,.77,red)
 }
 path('M-435 53H458 M-46 -488V503',.32,.75,'currentColor','30 8 3 8')
 path('M-350 -188Q-100 -563 258 -310 M-414 114L282 -341',.29,1)
 out+='</g><g id="notes">'
 line(129,845,569,845,.15,.65);line(161,814,161,868,.19)
 plus(161,845,5,'currentColor',.45)
 for(let j=0;j<14;j++)line(405+j*6,839,412+j*6,851,.19,1)
 line(758,180,977,180,.28,.8)
 path('M788 161V199M897 167V264M918 174L906 186M815 186L827 174',.4,.9)
 label(834,171,'A–A',.56,red,'Hand',16)
 label(833,205,'x(t)',.55,'#6b5249','Hand',20)
 line(1125,876,811,876,.28,.6)
 path('M861 808V920 M931 843V882L977 840H1115 M918 857h74',.26)
 plus(861,876,7,red,.86)
 label(871,867,'0.01 s',.58,red,'Hand',18)
 out+='</g></g>'
 s.innerHTML=out
 let grain=document.querySelector('#grain'),g=grain.getContext('2d')
 grain.width=1920;grain.height=1080
 let data=g.createImageData(1920,1080);for(let i=0;i<data.data.length;i+=4){let v=128+127*r();data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255}g.putImageData(data,0,0)
 const dust=document.querySelector('#dust');dust.width=1920;dust.height=1080;let ctx=dust.getContext('2d')
 const flecks=Array.from({length:75},()=>[r()*1920,r()*1080,r()*6,r()*1.9+.2])
 const orbit=document.querySelector('#orbit'),under=document.querySelector('#under')
 return (t,focus,x,y)=>{
  orbit.setAttribute('transform','translate('+(1340+x*11)+' '+(518+y*8)+') rotate('+(t*.86)+')')
  orbit.setAttribute('opacity',.29+.57*focus)
  under.setAttribute('opacity',.45+.52*focus)
  ctx.clearRect(0,0,1920,1080)
  for(let [u,v,j,a] of flecks){
    ctx.fillStyle=j>3?'#a44936':'#60574c';ctx.globalAlpha=(.6+.4*Math.sin(t*.88+j))*.46
    let h=(v+10800-t*(a*6+4))%1080
    ctx.beginPath();ctx.arc(u+Math.sin(j+t*.44)*17,h,a,0,Math.PI*2);ctx.fill()
  }
 }
}
