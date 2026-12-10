const practiceScroll=document.getElementById('practice-scroll');
const practiceScrollbar=document.getElementById('practice-scrollbar');
const practiceScrollUp=document.querySelector('.practice-scroll-up');
const practiceScrollDown=document.querySelector('.practice-scroll-down');
const practiceItems=[...document.querySelectorAll('.practice-item')];
const practiceFilters=[...document.querySelectorAll('.practice-filter')];
const practiceVisibleCount=document.getElementById('practice-visible-count');
const practiceModal=document.getElementById('practice-modal');
const practiceModalVisual=practiceModal?.querySelector('.practice-modal-visual');
const practiceModalTitle=document.getElementById('practice-modal-title');
const practiceModalNote=document.getElementById('practice-modal-note');
const practiceModalClose=practiceModal?.querySelector('.practice-modal-close');
const practiceVideoToggle=practiceModal?.querySelector('.practice-video-toggle');
let practiceActiveItem=null;
let practiceSyncing=false;
let practiceLayoutMode='';

const layoutPracticeGrid=()=>{
  const practiceGrid=document.getElementById('practice-grid');
  if(!practiceGrid)return;
  const mobile=window.matchMedia('(max-width: 800px)').matches;
  const visibleItems=practiceItems.filter((item)=>!item.hidden);
  const pendingItems=[...visibleItems];
  const hiddenItems=practiceItems.filter((item)=>item.hidden);
  const fragments=[];
  let rowIndex=0;

  const takeItem=(size)=>{
    if(!pendingItems.length)return null;
    // Match the tall slots to portrait photos and the half-height stack slots
    // to landscape photos before falling back to the next available work.
    const wantedOrientation=size==='large'?'portrait':'landscape';
    let index=pendingItems.findIndex((item)=>item.dataset.orientation===wantedOrientation);
    if(index<0)index=pendingItems.findIndex((item)=>!item.dataset.orientation);
    if(index<0)index=0;
    const [item]=pendingItems.splice(index,1);
    if(!item)return null;
    item.classList.toggle('practice-layout-large',size==='large');
    item.classList.toggle('practice-layout-small',size==='small');
    return item;
  };

  while(pendingItems.length){
    const band=document.createElement('div');
    band.className='practice-layout-band';
    const remaining=pendingItems.length;
    let slotPattern;
    const landscapeCount=pendingItems.filter((item)=>item.dataset.orientation==='landscape').length;
    if(mobile){
      slotPattern=landscapeCount>=2&&remaining<3?['stack']:(remaining<3||landscapeCount<2?Array(Math.min(2,remaining)).fill('large'):(rowIndex%2===0?['large','stack']:['stack','large']));
    }else if(remaining<=3){
      slotPattern=landscapeCount>=2&&remaining<4?['stack']:Array(remaining).fill('large');
    }else if(landscapeCount<2){
      // When there aren't enough landscape works to fill a half-height stack,
      // let portrait photos occupy the full-height slots instead of squeezing
      // them into a landscape-shaped module.
      slotPattern=Array(3).fill('large');
    }else if(remaining===5){
      slotPattern=landscapeCount>=4?['stack','large','stack']:(landscapeCount>=2?['large','stack','large']:Array(3).fill('large'));
    }else{
      slotPattern=rowIndex%2===0?['large','stack','large']:['stack','large','stack'];
    }

    slotPattern.forEach((slotType)=>{
      if(!pendingItems.length)return;
      const slot=document.createElement('div');
      slot.className=`practice-layout-slot practice-layout-${slotType}`;
      if(slotType==='large'){
        const item=takeItem('large');
        if(item)slot.appendChild(item);
      }else{
        const first=takeItem('small');
        const second=takeItem('small');
        if(first)slot.appendChild(first);
        if(second)slot.appendChild(second);
        if(!second)slot.classList.add('practice-layout-stack-single');
      }
      if(slot.children.length)band.appendChild(slot);
    });
    band.style.setProperty('--practice-slot-count',String(band.children.length));
    fragments.push(band);
    rowIndex+=1;
  }

  const hiddenStore=document.createElement('div');
  hiddenStore.className='practice-hidden-items';
  hiddenItems.forEach((item)=>hiddenStore.appendChild(item));
  practiceGrid.replaceChildren(...fragments,hiddenStore);
  practiceLayoutMode=mobile?'mobile':'desktop';
};

const updatePracticeScrollbar=()=>{
  if(!practiceScroll||!practiceScrollbar||practiceSyncing)return;
  const available=practiceScroll.scrollHeight-practiceScroll.clientHeight;
  practiceScrollbar.disabled=available<=1;
  practiceScrollbar.value=available>0?Math.round(practiceScroll.scrollTop/available*1000):0;
  if(practiceScrollUp)practiceScrollUp.disabled=available<=1||practiceScroll.scrollTop<=1;
  if(practiceScrollDown)practiceScrollDown.disabled=available<=1||practiceScroll.scrollTop>=available-1;
};

practiceScroll?.addEventListener('scroll',updatePracticeScrollbar,{passive:true});
practiceScrollbar?.addEventListener('input',()=>{
  if(!practiceScroll)return;
  practiceSyncing=true;
  const available=practiceScroll.scrollHeight-practiceScroll.clientHeight;
  practiceScroll.scrollTop=available*(Number(practiceScrollbar.value)/1000);
  requestAnimationFrame(()=>{practiceSyncing=false;updatePracticeScrollbar()});
});

const stepPracticeScroll=(direction)=>{
  if(!practiceScroll)return;
  const distance=Math.max(220,practiceScroll.clientHeight*.78);
  practiceScroll.scrollBy({top:direction*distance,behavior:'smooth'});
};
practiceScrollUp?.addEventListener('click',()=>stepPracticeScroll(-1));
practiceScrollDown?.addEventListener('click',()=>stepPracticeScroll(1));

practiceFilters.forEach((filter)=>filter.addEventListener('click',()=>{
  const category=filter.dataset.filter;
  practiceFilters.forEach((button)=>{const active=button===filter;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active))});
  let visible=0;
  practiceItems.forEach((item)=>{const show=category==='all'||item.dataset.category===category;item.hidden=!show;if(show)visible+=1});
  if(practiceVisibleCount)practiceVisibleCount.textContent=String(visible).padStart(2,'0');
  if(practiceScroll)practiceScroll.scrollTop=0;
  layoutPracticeGrid();
  requestAnimationFrame(updatePracticeScrollbar);
}));

const closePracticeModal=()=>{
  if(!practiceModal)return;
  const activeVideo=practiceModalVisual?.querySelector('video');
  if(activeVideo){
    activeVideo.pause();
    activeVideo.currentTime=0;
  }
  practiceModal.classList.remove('is-open','is-video','is-playing');
  practiceModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('practice-modal-open');
  if(practiceVideoToggle)practiceVideoToggle.textContent='▶ 播放视频';
  practiceActiveItem?.focus();
};

practiceItems.forEach((item)=>item.addEventListener('click',()=>{
  if(!practiceModal||!practiceModalVisual)return;
  practiceActiveItem=item;
  const art=item.querySelector('.practice-art').cloneNode(true);
  art.querySelector('.practice-play')?.remove();
  art.querySelector('small')?.remove();
  const video=art.querySelector('video');
  if(video){
    video.controls=true;
    video.muted=false;
    video.preload='metadata';
    video.currentTime=0;
  }
  practiceModalVisual.replaceChildren(art);
  practiceModalTitle.textContent=item.dataset.title;
  practiceModalNote.textContent=item.dataset.note;
  practiceModal.classList.toggle('is-video',item.dataset.kind==='video');
  practiceModal.classList.add('is-open');
  practiceModal.setAttribute('aria-hidden','false');
  document.body.classList.add('practice-modal-open');
  if(practiceVideoToggle)practiceVideoToggle.textContent='▶ 播放视频';
  practiceModalClose?.focus();
}));

practiceVideoToggle?.addEventListener('click',async()=>{
  const video=practiceModalVisual?.querySelector('video');
  if(!video)return;
  if(video.paused){
    try{
      await video.play();
      practiceVideoToggle.textContent='Ⅱ 暂停视频';
      practiceModal.classList.add('is-playing');
    }catch(error){
      practiceVideoToggle.textContent='无法播放，请重试';
    }
  }else{
    video.pause();
    practiceVideoToggle.textContent='▶ 继续播放';
    practiceModal.classList.remove('is-playing');
  }
});
practiceModalClose?.addEventListener('click',closePracticeModal);
practiceModal?.addEventListener('click',(event)=>{if(event.target===practiceModal)closePracticeModal()});
window.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&practiceModal?.classList.contains('is-open'))closePracticeModal()});
window.addEventListener('resize',()=>requestAnimationFrame(()=>{
  const nextMode=window.matchMedia('(max-width: 800px)').matches?'mobile':'desktop';
  if(nextMode!==practiceLayoutMode)layoutPracticeGrid();
  updatePracticeScrollbar();
}));
layoutPracticeGrid();
requestAnimationFrame(updatePracticeScrollbar);
