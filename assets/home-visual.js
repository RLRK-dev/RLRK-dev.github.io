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
  sync(); progress(); playback();
})();

// Wait for the production-line film to remain in view. A jump to a later section
// should not cause a download as the browser passes the film.
(() => {
  const film = document.getElementById('ur15-concept-film-video');
  const bar = document.querySelector('.line-player');
  if (!film || !bar || !('IntersectionObserver' in window)) return;
  const toggle = bar.querySelector('button');
  const seek = bar.querySelector('input');
  const elapsed = bar.querySelector('output');
  const duration = bar.querySelector('span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const network = navigator.connection;
  let auto = true;
  let visible = false;
  let timer;
  let pendingSeek = null;
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  function progress() {
    const t = pendingSeek ?? film.currentTime;
    if (Number.isFinite(film.duration) && film.duration > 0) {
      seek.max = film.duration;
      duration.textContent = clock(film.duration);
    }
    seek.value = t;
    seek.style.setProperty('--played', 100 * t / seek.max + '%');
    seek.setAttribute('aria-valuetext', clock(t));
    elapsed.value = clock(t);
  }
  function sync() {
    const text = film.paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause;
    toggle.textContent = text;
    toggle.title = text;
    toggle.dataset.playing = String(!film.paused);
  }
  function updatePlayback() {
    clearTimeout(timer);
    if (!visible || document.hidden || reduced.matches || network?.saveData) {
      film.pause();
    } else if (auto && film.paused) {
      timer = setTimeout(() => film.play().catch(sync), 350);
    }
  }
  film.addEventListener('pause', sync);
  film.addEventListener('play', sync);
  film.addEventListener('timeupdate', progress);
  film.addEventListener('loadedmetadata', () => {
    if (pendingSeek !== null) {
      film.currentTime = pendingSeek;
      pendingSeek = null;
    }
    progress();
  });
  // A failed <source> reports the error on itself, and that event does not bubble.
  film.addEventListener('error', () => {
    auto = false;
    clearTimeout(timer);
    film.pause();
    film.controls = true;
    bar.hidden = true;
  }, true);
  toggle.addEventListener('click', () => {
    clearTimeout(timer);
    if (film.paused) {
      auto = true;
      film.play().catch(sync);
    } else {
      auto = false;
      film.pause();
    }
  });
  seek.addEventListener('input', () => {
    clearTimeout(timer);
    if (film.paused) auto = false;
    if (film.readyState === 0) {
      const needLoad = pendingSeek === null;
      pendingSeek = Number(seek.value);
      if (needLoad && film.paused) {
        film.preload = 'metadata';
        film.load();
      }
    } else {
      film.currentTime = Number(seek.value);
    }
    progress();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(film);
  reduced.addEventListener('change', updatePlayback);
  network?.addEventListener?.('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  sync();
  progress();
  bar.hidden = false;
  film.controls = false;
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
  // Keep switching in place, while letting links and browser history restore the panel.
  function select(index) {
    show(index);
    const hash = '#' + panels[index].id;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    const index = target ? panels.findIndex(panel => panel.contains(target)) : -1;
    if (index < 0) {
      show(0);
      return;
    }
    show(index);
    // Direct panel links should leave the tab buttons visible too.
    const start = target === panels[index] ? nav : target;
    requestAnimationFrame(() => start.scrollIntoView({behavior:'instant'}));
  }
  tabs.forEach((tab,i) => {
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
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

// The 3D view of the line: nothing is fetched before its button is pressed.
(() => {
  const figure = document.getElementById('line-3d');
  const button = figure && figure.querySelector('.line-3d-open');
  if (!button) return;
  const words = button.querySelector('span');
  const label = words.textContent;
  button.hidden = false;
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    words.textContent = button.dataset.busy;
    import(figure.dataset.src).then(viewer => viewer.open(figure)).then(canvas => {
      figure.querySelector('.line-3d-stage > img').remove();
      button.remove();
      canvas.focus({preventScroll: true});
    }).catch(() => {
      figure.querySelectorAll('.line-3d-stage > :not(img):not(.line-3d-open), .line-3d-panel > *').forEach(part => part.remove());
      button.removeAttribute('aria-busy');
      words.textContent = button.dataset.fail || label;
    });
  });
})();
