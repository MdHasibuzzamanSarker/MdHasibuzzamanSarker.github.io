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
// Rotate in screen coordinates so the knot follows the pointer at any orientation.
const view=[[1,0,0],[0,1,0],[0,0,1]]
function rotate(i,j,radians){
 const a=view[i],b=view[j],c=cos(radians),s=sin(radians)
 for(let k=0;k<3;k++){
  const v=a[k]
  a[k]=v*c-b[k]*s
  b[k]=v*s+b[k]*c
 }
}
rotate(2,0,.31)
rotate(0,1,.42)
function draw(){
 ctx.clearRect(-700,-700,1400,1400)
 ctx.globalCompositeOperation='lighter'
 ctx.fillStyle='#6db4ff'
 for(const [x,y,v] of stars){
  ctx.globalAlpha=Math.max(0,1-Math.hypot(x,y)/690)*v
  ctx.fillRect(x,y,1+v*3,1+v*3)
 }
 const [[a,b,c],[e,f,g],[h,i,j]]=view
 for(const [x,y,z,nx,ny,nz,line] of points){
  const X=a*x+b*y+c*z,Y=e*x+f*y+g*z,Z=h*x+i*y+j*z
  const N=h*nx+i*ny+j*nz
  const size=148+Z*5
  const shine=Math.max(0,.42*(a*nx+b*ny+c*nz)-.62*(e*nx+f*ny+g*nz)+.6*N)
  const d=2.55+Z*.52+shine+(line?1:0)
  ctx.globalAlpha=Math.max(0,Math.min(1,(.52+.17*Z)*(line?1.45:1)*(N<0?.54:1)))
  ctx.fillStyle=shine>.81?'#7edcff':shine>.5?'#328aff':line?'#469aff':'#174fff'
  ctx.fillRect(X*size,Y*size,d,d)
 }
}
let drag=null,time=0,last=0,released=-Infinity,dirty=true
canvas.addEventListener('pointerdown',event=>{
 if(drag || event.button!==0 || !event.isPrimary)return
 canvas.setPointerCapture(event.pointerId)
 drag={id:event.pointerId,x:event.clientX,y:event.clientY,scale:tau/canvas.clientWidth}
 canvas.classList.add('dragging')
})
canvas.addEventListener('pointermove',event=>{
 if(event.pointerId!==drag?.id)return
 rotate(2,0,(event.clientX-drag.x)*drag.scale)
 rotate(2,1,(event.clientY-drag.y)*drag.scale)
 drag.x=event.clientX
 drag.y=event.clientY
 dirty=true
})
function release(event){
 if(event.pointerId!==drag?.id)return
 drag=null
 canvas.classList.remove('dragging')
 released=performance.now()
}
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 canvas.addEventListener(type,release)
}
function tick(now){
 if(dirty || (!drag && now-last>=40)){
  const rect=canvas.getBoundingClientRect()
  if(rect.bottom>0 && rect.top<innerHeight){
   if(!drag){
    // Apply only the change in the original orbit, preserving the released pose.
    const next=time+Math.min(80,now-last)*.00039*Math.max(0,Math.min(1,(now-released)/350))
    rotate(0,1,-.42-.21*sin(time))
    rotate(2,0,.31*(cos(next*.82)-cos(time*.82)))
    rotate(0,1,.42+.21*sin(next))
    time=next
   }
   draw()
   dirty=false
  }
  last=now
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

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


const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
function updateTime(){document.querySelector('time').textContent=clock.format(new Date())}
updateTime()
setInterval(updateTime,1000)
const copy=document.querySelector('#copy')
let reset
copy.onclick=async()=>{
 const email=document.querySelector('.social a[href^=mailto]').href.slice(7)
 try{
  await navigator.clipboard.writeText(email)
  copy.textContent='Copied!'
  clearTimeout(reset)
  reset=setTimeout(()=>copy.textContent='Copy email',1800)
 }catch{
  window.prompt('Copy this address',email)
 }
}
