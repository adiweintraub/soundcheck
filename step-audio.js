/* Original customer examples, one at a time. Hover starts playback where
   the browser permits it; click/tap is always an explicit play/pause action. */
(()=>{
  'use strict';
  const sources=['assets/customer-example-01.mp3','assets/customer-example-02.mp3','assets/customer-example-03.mp3'];
  const scripts=['Existing provider','Short on time','Unsure about the price'];
  const entries=[];
  let current=null;
  const resetDelay=3000,fadeDuration=550;
  const stamp=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
  function paint(e){
    const duration=e.audio.duration,t=e.audio.currentTime;
    e.progress.style.width=(duration>0?Math.min(100,100*t/duration):0)+'%';
    e.time.textContent=stamp(t||0)+(duration>0?' / '+stamp(duration):'');
    e.art.classList.toggle('is-playing',!e.audio.paused&&!e.audio.ended);
    e.art.setAttribute('aria-pressed',String(!e.audio.paused&&!e.audio.ended));
  }
  function cancelReset(e){
    if(e.resetTimer!==null){clearTimeout(e.resetTimer);e.resetTimer=null;}
  }
  function cancelFade(e){
    if(e.fadeFrame!==null){cancelAnimationFrame(e.fadeFrame);e.fadeFrame=null;}
  }
  function rewind(e){
    cancelReset(e);
    try{e.audio.currentTime=0;}catch{}
    paint(e);
  }
  function stop(e,reset=false){
    if(!e)return;
    e.sequence++;
    cancelFade(e);
    e.audio.pause();
    if(reset)rewind(e);
    else if(e.resetTimer===null){
      // Keep the paused position for three seconds, then rewind the player.
      e.resetTimer=setTimeout(()=>{
        e.resetTimer=null;
        if(current!==e&&e.audio.paused)rewind(e);
      },resetDelay);
    }
    e.art.classList.remove('is-playing');paint(e);
    if(current===e)current=null;
  }
  async function start(e){
    cancelReset(e);
    if(current===e&&!e.audio.paused)return;
    if(current&&current!==e){current.pinned=false;stop(current,false);}
    if(e.audio.ended)rewind(e);
    cancelFade(e);
    const sequence=++e.sequence;current=e;
    e.art.classList.remove('audio-unavailable','needs-gesture');
    try{
      // Start silently, then ramp up rather than cutting in at full volume.
      e.audio.volume=0;
      await e.audio.play();
      if(sequence!==e.sequence||current!==e){if(current!==e)e.audio.pause();return;}
      const startedAt=performance.now();
      const fade=now=>{
        if(sequence!==e.sequence||current!==e||e.audio.paused){e.fadeFrame=null;return;}
        const t=Math.max(0,Math.min(1,(now-startedAt)/fadeDuration));
        e.audio.volume=t*t*(3-2*t);
        e.fadeFrame=t<1?requestAnimationFrame(fade):null;
      };
      e.fadeFrame=requestAnimationFrame(fade);
      paint(e);
    }catch(err){
      if(sequence!==e.sequence)return;
      if(current===e)current=null;
      if(err?.name==='NotAllowedError')e.art.classList.add('needs-gesture');
      else if(err?.name!=='AbortError'){e.art.classList.add('audio-unavailable');e.time.textContent='Audio unavailable';}
      e.art.setAttribute('aria-pressed','false');
    }
  }
  document.querySelectorAll('.step-art').forEach((art,i)=>{
    const e={art,audio:new Audio(sources[i]),sequence:0,resetTimer:null,fadeFrame:null,progress:art.querySelector('.step-player__progress'),time:art.querySelector('.step-player__time'),pinned:false};
    e.audio.preload='metadata';
    art.title=scripts[i];
    art.setAttribute('aria-label','Play customer example: '+scripts[i]);
    entries.push(e);
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{if(!entries[0].isIntersecting){e.pinned=false;stop(e,false);}},{threshold:.01}).observe(art);}
    ['timeupdate','durationchange','loadedmetadata','play','pause'].forEach(name=>e.audio.addEventListener(name,()=>paint(e)));
    e.audio.addEventListener('ended',()=>{e.pinned=false;stop(e,true);});
    art.addEventListener('pointerenter',event=>{
      if(event.pointerType==='touch'||e.pinned)return;
      start(e);
    });
    art.addEventListener('pointerleave',()=>{if(!e.pinned)stop(e,false);});
    art.addEventListener('click',()=>{
      if(!e.audio.paused){e.pinned=false;stop(e,false);}
      else{e.pinned=true;start(e);}
    });
    art.addEventListener('keydown',event=>{if(event.key==='Escape'){e.pinned=false;stop(e,true);}});
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){entries.forEach(e=>{e.pinned=false;stop(e,false);});}});
})();
