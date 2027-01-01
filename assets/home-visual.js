// The film of the opening runs by itself, over and over, without any controls on the screen.
// The one button is for the keyboard and for screen readers: it is seen only while it has the focus.
(() => {
  const film = document.querySelector('#hero-film');
  if (!film) return;
  const ja = document.documentElement.lang === 'ja';
  const toggle = document.querySelector('#hero-film-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = film.getBoundingClientRect().bottom > 0;
  let intent = 'auto';
  let failed = false;

  function sync() {
    toggle.setAttribute('aria-label', film.paused ? (ja ? '動画を再生' : 'Play video') : (ja ? '動画を一時停止' : 'Pause video'));
    toggle.dataset.playing = String(!film.paused);
  }
  function playback() {
    const auto = !reduced.matches && !navigator.connection?.saveData;
    if (failed || document.hidden || !visible || intent === 'pause' || (intent === 'auto' && !auto)) {
      film.pause();
    } else {
      if (!film.hasAttribute('src')) film.src = film.dataset.src;
      film.play().catch(sync);
    }
  }
  film.addEventListener('play', sync);
  film.addEventListener('pause', sync);
  film.addEventListener('error', () => {
    failed = true;
    toggle.hidden = true;
    film.hidden = true;
    document.querySelector('.film-fallback').hidden = false;
  });
  toggle.addEventListener('click', () => {
    intent = film.paused ? 'play' : 'pause';
    playback();
  });
  document.addEventListener('visibilitychange', playback);
  reduced.addEventListener('change', () => { intent = 'auto'; playback(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(film);
  toggle.hidden = false;
  sync(); playback();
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
