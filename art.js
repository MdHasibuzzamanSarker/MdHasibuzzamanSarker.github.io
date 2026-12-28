const nav=document.querySelector('nav'),menu=document.querySelector('.menu')
function toggle(open){
 nav.classList.toggle('show',open)
 menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('show'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function highlight(){
 const links=[...nav.children]
 let current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.35).pop()
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)current=links.at(-1)
 links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',highlight)
highlight()

const {sin,cos,PI,random}=Math, tau=2*PI
const canvas=document.querySelector('#knot'),ctx=canvas.getContext('2d')
canvas.width=canvas.height=1400
ctx.translate(700,700)
const stars=Array.from({length:1450},()=>[random()*1380-690,random()*1380-690,random()**4])
// Sample a trefoil tube in a moving orthonormal frame.
const points=[]
for(let i=0;i<460;i++){
 const t=tau*i/460
 const x=sin(t)+2*sin(2*t),y=cos(t)-2*cos(2*t),z=-1.18*sin(3*t)
 const dx=cos(t)+4*cos(2*t),dy=-sin(t)+4*sin(2*t),dz=-3.54*cos(3*t)
 const l=Math.hypot(dx,dy),len=Math.hypot(l,dz)
 for(let j=0;j<110;j++){
  const u=tau*j/110+t*3
  const a=cos(u),b=sin(u),r=.87+.055*cos(6*u+4*t)
  const nx=(-dy*a-dx*dz*b/len)/l,ny=(dx*a-dy*dz*b/len)/l,nz=l*b/len
  points.push([x+r*nx,y+r*ny,z+r*nz,nx,ny,nz,j%11===0])
 }
}
function draw(t){
 ctx.clearRect(-700,-700,1400,1400)
 ctx.globalCompositeOperation='lighter'
 ctx.fillStyle='#6db4ff'
 for(const [x,y,v] of stars){
  ctx.globalAlpha=Math.max(0,1-Math.hypot(x,y)/690)*v
  ctx.fillRect(x,y,1+v*3,1+v*3)
 }
 const angle=.42+.21*sin(t),c=cos(angle),s=sin(angle),tilt=.31*cos(t*.82),p=cos(tilt),q=sin(tilt)
 for(const [x,y,z,nx,ny,nz,line] of points){
  const X=x*p+z*q,Z=z*p-x*q,N=nz*p-nx*q
  const size=148+Z*5
  const shine=Math.max(0,.42*nx-.62*ny+.6*N)
  const d=2.55+Z*.52+shine+(line?1:0)
  ctx.globalAlpha=Math.min(1,(.52+.17*Z)*(line?1.45:1)*(N<0?.54:1))
  ctx.fillStyle=shine>.81?'#7edcff':shine>.5?'#328aff':line?'#469aff':'#174fff'
  ctx.fillRect((X*c-y*s)*size,(X*s+y*c)*size,d,d)
 }
}
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0,frame
const control=document.querySelector('#motion')
function tick(now){
 if(now-last>40){
  if(canvas.getBoundingClientRect().bottom>0){time+=Math.min(80,now-last)*.00039;draw(time)}
  last=now
 }
 frame=requestAnimationFrame(tick)
}
function update(){
 cancelAnimationFrame(frame)
 control.setAttribute('aria-label',playing?'Pause animation':'Play animation')
 control.firstChild.src='icons/'+(playing?'pause':'play')+'.svg'
 if(playing)frame=requestAnimationFrame(tick)
}
control.onclick=()=>{playing=!playing;update()}
draw(0);update()

document.querySelectorAll('.cards canvas').forEach((el,i)=>{
 el.width=800;el.height=440
 const g=el.getContext('2d'),h=[214,265,29][i]
 const color=(v,a=1)=>'hsla('+h+',98%,'+v+'%,'+a+')'
 const bg=g.createRadialGradient(400,220,15,400,220,460)
 bg.addColorStop(0,color(29));bg.addColorStop(1,color(6))
 g.fillStyle=bg;g.fillRect(0,0,800,440)
 g.fillStyle=color(82,.25)
 for(let x=0;x<800;x+=26)for(let y=0;y<440;y+=26)g.fillRect(x,y,2,2)
 g.translate(400,220)
 function polygon(path,fill){
  g.beginPath();path.forEach(([x,y])=>g.lineTo(x,y));g.closePath()
  g.fillStyle=fill;g.fill();g.strokeStyle=color(85,.8);g.stroke()
 }
 if(i===0){
  g.scale(.86,.86);g.translate(0,26)
  for(let z=0;z<6;z++)for(let x=0;x<6;x++)for(let y=0;y<6;y++){
   if(random()<.07)continue
   g.save();g.translate((x-y)*28,(x+y)*14-z*31-59)
   const v=25+random()*40
   polygon([[0,0],[25,-13],[25,14],[0,27]],color(v))
   polygon([[0,0],[-25,-13],[-25,14],[0,27]],color(v-14))
   polygon([[0,0],[-25,-13],[0,-26],[25,-13]],color(v+20))
   g.restore()
  }
 }else if(i===1){
  for(let k=1;k>=-1;k--){
   g.save();g.translate(0,k*72);g.scale(1,.53);g.rotate(PI/4)
   g.shadowColor=color(64);g.shadowBlur=35
   g.beginPath();g.roundRect(-137,-137,274,274,24)
   g.fillStyle=color(48-k*15,.69);g.fill()
   g.lineWidth=4;g.strokeStyle=color(88);g.stroke()
   g.fillStyle=color(94)
   for(let j=0;j<3;j++){g.fillRect(-88,-61+j*55,20,20);g.fillRect(-49,-58+j*55,135,13)}
   g.restore()
  }
 }else{
  g.shadowColor=color(60);g.shadowBlur=23
  for(let j=0;j<40;j++){
   g.beginPath()
   for(let x=-400;x<400;x+=2)g.lineTo(x,(36+65*cos(x*.022))*sin(x*.035+j*.05)+j-20)
   g.strokeStyle=color(65,.35);g.stroke()
  }
  polygon([[32,-164],[-103,22],[-18,22],[-49,164],[102,-36],[17,-36]],color(86))
 }
})

