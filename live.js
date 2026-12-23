// Original atlas, bound to a Cubism mesh with native Core evaluation.
const load=async file=>{let r=await fetch('Kurisu/'+file);if(!r.ok)throw Error(file);return file.endsWith('json')?r.json():r.arrayBuffer()}
const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
export async function initLive(canvas,paper){
 const api=window.Live2DCubismCore;
 const modelDef=await load('Kurisu.model3.json'),f=modelDef.FileReferences
 const img=new Image(); img.src='Kurisu/'+f.Textures[0];
 let [blob,mask,idle,nod]=await Promise.all([load(f.Moc),load('paper.json'),load(f.Motions.Idle[0].File),load(f.Motions.TapBody[0].File),img.decode()]);
 for(let i=0;i<100;i++){try{if(api.Version.csmGetVersion())break}catch{}await new Promise(r=>setTimeout(r,25))}
 if(api.Moc.prototype.hasMocConsistency) console.log('Model consistency',api.Moc.prototype.hasMocConsistency(blob)); const moc=api.Moc.fromArrayBuffer(blob);
 if(!moc) throw Error('MOC failed to load')
 const model=api.Model.fromMoc(moc);
 if(!model) throw Error('MOC could not initialize')
 const p=model.parameters,d=model.drawables
 window.cubismInfo={runtime:api.Version.csmGetVersion(),params:p.ids,drawables:d.ids,vertices:d.vertexCounts.reduce((a,v)=>a+v,0)}
 console.log(JSON.stringify(window.cubismInfo))
 function buildPaper(){
   paper.width=928;paper.height=1232
   const c=paper.getContext('2d')
   c.drawImage(img,0,0)
   c.globalCompositeOperation='destination-out'
   c.lineJoin='round'
   for(const path of mask){let poly=new Path2D(path);c.lineWidth=3;c.stroke(poly);c.fill(poly)}
   c.lineWidth=17;c.filter='blur(5px)';for(const path of mask){c.stroke(new Path2D(path))} c.filter='none';c.globalCompositeOperation='source-over'
 }
 buildPaper()
 canvas.width=1392;canvas.height=1848;
 const gl=canvas.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:true,premultipliedAlpha:true})
 if(!gl)throw Error('WebGL2 is disabled')
 let program=gl.createProgram()
 const shader=(flag,src)=>{let s=gl.createShader(flag);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,'layout(location=0)in vec2 pos; layout(location=1)in vec2 uv;out vec2 tex;void main(){gl_Position=vec4(pos*vec2(1.,464./616.),0.,1.);tex=vec2(uv.x,1.-uv.y);}')
 shader(gl.FRAGMENT_SHADER,'precision highp float;in vec2 tex;uniform sampler2D page;uniform float alpha;out vec4 col;void main(){col=vec4(texture(page,tex).rgb,alpha);}')
 gl.linkProgram(program);gl.useProgram(program)
 let alpha=gl.getUniformLocation(program,'alpha')
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 const parts=d.ids.map((name,i)=>{
  let vao=gl.createVertexArray();gl.bindVertexArray(vao)
  const bind=(data,loc)=>{let v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,data,loc?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);return v}
  let verts=bind(d.vertexPositions[i],0);bind(d.vertexUvs[i],1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.indices[i],gl.STATIC_DRAW)
  return{vao,verts,i}
 })
 function render(parameters={}){
   p.ids.forEach((k,i)=>p.values[i]=limit(parameters[k.slice(5)]??p.defaultValues[i],p.minimumValues[i],p.maximumValues[i]))
   model.update()
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
   parts.sort((a,b)=>(model.renderOrders||d.renderOrders)[a.i]-(model.renderOrders||d.renderOrders)[b.i])
   for(const {vao,verts,i} of parts){
    if(d.opacities[i]<=.0001)continue;
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,verts)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,d.vertexPositions[i])
    gl.uniform1f(alpha,d.opacities[i])
    gl.drawElements(gl.TRIANGLES,d.indices[i].length,gl.UNSIGNED_SHORT,0)
   }
   d.resetDynamicFlags()
 }
 const sample=(clip,t)=>{
  let params={}
  for(const curve of clip.Curves){
   let c=curve.Segments,k=3;while(k<c.length-2&&c[k]<t)k+=3
   params[curve.Id.slice(5)]=c[k-2]+(c[k+1]-c[k-2])*limit((t-c[k-3])/(c[k]-c[k-3]),0,1)
  }
  return params
 }
 function play(t,x=0,y=0,tap=-3,openness=1){
   const v=sample(idle,t%10)
   if(tap>=0&&tap<=2){
     const click=sample(nod,tap)
     for(const k in click)v[k]=k.endsWith('Open')?Math.min(click[k],v[k]):v[k]+click[k]
   }
   v.EyeLOpen*=openness;v.EyeROpen*=openness
   v.AngleX+=x*20;v.AngleY-=y*15;v.BodyAngleX+=x*4
   v.EyeBallX+=x;v.EyeBallY-=y;v.HairBack+=Math.sin(t*2.7)*.15-.18*x
   v.Coat+=x*.3;v.HairFront+=Math.sin(t*2.9-.4)*.15
   render(v)
 }
 render()
 return {render,play,model,moc}
}




