// Soundcheck Desktop 11: full-viewport media clipping mask, scroll-driven cards, exact Line Lab motion.
'use strict';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const lab=window.SoundcheckLineLab;
const hero=document.querySelector('.hero-visual');
const cta=document.querySelector('.cta-visual');
// The same deterministic signal math drives the interlude's live field
// and the hero's scroll-driven photographic slices.
function signalHash(i,j,seed){
  const r=Math.sin(i*127.1+j*311.7+seed*74.7)*43758.5453123;
  return r-Math.floor(r);
}
function signalNoise(x,y,seed){
  const i=Math.floor(x),j=Math.floor(y);
  const u=smooth(x-i),v=smooth(y-j);
  return lerp(lerp(signalHash(i,j,seed),signalHash(i+1,j,seed),u),
              lerp(signalHash(i,j+1,seed),signalHash(i+1,j+1,seed),u),v);
}
function signalIdleHeight(i,t){
  const slow=t*.29,phase=signalHash(i,0,11)*1.4;
  const broad=signalNoise(i*.31,slow*.58,17);
  const detail=signalNoise(i*.79,slow+phase,31);
  const accent=signalNoise(i*.49,slow*.83+phase*.42,53);
  const level=smooth(clamp((.52*detail+.30*broad+.18*accent-.23)/.53));
  return lerp(.025,.87,level);
}
function signalLaneWeights(count){
  return Array.from({length:count},(_,i)=>.39+1.48*Math.pow(signalHash(i,0,89),1.25));
}
function signalLaneGap(lane,i){return Math.min(lane*.13,.65+1.7*signalHash(i,0,103))}
const heroLayer=hero.querySelector('.mask-photo');
const heroVideo=hero.querySelector('.hero-video');
const heroSignalClip=document.getElementById('hero-signal-clip');
let heroSource=null,heroLastProgress=-1;

// Freeze one broad, grouped moment of the live field for scroll. The
// video is still one stationary layer, not dozens of independently
// shifted/scaled videos. Each reveal rectangle retains its own narrow gap.
function buildSignalMask(w,gapPx=null){
  const count=Math.max(12,Math.min(34,Math.round(w/29)));
  const weights=signalLaneWeights(count);
  const total=weights.reduce((sum,v)=>sum+v,0);
  const slices=[];
  let position=0;
  for(let i=0;i<count;i++){
    const left=position/total*w;
    position+=weights[i];
    const right=i===count-1?w:position/total*w;
    const lane=right-left;
    const sample=Math.round(i*33/(count-1));
    const height=lerp(.10,.98,signalIdleHeight(sample,131.125));
    // One consistent fine gap between all photographic strips.
    slices.push({left:left/w,width:lane/w,gap:(gapPx===null?Math.min(.8,lane*.2):Math.min(gapPx,lane*.82))/w,height});
  }
  return {slices};
}
function heroScrollTravel(){
  // Give the column breakup about 35% more scroll travel; keep its
  // final stage visible on unusually short viewports.
  const original=Math.max(150,Math.min(340,hero.clientWidth*.19));
  return Math.min(original*1.35,Math.max(original,hero.clientHeight*.58));
}
function prepareHeroMask(){
  const box=hero.getBoundingClientRect(),w=box.width,h=box.height;
  if(!w||!h)return;
  // The video, logo tile, headline, description, and CTA are all in
  // this same clipped layer. No protected rectangle interrupts the gaps.
  const gap=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hero-column-gap"));
  heroSource=buildSignalMask(w,Number.isFinite(gap)?Math.max(0,gap):1.4);
  const ns='http://www.w3.org/2000/svg';
  heroSource.rects=heroSource.slices.map(()=>document.createElementNS(ns,'rect'));
  heroSignalClip.replaceChildren(...heroSource.rects);
  heroLastProgress=-1;
  hero.classList.add('has-columns');
  drawHeroMask(smooth(scrollY/heroScrollTravel()));
}
function setHeroRect(rect,x,y,width,height){
  rect.setAttribute('x',x);
  rect.setAttribute('y',y);
  rect.setAttribute('width',Math.max(0,width));
  rect.setAttribute('height',Math.max(0,height));
}
// Both media sections share the same independent rectangular slices.
function paintSignalMask(source,layer,clipId,progress){
  if(progress===0){layer.style.clipPath='inset(0)';return;}
  source.slices.forEach((slice,i)=>{
    const height=lerp(1,slice.height,progress);
    const gap=slice.gap*progress;
    setHeroRect(source.rects[i],slice.left+gap/2,(1-height)/2,slice.width-gap,height);
  });
  layer.style.clipPath='url(#'+clipId+')';
}
function drawHeroMask(progress){
  if(!heroSource)return;
  if(reducedMotion.matches)progress=0;
  if(Math.abs(progress-heroLastProgress)<.0003)return;
  heroLastProgress=progress;
  paintSignalMask(heroSource,heroLayer,'hero-signal-clip',progress);
}
const ctaLayer=cta.querySelector('.mask-photo');
const ctaSignalClip=document.getElementById('cta-signal-clip');
let ctaSource=null,ctaLastProgress=-1;
function prepareCtaMask(){
  const box=cta.getBoundingClientRect();
  if(!box.width||!box.height)return;
  // The booking card remains outside the clipped photograph.
  ctaSource=buildSignalMask(box.width);
  const ns='http://www.w3.org/2000/svg';
  ctaSource.rects=ctaSource.slices.map(()=>document.createElementNS(ns,'rect'));
  ctaSignalClip.replaceChildren(...ctaSource.rects);
  ctaLastProgress=-1;drawCtaMask(box);
}
function drawCtaMask(box=cta.getBoundingClientRect()){
  if(!ctaSource)return;
  // Assemble the image when entering from the dark audience section, then
  // use the same forward dismantling as the hero when leaving for the white footer.
  const enter=1-smooth(clamp((innerHeight*.86-box.top)/(innerHeight*.70)));
  // Start the footer breakup a little earlier and keep its endpoint intact.
  const exit=smooth(clamp((innerHeight*.80-box.bottom)/(innerHeight*.71)));
  const progress=reducedMotion.matches?0:Math.max(enter,exit);
  cta.style.backgroundColor=enter>0?'var(--interlude-wine)':'var(--white)';
  if(Math.abs(progress-ctaLastProgress)<.0003)return;
  ctaLastProgress=progress;
  paintSignalMask(ctaSource,ctaLayer,'cta-signal-clip',progress);
}
const ctaMaskObserver=new ResizeObserver(prepareCtaMask);
ctaMaskObserver.observe(cta);
const heroObserver=new ResizeObserver(prepareHeroMask);
heroObserver.observe(hero);
window.addEventListener('soundcheck:hero-gap',prepareHeroMask);
document.fonts?.ready.then(prepareHeroMask);

// Play the supplied hero MP4 muted and looped only while visible; retain
// its first frame if playback fails or reduced motion is requested.
// Both media and the overlay share the same scroll mask.
function initHeroVideo(){
  if(!heroVideo||!(heroVideo.getAttribute('src')||heroVideo.querySelector('source[src]')))return;
  let inView=true;
  const stop=()=>{heroVideo.pause();heroVideo.hidden=true;};
  const sync=()=>{
    if(reducedMotion.matches){stop();return;}
    if(!inView||document.hidden){heroVideo.pause();return;}
    heroVideo.muted=true;
    // Expose the matching poster before playing: Safari can refuse to start
    // a hidden video even when it is muted and marked playsinline.
    heroVideo.hidden=false;
    heroVideo.play().catch(()=>{heroVideo.hidden=true;});
  };
  heroVideo.addEventListener('error',stop);
  heroVideo.addEventListener('loadeddata',sync);
  reducedMotion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.01});
  observer.observe(hero);
  sync();
}
initHeroVideo();
const audienceStage=document.querySelector('.audience-stage');
const audienceList=document.querySelector('.audience-list');
const audienceItems=[...audienceList.children];
audienceList.classList.add('is-enhanced');
let selectedAudience=-1;
function setAudience(index){
  if(index===selectedAudience)return;
  selectedAudience=index;
  audienceItems.forEach((el,i)=>{
    el.classList.toggle('is-active',i===index);
    if(reducedMotion.matches)el.removeAttribute('aria-hidden');
    else el.setAttribute('aria-hidden',String(i!==index));
  });
}
let scrollFrame=0;
function onScroll(){
  scrollFrame=0;
  drawHeroMask(smooth(window.scrollY/heroScrollTravel()));
  drawCtaMask();
  const stage=audienceStage.getBoundingClientRect();
  const audienceHeight=audienceStage.querySelector('.audience-copy').clientHeight;
  const range=Math.max(1,stage.height-audienceHeight);
  const progress=clamp(-stage.top/range);
  // Give each audience headline an equal share of the longer scroll sequence.
  // The two-line grid stays fixed, including when the user reverses direction.
  setAudience(Math.min(audienceItems.length-1,Math.floor(progress*audienceItems.length)));
  updateCardScroll();
}
function scheduleScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(onScroll)}
window.addEventListener('scroll',scheduleScroll,{passive:true});
window.addEventListener('resize',()=>{prepareHeroMask();prepareCtaMask();measureCardScroll();scheduleScroll()});
window.addEventListener('pageshow',scheduleScroll);
reducedMotion.addEventListener('change',()=>{ctaLastProgress=-1;heroLastProgress=-1;selectedAudience=-1;measureCardScroll();scheduleScroll()});

// Three different operations from the very same Line Lab, preserving the
// original 25-bar geometry, seeded spacing, phase and interference formulas.
const linePresets=[
  {count:25,spacing:'irregular',variation:70,seed:1706,mode:'tuning',motion:'phase',amp:96,length:94,spread:100,weight:270,contrast:55,speed:2.15,frequency:1.85,expressive:true},
  {count:45,spacing:'harmony',mode:'interference',motion:'phase',amp:100,length:94,weight:265,contrast:60,speed:2.35,frequency:2.45,detune:1.12,expressive:true},
  {count:28,spacing:'even',mode:'resonance',motion:'breath',amp:98,length:100,spread:100,weight:275,contrast:48,speed:2.05,frequency:1.9,expressive:true}
];
const animatables=[];
const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target._animation.visible=entry.isIntersecting;
},{threshold:.04});
function observeAnimation(element,record){
  element._animation=record;record.visible=false;animatables.push(record);visibility.observe(element);
}
function lineRenderer(svg,w,h,preset,fg='var(--blackberry)'){
  const state={...lab.defaults,...preset,artboard:'free',frameW:w,frameH:h,wordmark:false,orientation:'vertical'};
  function frame(t){
    const g=lab.geometry(lab.motionState(state,t));
    if(!preset.expressive)return g.result;
    return g.result.map((l,i,all)=>{
      const u=i/Math.max(1,all.length-1),phase=t*3.15+u*11.8;
      const attack=Math.pow(.5+.5*Math.sin(phase+Math.sin(u*19)*.6),2.4);
      const response=.5+.5*Math.sin(t*5.4-u*17.3+1.2);
      const envelope=.17+.95*Math.max(attack,response*.66);
      const mid=(l.lo+l.hi)/2+Math.sin(t*2.1+u*12.4)*6;
      const half=(l.hi-l.lo)*envelope/2;
      const pitch=Math.min(i?l.x-all[i-1].x:Infinity,i<all.length-1?all[i+1].x-l.x:Infinity);
      return {...l,lo:mid-half,hi:mid+half,weight:Math.min(l.weight*(.84+.45*attack),pitch*.58)};
    });
  }
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.setAttribute('preserveAspectRatio',preset.expressive?'none':'xMidYMid meet');
  // Sample the entire cycle once to choose a stable artboard fit. The scale
  // does not pulse as the geometry moves and nothing is cut off.
  let ex=0,ey=0,xMin=Infinity,xMax=-Infinity;
  for(let i=0;i<160;i++){
    const g=frame(i/160*20);
    for(const l of g){ex=Math.max(ex,Math.abs(l.x-92)+l.weight/2);ey=Math.max(ey,Math.abs(l.lo-52.58)+l.weight/2,Math.abs(l.hi-52.58)+l.weight/2);xMin=Math.min(xMin,l.x);xMax=Math.max(xMax,l.x)}
  }
  const fit=Math.min(w*.48/Math.max(ex,1),h*.475/Math.max(ey,1));
  const ns='http://www.w3.org/2000/svg',group=document.createElementNS(ns,'g');
  // The original uniform artboard fit remains for the CTA. For the three
  // steps, independent horizontal/vertical fitting fills the grid cell,
  // rather than allowing the height limit to squeeze the whole waveform.
  const pad=2.5,xFit=(w-2*pad)/Math.max(xMax-xMin,1);
  if(!preset.expressive){
    // The CTA has a deliberately wider, centered signal envelope. The fit is
    // fixed across the entire cycle, so individual lines move without resizing the artboard.
    const sx=preset.wideFit?w*.42/Math.max(ex,1):fit;
    const sy=preset.wideFit?h*.39/Math.max(ey,1):fit;
    group.setAttribute('transform','translate('+w/2+' '+h/2+') scale('+sx+' '+sy+') translate(-92 -52.58)');
  }
  group.style.stroke=fg; group.setAttribute('stroke-linecap','butt'); svg.replaceChildren(group);
  const lines=Array.from({length:state.count*state.copies},()=>{const l=document.createElementNS(ns,'line');group.append(l);return l});
  function draw(t){
    const g=frame(t);
    let yFit=1,yCenter=0;
    if(preset.expressive){
      const yMin=Math.min(...g.map(l=>l.lo)),yMax=Math.max(...g.map(l=>l.hi));
      // Maintain a large silhouette, but let the amplitude breathe
      // asynchronously as the individual bars attack and release.
      const volume=.80+.20*(.5+.5*(.67*Math.sin(t*1.45)+.33*Math.sin(t*2.62+1.1)));
      yFit=(h-8)*volume/Math.max(yMax-yMin,1);
      yCenter=(yMin+yMax)/2;
    }
    for(let i=0;i<lines.length;i++){
      const el=lines[i],l=g[i];if(!l){el.style.display='none';continue}
      el.style.display='';
      if(preset.expressive){
        const x=pad+(l.x-xMin)*xFit;
        const spacing=Math.min(i?l.x-g[i-1].x:Infinity,i<g.length-1?g[i+1].x-l.x:Infinity)*xFit;
        // Thicken lines without ever letting neighboring strokes touch.
        const weight=Math.max(0,Math.min(2.8,spacing*.62,Math.max(1.2,l.weight*xFit*1.22)));
        el.setAttribute('x1',x);el.setAttribute('x2',x);
        el.setAttribute('y1',h/2+(l.lo-yCenter)*yFit);el.setAttribute('y2',h/2+(l.hi-yCenter)*yFit);
        el.setAttribute('stroke-width',weight);
      }else{
        el.setAttribute('x1',l.x);el.setAttribute('x2',l.x);
        el.setAttribute('y1',l.lo);el.setAttribute('y2',l.hi);
        el.setAttribute('stroke-width',l.weight);
      }
      el.setAttribute('opacity',l.opacity);
    }
  }
  draw(0);return draw;
}
// Three rectangular studies derived from the supplied sketches. The top
// and bottom edges are fixed; weight and spacing, never height, carry motion.
function stepBarcodeGeometry(index,t=0,p=.5,amount=0){
  const w=271,h=125,pad=2.5,span=w-2*pad,top=3,height=h-2*top;
  const gauss=(u,c,s)=>Math.exp(-(((u-c)/s)**2));
  const a=clamp(amount);
  if(index<2){
    // Study 1: twenty fine strokes. Study 2: nine heavy strokes that almost
    // close their gaps. Both follow the exact linear weight progression
    // and regular left-edge spacing of the reference.
    const n=index===0?20:9,min=index===0?.35:6.3,max=index===0?6.35:31.8;
    const pitch=(span-max)/(n-1);
    return Array.from({length:n},(_,i)=>{
      const u=i/(n-1),idle=lerp(min,max,u);
      const focus=gauss(u,p,index===0?.19:.23);
      const wave=.5+.5*Math.sin(t*(index===0?3.2:2.45)-u*Math.PI*2.4);
      const activeMax=i===n-1?max:(index===0?pitch*.78:pitch-.7);
      const signal=index===0?.68*wave+.32*focus:.55*wave+.45*focus;
      const live=lerp(min,activeMax,signal);
      return {x:pad+i*pitch,y:top,width:lerp(idle,live,a),height};
    });
  }
  // Study 3: equal-weight strokes. The spacing compresses towards the
  // centre, then opens again. The compressed region responds to the cursor
  // while the first and last edges remain fixed to the shared frame.
  const n=25,weight=3.8;
  const weights=Array.from({length:n-1},(_,i)=>{
    const u=(i+.5)/(n-1);
    const rest=.24+1.95*Math.pow(Math.abs(2*u-1),1.65);
    const focus=gauss(u,p,.15);
    const wave=.5+.5*Math.sin(t*2.7-u*Math.PI*3.2);
    const live=.17+2.15*(1-focus)*(.36+.64*wave);
    return lerp(rest,live,a);
  });
  const remaining=span-n*weight,minimum=.65;
  const room=remaining-minimum*(n-1),sum=weights.reduce((x,y)=>x+y,0);
  let x=pad;
  return Array.from({length:n},(_,i)=>{
    const bar={x,y:top,width:weight,height};
    x+=weight+(i<n-1?minimum+room*weights[i]/sum:0);
    return bar;
  });
}
function createStepSignal(step,art,svg,index){
  const ns='http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox','0 0 271 125');
  svg.setAttribute('preserveAspectRatio','none');
  const group=document.createElementNS(ns,'g');
  group.style.fill='var(--blackberry)';
  const bars=stepBarcodeGeometry(index).map(()=>{
    const el=document.createElementNS(ns,'rect');group.append(el);return el;
  });
  svg.replaceChildren(group);
  let hovered=false,focused=false,pointer=.5,smoothPointer=.5;
  let engagement=0,clock=0,lastT=null;
  function position(event){
    if(!Number.isFinite(event.clientX))return;
    const rect=art.getBoundingClientRect();
    if(rect.width>0)pointer=clamp((event.clientX-rect.left)/rect.width);
  }
  art.addEventListener('pointerenter',event=>{
    if(reducedMotion.matches||event.pointerType==='touch')return;
    position(event);hovered=true;
  });
  art.addEventListener('pointermove',event=>{
    if(hovered&&event.pointerType!=='touch')position(event);
  });
  art.addEventListener('pointerleave',()=>{hovered=false});
  art.addEventListener('focus',()=>{focused=Boolean(art.matches?.(':focus-visible'))});
  art.addEventListener('blur',()=>{focused=false});
  function draw(t){
    const dt=lastT===null?0:clamp(t-lastT,0,.10);lastT=t;
    const active=!reducedMotion.matches&&(hovered||focused||art.classList.contains('is-playing'));
    engagement=lerp(engagement,active?1:0,1-Math.exp(-dt*(active?10:6)));
    if(engagement<.0001)engagement=0;
    clock+=dt*(.06+1.6*engagement);
    const autoPointer=.5+.39*Math.sin(clock*1.05+index*.7);
    smoothPointer=lerp(smoothPointer,hovered?pointer:autoPointer,1-Math.exp(-dt*12));
    const geometry=stepBarcodeGeometry(index,clock,smoothPointer,engagement);
    geometry.forEach((b,i)=>{
      for(const key of ['x','y','width','height'])bars[i].setAttribute(key,b[key]);
    });
  }
  function motionPreference(){
    art.disabled=false;
    if(reducedMotion.matches){hovered=focused=false;engagement=0;clock=0;lastT=null;draw(0)}
  }
  reducedMotion.addEventListener('change',motionPreference);
  motionPreference();draw(0);
  return draw;
}
// Single-axis signal: a stable, irregular set of lanes. Heights evolve
// slowly at rest, while pointer motion excites only neighbouring lanes.
function createLongitudinalField(container,svg){
  const ns='http://www.w3.org/2000/svg';
  const hash=signalHash,noise=signalNoise;
  let w=0,h=0,lines=[],edges=[],lastClock=null;
  const mouse={x:.5,y:.5,targetX:.5,targetY:.5,active:false,amount:0,impulse:0};
  // Only the signal's own right-hand area reacts; the separate left
  // copy remains quiet when the pointer moves across it.
  const surface=container;
  function follow(event){
    if(reducedMotion.matches||event.pointerType==='touch')return;
    const rect=container.getBoundingClientRect();
    if(!rect.width||!rect.height||!Number.isFinite(event.clientX)||!Number.isFinite(event.clientY))return;
    const x=clamp((event.clientX-rect.left)/rect.width);
    const y=clamp((event.clientY-rect.top)/rect.height);
    if(!mouse.active&&mouse.amount<.03){mouse.x=x;mouse.y=y;}
    if(!mouse.active||Math.hypot(x-mouse.targetX,y-mouse.targetY)>.0002)mouse.impulse=1;
    mouse.targetX=x;mouse.targetY=y;
    mouse.active=true;
  }
  surface.addEventListener('pointerenter',follow);
  surface.addEventListener('pointermove',follow);
  const release=()=>{mouse.active=false;mouse.impulse=0};
  surface.addEventListener('pointerleave',release);
  surface.addEventListener('pointercancel',release);
  // Compact support: bars outside this region retain their exact idle
  // geometry, rather than being squeezed by a full-width redistribution.
  const influence=(x,r)=>1-smooth(Math.abs(x-mouse.x)/r);
  function draw(t){
    const dt=lastClock===null?0:clamp(t-lastClock,0,.10);
    lastClock=t;
    const n=lines.length;
    if(!n)return;
    mouse.amount=lerp(mouse.amount,mouse.active?1:0,1-Math.exp(-dt*(mouse.active?18:9)));
    mouse.x=lerp(mouse.x,mouse.targetX,1-Math.exp(-dt*22));
    mouse.y=lerp(mouse.y,mouse.targetY,1-Math.exp(-dt*22));
    mouse.impulse*=Math.exp(-dt*3.5);
    const motion=mouse.amount;
    const live=motion*(.38+.62*mouse.impulse);
    const shifted=edges.slice();
    // Shift a shared boundary a little during mouse movement. Because
    // neighbouring lines share that boundary they cannot cross or overlap.
    for(let i=1;i<n;i++){
      const u=edges[i]/w;
      const d=(u-mouse.x)/.115;
      const available=Math.min(edges[i]-edges[i-1],edges[i+1]-edges[i]);
      shifted[i]+=available*.32*motion*mouse.impulse*d*influence(u,.115)*3;
    }
    for(let i=0;i<n;i++){
      const u=(edges[i]+edges[i+1])/(2*w);
      // Stable x coordinates at rest. More extreme changes in height than
      // width, with quiet plateaus and little accents rather than a breath.
      const phase=hash(i,0,11)*1.4;
      let height=signalIdleHeight(i,t);
      const local=influence(u,.135)*live;
      const amplitude=Math.abs(mouse.y-.5)*2;
      const fast=noise(i*.61,t*1.75+phase,71);
      const response=clamp(.07+.57*amplitude+.36*fast,.025,.92);
      height=lerp(height,response,local*.96);
      const left=shifted[i],right=shifted[i+1],lane=right-left;
      const center=(left+right)/2;
      // Thin, irregular separators preserve Soundcheck's individual line
      // construction while allowing the field to read as one signal.
      const gap=signalLaneGap(lane,i);
      const width=Math.max(.4,lane-gap);
      const half=height*h/2,el=lines[i];
      el.setAttribute('x1',center);el.setAttribute('x2',center);
      el.setAttribute('y1',h/2-half);el.setAttribute('y2',h/2+half);
      el.setAttribute('stroke-width',width);
    }
  }
  function resize(){
    const width=container.clientWidth,height=container.clientHeight;
    if(!width||!height||width===w&&height===h)return;
    w=width;h=height;
    // One row of 34 units at desktop, scaled down for narrow screens.
    const count=Math.max(12,Math.min(34,Math.round(w/29)));
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.setAttribute('preserveAspectRatio','none');
    const group=document.createElementNS(ns,'g');
    group.style.stroke='var(--magentic)';
    group.setAttribute('stroke-linecap','butt');
    lines=Array.from({length:count},()=>{
      const el=document.createElementNS(ns,'line');group.append(el);return el;
    });
    // Unequal, deterministic widths, independent of the noise clock.
    const widths=signalLaneWeights(count);
    const total=widths.reduce((sum,v)=>sum+v,0);
    edges=[0];
    for(const v of widths)edges.push(edges.at(-1)+w*v/total);
    edges[count]=w;
    svg.replaceChildren(group);
    draw(lastClock??0);
  }
  reducedMotion.addEventListener('change',()=>{
    if(reducedMotion.matches){release();mouse.amount=0;draw(lastClock??0);}
  });
  resize();
  const observer=new ResizeObserver(resize);observer.observe(container);
  return draw;
}
// The booking graphic keeps its irregular, deterministic lane spacing.
function studyLanes(n,seed,pad=.045){
  const weights=Array.from({length:n-1},(_,i)=>.7+.65*signalHash(i,0,seed));
  const sum=weights.reduce((a,b)=>a+b,0);
  let x=pad;
  return Array.from({length:n},(_,i)=>{
    const pos=x;if(i<n-1)x+=weights[i]/sum*(1-2*pad);return pos;
  });
}
// The two practice cards now use Adi's actual Line Lab constructions.
// The pink radial composition has a full circle, four semicircles and
// four quarter circles, all on the same 9-rib grid with a 1-rib gutter.
function radialChordGeometry(p){
  const g=lab.pPartsGeometry(p,400,400);
  const chords=g.parts.flatMap(tile=>tile.lines.map(seg=>({
    x:(g.dx+seg[0]*g.unit)/400,
    lo:(g.dy+seg[1]*g.unit)/400,
    hi:(g.dy+seg[3]*g.unit)/400,
    row:tile.row,
    stroke:g.stroke*g.unit*.943
  })));
  return t=>chords.map(({x,lo,hi,row,stroke})=>{
    // A slow center-out pulse travels through the individual chord lengths.
    // The half/quarter-circle baselines remain fixed, and the complete
    // original composition is restored before each pulse.
    const phase=((t/5.2)%1+1)%1;
    const delay=Math.abs(x-.5)*.42;
    const q=clamp((phase-delay)/.60);
    const pulse=smooth(q/.28)*smooth((1-q)/.35);
    const length=(hi-lo)*(1-.26*pulse);
    const anchor=row===0?hi:row===2?lo:(lo+hi)/2;
    const y1=row===0?anchor-length:row===2?anchor:anchor-length/2;
    return [x,y1,x,y1+length,stroke];
  });
}
function createSignalStudy(svg,w,h,geometry,fg,bg=null){
  const ns='http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.setAttribute('preserveAspectRatio','none');
  const group=document.createElementNS(ns,'g');
  group.style.stroke=fg;group.setAttribute('stroke-linecap','butt');
  const prototype=geometry(0);
  const nodes=prototype.map(()=>{const n=document.createElementNS(ns,'line');group.append(n);return n;});
  if(bg){
    const rect=document.createElementNS(ns,'rect');
    rect.setAttribute('width',w);rect.setAttribute('height',h);rect.style.fill=bg;
    svg.replaceChildren(rect,group);
  }else svg.replaceChildren(group);
  function draw(t,segments=geometry(t)){
    segments.forEach(([x,y,x2,y2,sw],i)=>{
      const n=nodes[i];if(!n)return;
      n.setAttribute('x1',x*w);n.setAttribute('y1',y*h);
      n.setAttribute('x2',x2*w);n.setAttribute('y2',y2*h);
      n.setAttribute('stroke-width',sw);
    });
  }
  draw(0);return draw;
}
// One interactive signal surface in the booking card. No microphone or
// audio: the graphic responds to the pointer and ordinary form engagement.
function bookingSignalGeometry(x=.5,y=.5,amount=0,impulse=0,t=0){
  const n=33,xs=studyLanes(n,139,.045);
  return xs.map((u,i)=>{
    const detail=signalNoise(i*.59,0,123);
    const restMid=.5+.38*(signalNoise(i*.51,0,67)-.5);
    const restLength=.075+.36*Math.pow(detail,1.35);
    const local=(1-smooth(Math.abs(u-x)/.24))*clamp(amount);
    const attack=.38+.62*clamp(impulse);
    const ripple=.5+.5*Math.cos(t*6.4-Math.abs(u-x)*24+i*.12);
    const liveLength=.15+.57*(.58*attack+.42*ripple);
    const len=lerp(restLength,liveLength,local);
    const liveMid=lerp(restMid,y,.87);
    const mid=clamp(lerp(restMid,liveMid,local),.035+len/2,.965-len/2);
    const width=.9+1.4*local*attack;
    return [u,mid-len/2,u,mid+len/2,width];
  });
}
// A quietly evolving idle composition. As in the original button wave,
// fixed x positions are preserved; only stroke lengths and centers drift.
// Noise curves and offset wave phases keep adjacent strokes asynchronous.
function bookingIdleGeometry(t){
  const xs=studyLanes(33,139,.045);
  return xs.map((u,i)=>{
    const phase=signalHash(i,0,217)*1.8;
    const slow=t*.55+phase;
    const wave=.5+.5*Math.sin(t*.92-u*11.4+phase);
    const detail=signalNoise(i*.72,slow*.77,123);
    const center=signalNoise(i*.51,slow*.60,67);
    const envelope=.58*detail+.42*wave;
    const len=.075+.49*Math.pow(envelope,1.3);
    const mid=clamp(.5+.32*(center-.5)+.072*Math.sin(t*.8+u*12.4),.035+len/2,.965-len/2);
    return [u,mid-len/2,u,mid+len/2,.9+.32*envelope];
  });
}
function createBookingSignal(container,svg){
  const form=document.getElementById('call-form');
  const fields=[...form.querySelectorAll('input')];
  const render=createSignalStudy(svg,346,215,()=>bookingSignalGeometry(),'var(--blackberry)');
  let state=bookingSignalGeometry();
  let hovered=false,formFocus=-1,fieldUntil=-1,tapUntil=-1,positionX=.5,positionY=.5;
  let x=.5,y=.5,impulse=0,last=null,clock=0;
  function position(e){
    const b=container.getBoundingClientRect();
    if(!b.width||!b.height)return;
    positionX=clamp((e.clientX-b.left)/b.width);
    positionY=clamp((e.clientY-b.top)/b.height);
  }
  function follow(e){
    if(reducedMotion.matches||e.pointerType==='touch')return;
    const oldX=positionX,oldY=positionY;position(e);
    if(!hovered){x=positionX;y=positionY;}
    if(!hovered||Math.hypot(positionX-oldX,positionY-oldY)>.0002)impulse=1;
    hovered=true;
  }
  function leave(){
    // Release from the actual rendered frame into the moving idle field.
    hovered=false;fieldUntil=-1;
  }
  container.addEventListener('pointerenter',follow);
  container.addEventListener('pointermove',follow);
  container.addEventListener('pointerleave',leave);
  container.addEventListener('pointercancel',()=>{leave();tapUntil=-1;});
  container.addEventListener('pointerdown',e=>{
    if(reducedMotion.matches||e.pointerType!=='touch')return;
    position(e);x=positionX;y=positionY;impulse=1;tapUntil=clock+.75;
  });
  function pulseField(field){
    const index=fields.indexOf(field);
    if(index<0||reducedMotion.matches)return;
    formFocus=index;impulse=1;fieldUntil=clock+.85;
    if(!hovered){x=(index+1)/(fields.length+1);y=.5;}
  }
  form.addEventListener('focusin',e=>pulseField(e.target));
  form.addEventListener('focusout',e=>{
    if(!fields.includes(e.relatedTarget)){formFocus=-1;fieldUntil=-1;}
  });
  form.addEventListener('input',e=>pulseField(e.target));
  function reset(){
    hovered=false;formFocus=-1;fieldUntil=tapUntil=-1;impulse=0;last=null;clock=0;
    state=bookingSignalGeometry();render(0,state);
  }
  reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)reset();});
  function draw(t){
    if(reducedMotion.matches)return;
    const dt=last===null?0:clamp(t-last,0,.1);last=t;clock+=dt;
    const pointerActive=hovered||clock<tapUntil;
    const fieldActive=formFocus>=0&&clock<fieldUntil;
    const active=pointerActive||fieldActive;
    if(active){
      const targetX=pointerActive?positionX:((formFocus+1)/(fields.length+1));
      const targetY=pointerActive?positionY:.5;
      x=lerp(x,clamp(targetX),1-Math.exp(-dt*18));
      y=lerp(y,targetY,1-Math.exp(-dt*18));
    }
    impulse*=Math.exp(-dt*2.8);
    const idle=bookingIdleGeometry(clock);
    const live=active?bookingSignalGeometry(x,y,1,impulse,clock):null;
    // Keep the signal in motion at rest. Near the cursor or active field,
    // the stronger live response is blended with the continuously moving
    // baseline. The existing frame is never replaced abruptly on exit.
    state=state.map((line,i)=>{
      const influence=active?1-smooth(Math.abs(line[0]-x)/.24):0;
      const mix=1-Math.exp(-dt*(2.2+12.8*influence));
      return line.map((n,j)=>{
        const target=active?lerp(idle[i][j],live[i][j],influence):idle[i][j];
        return lerp(n,target,mix);
      });
    });
    render(t,state);
  }
  return draw;
}
// The approved third practice card continues to use the original Line Lab
// pattern and kinetic frame renderer, with no change to its appearance.
function createLabPattern(svg,p,w,h,id,phaseOffset=0,transparent=false){
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.setAttribute('preserveAspectRatio','xMidYMid slice');
  const art=lab.pArtwork(p,w,h,transparent,phaseOffset);
  svg.innerHTML=art.body.replace(/patternKineticClip/g,'patternKineticClip-'+id).replace(/patternClip/g,'patternClip-'+id);
  // CSS paints keep the palette live even when this artwork is paused.
  svg.querySelectorAll('[fill],[stroke],[color]').forEach(node=>{
    for(const property of ['fill','stroke','color']){
      const value=node.getAttribute(property);
      if(value?.startsWith('var('))node.style.setProperty(property,value);
    }
  });
  const parts=[...svg.querySelectorAll('[data-pattern-part]')];
  const lineNodes=parts.flatMap(part=>[...part.querySelectorAll('line')]);
  return t=>{
    const frame=lab.pKineticFrame(p,art.g,t*p.speed+phaseOffset);
    for(let i=0;i<parts.length;i++){
      parts[i].setAttribute('transform',frame.transforms[i]);
      parts[i].setAttribute('stroke-width',frame.strokes[i]);
    }
    for(let i=0;i<lineNodes.length;i++){
      const seg=frame.segments[i];if(!seg)continue;
      const n=lineNodes[i];
      n.setAttribute('x1',seg[0]);n.setAttribute('y1',seg[1]);
      n.setAttribute('x2',seg[2]);n.setAttribute('y2',seg[3]);
    }
  };
}
function setTime(el,progress,seconds=26){
  const remaining=Math.max(0,Math.ceil(seconds-progress));
  el.textContent='00:'+String(remaining).padStart(2,'0');
}
if(lab){
  document.querySelectorAll('.step').forEach((step,i)=>{
    const art=step.querySelector('.step-art'),svg=art.querySelector('.live-line');
    const draw=createStepSignal(step,art,svg,i);
    art.classList.add('has-live');
    // The line artwork animates independently of its audio control.
    observeAnimation(art,{running:true,t:0,last:0,lastRender:0,frameInterval:16,draw});
  });
  const ctaArt=document.querySelector('.cta-art');
  const ctaDraw=createBookingSignal(ctaArt,ctaArt.querySelector('svg'));
  observeAnimation(ctaArt,{running:true,t:0,last:0,lastRender:0,frameInterval:16,draw:ctaDraw});
  // Card 1: dense mirrored horizontal half-circles, as in the dark reference.
  const darkPreset={...lab.pDefaults,module:'half',treatment:'scan',axis:'horizontal',rule:'mirror',fit:'bleed',columns:16,rows:16,gutter:7,scale:100,stroke:2.7,ribs:9,depth:53,motion:'radialScale',fg:'var(--blush-medium)',bg:'var(--blackberry)',speed:1.15};
  // Card 2: the large radial construction from the pink reference.
  const pinkPreset={...lab.pDefaults,module:'quarter',treatment:'scan',axis:'vertical',rule:'radial',fit:'bleed',columns:3,rows:3,gutter:10,scale:100,stroke:2.35,ribs:9,depth:0,fg:'var(--blackberry)',bg:'var(--blush-medium)'};
  // Third card remains exactly the original approved Lab preset.
  const thirdPreset={...lab.pDefaults,...lab.presets[5][1],columns:7,rows:5,gutter:2,stroke:.8,depth:68,motion:'lineShift',fg:'var(--magentic)',bg:'var(--blackberry)',speed:.83};
  document.querySelectorAll('[data-pattern]').forEach((container,i)=>{
    const svg=container.querySelector('svg'),index=Number(container.dataset.pattern);
    if(index===3){
      const draw=createLongitudinalField(container,svg);
      observeAnimation(container,{running:true,t:0,last:0,lastRender:0,frameInterval:16,draw});
      return;
    }
    const drawPattern=index===0
      ?createLabPattern(svg,darkPreset,400,400,'card-'+index,0)
      :index===1
      ?createSignalStudy(svg,377,422,radialChordGeometry(pinkPreset),pinkPreset.fg,pinkPreset.bg)
      :createLabPattern(svg,thirdPreset,377,422,'card-'+index,0);
    // Preserve the complete reference grid inside the slightly taller card.
    if(index===0)svg.setAttribute('preserveAspectRatio','none');
    const button=container.closest('.call-example')?.querySelector('.example-player'),clock=button?.querySelector('.example-time');
    const record={running:true,t:0,last:0,lastRender:0,frameInterval:32,draw(t){
      drawPattern(t);
      if(button){setTime(clock,t%26);button.style.setProperty('--progress',String((t%26)/26))}
    }};
    const sync=()=>{if(button){button.setAttribute('aria-pressed',String(record.running));button.setAttribute('aria-label',(record.running?'Pause':'Play')+' animated pattern');}};
    button?.addEventListener('click',e=>{e.stopPropagation();record.running=!record.running;record.last=0;sync()});
    observeAnimation(container,record);sync();
  });
}
// One animation clock; out-of-view content does not spend CPU drawing.
let activeCard=0;
function animate(now){
  if(!document.hidden&&!reducedMotion.matches){
    for(const a of animatables){
      const active=a.running&&a.visible;
      if(!active){a.last=0;continue}
      if(!a.last)a.last=now;
      a.t+=Math.min(.1,(now-a.last)/1000);a.last=now;
      // Pattern studies update 30fps; the line artwork is also vector-based.
      if(now-a.lastRender>=(a.frameInterval||32)){a.draw(a.t);a.lastRender=now;}
    }
  }else for(const a of animatables)a.last=0;
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Vertical scroll drives the sticky card gallery, smoothly in both directions.
// The existing arrow controls scroll to the corresponding position as well.
const calls=document.querySelector('.call-examples'),sticky=document.querySelector('.call-sticky');
const track=document.querySelector('.call-track'),cards=[...track.children];
const viewport=document.querySelector('.call-viewport');
const prev=document.querySelector('#call-prev'),next=document.querySelector('#call-next');
let cardOffsets=[],cardDistance=0,scrollTravel=1,lastCardPos=-1;
function measureCardScroll(){
  cardOffsets=cards.map(card=>card.offsetLeft-cards[0].offsetLeft);
  cardDistance=cardOffsets.at(-1)||0;
  scrollTravel=Math.max(innerHeight*1.35,cardDistance*.78);
  calls.style.setProperty('--scroll-travel',scrollTravel+'px');
  // The sticky gallery already contains bottom whitespace. Count it when
  // spacing the following interlude, so its visible top and bottom gaps match.
  const carousel=sticky.querySelector('.call-carousel');
  const existingGap=Math.max(0,sticky.getBoundingClientRect().bottom-carousel.getBoundingClientRect().bottom);
  const sectionGap=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--section-gap'))||120;
  const equalGap=Math.max(sectionGap,existingGap);
  calls.style.marginBottom=(equalGap-existingGap)+'px';
  document.querySelector('.brand-interlude').style.marginBottom=equalGap+'px';
  lastCardPos=-1;
}
function updateCardScroll(){
  if(!cardOffsets.length)return;
  if(reducedMotion.matches){track.style.transform='';cards.forEach(card=>{card.querySelector('button').tabIndex=0});prev.disabled=activeCard===0;next.disabled=activeCard===cards.length-1;return;}
  const rect=calls.getBoundingClientRect(),range=Math.max(1,calls.clientHeight-sticky.clientHeight);
  const raw=clamp(-rect.top/range);
  // A short hold at both ends before or after the uninterrupted translation.
  const pos=clamp((raw-.065)/.87)*cardDistance;
  if(Math.abs(pos-lastCardPos)<.06)return;
  lastCardPos=pos;
  track.style.transform='translate3d('+(-pos)+'px,0,0)';
  let nearest=0,min=Infinity;
  for(let i=0;i<cards.length;i++){
    const d=Math.abs(pos-cardOffsets[i]),pitch=Math.abs((cardOffsets[1]||cards[i].clientWidth));
    // The adjacent glass card remains visible as a faint preview.
    cards[i].style.setProperty('--card-opacity',String(lerp(.14,1,smooth(1-d/Math.max(1,pitch)))));
    if(d<min){nearest=i;min=d;}
  }
  if(nearest!==activeCard||!cards[nearest].classList.contains('is-active')){
    activeCard=nearest;
    cards.forEach((card,i)=>{
      const active=i===activeCard;
      card.classList.toggle('is-active',active);
      card.querySelector('button').tabIndex=active?0:-1;
      if(active)card.setAttribute('aria-current','true');else card.removeAttribute('aria-current');
    });
  }
  prev.disabled=activeCard===0;next.disabled=activeCard===cards.length-1;
}
function goCard(index){
  const i=clamp(index,0,cards.length-1);
  if(reducedMotion.matches){
    viewport.scrollTo({left:cardOffsets[i],behavior:'auto'});activeCard=i;
    prev.disabled=i===0;next.disabled=i===cards.length-1;return;
  }
  const raw=.065+.87*cardOffsets[i]/Math.max(1,cardDistance);
  const y=scrollY+calls.getBoundingClientRect().top+raw*Math.max(1,calls.clientHeight-sticky.clientHeight);
  window.scrollTo({top:y,behavior:'smooth'});
}
prev.addEventListener('click',()=>goCard(activeCard-1));
next.addEventListener('click',()=>goCard(activeCard+1));
cards.forEach((card,i)=>card.addEventListener('click',()=>{if(i!==activeCard)goCard(i)}));
document.querySelector('.call-carousel').addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();goCard(activeCard+(e.key==='ArrowRight'?1:-1))}
});
const cardObserver=new ResizeObserver(()=>{measureCardScroll();scheduleScroll()});cardObserver.observe(track);
measureCardScroll();prepareHeroMask();prepareCtaMask();onScroll();

const conversation=document.querySelector('.conversation');
const speaking=conversation.querySelector('.speaking-wave');
[7,14,9,18,11,6,15,8].forEach((h,i)=>{const node=document.createElement('i');node.style.setProperty('--wave-height',h+'px');node.style.setProperty('--wave-delay',(-i*.13)+'s');speaking.append(node)});
conversation.classList.add('is-ready');
// Start the exchange and muted video as the practice visual comes into view.
const practiceVideo=document.querySelector('.practice-video');
let practiceVisible=false;
function syncPracticeVideo(){
  if(!practiceVideo)return;
  if(practiceVisible&&!document.hidden&&!reducedMotion.matches){
    practiceVideo.muted=true;
    practiceVideo.play().catch(()=>{});
  }else practiceVideo.pause();
}
const conversationObserver=new IntersectionObserver(entries=>{
  for(const e of entries){
    practiceVisible=e.isIntersecting&&e.intersectionRatio>=.12;
    conversation.classList.toggle('is-visible',practiceVisible);
  }
  syncPracticeVideo();
},{threshold:.12});
conversationObserver.observe(conversation.closest('.practice-visual'));
reducedMotion.addEventListener('change',syncPracticeVideo);
document.addEventListener('visibilitychange',syncPracticeVideo);

const dialog=document.querySelector('.booking-dialog');
function showDialog(title,message){dialog.querySelector('#booking-title').textContent=title;dialog.querySelector('.dialog-message').textContent=message;dialog.showModal();}
document.querySelectorAll('[data-book-call]').forEach(b=>b.addEventListener('click',()=>document.querySelector('#book-a-call').scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth'})));
document.querySelectorAll('[data-dialog]').forEach(b=>b.addEventListener('click',()=>showDialog(b.dataset.dialog,'This link will be connected in the next stage.')));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.querySelector('#call-form').addEventListener('submit',e=>{
  e.preventDefault();
  const status=e.target.querySelector('.form-status');
  status.hidden=false;
  status.textContent='This is a prototype. No details were sent and no call was scheduled.';
});

// Compact section navigation closes as soon as a section is chosen.
const headerMenu=document.querySelector('.header-menu');
headerMenu?.addEventListener('click',event=>{if(event.target.closest('a'))headerMenu.open=false});
document.addEventListener('pointerdown',event=>{if(headerMenu?.open&&!headerMenu.contains(event.target))headerMenu.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&headerMenu?.open)headerMenu.open=false});
