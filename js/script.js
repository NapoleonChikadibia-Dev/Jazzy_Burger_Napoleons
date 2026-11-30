
import { boot, PRODUCTS, cardHTML, byId } from './store.js';
boot('home');

/* =========================================================
   1. HOME MENU: burgers from js/data.js
   ========================================================= */
const grid=document.getElementById('grid');
const home=PRODUCTS.filter(p=>p.cat==='burger').concat(PRODUCTS.filter(p=>['double-down','big-five','suya-solo','solo-beef','premium-solo'].includes(p.id)));
const tabCat={all:()=>true,beef:p=>/beef|suya/i.test(p.name),chicken:p=>/chicken/i.test(p.name),special:p=>p.cat==='combo'||p.cat==='sharing'};
function drawGrid(){ grid.innerHTML=home.map(cardHTML).join(''); if(window.ScrollTrigger) requestAnimationFrame(()=>ScrollTrigger.refresh()); }
drawGrid(); document.addEventListener('city',drawGrid);
document.querySelectorAll('.tabs button').forEach(t=>t.addEventListener('click',()=>{
  document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===t));
  grid.querySelectorAll('.card').forEach(c=>c.style.display=tabCat[t.dataset.cat](byId(c.dataset.id))?'':'none');
}));
document.addEventListener('added',e=>{ setMood('wink',1300); speak('Correct choice! '+byId(e.detail).name+' dey come.'); });
grid.addEventListener('click',e=>{ if(e.target.closest('.heart')) setMood('hearts',1200); });

/* =========================================================
   2. JAZZY: image-swap "living" chef (hero + mini host)
   ========================================================= */
const POSES=['rest','left','right','up','down','upleft','upright','downleft','downright','grin','half','hearts','angry','wink','bite'];
const img={}; POSES.forEach(p=>{ const i=new Image(); i.src=`img/chef/${p}.webp`; img[p]=i; });
const chef=document.getElementById('chef'), mini=document.getElementById('mini');
const ctxs=[[chef,chef.getContext('2d')],[mini,mini.getContext('2d')]];
const bubble=document.getElementById('bubble'), say=document.getElementById('say'), host=document.getElementById('host');
let gaze='rest', mood=null, moodUntil=0, blinking=false, drawn='', lastMove=performance.now();
let burgerGone=false;           // true once the burger has left the plate
const drawRect={x:0,y:0,w:0,h:0}; // where the hero frame is drawn (css px, inside #chef)

function sizeCanvas(c){ const r=c.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); c.width=Math.round(r.width*d); c.height=Math.round(r.height*d); }
function paint(c,ctx,name,hero){
  const im=img[name]; if(!im||!im.complete||!im.naturalWidth) return false;
  ctx.clearRect(0,0,c.width,c.height);
  const s=hero? Math.min(c.width/im.width,c.height/im.height) : Math.max(c.width/im.width,c.height/im.height)*1.02;
  const w=im.width*s, h=im.height*s, x=(c.width-w)/2+(hero?0:c.width*.03), y=c.height-h;
  ctx.drawImage(im,x,y,w,h);
  if(hero){ const d=c.width/c.getBoundingClientRect().width; Object.assign(drawRect,{x:x/d,y:y/d,w:w/d,h:h/d}); }
  if(burgerGone && name!=='bite'){
    // lift the burger + steam off the plate, then patch the plate surface
    ctx.save(); ctx.globalCompositeOperation='destination-out';
    ctx.fillRect(x+w*.60,y,w*.34,h*.175);
    ctx.beginPath(); ctx.ellipse(x+w*.782,y+h*.25,w*.097,h*.125,0,0,Math.PI*2); ctx.fill();
    ctx.fillRect(x+w*.69,y+h*.12,w*.185,h*.25);
    ctx.restore();
    const g=ctx.createLinearGradient(0,y+h*.33,0,y+h*.43); g.addColorStop(0,'#f4f4f2'); g.addColorStop(1,'#cfcfcc');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x+w*.782,y+h*.383,w*.128,h*.046,0,0,Math.PI*2); ctx.fill();
    const g2=ctx.createRadialGradient(x+w*.782,y+h*.39,2,x+w*.782,y+h*.39,w*.1); g2.addColorStop(0,'#c9c8c4'); g2.addColorStop(1,'#b3b1ac');
    ctx.fillStyle=g2; ctx.beginPath(); ctx.ellipse(x+w*.782,y+h*.39,w*.094,h*.029,0,0,Math.PI*2); ctx.fill();
  }
  return true;
}
function setMood(p,ms){ mood=p; moodUntil=performance.now()+ms; }
let quietT; function speak(t){ say.classList.remove('quiet'); clearTimeout(quietT); quietT=setTimeout(()=>say.classList.add('quiet'),4500);
  [bubble,say].forEach(b=>{ if(!t||b.textContent===t) return; b.textContent=t; b.classList.add('pop'); setTimeout(()=>b.classList.remove('pop'),230); }); }
window.setMood=setMood; window.speak=speak;

const DIRS=['right','downright','down','downleft','left','upleft','up','upright'];
addEventListener('pointermove',e=>{
  lastMove=performance.now();
  const c=host.classList.contains('on')?mini:chef, r=c.getBoundingClientRect();
  const fx=r.left+r.width*.47, fy=r.top+r.height*.24, dx=e.clientX-fx, dy=e.clientY-fy;
  gaze=Math.hypot(dx,dy)<r.width*.1?'rest':DIRS[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
},{passive:true});
(function blink(){ setTimeout(()=>{ if(!mood){ blinking=true; drawn=''; setTimeout(()=>{blinking=false;drawn='';},120); } blink(); },2200+Math.random()*3600); })();
let pokes=[];
function poke(){ const n=performance.now(); pokes=pokes.filter(t=>n-t<1800); pokes.push(n);
  if(pokes.length>=4){ setMood('angry',1600); speak('Ehn! Easy na! I no be drum.'); pokes=[]; }
  else { setMood('bite',1000); speak('Mmm... this one sweet die!'); } }
chef.addEventListener('click',poke); mini.addEventListener('click',poke);
const hov=(sel,p,ms,t)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener('pointerenter',()=>{ setMood(p,ms); if(t) speak(t); }));
hov('.js-grin','grin',1200,'Ooh, you don hungry! Make we go.'); hov('.js-wink','wink',1300,'App dey faster. Try am!');
document.addEventListener('pointerover',e=>{ const c=e.target.closest&&e.target.closest('.card'); if(c&&!c.contains(e.relatedTarget)){ setMood('hearts',1200); }});

function chefFrame(){
  const now=performance.now();
  if(mood&&now>moodUntil) mood=null;
  if(!mood&&now-lastMove>8000){ setMood(Math.random()<.5?'wink':'grin',1400); lastMove=now; }
  const p=mood||(blinking?'half':gaze);
  const key=p+(burgerGone?'-g':'');
  if(key!==drawn){ if(paint(chef,ctxs[0][1],p,true)&&paint(mini,ctxs[1][1],p,false)) drawn=key; }
}
function resizeChef(){ sizeCanvas(chef); sizeCanvas(mini); drawn=''; }
addEventListener('resize',resizeChef);

/* =========================================================
   4. SCROLL STORY
   S = where the burger is in each section. fall = 0 on the plate, 1 landed.
   ========================================================= */
// Each section reports a 0 to 1 progress; the burger's pose is computed from all of them every frame,
// so scrolling up or down always gives the same result (no leftover exploded layers).
gsap.registerPlugin(ScrollTrigger);
const P={fall:0,out:0,del:0,app:0,foot:0};
const track=(key,trigger,start,end)=>ScrollTrigger.create({trigger,start,end,onUpdate:s=>P[key]=s.progress,onRefresh:s=>P[key]=s.progress});
track('fall','.inside','top bottom','top 10%');
track('out','.menu','top 95%','top 35%');
track('del','.delivery','top bottom','center center');
track('app','.app','top bottom','center center');
track('foot','.foot','top 85%','top 30%');
const clamp=x=>Math.min(1,Math.max(0,x)), lerp=(a,b,t)=>a+(b-a)*t, sm=x=>x*x*(3-2*x), inQ=x=>x*x, outC=x=>1-Math.pow(1-x,3);
const S={fall:0,x:.7,y:-.1,scale:.78,boom:0,labels:0,rx:.3,ry:0,spin:0};   // smoothed (what we draw)
function targetPose(){
  const T={fall:clamp(P.fall/.62), boom:sm(clamp((P.fall-.62)/.38)), x:.7, y:-.1, scale:.78, rx:.3, ry:sm(clamp((P.fall-.62)/.38))*Math.PI*.6, spin:0};
  // leave for the menu: layers close up, burger flies off to the right
  const o=P.out; T.boom*=1-sm(clamp(o*2)); T.x=lerp(T.x,6.5,inQ(o)); T.y=lerp(T.y,1.6,inQ(o)); T.ry+=o*Math.PI*2;
  if(innerWidth<860){ T.labels=T.boom; if(P.out>0){ T.x=lerp(.7,6.5,inQ(P.out)); } return T; }   // phones: no return trip
  // spin back in for delivery
  const d=outC(P.del); if(P.del>0){ T.x=lerp(6.5,1.75,d); T.y=lerp(1.6,-.1,d); T.scale=lerp(.78,.95,d); T.ry=Math.PI*2.6+d*Math.PI*2; T.spin=d; }
  // slide across for the app section
  const a=sm(P.app); if(P.app>0){ T.x=lerp(1.75,-2.1,a); T.y=lerp(-.1,-.2,a); T.scale=lerp(.95,1.1,a); T.ry=Math.PI*4.6+a*Math.PI*1.4; T.spin=1-a; }
  // drop away into the footer
  if(P.foot>0) T.y=lerp(T.y,-5,inQ(P.foot));
  T.labels=T.boom; return T;
}
function ease(dt){ const T=targetPose(), k=1-Math.exp(-dt*7); for(const key in T) S[key]+=(T[key]-S[key])*(key==='fall'?Math.min(1,k*1.6):k); }

// host + chef dialogue per section
const hostOff=()=>{ try{ return sessionStorage.getItem('jz_host_off'); }catch{ return null; } };
if(hostOff()) host.classList.add('closed');
document.getElementById('hostX').addEventListener('click',()=>{ host.classList.add('closed'); try{ sessionStorage.setItem('jz_host_off',1); }catch{} });
document.querySelectorAll('main > section').forEach((sec,i)=>{
  ScrollTrigger.create({trigger:sec,start:'top 55%',end:'bottom 55%',onToggle:self=>{
    if(!self.isActive) return; host.classList.toggle('on',i>1);
    if(sec.dataset.pose){ setMood(sec.dataset.pose,2400); speak(sec.dataset.say); }
    else speak('Hungry? I dey here.');
  }});
});
ScrollTrigger.create({trigger:'.foot',start:'top 70%',onEnter:()=>host.classList.remove('on'),onLeaveBack:()=>host.classList.add('on')});
// Entrances: everything sits in its final place by default; an element only animates when it scrolls into view.
// (No element is ever left offset or hidden if a trigger misfires.)
const reveal=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('rise'); reveal.unobserve(e.target); } }),{rootMargin:'0px 0px -8% 0px'});
const watchReveal=()=>document.querySelectorAll('main section:not(.hero) .copy > *, .sec-head, #grid .card, .more').forEach((el,i)=>{ if(!el.dataset.rv){ el.dataset.rv=1; el.style.setProperty('--d',(i%4)*70+'ms'); reveal.observe(el); } });
watchReveal(); document.addEventListener('city',()=>setTimeout(watchReveal));
addEventListener('load',()=>ScrollTrigger.refresh());
gsap.from('.hero-copy > *',{y:40,opacity:0,stagger:.08,duration:.9,ease:'power3.out',delay:.15});

/* =========================================================
   5. LOOP: the chef and scroll maths run straight away;
   the 3D burger (Three.js, ~1.3 MB) loads in the background once the page is idle.
   ========================================================= */
const mouse={x:0,y:0}; addEventListener('pointermove',e=>{ mouse.x=e.clientX/innerWidth-.5; mouse.y=e.clientY/innerHeight-.5; },{passive:true});
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene3d=null;           // set once js/scene3d.js has loaded
function load3D(){ if(scene3d||reduceMotion||load3D.busy) return; load3D.busy=true;
  import('./scene3d.js').then(m=>{ scene3d=m.init({S,chef,drawRect,mouse}); }).catch(()=>{ /* no WebGL: the burger simply stays on the plate */ }); }
// start loading when the browser is idle, or as soon as they scroll
const whenIdle=f=>('requestIdleCallback' in window ? requestIdleCallback(f,{timeout:3000}) : setTimeout(f,1200));
if(document.readyState==='complete') whenIdle(load3D); else addEventListener('load',()=>whenIdle(load3D),{once:true});
addEventListener('scroll',load3D,{once:true,passive:true});

let fellOnce=false, last=performance.now();
// a quick cloud of crumbs right at the plate covers the moment the drawn burger becomes the 3D one
function puff(){
  if(reduceMotion) return;
  const r=chef.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
  const x=r.left+drawRect.x+drawRect.w*.782, y=r.top+drawRect.y+drawRect.h*.29, s=drawRect.w*.34;
  const el=document.createElement('div'); el.className='puff'; el.style.transform=`translate(${x}px,${y}px)`;
  let html=`<i class="cloud" style="--s:${s}px"></i><i class="cloud" style="--s:${s*.7}px;animation-delay:.06s"></i>`;
  for(let k=0;k<16;k++){ const a=Math.random()*Math.PI*2, d=s*(.35+Math.random()*.55);
    html+=`<i class="crumb ${k%3?'':'b'}" style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d*.8+20}px;--r:${Math.random()*540}deg;animation-delay:${Math.random()*.05}s"></i>`; }
  el.innerHTML=html; document.body.appendChild(el); setTimeout(()=>el.remove(),800);
}
function loop(now){
  const dt=Math.min((now-last)/1000,.05); last=now;
  ease(dt);
  // the 2D burger only leaves the plate once the 3D one is ready to take over
  const gone=!!scene3d && S.fall>.004;
  if(gone!==burgerGone){ burgerGone=gone; drawn=''; puff();
    if(gone&&!fellOnce){ fellOnce=true; setMood('angry',1700); speak('Ehn! My burger!!'); } }
  chefFrame();
  if(scene3d) scene3d.frame(now/1000,gone);
  requestAnimationFrame(loop);
}
// start as soon as the resting pose is ready; the other poses finish loading in the background
img.rest.decode().catch(()=>{}).then(()=>{ resizeChef(); requestAnimationFrame(loop); });
