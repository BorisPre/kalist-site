// KALIST site: white or black design, animations that play when visible (or on tap in the library), library filters, header shadow.
(()=>{
  const script=document.currentScript?.dataset,dark=()=>document.documentElement.dataset.design==='dark',engine=script?.live&&(()=>dark()&&script.liveNight||script.live);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=plate=>{
    const video=plate.querySelector('video');if(!video)return;
    if(!video.src)video.src=video.dataset.src;
    video.play().then(()=>plate.classList.add('playing')).catch(()=>{});
  };
  const stop=plate=>{const video=plate.querySelector('video');if(video&&!video.paused)video.pause();};
  // Guide steps and hero plates play while on screen; library tiles wait for a tap or a hover.
  const auto=[...document.querySelectorAll('.plate[data-auto]')];
  if(!still&&'IntersectionObserver'in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?start(e.target):stop(e.target)),{rootMargin:'120px 0px',threshold:.25});
    auto.forEach(p=>io.observe(p));
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('.plate .play');if(!button)return;
    e.preventDefault();start(button.closest('.plate'));
  });
  if(matchMedia('(hover: hover)').matches&&!still){
    document.querySelectorAll('.move .plate').forEach(p=>{
      p.addEventListener('mouseenter',()=>start(p));p.addEventListener('mouseleave',()=>stop(p));
    });
  }
  // Library filters
  const lib=document.querySelector('[data-library]');
  if(lib){
    const state={cat:'all',level:'all'};
    const count=document.querySelector('[data-count]');
    const apply=()=>{
      let n=0;
      lib.querySelectorAll('.move').forEach(m=>{const show=(state.cat==='all'||m.dataset.cat===state.cat)&&(state.level==='all'||m.dataset.level===state.level);m.hidden=!show;if(show)n++;});
      lib.querySelectorAll('.level-head').forEach(h=>{h.hidden=![...lib.querySelectorAll(`.move[data-level="${h.dataset.level}"]`)].some(m=>!m.hidden);});
      if(count)count.textContent=count.dataset.template.replace('{n}',n);
    };
    document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
      const kind=b.dataset.filter;state[kind]=b.dataset.value;
      document.querySelectorAll(`[data-filter="${kind}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      apply();
    }));
  }
  // YouTube: nothing is loaded from YouTube before this press; without JavaScript the link opens the video there.
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-yt]');if(!link||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    const box=document.createElement('div'),frame=document.createElement('iframe');
    box.className='yt-play';
    frame.src=`https://www.youtube-nocookie.com/embed/${link.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    frame.title=link.querySelector('img').alt;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    box.append(frame);link.replaceWith(box);frame.focus();
  });
  // The 3D model: the player and its files load only when the button is pressed. Without WebGL2 the button never shows.
  const boxes=engine&&globalThis.WebGL2RenderingContext&&globalThis.ResizeObserver?[...document.querySelectorAll('.live')]:[];
  const seen=boxes.length&&'IntersectionObserver'in window?new IntersectionObserver(list=>list.forEach(e=>{const m=e.target.model;if(m&&!still)e.isIntersecting?m.play():m.pause();})):null;
  boxes.forEach(box=>{
    const button=box.querySelector('.live-on'),label=button.querySelector('span'),tip=box.querySelector('.live-tip'),plate=box.querySelector('.plate'),words=button.dataset;let turn=0;
    const leave=()=>{turn++;box.model?.destroy();box.model=null;box.querySelector('.live-stage')?.remove();box.classList.remove('is-live');button.removeAttribute('aria-busy');label.textContent=words.on;tip.hidden=true;};
    box.open=async()=>{
      leave();const mine=turn;button.setAttribute('aria-busy','true');label.textContent=words.wait;
      const stage=document.createElement('div');stage.className='live-stage';plate?plate.append(stage):box.querySelector('.cm-pair').after(stage);
      try{
        const {LiveDemo,canLive}=await import(engine());if(mine!==turn)return;if(!canLive())throw Error('webgl2');
        const model=box.model=new LiveDemo(stage,box.dataset.live);model.onlost=leave;await model.ready;if(mine!==turn)return;
        box.classList.add('is-live');button.removeAttribute('aria-busy');label.textContent=words.off;tip.hidden=false;if(plate)stop(plate);
        if(still)model.setPhase(.5);else model.play();seen?.observe(box);
      }catch(error){if(mine!==turn)return;console.error(error);leave();label.textContent=words.fail;button.disabled=true;}
    };
    button.addEventListener('click',()=>{if(button.getAttribute('aria-busy'))return;if(box.model){leave();if(plate&&!still)start(plate);}else box.open();});
    button.hidden=false;
  });
  // Home page, on a computer: the model comes by itself when its section is reached. On a phone it waits for the button (about 3 MB).
  const first=document.querySelector('.live-show .live');
  if(first?.open&&!still&&matchMedia('(hover: hover) and (min-width: 861px)').matches&&!navigator.connection?.saveData&&'IntersectionObserver'in window){
    const near=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;near.disconnect();if(!first.model)first.open();},{threshold:.35});near.observe(first);
  }
  // Home page: another movement in the same place. Without 3D, or with a modifier key, the link opens the exercise.
  document.querySelectorAll('.live-show').forEach(show=>show.addEventListener('click',e=>{
    const pick=e.target.closest('[data-pick]'),box=show.querySelector('.live');if(!pick||!box.open||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();show.querySelectorAll('[data-pick]').forEach(a=>a===pick?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    const plate=box.querySelector('.plate'),image=plate.querySelector('img'),video=plate.querySelector('video');box.dataset.live=pick.dataset.pick;
    plate.classList.remove('playing');image.removeAttribute('srcset');image.src=pick.dataset.peak;image.alt=pick.textContent;video.src=video.dataset.src=pick.dataset.video;
    if(box.model)box.open();else if(!still)start(plate);
  }));
  // The design button (the choice is read before the page is drawn, by the small script of the head).
  const look=document.querySelector('.look'),D=window.kalistDesign;
  if(look&&D){
    const name=()=>{const text=dark()?look.dataset.light:look.dataset.dark;look.setAttribute('aria-label',text);look.title=text;};
    const change=()=>{
      const on=!dark();D.set(on);name();try{localStorage.setItem('kalist-design',on?'dark':'light');}catch{}
      const moving=[...document.querySelectorAll('.plate')].filter(p=>p.querySelector('video[src]'));
      moving.forEach(p=>{const v=p.querySelector('video');p.again=!v.paused;v.pause();v.removeAttribute('src');v.load();p.classList.remove('playing');});
      D.all(document,on);moving.forEach(p=>p.again&&start(p));
      boxes.forEach(box=>box.model&&box.open());
    };
    look.addEventListener('click',()=>document.startViewTransition&&!still?document.startViewTransition(change):change());name();
    // The same choice in every open tab, and on a page brought back by the « back » button.
    const follow=()=>{try{if((localStorage.getItem('kalist-design')==='dark')!==dark())change();}catch{}};
    addEventListener('storage',e=>{if(e.key==='kalist-design')follow();});addEventListener('pageshow',e=>{if(e.persisted)follow();});
  }
  const top=document.querySelector('.top');
  const shade=()=>top&&top.classList.toggle('scrolled',scrollY>8);
  addEventListener('scroll',shade,{passive:true});shade();
})();
