
(()=>{
'use strict';
const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d',{alpha:true});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width: 700px)').matches;
const colors=['#FFD65E','#FF5F9E','#48C8FF','#46E2A5','#A98BFF','#FFF3D2'];
let city=[],cityFar=[],flash=0,flashColor='#FFD65E',raf=0,reflectionCanvas=document.createElement('canvas'),reflectionCtx=reflectionCanvas.getContext('2d'),queue=[],word=[],wordAge=0,w=0,h=0,dpr=1,stars=[],dust=[],rockets=[],particles=[],shooting=[],last=0,hidden=false;
let finaleUntil=0,finaleTriggered=false,finaleNext=0,showNext=0,celebrateUntil=0,ambientNext=performance.now()+450;
const maxParticles=mobile?250:650;
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){
  dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;
  canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
  canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  reflectionCanvas.width=Math.max(1,Math.floor(w));reflectionCanvas.height=Math.max(1,Math.floor(h));
  cityFar=[];for(let x=-8;x<w;){const bw=rand(28,66),bh=rand(h*.025,h*.060),lit=[];
    for(let wx=6;wx<bw-5;wx+=10)for(let wy=7;wy<bh-4;wy+=12)if(Math.random()<.20)lit.push([wx,wy]);
    cityFar.push({x,bw,bh,lit});x+=bw+3}
  city=[];for(let x=-6;x<w;){const bw=rand(22,52),bh=rand(h*.035,h*.078),lit=[];
    for(let wx=5;wx<bw-5;wx+=9)for(let wy=6;wy<bh-4;wy+=10)if(Math.random()<.34)lit.push([wx,wy]);
    city.push({x,bw,bh,lit});x+=bw+2}
  stars=[];for(let i=0;i<(mobile?48:112);i++)stars.push({x:Math.random()*w,y:Math.random()*h,r:rand(.38,1.25),p:rand(0,6),s:rand(.4,1.2)});
  dust=[];for(let i=0;i<(mobile?18:38);i++)dust.push({x:Math.random()*w,y:Math.random()*h,r:rand(.4,1.5),v:rand(.05,.18),p:rand(0,6)});
}
addEventListener('resize',resize,{passive:true});resize();
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;cancelAnimationFrame(raf);if(!hidden){last=performance.now();raf=requestAnimationFrame(loop)}});
function line(x1,y1,x2,y2,c,a=1,lw=1){ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function rocket(x,y,targetY,style='sphere',color=null,opening=false){
  if(soundOn)tone(500,1500,.45,.025);
  const palette=color||colors[Math.floor(Math.random()*colors.length)];
  rockets.push({x,y,vx:rand(-.25,.25),vy:opening?rand(-18,-20):rand(-11,-13),targetY,style,color:palette,trail:[],life:0,opening});
}
function star(x,y){
  for(let i=0;i<70;i++){const u=i/7,k=Math.floor(u),f=u-k,p=n=>{const a=n*Math.PI/5-Math.PI/2,r=n%2?2:5;return[Math.cos(a)*r,Math.sin(a)*r]},a=p(k),b=p(k+1);
    particles.push({x,y,vx:a[0]+(b[0]-a[0])*f,vy:a[1]+(b[1]-a[1])*f,life:1,max:rand(80,100),g:.02,d:.968,c:'#FFE9B0',size:1.8,flicker:false,crackle:false})}
  if(particles.length>maxParticles)particles.splice(0,particles.length-maxParticles);
}
function burst(x,y,style='sphere',gold=false,colorOverride=null){
  flash=1;flashColor=gold?'#FFD65E':(colorOverride||colors[Math.floor(Math.random()*colors.length)]);
  if(style==='star'||style==='heart'){style==='star'?star(x,y):heart(x,y,4);if(soundOn)boom();return}
  const count=mobile?(style==='crackle'?48:(style==='willow'?42:38)):(style==='ring'?68:(style==='willow'?76:(style==='crackle'?84:62)));
  const base=gold?'#FFD65E':(colorOverride||colors[Math.floor(Math.random()*colors.length)]);
  for(let i=0;i<count;i++){
    let a=Math.random()*Math.PI*2,s=rand(1.7,5.4);
    if(style==='ring'){a=i/count*Math.PI*2;s=rand(4.2,5.2)}
    if(style==='sphere'){s=rand(1.4,5)}
    if(style==='willow'){a=rand(-Math.PI,0);s=rand(1.2,4)}
    if(style==='crackle'){s=rand(2,6)}
    const c=style==='crackle'&&Math.random()<.32?'#FFFFFF':(Math.random()<.22?'#FFF7E7':base);
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,max:rand(55,100),g:style==='willow'? .055:.045,d:style==='willow'? .985:.972,c,size:rand(mobile?.75:1.0,mobile?1.7:2.35),flicker:Math.random()<.55,crackle:style==='crackle'&&Math.random()<.35});
  }
  if(particles.length>maxParticles)particles.splice(0,particles.length-maxParticles);
  if(soundOn)boom(style);
}
function spell(text){
  const o=document.createElement('canvas');o.width=Math.ceil(w);o.height=Math.ceil(h);
  const c=o.getContext('2d',{willReadFrequently:true}),base=Math.min(w*.36,h*.5);
  c.font='600 '+base+'px Montserrat,Arial,sans-serif';
  const size=base;
  c.textAlign='center';c.textBaseline='middle';const words=text.split(' '),lines=w<600&&words.length>1?words:[text];
  const fit=Math.min(base,base*w*.92/Math.max(...lines.map(l=>c.measureText(l).width)));
  c.font='600 '+fit+'px Montserrat,Arial,sans-serif';
  lines.forEach((l,i)=>c.fillText(l,w/2,h*.45+(i-(lines.length-1)/2)*fit*1.25));
  const data=c.getImageData(0,0,o.width,o.height).data,gap=Math.max(3,Math.round(size/30));word=[];wordAge=0;
  for(let y=0;y<o.height;y+=gap)for(let x=0;x<o.width;x+=gap)if(data[(y*o.width+x)*4+3]>128)word.push({x:rand(0,w),y:h+rand(0,200),tx:x,ty:y});
  document.body.classList.add('spell');
}
function heart(x,y,size){
  for(let i=0;i<60;i++){const t=i/60*6.283,k=size/16;
    particles.push({x,y,vx:16*Math.sin(t)**3*k,vy:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*k,life:1,max:rand(90,110),g:.012,d:.965,c:i%3?'#FF5C8A':'#FFE9B0',size:2,flicker:false,crackle:false})}
  if(particles.length>maxParticles)particles.splice(0,particles.length-maxParticles);
}
function updateWord(dt,step){
  if(!word.length)return;wordAge+=dt;
  const k=1-Math.pow(.9,step);
  for(const p of word){p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k}
  if(wordAge>4200){
    for(let i=0;i<word.length;i+=2){const p=word[i];particles.push({x:p.x,y:p.y,vx:rand(-4,4),vy:rand(-5,3),life:1,max:rand(55,100),g:.05,d:.97,c:'#F5C76B',size:rand(.8,1.8),flicker:true,crackle:false})}
    word=[];if(soundOn)boom();
    if(document.body.classList.contains('mine')){heart(w*.5,h*.38,5);heart(w*.18,h*.3,3);heart(w*.82,h*.3,3)}
    if(queue.length)spell(queue.shift());else document.body.classList.remove('spell');
  }
}
function update(dt){
  const step=Math.min(dt/16.67,2);
  for(let i=stars.length-1;i>=0;i--){const s=stars[i];if(!reduced)s.p+=.012*s.s}
  for(const d of dust){d.y-=d.v*step;if(d.y< -5)d.y=h+5;d.p+=.01}
  updateWord(dt,step);
  for(let i=rockets.length-1;i>=0;i--){
    const r=rockets[i];r.trail.unshift({x:r.x,y:r.y});if(r.trail.length>12)r.trail.pop();
    r.x+=r.vx*step;r.y+=r.vy*step;r.vy+=.055*step;r.life+=step;
    if(r.y<=r.targetY||r.vy>=-.5){burst(r.x,r.y,r.style,r.opening?true:Math.random()<.10,r.color);if(r.opening){document.body.classList.remove('launching');document.body.classList.add('opening');setTimeout(()=>document.body.classList.remove('opening'),1800)}rockets.splice(i,1)}
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life-=1/p.max*step;p.vx*=Math.pow(p.d,step);p.vy*=Math.pow(p.d,step);p.vy+=p.g*step;p.x+=p.vx*step;p.y+=p.vy*step;
    if(p.crackle&&p.life<.55&&Math.random()<.08){p.vx+=rand(-1,1);p.vy+=rand(-1,1)}
    if(p.life<=0)particles.splice(i,1);
  }
  for(let i=shooting.length-1;i>=0;i--){const s=shooting[i];s.x+=s.vx*step;s.y+=s.vy*step;s.life-=.012*step;if(s.life<=0)shooting.splice(i,1)}
}
function draw(){
  ctx.clearRect(0,0,w,h);
  for(const s of stars){const a=reduced?.7:(.35+.45*Math.sin(s.p));ctx.globalAlpha=a;ctx.fillStyle='#D9E1F2';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fill()}
  for(const d of dust){ctx.globalAlpha=reduced?.22:(.15+.12*Math.sin(d.p));ctx.fillStyle='#F5C76B';ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,6.283);ctx.fill()}
  ctx.globalAlpha=1;
  for(const r of rockets){
    ctx.save();ctx.shadowBlur=10;ctx.shadowColor=r.color;ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();
    for(let i=1;i<r.trail.length;i++){ctx.globalAlpha=(1-i/r.trail.length)*.54;ctx.moveTo(r.trail[i-1].x,r.trail[i-1].y);ctx.lineTo(r.trail[i].x,r.trail[i].y)}ctx.stroke();
    ctx.globalAlpha=1;ctx.shadowBlur=8;ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(r.x,r.y,2.1,0,6.283);ctx.fill();ctx.restore();
  }
  for(const p of particles){const alpha=clamp(p.life*1.4,0,1)*(p.flicker&&Math.random()<.22?.35:1);ctx.globalAlpha=alpha;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,6.283);ctx.fill()}
  ctx.globalAlpha=1;ctx.fillStyle='#FFE9B0';for(const p of word)ctx.fillRect(p.x-1.5,p.y-1.5,3,3);
  for(const s of shooting){ctx.globalAlpha=s.life;line(s.x,s.y,s.x-s.vx*7,s.y-s.vy*7,'#FFE9B0',s.life,1);ctx.globalAlpha=1}
  ctx.globalAlpha=1;
}
function drawCity(){
  const base=h*.88;
  flash*=.945;

  // Royal-blue horizon with a soft violet/magenta gala glow.
  const horizon=ctx.createLinearGradient(0,base-h*.17,0,base+h*.035);
  horizon.addColorStop(0,'rgba(38,77,195,0)');
  horizon.addColorStop(.53,'rgba(41,73,174,.13)');
  horizon.addColorStop(.82,'rgba(119,54,163,.18)');
  horizon.addColorStop(1,'rgba(222,67,145,.17)');
  ctx.fillStyle=horizon;ctx.fillRect(0,base-h*.17,w,h*.21);
  if(flash>.015){ctx.globalAlpha=flash*.15;ctx.fillStyle=flashColor;ctx.fillRect(0,base-h*.08,w,h*.08);ctx.globalAlpha=1}

  // Midnight water: blue-black at the foreground, luminous at the skyline.
  const water=ctx.createLinearGradient(0,base,0,h);
  water.addColorStop(0,'rgba(27,48,105,.92)');
  water.addColorStop(.24,'rgba(11,25,62,.94)');
  water.addColorStop(1,'rgba(1,4,16,.99)');
  ctx.fillStyle=water;ctx.fillRect(0,base,w,h-base);

  // Far skyline layer gives the waterfront a sense of depth.
  for(const b of cityFar){
    ctx.globalAlpha=.84;ctx.fillStyle='#101a43';ctx.fillRect(b.x,base-b.bh,b.bw,b.bh);
    ctx.globalAlpha=.42+flash*.20;ctx.fillStyle='#f7cf83';
    for(const [wx,wy] of b.lit)ctx.fillRect(b.x+wx,base-b.bh+wy,2.5,3.5);
  }
  // Closer buildings: deep indigo silhouettes, jewel-like warm windows.
  for(const b of city){
    ctx.globalAlpha=1;ctx.fillStyle='#0d173c';ctx.fillRect(b.x,base-b.bh,b.bw,b.bh);
    ctx.globalAlpha=.72+flash*.22;ctx.fillStyle='#ffdc91';
    for(const [wx,wy] of b.lit)ctx.fillRect(b.x+wx,base-b.bh+wy,3,4);
  }

  // Three understated landmark towers, deliberately kept low on the horizon.
  const tower=(cx,width,height,kind)=>{
    const x=cx-width/2,y=base-height;
    ctx.fillStyle='#111d4c';ctx.globalAlpha=.98;
    if(kind==='spire'){
      ctx.fillRect(x+width*.20,y+height*.20,width*.60,height*.80);
      ctx.fillRect(x+width*.31,y+height*.09,width*.38,height*.12);
      ctx.beginPath();ctx.moveTo(cx,y-height*.12);ctx.lineTo(x+width*.31,y+height*.09);ctx.lineTo(x+width*.69,y+height*.09);ctx.closePath();ctx.fill();
    }else if(kind==='crown'){
      ctx.fillRect(x+width*.12,y+height*.27,width*.76,height*.73);
      ctx.beginPath();ctx.moveTo(x+width*.12,y+height*.27);ctx.lineTo(cx,y);ctx.lineTo(x+width*.88,y+height*.27);ctx.closePath();ctx.fill();
      ctx.fillRect(cx-1.2,y-height*.10,2.4,height*.11);
    }else{
      ctx.fillRect(x+width*.18,y+height*.22,width*.64,height*.78);
      ctx.beginPath();ctx.ellipse(cx,y+height*.22,width*.32,height*.12,0,Math.PI,Math.PI*2);ctx.fill();
      ctx.fillRect(cx-1.2,y-height*.08,2.4,height*.30);
    }
    // A neat vertical line of windows, not a noisy checkerboard.
    ctx.globalAlpha=.76+flash*.2;ctx.fillStyle='#ffe2a0';
    for(let row=0;row<5;row++)for(let col=0;col<2;col++){
      const wx=x+width*(.36+col*.28),wy=y+height*(.38+row*.105);
      if(wy<base-5)ctx.fillRect(wx,wy,2.2,3.2);
    }
    ctx.globalAlpha=1;
  };
  tower(w*.17,Math.max(22,w*.026),h*.092,'spire');
  tower(w*.72,Math.max(24,w*.031),h*.105,'crown');
  tower(w*.88,Math.max(20,w*.023),h*.083,'dome');

  // Mirror the active fireworks into the water as softly broken ribbons.
  reflectionCtx.clearRect(0,0,w,h);
  reflectionCtx.drawImage(canvas,0,0,canvas.width,canvas.height,0,0,w,h);
  ctx.save();ctx.beginPath();ctx.rect(0,base,w,h-base);ctx.clip();
  ctx.translate(0,2*base);ctx.scale(1,-1);ctx.globalAlpha=.38;
  ctx.drawImage(reflectionCanvas,0,base-h*.34,w,h*.34,0,base-h*.34,w,h*.34);
  ctx.restore();

  // Distorted reflections of windows and tower lights.
  ctx.save();ctx.beginPath();ctx.rect(0,base,w,h-base);ctx.clip();
  for(const b of cityFar.concat(city)){
    const reflectedHeight=Math.min(b.bh,h-base-4);
    ctx.globalAlpha=.13;ctx.fillStyle='#7890c8';ctx.fillRect(b.x,base,b.bw,reflectedHeight);
    ctx.globalAlpha=.25;ctx.fillStyle='#ffd98b';
    for(const [wx,wy] of b.lit){
      const yy=base+Math.min(reflectedHeight-2,Math.max(2,b.bh-wy));
      ctx.fillRect(b.x+wx+Math.sin(yy*.08+last*.001)*3,yy,3,Math.max(2,Math.min(7,reflectedHeight*.08)));
    }
  }
  const phase=reduced?0:last*.00022,waterHeight=Math.max(1,h-base),rows=mobile?9:15,spacing=mobile?42:62;
  for(let row=0;row<rows;row++){
    const y=base+4+(row/(rows-1))*Math.max(1,waterHeight-8),offset=(row*17+phase*34)%spacing;
    const alpha=.075+(1-row/rows)*.105;
    ctx.globalAlpha=alpha;ctx.strokeStyle=row%4===0?(flash>.04?flashColor:'#f5d38a'):'#8fb6ee';ctx.lineWidth=row%4===0?1.1:.75;ctx.beginPath();
    for(let x=-spacing+offset;x<w+spacing;x+=spacing){
      const wave=Math.sin(x*.016+row*.8+phase)*2.5,len=16+Math.abs(Math.sin(x*.031+row*1.4))*32;
      ctx.moveTo(x,y+wave);ctx.lineTo(x+len,y+wave+.5);
    }
    ctx.stroke();
  }
  if(flash>.025){
    ctx.globalAlpha=flash*.13;ctx.strokeStyle=flashColor;ctx.lineWidth=2.2;
    for(let i=0;i<6;i++){
      const yy=base+9+i*10,x=(w*(.18+i*.12)+Math.sin(last*.002+i)*18);
      ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+rand(28,68),yy+1);ctx.stroke();
    }
  }
  const fade=ctx.createLinearGradient(0,base,0,h);
  fade.addColorStop(0,'rgba(2,5,18,.02)');fade.addColorStop(.55,'rgba(2,5,18,.26)');fade.addColorStop(1,'rgba(1,3,13,.58)');
  ctx.globalAlpha=1;ctx.fillStyle=fade;ctx.fillRect(0,base,w,h-base);ctx.restore();
  ctx.globalAlpha=.9;line(0,base,w,base,'#f7e7c5',.38+flash*.22,1.15);ctx.globalAlpha=1;
}

function loop(now){
  if(hidden)return;
  const dt=last?now-last:16.67;last=now;update(dt);draw();drawCity();
  const t=now;
  const modalOpen=!!document.querySelector('.modal.open');
  if(!reduced&&t>=ambientNext&&!modalOpen&&!word.length&&!finaleUntil&&t>=celebrateUntil&&!document.body.classList.contains('intro')){
    ambientNext=t+rand(mobile?4700:3400,mobile?6900:5200);
    const volley=mobile?2:(Math.random()<.58?2:3);
    const styles=['sphere','ring','willow','crackle'];
    for(let i=0;i<volley;i++){
      // Keep the first gala bursts to either side of the central greeting.
      const zone=i%3===0?[.09,.27]:(i%3===1?[.73,.91]:[.38,.62]);
      const x=rand(w*zone[0],w*zone[1]),target=i===2?rand(h*.06,h*.12):rand(h*(mobile?.09:.11),h*(mobile?.23:.27));
      setTimeout(()=>rocket(x,h+10,target,styles[Math.floor(Math.random()*styles.length)],colors[Math.floor(Math.random()*colors.length)]),i*rand(90,170));
    }
  }
  if(t>showNext&&t<celebrateUntil){showNext=t+rand(260,520);rocket(rand(w*.12,w*.88),h+10,rand(h*.12,h*.48),['sphere','ring','willow','crackle','star','heart'][Math.floor(Math.random()*6)])}
  if(finaleUntil&&t<finaleUntil&&t>finaleNext){finaleNext=t+rand(130,280);for(let i=0;i<(mobile?2:3);i++)rocket(rand(w*.08,w*.92),h+10,rand(h*.08,h*.42),['sphere','ring','willow','crackle','star','heart'][Math.floor(Math.random()*6)])}
  if(finaleUntil&&t>=finaleUntil){finaleUntil=0}
  if(!reduced&&t>showNext+12000&&Math.random()<.003){shooting.push({x:rand(0,w*.7),y:rand(20,h*.35),vx:rand(5,8),vy:rand(2,4),life:1});showNext=t+10000}
  raf=requestAnimationFrame(loop);
}
raf=requestAnimationFrame(loop);
const busy=e=>e.target.closest('button,input,.modal,#intro,#giftCard');
addEventListener('pointerdown',e=>{
  if(busy(e))return;
  burst(e.clientX,e.clientY,'crackle');
  setTimeout(()=>burst(e.clientX,e.clientY,'ring',true),110);
});
let hold=0;
addEventListener('pointerdown',e=>{
  if(busy(e))return;const x=e.clientX,y=e.clientY;clearTimeout(hold);
  hold=setTimeout(()=>{for(let i=0;i<5;i++)setTimeout(()=>burst(x+rand(-90,90),y+rand(-90,90),i%2?'sphere':'crackle'),i*130)},550);
});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>clearTimeout(hold)));
const fullBtn=document.getElementById('fullBtn');
if(document.fullscreenEnabled){fullBtn.hidden=false;fullBtn.addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
let lastSpark=0;
addEventListener('pointermove',e=>{
  if(reduced||busy(e)||e.timeStamp-lastSpark<16)return;lastSpark=e.timeStamp;
  for(let i=0;i<3;i++)particles.push({x:e.clientX,y:e.clientY,vx:rand(-.9,.9),vy:rand(-.9,.9),life:1,max:rand(25,50),g:.04,d:.96,c:i?'#F5C76B':'#FFFFFF',size:rand(.8,2.2),flicker:true,crackle:false});
  if(particles.length>maxParticles)particles.splice(0,particles.length-maxParticles);
},{passive:true});
/* Web Audio generated sound */
let audio=null,soundOn=false;
function audioReady(){if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}
function noise(duration,gainValue){
  if(!audio||!soundOn)return;const len=Math.floor(audio.sampleRate*duration),buffer=audio.createBuffer(1,len,audio.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);const src=audio.createBufferSource(),gain=audio.createGain();src.buffer=buffer;gain.gain.value=gainValue;src.connect(gain).connect(audio.destination);src.start();
}
let lastBoom=0;
function tone(from,to,dur,vol){
  if(!audio||!soundOn)return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur);
}
function boom(){
  if(performance.now()-lastBoom<90)return;lastBoom=performance.now();
  tone(140,35,.6,.3);noise(.2,.12);
  for(let i=0;i<8;i++)setTimeout(()=>noise(.025,.09),180+Math.random()*500);
}
document.getElementById('soundBtn').addEventListener('click',()=>{
  soundOn=!soundOn;audioReady();const b=document.getElementById('soundBtn');b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'Turn sound off':'Turn sound on');b.title=soundOn?'Sound on':'Sound off';b.textContent=soundOn?'♫':'♪';
});
/* Countdown */
const qs=new URLSearchParams(location.search),preview=qs.has('preview');
let target=preview?Date.now()+10000:new Date(2027,0,1,0,0,0,0).getTime();
const openedBeforeTarget=Date.now()<target;
const cd=document.getElementById('countdown');
let finalStarted=false;
function grandFinale(){
  if(finalStarted)return;
  finalStarted=true;finaleUntil=performance.now()+26000;finaleNext=0;
  document.body.classList.remove('mine','spell');
  cd.classList.add('finished');
  final.className='overlay show';
  final.innerHTML='<span class="final-year">2027</span><small class="final-line">A NEW CHAPTER BEGINS</small>';
  if(!reduced){
    // A deliberate sequence: opening gold bursts, a pause, then a wide finale.
    for(let i=0;i<(mobile?8:14);i++){
      setTimeout(()=>rocket(rand(w*.10,w*.90),h+8,rand(h*.12,h*.38),i%3===0?'willow':(i%3===1?'ring':'sphere')),i*210);
    }
    setTimeout(()=>{for(let i=0;i<(mobile?12:22);i++)setTimeout(()=>rocket(rand(w*.04,w*.96),h+8,rand(h*.08,h*.34),i%4===0?'crackle':(i%4===1?'willow':'sphere')),i*95)},4200);
    setTimeout(()=>{final.innerHTML='<span class="final-year">2027</span><small class="final-line">HAPPY NEW YEAR · WITH LOVE FROM MANIEESH KUMAR</small>'},7000);
  }
  document.getElementById('wishPanel').textContent='Welcome, 2027! May your brightest dreams begin now.';
  document.getElementById('wishPanel').classList.add('show');
}
const final=document.getElementById('final');let lastCount=0;
function lastTen(diff){
  const n=Math.ceil(diff/1000);if(n>10||n===lastCount)return;lastCount=n;
  final.innerHTML='<span>'+n+'</span>';final.className='overlay show';
  if(n===1)setTimeout(()=>{if(!finalStarted)final.classList.add('dark')},600);
  noise(.09,.18);setTimeout(()=>noise(.07,.1),180);
}
function tick(){
  const now=Date.now(),diff=preview&&document.body.classList.contains('intro')?13000:target-now;
  if(diff>0&&document.body.classList.contains('intro')){setTimeout(tick,200);return}
  if(diff<=0){
    document.getElementById('days').textContent='00';document.getElementById('hours').textContent='00';document.getElementById('minutes').textContent='00';document.getElementById('seconds').textContent='00';
    if(preview||openedBeforeTarget)grandFinale();
    else cd.classList.add('finished');
    return;
  }
  lastTen(diff);
  const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),m=Math.floor(diff%3600000/60000),s=Math.floor(diff%60000/1000);
  const values={days:d,hours:h,minutes:m,seconds:s};
  Object.entries(values).forEach(([id,value])=>{
    const node=$(id),next=String(value).padStart(2,'0');
    if(node.textContent!==next){node.textContent=next;node.classList.remove('flip');void node.offsetWidth;node.classList.add('flip')}
  });
  setTimeout(tick,diff%1000+5);
}
if(!preview&&Date.now()>=new Date(2027,0,1,0,0,0,0).getTime()){cd.classList.add('finished')}else tick();
/* Opening */
function begin(withSound){
  if(withSound)document.getElementById('soundBtn').click();
  document.body.classList.remove('intro');
  if(preview&&!finalStarted){target=Date.now()+13000;lastCount=0}
  if(!reduced){
    document.body.classList.add('launching');
    ambientNext=performance.now()+1200;
    rocket(w/2,h+10,h*.12,'sphere','#FFD65E',true);
  }
}
document.getElementById('beginSound').addEventListener('click',()=>begin(true));
document.getElementById('beginQuiet').addEventListener('click',()=>begin(false));
document.getElementById('beginSound').focus();
/* Wishes and celebration */
const wishes=[
  'May 2027 open doors you never knew existed.',
  'Here’s to courage, joy, and a year that surprises you beautifully.',
  'May every sunrise in 2027 bring a new reason to smile.',
  'Dream boldly. Love deeply. Make 2027 unforgettable.',
  'May success find you, happiness stay with you, and hope guide you.',
  'A new year, a fresh canvas—paint it with your brightest colors.',
  'May 2027 be the year your impossible becomes possible.'
];
let wishIndex=-1;
function showWish(text){const p=document.getElementById('wishPanel');p.textContent=text;p.classList.add('show');clearTimeout(showWish.timer);showWish.timer=setTimeout(()=>p.classList.remove('show'),6500)}
document.getElementById('celebrateBtn').addEventListener('click',()=>{
  celebrateUntil=performance.now()+7000;wishIndex=(wishIndex+1)%wishes.length;showWish(wishes[wishIndex]);
  for(let i=0;i<(mobile?8:15);i++)setTimeout(()=>rocket(rand(w*.08,w*.92),h+10,rand(h*.08,h*.45),['sphere','ring','willow','crackle','star','heart'][Math.floor(Math.random()*6)]),i*110);
  for(let i=0;i<(mobile?12:24);i++){const x=rand(0,w),y=rand(0,h*.65);setTimeout(()=>{for(let j=0;j<5;j++)particles.push({x,y,vx:rand(-1.5,1.5),vy:rand(-3,-.5),life:1,max:rand(55,90),g:.02,d:.98,c:'#F5C76B',size:rand(.7,1.8),flicker:true,crackle:false})},i*55)}
});
/* Floating gift boxes intentionally removed: they interrupted the greeting. */
/* Personalization */
const modal=document.getElementById('personalModal'),nameInput=document.getElementById('nameInput'),greeting=document.getElementById('personalGreeting');
function cleanName(v){return v.trim().replace(/\s+/g,' ').slice(0,40)}
function applyName(raw){const name=cleanName(raw);greeting.textContent=name?'A sparkling 2027 wish for '+name+'!':''}
applyName(qs.get('name')||'');
document.getElementById('personalizeBtn').addEventListener('click',()=>{modal.classList.add('open');nameInput.value=cleanName(qs.get('name')||'');setTimeout(()=>nameInput.focus(),0)});
function closeModal(){modal.classList.remove('open');document.getElementById('personalizeBtn').focus()}
document.getElementById('closeModalBtn').addEventListener('click',closeModal);
modal.addEventListener('pointerdown',e=>{if(e.target===modal)closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeModal()});
nameInput.addEventListener('input',()=>{nameInput.removeAttribute('aria-invalid');document.getElementById('copyStatus').textContent=''});
function light(){
  const list=nameInput.value.split(',').map(v=>cleanName(v).slice(0,18)).filter(Boolean),status=document.getElementById('copyStatus');
  if(!list.length){status.textContent='Type a name or wish first.';nameInput.focus();return}
  closeModal();document.body.classList.add('mine');queue=list.slice(1);spell(list[0]);for(let i=0;i<6;i++)setTimeout(()=>rocket(rand(w*.08,w*.92),h+10,rand(h*.08,h*.3)),i*180);
}
document.getElementById('copyLinkBtn').addEventListener('click',light);
nameInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat)light()}});

const $=id=>document.getElementById(id),clip=(v,n)=>Array.from((v||'').trim().replace(/\s+/g,' ')).slice(0,n).join('');
/* Invitation experience */

$('openInvitation').addEventListener('click',()=>{
  shut();
  document.body.classList.remove('intro');
  showWish('You are invited to a beautiful new beginning.');
  for(let i=0;i<(mobile?7:12);i++)setTimeout(()=>rocket(rand(w*.12,w*.88),h+8,rand(h*.12,h*.38),i%3===0?'willow':'ring'),i*150);
});
/* Wish constellation: stars visibly connect in sequence around the edge of the screen. */
const wishStage=$('wishStage'),wishCanvas=$('constellationCanvas'),wishCtx=wishCanvas.getContext('2d');
let wishAnim=0,wishPoints=[],wishConnecting=false,wishConnectStart=0,wishText='';
function sizeWishCanvas(){
  const ratio=Math.min(devicePixelRatio||1,2);
  wishCanvas.width=Math.floor(innerWidth*ratio);wishCanvas.height=Math.floor(innerHeight*ratio);
  wishCanvas.style.width=innerWidth+'px';wishCanvas.style.height=innerHeight+'px';
  wishCtx.setTransform(ratio,0,0,ratio,0,0);
}
function makeWishPoints(){
  const w=innerWidth,h=innerHeight;
  const coords=[
    [.12,.20],[.29,.12],[.48,.18],[.70,.11],[.88,.23],
    [.92,.48],[.82,.78],[.62,.88],[.38,.86],[.16,.76],[.07,.48]
  ];
  wishPoints=coords.map(([x,y],i)=>({x:x*w,y:y*h,r:i%3===0?2.8:1.8}));
}
function constellationFrame(now){
  if(!wishStage.classList.contains('open'))return;
  const w=innerWidth,h=innerHeight;
  wishCtx.clearRect(0,0,w,h);
  const elapsed=wishConnecting?now-wishConnectStart:0;
  const completed=wishConnecting?Math.min(wishPoints.length-1,Math.floor(elapsed/210)):0;
  // Soft constellation glow.
  wishPoints.forEach((p,i)=>{
    const pulse=.65+.25*Math.sin(now*.0018+i*1.4);
    wishCtx.beginPath();wishCtx.arc(p.x,p.y,p.r+1.1,0,Math.PI*2);
    wishCtx.fillStyle='rgba(245,199,107,'+(.08*pulse)+')';wishCtx.fill();
    wishCtx.beginPath();wishCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
    wishCtx.fillStyle='rgba(255,239,190,'+pulse+')';wishCtx.shadowBlur=15;wishCtx.shadowColor='#F5C76B';wishCtx.fill();
  });
  wishCtx.shadowBlur=0;
  // Draw one connecting segment at a time so the interaction is visibly animated.
  const segments=wishConnecting?Math.min(wishPoints.length-1,Math.floor(elapsed/210)):0;
  for(let i=0;i<segments;i++){
    const a=wishPoints[i],b=wishPoints[i+1];
    wishCtx.beginPath();wishCtx.moveTo(a.x,a.y);wishCtx.lineTo(b.x,b.y);
    wishCtx.strokeStyle='rgba(255,225,157,.72)';wishCtx.lineWidth=1.35;
    wishCtx.shadowBlur=10;wishCtx.shadowColor='rgba(245,199,107,.65)';wishCtx.stroke();
  }
  wishCtx.shadowBlur=0;
  if(wishConnecting&&elapsed>2600){
    wishConnecting=false;
    $('wishReveal').textContent=wishText;
    if(!reduced){
      wishPoints.forEach((p,i)=>setTimeout(()=>burst(p.x,p.y,i%3===0?'star':'ring',true),i*65));
    }
  }
  wishAnim=requestAnimationFrame(constellationFrame);
}
$('wishBtn')?.addEventListener('click',()=>{
  wishStage.classList.add('open');sizeWishCanvas();makeWishPoints();
  $('wishReveal').textContent='';$('wishInput').value='';wishConnecting=false;
  $('wishInput').focus();cancelAnimationFrame(wishAnim);
  wishAnim=requestAnimationFrame(constellationFrame);
});
$('closeWish').addEventListener('click',()=>{wishStage.classList.remove('open');wishConnecting=false;cancelAnimationFrame(wishAnim)});
$('releaseWish').addEventListener('click',()=>{
  const value=clip($('wishInput').value,72);
  if(!value){$('wishReveal').textContent='Write a wish first, then connect the stars.';$('wishInput').focus();return}
  wishText=value;wishConnecting=true;wishConnectStart=performance.now();
  $('wishReveal').textContent='Connecting your stars…';
});
addEventListener('resize',()=>{if(wishStage.classList.contains('open'))sizeWishCanvas()},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'&&wishStage.classList.contains('open')){wishStage.classList.remove('open');wishConnecting=false;cancelAnimationFrame(wishAnim)}});

/* Greetings, cards and the 2026 ritual */
let opener=null;
const behind=on=>document.querySelectorAll('.hero,.topbar').forEach(e=>e.inert=on);
function openBox(id,field){opener=document.activeElement;$(id).classList.add('open');behind(true);$(field).focus()}
function shut(){const m=document.querySelector('#greetModal.open,#ritualModal.open,#invitationModal.open,#experienceModal.open');if(!m)return;m.classList.remove('open');behind(false);if(opener)opener.focus()}
document.querySelectorAll('.modal .x').forEach(b=>b.addEventListener('click',shut));
['greetModal','ritualModal','invitationModal','experienceModal'].forEach(id=>$(id).addEventListener('pointerdown',e=>{if(e.target.id===id)shut()}));
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('greetBtn').addEventListener('click',()=>openBox('greetModal','gTo'));
$('ritualBtn')?.addEventListener('click',()=>openBox('ritualModal','rOld'));
$('moreBtn').addEventListener('click',()=>openBox('experienceModal','experienceWish'));
$('experienceWish').addEventListener('click',()=>{
  shut();wishStage.classList.add('open');sizeWishCanvas();makeWishPoints();
  $('wishReveal').textContent='';$('wishInput').value='';wishConnecting=false;
  $('wishInput').focus();cancelAnimationFrame(wishAnim);wishAnim=requestAnimationFrame(constellationFrame);
});
$('experienceInvite').addEventListener('click',()=>{shut();openBox('invitationModal','openInvitation')});
$('experienceRitual').addEventListener('click',()=>{shut();openBox('ritualModal','rOld')});

const read=()=>({to:clip($('gTo').value,30),msg:clip($('gMsg').value,120),from:clip($('gFrom').value,30)});
function ready(){const d=read();if(d.to&&d.msg)return d;$('gStatus').textContent='Add their name and your wish first.';$(d.to?'gMsg':'gTo').focus()}
function sky(name){document.body.classList.add('mine');queue=[];spell(clip(name,18))}
$('gSky').addEventListener('click',()=>{const d=ready();if(d){shut();sky(d.to)}});
async function copyTextDirectly(value){
  if(navigator.clipboard&&window.isSecureContext){
    await navigator.clipboard.writeText(value);
    return;
  }
  const field=document.createElement('textarea');
  field.value=value;field.setAttribute('readonly','');
  field.style.position='fixed';field.style.opacity='0';field.style.pointerEvents='none';
  document.body.appendChild(field);field.select();field.setSelectionRange(0,field.value.length);
  const copied=document.execCommand('copy');field.remove();
  if(!copied)throw new Error('Clipboard copy was blocked');
}
$('gShare').addEventListener('click',async()=>{
  const d=ready();if(!d)return;
  const url=new URL(location.href);
  ['to','msg','from','name','preview'].forEach(key=>url.searchParams.delete(key));
  Object.entries(d).forEach(([key,value])=>url.searchParams.set(key,value));
  url.hash='';
  try{
    await copyTextDirectly(url.toString());
    const local=location.protocol==='file:'||['localhost','127.0.0.1','::1'].includes(location.hostname);
    $('gStatus').textContent=local
      ?'Link copied. Once the website is hosted online, others can open this greeting.'
      :'Greeting link copied! Paste it wherever you want.';
  }catch{
    $('gStatus').textContent='Copy was blocked by the browser. You can copy this link manually: '+url.toString();
  }
});
async function card(height){
  const d=ready();if(!d)return;
  const c=document.createElement('canvas');c.width=1080;c.height=height;const x=c.getContext('2d');
  try{await document.fonts.load('700 100px Cinzel');await document.fonts.load('600 400px Montserrat')}catch{}
  const template=$('cardTemplate').value;
  const palettes={
    royal:['#02030A','#0A1238','#F5C76B','#FFE9B0'],
    aurora:['#03121b','#092b3c','#7ce8d0','#e5fff4'],
    midnight:['#05070d','#111827','#c7d4ed','#f7f2e7']
  };
  const palette=palettes[template]||palettes.royal;
  const bg=x.createLinearGradient(0,0,0,height);bg.addColorStop(0,palette[0]);bg.addColorStop(1,palette[1]);x.fillStyle=bg;x.fillRect(0,0,1080,height);
  // Soft radial glow and a fine double frame make each template feel intentional.
  const glow=x.createRadialGradient(540,height*.35,20,540,height*.35,height*.65);
  glow.addColorStop(0,template==='aurora'?'rgba(52,211,190,.20)':'rgba(245,199,107,.13)');glow.addColorStop(1,'transparent');
  x.fillStyle=glow;x.fillRect(0,0,1080,height);
  [[190,200,palette[2]],[890,260,palette[3]],[150,height-300,palette[2]],[920,height-220,palette[3]]].forEach(([px,py,col])=>{
    x.fillStyle=col;for(let i=0;i<110;i++){const a=rand(0,6.283),r=i<60?rand(125,140):rand(20,125);x.globalAlpha=rand(.3,.9);x.beginPath();x.arc(px+Math.cos(a)*r,py+Math.sin(a)*r,rand(1.5,4),0,6.283);x.fill()}});
  x.globalAlpha=1;x.strokeStyle=palette[2];x.lineWidth=3;x.strokeRect(36,36,1008,height-72);x.globalAlpha=.55;x.lineWidth=1;x.strokeRect(52,52,976,height-104);x.globalAlpha=1;x.textAlign='center';
  const top=(height-1150)/2;
  const write=(t,y,font,col)=>{x.font=font;x.fillStyle=col;x.fillText(t,540,top+y,940)};
  write('HAPPY NEW YEAR',210,'700 84px Cinzel,serif',palette[3]);
  const gold=x.createLinearGradient(150,0,930,0);gold.addColorStop(0,'#a96f17');gold.addColorStop(.5,'#ffe9b0');gold.addColorStop(1,'#c8912f');
  write('2027',520,'600 340px Montserrat,sans-serif',gold);
  write('Dear '+d.to+',',660,'700 62px Cinzel,serif',palette[2]);
  x.font='500 46px Montserrat,sans-serif';let line='',y=750;
  for(const word of d.msg.split(' ')){const next=line?line+' '+word:word;if(line&&x.measureText(next).width>860){write(line,y,x.font,'#fff');line=word;y+=70}else line=next}
  write(line,y,x.font,'#fff');
  if(d.from)write('With love, '+d.from,1080,'600 46px Cinzel,serif',palette[3]);
  c.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='new-year-2027-'+height+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);$('gStatus').textContent='Card saved to your downloads. Attach it in WhatsApp.'},'image/png');
}
$('gStory').addEventListener('click',()=>card(1920));
$('gPost').addEventListener('click',()=>card(1350));
$('rGo').addEventListener('click',()=>{
  const old=clip($('rOld').value,60),dream=clip($('rNew').value,60);
  if(!old||!dream){$('rStatus').textContent='Fill in both lines first.';$(old?'rNew':'rOld').focus();return}
  $('rOld').value=$('rNew').value='';$('rStatus').textContent='';shut();
  const el=$('dream');el.textContent=old;el.classList.add('show');
  setTimeout(()=>{const r=el.getBoundingClientRect();el.classList.remove('show');
    if(!reduced)for(let i=0;i<160;i++)particles.push({x:w/2+rand(-1,1)*Math.min(w*.4,300),y:r.y+rand(0,r.height),vx:rand(-1,1),vy:rand(-2,.5),life:1,max:rand(60,110),g:.015,d:.98,c:'#F5C76B',size:rand(.8,2.2),flicker:true,crackle:false})},1600);
  setTimeout(()=>{const l=document.createElement('div');l.className='lantern';l.textContent='Rise, little wish';l.style.left=(w/2-90)+'px';l.style.top=Math.max(200,h-300)+'px';l.addEventListener('animationend',()=>l.remove());document.body.appendChild(l)},2800);
  setTimeout(()=>{el.textContent=dream;el.classList.add('show');if(!reduced)for(let i=0;i<7;i++)setTimeout(()=>rocket(rand(w*.08,w*.92),h+10,rand(h*.08,h*.3),i%2?'star':'heart'),i*260)},7000);
  setTimeout(()=>el.classList.remove('show'),13000);
});
const to=clip(qs.get('to'),30),msg=clip(qs.get('msg'),120),from=clip(qs.get('from'),30);
if(to||msg){
  greeting.textContent=(to?'Dear '+to+', ':'')+msg+(from?' From '+from:'');
  if(to)['beginSound','beginQuiet'].forEach(id=>$(id).addEventListener('click',()=>setTimeout(()=>sky(to),900)));
}
})();