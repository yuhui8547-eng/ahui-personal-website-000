const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

const glow = document.querySelector('.cursor-glow');
const hero = document.querySelector('.hero');
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
if (glow && window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
    if (hero && !reduceMotionQuery.matches) {
      const bounds = hero.getBoundingClientRect();
      const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
      const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));
      hero.style.setProperty('--hero-glow-x', `${x}%`);
      hero.style.setProperty('--hero-glow-y', `${y}%`);
    }
  }, { passive: true });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

const showcase = document.querySelector('.hero-showcase');
const showcaseTrack = document.querySelector('.showcase-track');
const showcaseCards = [...document.querySelectorAll('.showcase-card')];
const projectModal = document.querySelector('.project-modal');
const modalTitle = document.querySelector('#project-modal-title');
const modalVisual = document.querySelector('.project-modal-visual');
const modalDescription = document.querySelector('.project-modal-copy p');

let projectModalTrigger = null;
const openProjectModal = (title, description, background, gallery = [], galleryType = '') => {
  if (!projectModal) return;
  projectModalTrigger = document.activeElement;
  modalTitle.textContent = title || '精选项目';
  modalDescription.textContent = description || '这里是项目详情占位模块。后续可以加入项目背景、设计思路、视觉成果和完整图片。';
  modalVisual.className = 'project-modal-visual';
  modalVisual.replaceChildren();
  if (gallery.length) {
    modalVisual.style.background = '';
    modalVisual.classList.add('has-gallery');
    if (galleryType) modalVisual.classList.add(galleryType);
    gallery.forEach((source, index) => {
      const image = document.createElement('img');
      image.src = source;
      image.alt = `${title} ${String(index + 1).padStart(2, '0')}`;
      image.loading = index < 2 ? 'eager' : 'lazy';
      modalVisual.appendChild(image);
    });
  } else {
    modalVisual.style.background = background || 'linear-gradient(135deg,#dfff00,#167442 58%,#07130b)';
  }
  projectModal.classList.add('is-open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  projectModal.querySelector('.project-modal-panel').scrollTop = 0;
  projectModal.querySelector('.project-modal-close')?.focus();
};

const pagePlayer = document.querySelector('.page-player');

if (pagePlayer) {
  const projects = [
    { title: 'Magic Pro 13 社区绘画比赛', desktop: 'assets/portfolio/pages/project-01-desktop.webp', mobile: 'assets/portfolio/pages/project-01-mobile.webp', bg: '#f4b3a1', deep: '#9b2d48', accent: '#fff0b8' },
    { title: 'XPPen × Fenix 球衣大挑战', desktop: 'assets/portfolio/pages/project-02-desktop.webp', mobile: 'assets/portfolio/pages/project-02-mobile.webp', bg: '#9fc8f5', deep: '#284b8b', accent: '#dff3ff' },
    { title: 'XPPen 社区怪兽绘画比赛', desktop: 'assets/portfolio/pages/project-03-desktop.webp', mobile: 'assets/portfolio/pages/project-03-mobile.webp', bg: '#c4b1ee', deep: '#57378e', accent: '#efe7ff' },
    { title: 'Artist 16.3 欧洲区定制页面', desktop: 'assets/portfolio/pages/project-04-desktop.webp', mobile: 'assets/portfolio/pages/project-04-mobile.webp', bg: '#cde881', deep: '#22613c', accent: '#f4ffd2' },
    { title: '2026 速卖通 618', desktop: 'assets/portfolio/pages/project-05-desktop.webp', mobile: 'assets/portfolio/pages/project-05-mobile.webp', bg: '#f4b06e', deep: '#a23824', accent: '#fff0cf' }
  ];
  const projectTabs = [...pagePlayer.querySelectorAll('.project-tab')];
  const desktopPage = pagePlayer.querySelector('.mock-desktop-page');
  const mobilePage = pagePlayer.querySelector('.mock-mobile-page');
  const desktopScreen = pagePlayer.querySelector('.monitor-screen-scroll');
  const mobileScreen = pagePlayer.querySelector('.phone-screen-scroll');
  const desktopScrollbar = pagePlayer.querySelector('.desktop-page-scrollbar');
  const mobileScrollbar = pagePlayer.querySelector('.phone-page-scrollbar');
  const pageScrollbars = [desktopScrollbar, mobileScrollbar].filter(Boolean);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projectDuration = 8000;
  let activeIndex = 0;
  let visible = false;
  let switching = false;
  let userAdjusting = false;
  let projectElapsed = 0;
  let lastFrame = performance.now();
  let frame;

  const setPageProgress = (page, screen, value) => {
    const maxScroll = Math.max(0, page.offsetHeight - screen.clientHeight);
    const distance = maxScroll * (Number(value) / 1000);
    page.style.transform = `translate3d(0,${-distance}px,0)`;
  };

  const resetPageProgress = () => {
    desktopScrollbar.value = '0';
    mobileScrollbar.value = '0';
    desktopPage.style.transform = 'translate3d(0,0,0)';
    mobilePage.style.transform = 'translate3d(0,0,0)';
  };

  const selectProject = (index) => {
    if (switching) return;
    switching = true;
    activeIndex = (index + projects.length) % projects.length;
    const project = projects[activeIndex];
    pagePlayer.classList.add('is-transitioning');
    window.setTimeout(() => {
      pagePlayer.style.setProperty('--project-bg', project.bg);
      pagePlayer.style.setProperty('--project-deep', project.deep);
      pagePlayer.style.setProperty('--project-accent', project.accent);
      projectTabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === activeIndex;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', String(selected));
      });
      desktopPage.src = project.desktop;
      mobilePage.src = project.mobile;
      desktopPage.alt = `${project.title} PC 页面`;
      mobilePage.alt = `${project.title}移动端页面`;
      resetPageProgress();
      projectElapsed = 0;
      lastFrame = performance.now();
      Promise.all([desktopPage.decode().catch(() => {}), mobilePage.decode().catch(() => {})]).then(() => {
        pagePlayer.classList.remove('is-transitioning');
        switching = false;
      });
    }, 320);
  };

  const play = (time) => {
    const delta = Math.min(100, Math.max(0, time - lastFrame));
    lastFrame = time;
    if (visible && !switching && !userAdjusting && !reducedMotion) {
      projectElapsed += delta;
      if (projectElapsed >= projectDuration) {
        projectElapsed = 0;
        selectProject(activeIndex + 1);
      }
    }
    frame = requestAnimationFrame(play);
  };

  pagePlayer.querySelector('.player-prev').addEventListener('click', () => {
    projectElapsed = 0;
    selectProject(activeIndex - 1);
  });
  pagePlayer.querySelector('.player-next').addEventListener('click', () => {
    projectElapsed = 0;
    selectProject(activeIndex + 1);
  });
  projectTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      projectElapsed = 0;
      selectProject(Number(tab.dataset.projectIndex));
    });
  });
  desktopScrollbar.addEventListener('input', () => {
    projectElapsed = 0;
    setPageProgress(desktopPage, desktopScreen, desktopScrollbar.value);
  });
  mobileScrollbar.addEventListener('input', () => {
    projectElapsed = 0;
    setPageProgress(mobilePage, mobileScreen, mobileScrollbar.value);
  });
  pageScrollbars.forEach((scrollbar) => {
    scrollbar.addEventListener('pointerdown', () => {
      userAdjusting = true;
      projectElapsed = 0;
    });
    scrollbar.addEventListener('keydown', () => {
      userAdjusting = true;
      projectElapsed = 0;
    });
    scrollbar.addEventListener('keyup', () => {
      userAdjusting = false;
      projectElapsed = 0;
    });
    scrollbar.addEventListener('blur', () => {
      userAdjusting = false;
      projectElapsed = 0;
    });
  });
  window.addEventListener('pointerup', () => {
    if (userAdjusting) {
      userAdjusting = false;
      projectElapsed = 0;
    }
  });
  pagePlayer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') pagePlayer.querySelector('.player-prev').click();
    if (event.key === 'ArrowRight') pagePlayer.querySelector('.player-next').click();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastFrame = performance.now();
  }, { threshold: 0.25 }).observe(pagePlayer);

  projectElapsed = 0;
  selectProject(0);
  frame = requestAnimationFrame(play);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(frame));
}

if (showcase && showcaseTrack && showcaseCards.length) {
  let position = 0;
  let velocity = -0.38;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;

  const wrapPosition = () => {
    const half = showcaseTrack.scrollWidth / 2;
    if (!half) return;
    while (position <= -half) position += half;
    while (position > 0) position -= half;
  };

  const render = () => {
    wrapPosition();
    showcaseTrack.style.transform = `translate3d(${position}px,0,0)`;
    const viewportCenter = window.innerWidth / 2;
    showcaseCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const distance = (rect.left + rect.width / 2 - viewportCenter) / viewportCenter;
      const limited = Math.max(-1.4, Math.min(1.4, distance));
      const bend = limited * 13;
      const lift = Math.abs(limited) * 42;
      const scale = 1 - Math.min(Math.abs(limited) * 0.12, 0.14);
      card.style.transform = `translateY(${lift}px) rotateY(${-bend}deg) rotateZ(${limited * 2.2}deg) scale(${scale})`;
      card.style.borderRadius = `${14 + Math.abs(limited) * 8}px ${14 + Math.abs(limited) * 8}px ${18 + Math.abs(limited) * 10}px ${18 + Math.abs(limited) * 10}px`;
    });
  };

  const tick = () => {
    if (!dragging) {
      position += velocity;
      velocity *= 0.965;
      if (Math.abs(velocity) < 0.38) velocity += (-0.38 - velocity) * 0.035;
    }
    render();
    requestAnimationFrame(tick);
  };

  showcase.addEventListener('pointerdown', (event) => {
    dragging = true;
    moved = false;
    startX = lastX = event.clientX;
    lastTime = performance.now();
    velocity = 0;
    showcase.classList.add('is-dragging');
  });

  showcase.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const now = performance.now();
    const delta = event.clientX - lastX;
    position += delta;
    velocity = delta / Math.max(1, now - lastTime) * 15;
    lastX = event.clientX;
    lastTime = now;
    if (Math.abs(event.clientX - startX) > 7) {
      moved = true;
      showcase.setPointerCapture(event.pointerId);
    }
  });

  const release = () => {
    dragging = false;
    showcase.classList.remove('is-dragging');
  };
  showcase.addEventListener('pointerup', release);
  showcase.addEventListener('pointercancel', release);

  showcaseCards.forEach((card) => {
    const image = card.querySelector('img');
    const open = () => {
      if (!projectModal) return;
      openProjectModal(image?.alt || '精选项目', '精选作品高清预览。', '', image ? [image.getAttribute('src')] : [], 'is-banner-gallery');
    };
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `查看${image?.alt || '精选项目'}`);
    card.tabIndex = card.closest('[aria-hidden="true"]') ? -1 : 0;
    card.addEventListener('click', () => {
      if (moved || !projectModal) return;
      open();
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
  });
  tick();
}

const bannerGroups = [
  {
    selector: '.banner-left',
    prefix: 'CAMPAIGN',
    items: ['黑五活动 · UK', '父亲节活动 · CA', '父亲节活动 · TR', '会员日活动 · UK', '秋季促销', '会员日 · 橙色版', '会员日 · 蓝色版']
      .map((title, index) => ({ title, image: `assets/portfolio/banners/campaign-${String(index + 1).padStart(2, '0')}.webp` }))
  },
  {
    selector: '.banner-right',
    prefix: 'FLASH SALE',
    items: ['菲律宾 · 10月', '马来西亚 · 12月', '菲律宾 · 4月', '新加坡 · 4月', '越南 · 6月', '印度尼西亚 · 7月', '马来西亚 · 8月', '新加坡 · 9月']
      .map((title, index) => ({ title, image: `assets/portfolio/banners/flash-${String(index + 1).padStart(2, '0')}.webp` }))
  }
];

bannerGroups.forEach(({ selector, items, prefix }) => {
  const track = document.querySelector(selector);
  if (!track) return;
  const makeSet = () => {
    const set = document.createElement('div');
    set.className = 'banner-set';
    set.style.display = 'flex';
    set.style.gap = '18px';
    items.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'banner-item';
      card.dataset.project = item.title;
      card.dataset.image = item.image;
      card.innerHTML = `<img src="${item.image}" alt="${item.title}"><span class="banner-index">${prefix} / ${String(index + 1).padStart(2, '0')}</span>`;
      set.appendChild(card);
    });
    return set;
  };
  track.append(makeSet(), makeSet());
});

const numberedGallery = (project, count) => Array.from({ length: count }, (_, index) => `assets/portfolio/social/project-${String(project).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}.webp`);
const socialProjects = [
  { images: numberedGallery(1, 7), description: 'AU14 新品体验官招募活动，集中展示活动招募、产品信息与参与流程。' },
  { images: numberedGallery(2, 4), description: '围绕 AU14 新品上市展开的品牌联动视觉内容。' },
  { images: numberedGallery(3, 5), description: 'XPPen Color Path UGC 活动的主题封面与系列传播内容。' },
  { images: numberedGallery(4, 13), description: 'XPPen 官方社媒 UGC 活动，包含活动启动流程与获奖公示内容。' },
  { images: ['assets/portfolio/social/project-05-cover.png', ...numberedGallery(5, 14).slice(1).filter((image) => !image.endsWith('project-05-09.webp'))], description: '剪辑控制台小红书活动，包含活动启动流程与获奖公示内容。' }
];

document.querySelectorAll('[data-project]').forEach((card) => {
  card.tabIndex = 0;
  const open = () => {
    const title = card.dataset.project;
    const socialProject = card.closest('.social-projects') ? socialProjects[Number(card.dataset.social)] : null;
    const gallery = card.closest('.banner-gallery')
      ? [card.dataset.image]
      : socialProject?.images || [];
    const galleryType = card.closest('.banner-gallery') ? 'is-banner-gallery' : '';
    const description = card.closest('.page-projects')
      ? '该项目将展示完整 PC 页面与移动端页面。当前为结构占位，之后替换为对应的长图作品。'
      : card.closest('.banner-gallery')
        ? '活动 Banner 高清作品预览。'
        : card.closest('.social-projects')
          ? socialProject.description
          : '该入口用于承载一段过往工作经验中的精选作品和项目说明。';
    const visual = card.querySelector('.page-placeholder,.social-poster,.banner-item div') || card;
    openProjectModal(title, description, getComputedStyle(visual).background, gallery, galleryType);
  };
  card.addEventListener('click', open);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  });
});

const closeProjectModal = () => {
  if (!projectModal?.classList.contains('is-open')) return;
  projectModal.classList.remove('is-open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  projectModalTrigger?.focus();
};
document.querySelector('.project-modal-close')?.addEventListener('click', closeProjectModal);
projectModal?.addEventListener('click', (event) => {
  if (event.target === projectModal) closeProjectModal();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeProjectModal();
});

// Keep keyboard navigation inside the currently visible dialog.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const dialog = document.querySelector('[role="dialog"].is-open');
  if (!dialog) return;
  const controls = [...dialog.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')]
    .filter((element) => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first) { event.preventDefault(); return; }
  if (!dialog.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
