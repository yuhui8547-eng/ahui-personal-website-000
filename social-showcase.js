(() => {
  const section = document.querySelector('.social-projects');
  const deck = section?.querySelector('.social-deck');
  const cards = [...section?.querySelectorAll('.social-deck-card') || []];
  if (!section || !deck || cards.length === 0) return;

  const gallery = (project, numbers) => numbers.map((number) => `assets/portfolio/social/project-${String(project).padStart(2, '0')}-${String(number).padStart(2, '0')}.webp`);
  const projects = [
    {title:'AU14 体验官活动',description:'AU14 新品体验官招募活动，集中展示活动招募、产品信息与参与流程。',images:gallery(1,[1,2,3,4,5,6,7])},
    {title:'AU14 新品品牌联动',description:'围绕 AU14 新品上市展开的品牌联动视觉内容。',images:gallery(2,[1,2,3,4])},
    {title:'XPPen Color Path UGC 活动',description:'XPPen Color Path UGC 活动的主题封面与系列传播内容。',images:gallery(3,[1,2,3,4,5])},
    {title:'XPPen 官方社媒 UGC 活动',description:'官方社媒 UGC 征集活动，保留活动主视觉、参与流程、奖项与规则等核心内容。',images:gallery(4,[1,3,4,5,6])},
    {title:'剪辑控制台活动',description:'Pilot Pro 先遣创作者计划，保留招募主视觉、活动权益、报名方式与规则说明。',images:gallery(5,[2,8,10,11,12,13,14])}
  ];

  const title = document.getElementById('social-stage-title');
  const count = document.getElementById('social-stage-count');
  const number = document.getElementById('social-stage-number');
  const dots = section.querySelector('.social-stage-dots');
  const openButton = section.querySelector('.social-stage-open');
  const previousButton = section.querySelector('.social-stage-prev');
  const nextButton = section.querySelector('.social-stage-next');
  const mobileQuery = window.matchMedia('(max-width: 800px)');
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 2;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let autoTimer = 0;
  let resumeTimer = 0;
  let hoverTimer = 0;
  let sectionVisible = false;

  projects.forEach((project,index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label',`切换到${project.title}`);
    dot.addEventListener('click',() => setActive(index,true));
    dots.appendChild(dot);
  });

  const circularPosition = (index) => {
    let position = index - activeIndex;
    if (position > 2) position -= cards.length;
    if (position < -2) position += cards.length;
    return position;
  };

  const render = () => {
    cards.forEach((card,index) => {
      const position = circularPosition(index);
      card.dataset.position = String(position);
      card.setAttribute('aria-current',position === 0 ? 'true' : 'false');
    });
    const project = projects[activeIndex];
    title.textContent = project.title;
    count.textContent = `${project.images.length} 张活动内容`;
    number.textContent = String(activeIndex + 1).padStart(2,'0');
    [...dots.children].forEach((dot,index) => {
      dot.classList.toggle('is-active',index === activeIndex);
      dot.setAttribute('aria-current',index === activeIndex ? 'true' : 'false');
    });
  };

  const stopAutoPlay = () => { window.clearInterval(autoTimer); autoTimer = 0; };
  const startAutoPlay = () => {
    stopAutoPlay();
    if (!mobileQuery.matches || reduceMotionQuery.matches || !sectionVisible || document.hidden || document.querySelector('.project-modal')?.classList.contains('is-open')) return;
    autoTimer = window.setInterval(() => setActive(activeIndex + 1),6500);
  };
  const pauseAfterInteraction = () => {
    stopAutoPlay();
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(startAutoPlay,9000);
  };
  function setActive(index,userAction=false) {
    activeIndex = (index + cards.length) % cards.length;
    render();
    if (userAction) pauseAfterInteraction();
  }
  const openActiveProject = () => {
    const project = projects[activeIndex];
    openProjectModal(project.title,project.description,getComputedStyle(cards[activeIndex]).background,project.images,'is-social-gallery');
    stopAutoPlay();
  };

  cards.forEach((card,index) => {
    card.addEventListener('pointerenter',() => {
      if (mobileQuery.matches) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => setActive(index),420);
    });
    card.addEventListener('pointerleave',() => window.clearTimeout(hoverTimer));
    card.addEventListener('click',() => index === activeIndex ? openActiveProject() : setActive(index,true));
    card.addEventListener('keydown',(event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      setActive(activeIndex + (event.key === 'ArrowRight' ? 1 : -1),true);
      cards[activeIndex].focus();
    });
  });
  previousButton.addEventListener('click',() => setActive(activeIndex - 1,true));
  nextButton.addEventListener('click',() => setActive(activeIndex + 1,true));
  openButton.addEventListener('click',openActiveProject);
  deck.addEventListener('pointerdown',(event) => { pointerStartX = event.clientX; pointerStartY = event.clientY; },{passive:true});
  deck.addEventListener('pointerup',(event) => {
    const distanceX = event.clientX - pointerStartX;
    const distanceY = event.clientY - pointerStartY;
    if (Math.abs(distanceX) < 45 || Math.abs(distanceX) < Math.abs(distanceY)) return;
    setActive(activeIndex + (distanceX < 0 ? 1 : -1),true);
  },{passive:true});
  new IntersectionObserver(([entry]) => {
    sectionVisible = entry.isIntersecting && entry.intersectionRatio >= .35;
    sectionVisible ? startAutoPlay() : stopAutoPlay();
  },{threshold:[0,.35,.7]}).observe(section);
  document.addEventListener('visibilitychange',startAutoPlay);
  mobileQuery.addEventListener?.('change',startAutoPlay);
  reduceMotionQuery.addEventListener?.('change',startAutoPlay);
  document.querySelector('.project-modal-close')?.addEventListener('click',startAutoPlay);
  document.querySelector('.project-modal')?.addEventListener('click',(event) => { if (event.target === event.currentTarget) startAutoPlay(); });
  render();
})();
