(() => {
'use strict';
const canvas=document.getElementById('tree'), ctx=canvas.getContext('2d',{alpha:true});
if(!ctx)return;
const scene=canvas.parentElement, pause=document.getElementById('pause'), TAU=Math.PI*2;
const mobile=matchMedia('(max-width: 600px)').matches, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=20261224;const rand=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
let pts=[], snow=[], sparks=[];
let angle=.3, target=.3, paused=reduced, drag=false, downX=0, lastX=0, frame=0, last=0, viewW=0,viewH=0, dpr=1, centerX=0, base=0, scale=1;
const foliage=['#123c28','#195037','#1b6743','#25774e','#39875c','#4a9266','#185438'];
function radius(y){let k=y/3.2;return (1-k)*1.14*(.78+.22*Math.cos(k*TAU*5.6));}
function add(x,y,z,type,c,s,extra=0){pts.push({x,y,z,type,c,s,extra,xx:0,zz:0,py:0,px:0,sc:0});}
for(let i=0;i<(mobile?2600:4400);i++){
 let y=rand()*3.22, a=rand()*TAU, rr=radius(y)*(.24+.85*Math.sqrt(rand())), lean=(rand()-.5)*.11;
 let r=rr*(.86+.22*Math.cos(a*10+y*12));add(Math.cos(a)*r,y+lean,Math.sin(a)*r,'leaf',foliage[Math.floor(rand()*foliage.length)],.75+rand()*2.2,a);
}
for(let i=0;i<205;i++){const y=.05+rand()*3.17,a=rand()*TAU,r=radius(y)*(.82+rand()*.19);add(Math.cos(a)*r,y,Math.sin(a)*r,'light',i%5===0?'#fff7d2':'#f8c76a',1.1+rand()*1.55,rand()*TAU);}
const baubles=['#e13c43','#a82529','#edb74e','#d3a045','#f4e0b0'];for(let i=0;i<49;i++){let y=.15+rand()*2.86,a=rand()*TAU,r=radius(y)*1.02;add(Math.cos(a)*r,y,Math.sin(a)*r,'ball',baubles[i%baubles.length],3.3+rand()*2.9);}
for(let i=0;i<360;i++){let y=.12+i/359*2.92,a=i/359*TAU*5.05,r=radius(y)*1.07;add(Math.cos(a)*r,y,Math.sin(a)*r,'garland','#d3a65b',.65+rand()*.6);}
for(let i=0;i<65;i++)snow.push({x:rand(),y:rand(),r:.7+rand()*1.45,v:.012+rand()*.04,o:.2+rand()*.5});
for(let i=0;i<42;i++)sparks.push({x:rand(),y:rand()*.86,r:.45+rand()*.9,p:rand()*TAU});
function resize(){let rect=canvas.getBoundingClientRect();viewW=rect.width;viewH=rect.height;dpr=Math.min(devicePixelRatio||1, mobile?1.65:2);canvas.width=Math.round(viewW*dpr);canvas.height=Math.round(viewH*dpr);centerX=viewW/2;base=viewH*.866;scale=Math.min(viewW/2.88,viewH/4.42);draw(performance.now());}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,TAU);ctx.fill();}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function star(x,y,r,t){glow(x,y,r*3,'#f6ca6c55');ctx.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.43:r;let xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();let g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#fff5c7');g.addColorStop(.55,'#f8d168');g.addColorStop(1,'#b78239');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#fff1bc';ctx.lineWidth=.9;ctx.stroke();}
function draw(t){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,viewW,viewH);
 let motion=paused?0:t;
 glow(centerX,base-scale*1.7,scale*2.07,'#c2b05e12');
 for(let p of sparks){let opacity=.08+.32*(.5+.5*Math.sin(motion*.001+p.p));circle(p.x*viewW,p.y*viewH,p.r,'rgba(251,228,171,'+opacity+')');}
 ctx.fillStyle='#e9ce8b13';ctx.beginPath();ctx.ellipse(centerX,base+scale*.10,scale*1.19,scale*.15,0,0,TAU);ctx.fill();
 glow(centerX,base+scale*.09,scale*.91,'#b5a46b14');
 const trunkW=scale*.18;let tr=ctx.createLinearGradient(centerX-trunkW,0,centerX+trunkW,0);tr.addColorStop(0,'#50372a');tr.addColorStop(.5,'#8c6342');tr.addColorStop(1,'#372b21');ctx.fillStyle=tr;ctx.fillRect(centerX-trunkW/2,base-scale*.04,trunkW,scale*.27);
 const sin=Math.sin(angle),cos=Math.cos(angle);
 for(let p of pts){p.xx=p.x*cos+p.z*sin;p.zz=p.z*cos-p.x*sin;p.sc=scale*5.8/(5.8-p.zz);p.px=centerX+p.xx*p.sc;p.py=base-p.y*p.sc-p.zz*p.sc*.07;}
 pts.sort((a,b)=>a.zz-b.zz);
 for(let p of pts){
  let x=p.px,y=p.py,s=p.s*p.sc/98;
  if(p.type==='leaf'){ctx.strokeStyle=p.c;ctx.lineWidth=Math.max(.7,s*.65);ctx.beginPath();ctx.moveTo(x-s*1.25,y-s*.5);ctx.lineTo(x+s*1.5,y+s*.7);ctx.stroke();circle(x,y,Math.max(.7,s*.55),p.c);}
  else if(p.type==='light'){let pulse=.65+.35*Math.sin(motion*.002+p.extra);ctx.globalAlpha=pulse;glow(x,y,s*4.8,p.c+'55');circle(x,y,s,p.c);ctx.globalAlpha=1;}
  else if(p.type==='garland'){circle(x,y,s,p.c);}
  else {ctx.fillStyle='#6a4d27';ctx.fillRect(x-s*.24,y-s*1.21,s*.48,s*.39);let g=ctx.createRadialGradient(x-s*.35,y-s*.4,s*.1,x,y,s*1.1);g.addColorStop(0,'#fff1c5');g.addColorStop(.23,p.c);g.addColorStop(1,'#421b1b');circle(x,y,s,g);circle(x-s*.27,y-s*.3,s*.16,'#fff7d6a0');}
 }
 star(centerX,base-scale*3.32,scale*.205,t);
 for(let p of snow){let yy=(p.y+motion*.00005*p.v)%1;let xx=(p.x+Math.sin(motion*.0003+p.y*20)*.023)*viewW;circle(xx,yy*viewH,p.r,'rgba(236,247,242,'+p.o+')');}
}
function loop(t){frame=requestAnimationFrame(loop);if(t-last<33)return;last=t;if(!paused&&!drag)target+=.007;angle+=(target-angle)*.095;if(!paused||drag||Math.abs(target-angle)>.001)draw(t);}
canvas.addEventListener('pointerdown',e=>{drag=true;downX=lastX=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch{};});
canvas.addEventListener('pointermove',e=>{if(drag){target+=(e.clientX-lastX)*.013;lastX=e.clientX;draw(performance.now());}else if(e.pointerType==='mouse'){target+=(e.movementX||0)*.008;}});
const release=()=>{drag=false;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();target+=e.key==='ArrowLeft'?-.35:.35;}});
function syncPause(){pause.setAttribute('aria-label',paused?'Reanudar animación':'Pausar animación');pause.title=paused?'Reanudar animación':'Pausar animación';pause.innerHTML=paused?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';}
pause.addEventListener('click',()=>{paused=!paused;syncPause();draw(performance.now());});
new ResizeObserver(resize).observe(canvas);resize();syncPause();scene.classList.add('ready');frame=requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);}else{cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);}});
})();
