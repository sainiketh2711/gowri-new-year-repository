const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pages=$$('.page'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rand=(a,b)=>a+Math.random()*(b-a);
const make=(tag,cls,parent=document.body)=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e};
let cur=0,busy=false,wish=0;

// Each transition returns [incoming page, outgoing page]; d is 1 forward, -1 back
const FX=[
 d=>[[{clipPath:'circle(0% at 50% 70%)'},{clipPath:'circle(150% at 50% 70%)'}],[{transform:'none'},{transform:'scale(1.15)',filter:'brightness(.5)'}]], // bloom
 d=>[[{transform:`translateX(${d*100}%) rotateY(${-d*40}deg)`},{transform:'none'}],[{transform:'none'},{transform:`translateX(${-d*45}%) scale(.85)`,opacity:.2}]], // turn
 d=>[[{transform:`scale(${d>0?.55:1.5})`,opacity:0,filter:'blur(10px)'},{transform:'none',opacity:1,filter:'blur(0px)'}],[{transform:'none',opacity:1},{transform:`scale(${d>0?1.6:.6})`,opacity:0,filter:'blur(10px)'}]], // depth
 d=>[[{clipPath:d>0?'polygon(130% 0,130% 0,130% 100%,100% 100%)':'polygon(-30% 0,-30% 0,0% 100%,-30% 100%)'},{clipPath:d>0?'polygon(0% 0,130% 0,130% 100%,-30% 100%)':'polygon(-30% 0,100% 0,130% 100%,-30% 100%)'}],[{transform:'none'},{transform:`translateX(${-d*18}%)`,filter:'brightness(.6)'}]], // sweep
 d=>[[{transform:`translateY(${d*100}%)`,borderRadius:'50%'},{transform:'none',borderRadius:'0%'}],[{transform:'none'},{transform:'scale(.8)',opacity:.2}]] // rise
];
function petals(d){for(let k=0;k<34;k++){const p=make('i','petal'),y=rand(-10,95),s=rand(.6,1.9);
 p.animate([{transform:`translate(${d>0?105:-10}vw,${y}vh) rotate(0deg) scale(${s})`},{transform:`translate(${d>0?-10:105}vw,${y+rand(5,30)}vh) rotate(${rand(200,700)}deg) scale(${s})`}],{duration:rand(800,1400),delay:rand(0,300),fill:'both',easing:'ease-in-out'}).onfinish=()=>p.remove()}}
function firework(){const x=rand(12,85),y=rand(12,48),c=`hsl(${rand(300,420)} 90% 75%)`;
 for(let k=0;k<22;k++){const s=make('i','spark'),t=k/22*6.283,r=rand(55,125);s.style.background=c;
 s.animate([{transform:`translate(${x}vw,${y}vh)`,opacity:1},{transform:`translate(calc(${x}vw + ${Math.cos(t)*r}px),calc(${y}vh + ${Math.sin(t)*r+30}px))`,opacity:0}],{duration:1300,easing:'ease-out'}).onfinish=()=>s.remove()}}

pages.forEach((p,i)=>{$$('.reveal',p).forEach((e,j)=>e.style.animationDelay=(450+j*180)+'ms');
 const b=make('button','',$('.dots'));b.ariaLabel='Page '+(i+1);b.onclick=()=>go(i)});
function ui(){$$('.dots button').forEach((b,i)=>b.classList.toggle('on',i===cur));$('#prev').disabled=!cur;$('#next').disabled=cur===pages.length-1;
 document.body.classList.toggle('light',!!pages[cur].querySelector('.map-section,.wish-section'))}
function go(n){
 if(busy||n===cur||n<0||n>=pages.length)return;
 const d=n>cur?1:-1,a=pages[cur],b=pages[n];busy=true;
 b.scrollTop=0;b.classList.add('on','moving');a.classList.add('moving');b.style.zIndex=2;a.style.zIndex=1;
 const [i,o]=still?[[{opacity:0},{opacity:1}],[{},{}]]:FX[(d>0?n:cur)%FX.length](d);
 const opt={duration:1100,easing:'cubic-bezier(.7,0,.2,1)',fill:'both'};
 const A=b.animate(i,opt),B=a.animate(o,opt);
 if(!still)petals(d);cur=n;ui();
 A.onfinish=()=>{a.classList.remove('on','moving');b.classList.remove('moving');A.cancel();B.cancel();a.style.zIndex=b.style.zIndex='';busy=false};
}
pages[0].classList.add('on');ui();
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
let sx=0,sy=0;
addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(cur-Math.sign(dx))},{passive:true});
addEventListener('click',e=>{const t=e.target.closest('a[href^="#"],[data-open],[data-w],#release');if(!t)return;
 if(t.id==='release'){const l=make('div','lantern',t.closest('section'));l.textContent=['joy','peace','courage','health','luck','love','laughter'][wish++%7];l.style.left=rand(8,75)+'%';l.style.setProperty('--x',rand(-60,60)+'px');setTimeout(()=>l.remove(),7000)}
 else if(t.dataset.w){$$('[data-w]').forEach(m=>m.classList.toggle('on',m===t));$('#monthSay').textContent=t.dataset.w}
 else{e.preventDefault();const id=t.dataset.open||t.getAttribute('href').slice(1);go(pages.findIndex(p=>p.querySelector('#'+id)))}});
function tick(){const s=Math.max(0,(new Date(2027,0,1)-new Date())/1000|0),v=[s/86400|0,s/3600%24|0,s/60%60|0,s%60];
 $$('.count b').forEach((b,i)=>b.textContent=String(v[i]).padStart(2,'0'));if(!s)$('#countSay').textContent='It’s 2027. Happy New Year, Gowri!'}
tick();setInterval(tick,1000);
setInterval(()=>{if(!still&&cur===pages.length-1)firework()},700);

const audio=$('#music'),toggle=$('#musicToggle'),label=$('#musicText');
async function play(){try{await audio.play();label.textContent='Pause music'}catch{label.textContent='Tap to play'}}
toggle.addEventListener('click',()=>{if(audio.paused)play();else{audio.pause();label.textContent='Play music'}});
document.addEventListener('pointerdown',e=>{if(audio.paused&&!e.target.closest('#musicToggle'))play()},{once:true});
