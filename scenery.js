// The same procedural landscape is available on devices without a GPU adapter.
const art = document.createElement('canvas')
art.width=2400; art.height=600
let seed=73
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const g=art.getContext('2d')
g.scale(2,2)
function gradient(y,end,...colors){
 const grad=g.createLinearGradient(0,y,0,end)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
 return grad
}
function poly(c,...v){
 g.beginPath()
 for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function line(c,w,...v){
 g.beginPath()
 for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1])
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function hill(points,c,end,rough,tree){
 const h=[]
 for(let k=2;k<points.length;k+=2){
  let [a,b,x,y]=points.slice(k-2,k+2)
  for(let j=a;j<x;j++){
   const t=(j-a)/(x-a)
   h[j]=b+(y-b)*t+rough*(Math.sin(j*.045)+.6*Math.sin(j*.12)+.4*Math.cos(j*.29)+rnd()*.8)
  }
 }
 g.beginPath();g.moveTo(points[0],320);h.forEach((y,x)=>g.lineTo(x,y))
 g.lineTo(1200,320);g.closePath()
 g.fillStyle=gradient(Math.min(...h.filter(Boolean)),310,c,end);g.fill()
 g.save();g.clip()
 for(let i=0;i<700;i++){
  const x=Math.floor(rnd()*1200),y=h[x]
  if(!y)continue
  const length=20+rnd()*125
  poly(rnd()<.44?'#ffffff08':'#183c8307',x,y,x+length*.62,y+length,x+12*rnd(),y+3)
 }
 g.restore()
 if(tree)h.forEach((y,x)=>{
  if(rnd()>.43)return
  const s=(.4+rnd()**2*2.4)*tree
  for(let k=0;k<3;k++)poly(c,x,y-s+k*s*.23,x-s*.23,y-s*.56+k*s*.36,x+s*.2,y-s*.56+k*s*.36)
 })
}
function tower(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 poly('#467cd3',-18,0,-15,-26,5,-27,7,1)
 poly('#24539e',5,-27,16,-23,20,3,6,2)
 poly('#3569b9',-19,-25,-19,-29,6,-30,17,-26,17,-23,6,-26)
 for(let i=0;i<6;i++)poly('#487dd0',-19+i*4.4,-29,-19+i*4.4,-33,-16+i*4.4,-33,-16+i*4.4,-29)
 for(let i=0;i<3;i++)g.fillRect(6+i*4,-33+i*1.27,3,5)
 poly('#3261ad',-11,-31,-11,-39,6,-39,10,-37,10,-29)
 poly('#1b4e9b',-16,-37,-8,-41,-4,-45,3,-45,9,-40,15,-37)
 line('#719ee2',1,-15,-37,-1,-39,14,-37)
 for(let i=0;i<3;i++){
  g.fillStyle='#173f82'; g.fillRect(-12+i*6,-20,3.2,6)
 }
 g.fillRect(10,-18,3,6)
 g.restore()
}
function wall(p,scale){
 for(let i=0;i<p.length-1;i++){
  const [a,b,z]=p[i], [x,y,r]=p[i+1]
  const n=Math.ceil(Math.hypot(x-a,y-b)/((r+z)*2.8))
  const at=t=>[a+(x-a)*t,b+(y-b)*t,z+(r-z)*t]
  poly('#406ebe',a,b-z*3,x,y-r*3,x,y+11*r,a,b+11*z)
  line('#285bb2',1,a,b+z*3,x,y+r*3)
  line('#b0d8ff',Math.max(1,(r+z)*1.5),a,b+z,x,y+r)
  for(let j=0;j<n;j++){
   const [u,v,m]=at(j/n),[k,l,q]=at((j+.54)/n)
   for(let d of [-3,4])poly(d<0?'#3463ad':'#4077c9',u,v+d*m,k,l+d*q,k,l+(d-3)*q,u,v+(d-3)*m)
  }
 }
 for(let [x,y,z,t] of p)if(t)tower(x,y+z*4,z)
}
function paint(){
 g.fillStyle=gradient(0,263,'#c1defd','#edf7ff','#fffefa');g.fillRect(0,0,1200,300)
 let sun=g.createRadialGradient(866,100,15,866,100,155)
 sun.addColorStop(0,'#fffbe9');sun.addColorStop(1,'#fffbeb00')
 g.fillStyle=sun;g.fillRect(600,0,600,300)
 g.fillStyle='#fffdf3';g.beginPath();g.arc(866,102,36,0,7);g.fill()
 for(let i=0;i<35;i++){
  let x=430+rnd()*800,y=rnd()*120,w=rnd()*115
  poly('#ffffff42',x,y,x+w*.61,y-1-rnd()*3,x+w,y)
 }
 hill([0,230,430,210,557,155,605,165,682,120,728,137,812,99,907,159,993,117,1050,134,1201,52],'#a9cdf4','#fff',4)
 hill([0,275,446,223,560,161,636,184,714,150,758,163,832,133,886,161,975,123,1099,150,1201,115],'#85b5ec','#f0faff',4)
 hill([0,290,490,245,644,176,712,201,784,168,858,192,978,136,1044,148,1170,98,1201,112],'#70a3e4','#d5edff',3,1.1)
 wall([[730,205,.18],[805,173,.21,1],[829,178,.24],[871,180,.3],[913,166,.3,1],[945,158,.35],[983,135,.4,1],[1050,168,.45]],1)
 hill([0,300,420,251,500,226,550,222,651,248,778,201,853,215,989,158,1066,113,1124,140,1201,113],'#497fce','#bedfff',2,1.8)
 wall([[778,212,.26],[823,214,.33],[870,206,.39,1],[902,191,.46],[953,182,.5],[983,162,.57,1],[1021,153,.62],[1071,116,.84,1],[1110,125,.91],[1152,157,1]],1)
 hill([0,302,567,283,715,241,783,260,841,229,921,247,1034,198,1113,155,1201,183],'#3269bd','#84bafa',3,2.6)
 wall([[701,264,.36],[798,255,.56],[840,230,.69,1],[922,240,.81],[966,228,.9],[1003,211,1,1],[1055,195,1.12],[1113,153,1.31,1],[1160,169,1.45],[1200,182,1.6]],1)
 hill([0,340,750,322,884,273,949,289,1037,257,1091,241,1138,224,1201,193],'#214e9a','#4279c6',2.5,4)
 wall([[884,300,1],[945,281,1.12],[997,272,1.35,1],[1044,265,1.46],[1085,256,1.67],[1142,219,1.95,1],[1201,207,2]],1)
 for(const [x,y,s] of [[729,62,.82],[757,74,.62],[698,86,.49],[797,45,.42],[773,56,.35]]){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.23)
  g.beginPath();g.moveTo(-12,-4);g.quadraticCurveTo(-5,-4,0,0);g.quadraticCurveTo(4,-6,13,-6);g.quadraticCurveTo(4,-4,0,3);g.quadraticCurveTo(-3,0,-12,-4);g.fillStyle='#4477b2';g.fill();g.restore()
 }
}
paint()
const still=art.toDataURL()
let device,pipe,tex,uni,group,format
async function setup(){
 if(!navigator.gpu)return
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'low-power'})
 if(!adapter)return
 device=await adapter.requestDevice()
 format=navigator.gpu.getPreferredCanvasFormat()
 tex=device.createTexture({size:[art.width,art.height],format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
 device.queue.copyExternalImageToTexture({source:art},{texture:tex},[art.width,art.height])
 const shader=device.createShaderModule({code:`
 @group(0) @binding(0) var scene: texture_2d<f32>;
 @group(0) @binding(1) var smp: sampler;
 @group(0) @binding(2) var<uniform> data:vec4f;
 struct V { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
 @vertex fn vert(@builtin(vertex_index) id:u32)->V{
  let p=vec2f(f32((id<<1u)&2u),f32(id&2u));
  return V(vec4f(p*2.-1.,0.,1.),vec2f(p.x,1.-p.y));
 }
 @fragment fn frag(v:V)->@location(0) vec4f{
  let p=v.uv;
  let t=data.x;
  let uv=vec2f(p.x+(1.-p.y)*sin(t*.4)*.002,p.y);
  let c=textureSample(scene,smp,uv).rgb;
  let fog=.14*exp(-pow(abs((p.y-.62+.032*sin(p.x*19.+t*.4))/.115),2.))*smoothstep(.0,.45,1.-p.x);
  let noise=fract(52.982*fract(dot(v.pos.xy,vec2f(.06711056,.00583715))));
  let glow=.06*(.5+data.y)*exp(-length((uv-vec2f(.72,.34))*vec2f(16.,4.)));
  return vec4f(mix(c,vec3f(.95,.98,1.),fog)+glow+(noise-.5)*.019,1.);
 }`})
 pipe=await device.createRenderPipelineAsync({layout:'auto',vertex:{module:shader,entryPoint:'vert'},fragment:{module:shader,entryPoint:'frag',targets:[{format}]},primitive:{topology:'triangle-list'}})
 uni=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
 group=device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:tex.createView()},{binding:1,resource:device.createSampler({magFilter:'linear',minFilter:'linear'})},{binding:2,resource:{buffer:uni}}]})
 device.lost.then(()=>{pipe=null;document.querySelectorAll('.land canvas').forEach(c=>c.remove())})
}
const ready=setup().catch(()=>{pipe=null})
export async function landscape(el,percent){
 if(!el)return
 el.style.backgroundImage='url('+still+')'
 await ready
 if(!pipe||!el.isConnected)return
 const c=document.createElement('canvas');c.width=1920;c.height=480
 const ctx=c.getContext('webgpu')
 if(!ctx)return
 ctx.configure({device,format,alphaMode:'opaque'})
 el.append(c)
 function draw(){
  if(!el.isConnected||!pipe)return
  device.queue.writeBuffer(uni,0,new Float32Array([performance.now()/1000,percent,0,0]))
  const out=device.createCommandEncoder(),pass=out.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]})
  pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.draw(3);pass.end()
  device.queue.submit([out.finish()])
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&performance.now()-start<15000)setTimeout(()=>requestAnimationFrame(draw),92)
 }
 const start=performance.now();draw()
}

// Render the current question position and feedback in a single GPU pass.
let meter, meterData, meterGroup
export async function progress(el,fraction,state){
 await ready
 if(!pipe||!el?.isConnected)return
 try{
  if(!meter){
   const module=device.createShaderModule({code:`
    @group(0) @binding(0) var<uniform> value:vec4f;
    @vertex fn vertex(@builtin(vertex_index) id:u32)->@builtin(position) vec4f{
     let p=vec2f(f32((id<<1u)&2u),f32(id&2u));
     return vec4f(p*2.-1.,0.,1.);
    }
    @fragment fn pixel(@builtin(position) p:vec4f)->@location(0) vec4f{
     let x=p.x/value.z;
     let f=max(value.x,.001);
     var ink=vec3f(.13,.36,.92);
     if(value.y==1.){ink=vec3f(.04,.57,.43);}
     if(value.y==2.){ink=vec3f(.85,.29,.32);}
     let fill=ink+vec3f(.1,.15,.06)*x/f;
     return vec4f(mix(fill,vec3f(.925,.945,.969),smoothstep(f-.0006,f+.0006,x)),1.);
    }`})
   meter=device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vertex'},fragment:{module,entryPoint:'pixel',targets:[{format}]}})
   meterData=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
   meterGroup=device.createBindGroup({layout:meter.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:meterData}}]})
  }
  const c=document.createElement('canvas')
  c.width=1440;c.height=12
  const ctx=c.getContext('webgpu')
  if(!ctx)return
  ctx.configure({device,format,alphaMode:'opaque'})
  device.queue.writeBuffer(meterData,0,new Float32Array([fraction,state,c.width,0]))
  const enc=device.createCommandEncoder()
  const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]})
  pass.setPipeline(meter);pass.setBindGroup(0,meterGroup);pass.draw(3);pass.end()
  device.queue.submit([enc.finish()])
  el.append(c)
 }catch{ /* The semantic progress bar remains visible if the device is lost. */ }
}
