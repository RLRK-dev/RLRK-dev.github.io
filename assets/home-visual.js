(() => {
  const film = document.querySelector('#hero-film');
  if (!film) return;
  const ja = document.documentElement.lang === 'ja';
  const toggle = document.querySelector('#hero-film-toggle');
  const bar = document.querySelector('.film-controls');
  const time = bar.querySelector('output');
  const seek = bar.querySelector('input');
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
  document.addEventListener('visibilitychange', playback);
  reduced.addEventListener('change', () => { intent = 'auto'; playback(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(film);
  bar.hidden = false;
  // Without automatic play, look whether there is a film at all: if not, the picture stands without controls.
  if (reduced.matches) { film.preload = 'metadata'; load(); }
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
  show(0);
  nav.hidden = false;
  window.addEventListener('hashchange', followHash);
  followHash();
})();

// Places that have moved, for addresses kept from earlier versions of this page.
(() => {
  const base = document.documentElement.lang === 'ja' ? '/' : '/en/';
  const moved = {
    'technology-worldmodel-title': '#wmso',
    'vision-cases-title': base + 'cases/',
    'plan': base + 'services/',
    'plan-title': base + 'services/',
    'line-3d': base + 'cases/hvjb/#line-3d',
  };
  const name = decodeURIComponent(location.hash.slice(1));
  if (Object.hasOwn(moved, name)) location.replace(moved[name]);
  else document.getElementById(name)?.scrollIntoView({behavior: 'instant'});
})();

// The film of the production line: fetched when it comes near, running while it is on the screen.
(() => {
  const film = document.querySelector('#ur15-concept-film-video');
  const toggle = document.querySelector('.concept-film-toggle');
  const clip = film && film.querySelector('source[data-src]');
  if (!toggle || !clip) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const watch = !reduced && 'IntersectionObserver' in window;
  let stopped = reduced;
  let visible = !watch;
  let again = false;
  function sync() {
    toggle.textContent = film.paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause;
  }
  function play() {
    film.play().catch(sync);
  }
  // The button is there only while there is a film to play.
  film.addEventListener('loadedmetadata', () => { toggle.hidden = false; });
  film.addEventListener('play', sync);
  film.addEventListener('pause', sync);
  film.addEventListener('canplay', () => { if (!stopped && visible && film.paused) play(); });
  function failed() {
    toggle.hidden = true;
    if (again) return;
    again = true;
    setTimeout(() => { film.load(); if (!stopped && visible) play(); }, 1500);
  }
  film.addEventListener('error', failed);
  clip.addEventListener('error', failed);
  toggle.addEventListener('click', () => {
    stopped = !film.paused;
    if (stopped) film.pause(); else play();
  });
  clip.src = clip.dataset.src;
  film.load();
  if (watch) {
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      if (film.preload !== 'auto') { film.preload = 'auto'; film.load(); }
    }, {rootMargin: '600px 0px'});
    near.observe(film);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) film.pause(); else if (!stopped) play();
    }, {threshold: 0.01}).observe(film);
  }
  sync();
})();
