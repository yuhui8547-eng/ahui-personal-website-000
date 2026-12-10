(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...document.querySelectorAll('.interactive-pill,.interactive-link,.social-stage-open,.project-tab')];

  targets.forEach((target) => {
    target.addEventListener('pointermove', (event) => {
      if (reduceMotion.matches || event.pointerType === 'touch') return;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .09;
      const y = (event.clientY - rect.top - rect.height / 2) * .12;
      target.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    target.addEventListener('pointerleave', () => { target.style.transform = ''; });
    target.addEventListener('click', (event) => {
      const rect = target.getBoundingClientRect();
      const ripple = document.createElement('i');
      ripple.className = 'interaction-ripple';
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      target.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 700);
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });
})();

