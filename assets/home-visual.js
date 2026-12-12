(() => {
  const film = document.querySelector('#hero-film');
  if (!film) return;
  const ja = document.documentElement.lang === 'ja';
  const toggle = document.querySelector('#hero-film-toggle');
  const bar = document.querySelector('.film-controls');
  const time = bar.querySelector('output');
  const seek = bar.querySelector('input');
  const chapters = [...document.querySelectorAll('.routing-chapters button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = film.getBoundingClientRect().bottom > 0;
  let intent = 'auto';
  let failed = false;
  const clock = value => '0:' + String(Math.floor(value)).padStart(2, '0');

  function progress() {
    const t = film.currentTime;
    time.value = clock(t);
    seek.value = t;
    seek.style.setProperty('--played', (100 * t / seek.max) + '%');
    seek.setAttribute('aria-valuetext', clock(t));
    chapters.forEach((button, i) => {
      if (t >= +button.dataset.start && t < +(chapters[i + 1]?.dataset.start ?? seek.max)) {
        button.setAttribute('aria-current','time');
      } else button.removeAttribute('aria-current');
    });
  }
  function sync() {
    const label = film.paused ? (ja ? '動画を再生' : 'Play video') : (ja ? '動画を一時停止' : 'Pause video');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.dataset.playing = String(!film.paused);
  }
  function load() {
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
  }
  function playback() {
    const auto = !reduced.matches && !navigator.connection?.saveData;
    if (failed || document.hidden || !visible || intent === 'pause' || (intent === 'auto' && !auto)) {
      film.pause();
    } else {
      load();
      film.play().catch(sync);
    }
  }
  film.addEventListener('loadedmetadata', () => { seek.max = film.duration; progress(); });
  film.addEventListener('play', sync);
  film.addEventListener('pause', sync);
  film.addEventListener('timeupdate', progress);
  film.addEventListener('error', () => {
    failed = true;
    bar.hidden = true;
    film.hidden = true;
    document.querySelector('.routing-chapters').hidden = true;
    document.querySelector('.film-fallback').hidden = false;
  });
  toggle.addEventListener('click', () => {
    intent = film.paused ? 'play' : 'pause';
    playback();
  });
  seek.addEventListener('input', () => {
    load();
    film.currentTime = +seek.value;
    progress();
  });
  chapters.forEach(button => button.addEventListener('click', () => {
    if (failed) return;
    const r = film.getBoundingClientRect();
    const top = document.querySelector('#site-header').offsetHeight;
    if (r.top < top - 10 || r.bottom > innerHeight)
      document.querySelector('#top').scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
    load();
    film.currentTime = Number(button.dataset.start);
    intent = 'play';
    playback();
  }));
  document.addEventListener('visibilitychange', playback);
  reduced.addEventListener('change', () => { intent = 'auto'; playback(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(film);
  bar.hidden = false;
  document.querySelector('.routing-chapters').hidden = false;
  sync(); progress(); playback();
})();

// Without JS or in print the complete text and all technology links are available.
(() => {
  const nav = document.querySelector('.technology-switch');
  if (!nav) return;
  const tabs = [...nav.querySelectorAll('button')];
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  if (panels.some(p => !p)) return;
  function show(index) {
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const index = panels.findIndex(panel => panel.contains(target));
    if (index < 0) return;
    show(index);
    requestAnimationFrame(() => target.scrollIntoView({behavior:'instant'}));
  }
  tabs.forEach((tab,i) => {
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      show(next);
      tabs[next].focus();
    });
  });
  const homeLink = document.querySelector('#site-nav a[aria-current="page"]');
  const techLink = document.querySelector('#site-nav a[href$="#core"]');
  if (techLink && homeLink && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        homeLink.removeAttribute('aria-current');
        techLink.setAttribute('aria-current', 'location');
      } else {
        techLink.removeAttribute('aria-current');
        homeLink.setAttribute('aria-current', 'page');
      }
    }, {rootMargin: '-20% 0px -40%'}).observe(document.getElementById('core'));
  }
  show(0);
  nav.hidden = false;
  window.addEventListener('hashchange', followHash);
  followHash();
})();
