(() => {
  // Native fragment links provide deep links, keyboard access and Back/Forward.
  const header = document.querySelector('header');
  const nav = [...document.querySelectorAll('nav a')];
  const anchors = nav.map(link => link.hash);
  const sections = anchors.map(anchor => document.querySelector(anchor));
  const hero = document.querySelector('.hero');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Rewind the local SVG timeline once per entry, without a download or timer.
  const mark = header.querySelector('.mark');
  const trajectory = mark.querySelector('svg');
  function replayMark() {
    if (!motion.matches) trajectory?.setCurrentTime?.(0);
  }
  mark.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') replayMark();
  });
  mark.addEventListener('focus', () => {
    if (mark.matches(':focus-visible')) replayMark();
  });
  const slides = [...hero.querySelectorAll('.frame')];
  const caption = hero.querySelector('.feature');
  const link = caption.querySelector('a');
  const play = hero.querySelector('.play');
  const picks = [...document.querySelectorAll('.pick')].map(anchor => {
    const button = document.createElement('button');
    button.className = 'pick';
    button.dataset.target = anchor.hash;
    button.setAttribute('aria-label', 'Show ' + anchor.querySelector('b').textContent + ' on the cover');
    button.append(...anchor.childNodes);
    anchor.replaceWith(button);
    return button;
  });
  let current = 0;
  let stopped = motion.matches;
  let hovering = false;
  let focusPaused = false;
  let visible = true;
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (stopped || hovering || focusPaused || !visible || document.hidden) return;
    timer = setTimeout(() => show(current + 1), 7000);
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    hero.dataset.index = String(current);
    slides.forEach((frame, i) => {
      frame.classList.toggle('current', i === current);
      frame.classList.toggle('after', i === (current + 1) % slides.length);
      frame.classList.toggle('before', i === (current + slides.length - 1) % slides.length);
      frame.setAttribute('aria-hidden', String(i !== current));
      picks[i].setAttribute('aria-pressed', String(i === current));
    });
    const pick = picks[current];
    caption.querySelector('.count').textContent = '0' + (current + 1) + ' / 0' + slides.length;
    link.href = pick.dataset.target;
    link.querySelector('strong').textContent = pick.querySelector('b').textContent;
    link.querySelector('.brief').textContent = pick.querySelector('small').textContent;
    link.setAttribute('aria-label', 'Go to the ' + pick.querySelector('b').textContent + ' paper');
    schedule();
  }
  function pause(value) {
    stopped = value;
    play.classList.toggle('stopped', stopped);
    play.setAttribute('aria-label', stopped ? 'Play slideshow' : 'Pause slideshow');
    caption.setAttribute('aria-live', stopped ? 'polite' : 'off');
    schedule();
  }
  function choose(i) {
    pause(true);
    show(i);
  }
  picks.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  hero.querySelector('.prev').addEventListener('click', () => choose(current - 1));
  hero.querySelector('.next').addEventListener('click', () => choose(current + 1));
  play.addEventListener('click', () => {
    if (stopped) hovering = focusPaused = false;
    pause(!stopped);
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; schedule(); }
  });
  hero.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  hero.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) { focusPaused = true; schedule(); }
  });
  hero.addEventListener('focusout', event => {
    if (!hero.contains(event.relatedTarget)) { focusPaused = false; schedule(); }
  });
  document.querySelector('#research').addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    choose(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.closest('.pick')) picks[current].focus({preventScroll: true});
  });
  let start;
  hero.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !event.target.closest('button,a') ? event.touches[0] : null;
  }, {passive: true});
  hero.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive: true});
  motion.addEventListener('change', event => { if (event.matches) pause(true); });
  document.addEventListener('visibilitychange', schedule);
  show(0);
  pause(stopped);
  hero.classList.add('ready');

  // Keep the highlighted section in sync with both anchor jumps and manual scrolling.
  let active = -1;
  let frame = 0;
  let requested = location.hash;
  function track() {
    frame = 0;
    const edge = header.getBoundingClientRect().bottom;
    const inView = hero.getBoundingClientRect().bottom > edge;
    if (inView !== visible) { visible = inView; schedule(); }
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= edge + 14) index = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
      const dest = anchors.indexOf(requested === '#cv' ? '#education' : requested);
      index = dest >= index ? dest : nav.length - 1;
    }
    if (active === index) return;
    active = index;
    nav.forEach((item, i) => {
      if (i === active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(track);
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
  window.addEventListener('hashchange', () => { requested = location.hash; queue(); });
  document.addEventListener('click', event => {
    const target = event.target.closest('a[href^="#"]');
    if (target) { requested = target.hash; queue(); }
  });
  ['wheel', 'touchstart', 'keydown'].forEach(type => {
    window.addEventListener(type, () => { requested = ''; }, {passive:true});
  });
  document.querySelector('details')?.addEventListener('toggle', queue);
  track();
})();
