/* Soundcheck's private, live palette tester. Q opens; X closes.
   Preview values are stored in this browser only, never written to source. */
(()=>{
  'use strict';
  const root=document.documentElement;
  const tokens=[
    ['blackberry','Blackberry · main ink'],
    ['magentic','Pink · all pink accents'],
    ['blush-medium','Red · audience / patterns'],
    ['white','White · page / reverse text'],
  ];
  const normalize=value=>{
    const clean=String(value).trim().replace(/^#/,'');
    if(/^[0-9a-f]{3}$/i.test(clean))return '#'+clean.split('').map(c=>c+c).join('').toLowerCase();
    if(/^[0-9a-f]{6}$/i.test(clean))return '#'+clean.toLowerCase();
    return null;
  };
  const defaults=Object.fromEntries(tokens.map(([key])=>[key,normalize(getComputedStyle(root).getPropertyValue('--'+key))]));
  const storageKey='soundcheck-palette-preview-v2';
  const colorRevision='2026-12-31-unified-pink';
  const committed=new Set(['magentic','blush-medium']);
  let values={...defaults};
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
    for(const [key] of tokens){
      // A committed Blackberry change supersedes previews from the old brand palette.
      if(committed.has(key)&&saved.__colorRevision!==colorRevision)continue;
      if(key==='blackberry' && normalize(saved?.__blackberryBase??'')!==defaults.blackberry)continue;
      const hex=normalize(saved?.[key]??'');if(hex)values[key]=hex;
    }
  }catch{}
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify({...values,__blackberryBase:defaults.blackberry,__colorRevision:colorRevision}));}catch{}
  }
  function apply(key,hex){
    values[key]=hex;
    if(hex===defaults[key])root.style.removeProperty('--'+key);
    else root.style.setProperty('--'+key,hex);
    if(key==='white')document.querySelector('meta[name="theme-color"]')?.setAttribute('content',hex);
  }
  for(const [key] of tokens)apply(key,values[key]);
  persist();
  const panel=document.createElement('aside');
  panel.className='palette-lab';panel.hidden=true;panel.setAttribute('aria-label','Live design controls');
  panel.innerHTML='<div class="palette-lab__header"><h2 class="palette-lab__title">Design controls</h2><span class="palette-lab__keys">Q / X</span><button class="palette-lab__close" type="button" aria-label="Close design controls (X)">×</button></div><div class="palette-lab__tabs" role="tablist" aria-label="Design controls"><button type="button" role="tab" aria-selected="true" data-tab="colors">Colors</button><button type="button" role="tab" aria-selected="false" data-tab="layout">Layout</button></div><div class="palette-lab__rows"></div><div class="palette-lab__layout" hidden><label for="hero-gap">Hero column gap</label><div class="palette-lab__range"><input type="range" id="hero-gap" min="0" max="28" step="0.2"><input type="number" aria-label="Hero column gap in pixels" min="0" max="28" step="0.2"><span>px</span></div><p>Scroll a little to reveal the column mask while adjusting.</p><button type="button" class="palette-lab__action" data-preview-mask>Preview mask</button></div><div class="palette-lab__footer"><button class="palette-lab__action" type="button" data-palette-reset>Reset</button><button class="palette-lab__action" type="button" data-palette-copy>Copy CSS</button><span class="palette-lab__status" role="status" aria-live="polite"></span></div>';
  const rows=panel.querySelector('.palette-lab__rows'),status=panel.querySelector('.palette-lab__status');
  const fields=new Map();
  function update(key,hex,source){
    apply(key,hex);
    const field=fields.get(key);
    if(source!==field.picker)field.picker.value=hex;
    if(source!==field.text)field.text.value=hex.toUpperCase();
    field.text.removeAttribute('aria-invalid');
    status.textContent='Live preview';
    persist();
  }
  for(const [key,label] of tokens){
    const row=document.createElement('div');row.className='palette-lab__row';
    const picker=document.createElement('input');picker.type='color';picker.id='palette-'+key;
    picker.className='palette-lab__swatch';picker.value=values[key];picker.setAttribute('aria-label',label);
    const name=document.createElement('label');name.className='palette-lab__name';name.htmlFor=picker.id;name.textContent=label;
    const hex=document.createElement('input');hex.type='text';hex.className='palette-lab__hex';hex.value=values[key].toUpperCase();
    hex.setAttribute('aria-label',label+' hex');hex.spellcheck=false;hex.autocomplete='off';hex.maxLength=7;
    fields.set(key,{picker,text:hex});
    picker.addEventListener('input',()=>update(key,picker.value,picker));
    picker.addEventListener('change',()=>update(key,picker.value,picker));
    // Six-digit colors are applied while typing; three-digit shorthand is accepted on commit.
    hex.addEventListener('input',()=>{
      if(/^#?[0-9a-f]{6}$/i.test(hex.value.trim()))update(key,normalize(hex.value),hex);
      else hex.removeAttribute('aria-invalid');
    });
    const commit=()=>{
      const color=normalize(hex.value);
      if(color){update(key,color);return;}
      hex.setAttribute('aria-invalid','true');status.textContent='Invalid hex';
    };
    hex.addEventListener('change',commit);
    hex.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit();hex.blur();}});
    row.append(picker,name,hex);rows.append(row);
  }
  const layout=panel.querySelector('.palette-lab__layout');
  const range=layout.querySelector('input[type=range]'),number=layout.querySelector('input[type=number]');
  const gapKey='soundcheck-hero-gap-v2',defaultGap=parseFloat(getComputedStyle(root).getPropertyValue('--hero-column-gap'))||1.4;
  let gap=defaultGap,activeTab='colors';
  try{const saved=localStorage.getItem(gapKey);if(saved!==null&&Number.isFinite(Number(saved)))gap=Math.min(28,Math.max(0,Number(saved)));}catch{}
  function applyGap(v){
    if(!Number.isFinite(v))return;
    gap=Math.round(Math.min(28,Math.max(0,v))*10)/10;
    root.style.setProperty('--hero-column-gap',gap+'px');
    range.value=number.value=String(gap);
    try{localStorage.setItem(gapKey,String(gap));}catch{}
    window.dispatchEvent(new Event('soundcheck:hero-gap'));
  }
  applyGap(gap);
  range.addEventListener('input',()=>applyGap(Number(range.value)));
  number.addEventListener('input',()=>{if(number.value!==''&&Number.isFinite(number.valueAsNumber))applyGap(number.valueAsNumber);});
  number.addEventListener('change',()=>applyGap(number.value===''?gap:Number(number.value)));
  const tabs=[...panel.querySelectorAll('[data-tab]')];
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    activeTab=tab.dataset.tab;
    tabs.forEach(t=>t.setAttribute('aria-selected',String(t===tab)));
    rows.hidden=activeTab!=='colors';layout.hidden=activeTab!=='layout';
    status.textContent='Live preview';
  }));
  layout.querySelector('[data-preview-mask]').addEventListener('click',()=>{
    const hero=document.querySelector('.hero-visual');
    if(hero)window.scrollTo({top:heroScrollTravel(),behavior:'smooth'});
  });
  const reset=panel.querySelector('[data-palette-reset]');
  reset.addEventListener('click',()=>{
    if(activeTab==='layout'){applyGap(defaultGap);status.textContent='Original gap';return;}
    for(const [key] of tokens)update(key,defaults[key]);
    try{localStorage.removeItem(storageKey);}catch{}
    status.textContent='Original colors';
  });
  panel.querySelector('[data-palette-copy]').addEventListener('click',async()=>{
    const css=activeTab==='layout'?':root { --hero-column-gap: '+gap+'px; }':':root {\n'+tokens.map(([key])=>'  --'+key+': '+values[key]+';').join('\n')+'\n}';
    try{
      if(!navigator.clipboard)throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(css);
      status.textContent='Copied';
    }catch{
      const text=document.createElement('textarea');text.value=css;text.style.cssText='position:fixed;left:-9999px;top:0';
      panel.append(text);text.select();
      try{status.textContent=document.execCommand('copy')?'Copied':'Copy unavailable';}catch{status.textContent='Copy unavailable';}
      text.remove();
    }
  });
  let previousFocus=null;
  function open(){
    if(!panel.hidden)return;
    previousFocus=document.activeElement;
    panel.hidden=false;status.textContent='Live preview';
    panel.querySelector('.palette-lab__close').focus({preventScroll:true});
  }
  function close(){
    if(panel.hidden)return;
    const focusWasInside=panel.contains(document.activeElement);
    panel.hidden=true;
    if(focusWasInside&&previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
  }
  panel.querySelector('.palette-lab__close').addEventListener('click',close);
  document.body.append(panel);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    const editing=e.target instanceof Element&&!!e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
    const key=e.key.toLowerCase();
    if(!panel.hidden&&(e.key==='Escape'||((e.code==='KeyX'||key==='x')&&(!editing||panel.contains(e.target))))){
      e.preventDefault();close();return;
    }
    if(editing)return;
    if(e.code==='KeyQ'||key==='q'){e.preventDefault();open();}
  });
})();
