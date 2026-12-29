// Interactive view of the production line for high-voltage junction boxes. Loaded only after its button is pressed.
// Drawn with the CPU on a 2D canvas: it also works where the browser has no hardware 3D.
// Lengths in mm, z up.
const TEXT = {
  ja: {
    views: { all: 'ライン全体', stock: 'ストッカ', asm: '組立', route: '配索', bus: 'バスバーの取付け' },
    play: '再生', pause: '一時停止', loads: '空の筐体を搬入', returns: '製品を回収', place: '置き場', seek: '搬入・回収の再生位置',
    bigger: '拡大', smaller: '縮小', home: '視点を戻す', full: '全画面', window: '全画面を閉じる',
    canvas: '高電圧ジャンクションボックスの組立・配索ラインの3D。ドラッグか矢印キーで向きを変え、＋と−のキーで拡大・縮小できます。',
    moves: { loads: ['台車の上で待機', '取り出す置き場へ移動', 'グリッパーを下げてつかむ', '筐体を持ち上げる', '台車の上へ運ぶ', '台車の治具に載せる', '保持爪で押さえる', 'グリッパーを開いて引き上げる', '組立の区画へ運ぶ'],
      returns: ['組立の区画で待機', 'ストッカへ戻す', 'グリッパーを下げてつかむ', '保持爪を開く', '位置決めピンから抜く', '元の置き場へ運ぶ', '受けに下ろす', 'グリッパーを元に戻す'] },
  },
  en: {
    views: { all: 'Whole line', stock: 'Stocker', asm: 'Assembly', route: 'Cable routing', bus: 'Busbar mounting' },
    play: 'Play', pause: 'Pause', loads: 'Bring in an empty housing', returns: 'Return a product', place: 'Position', seek: 'Time in the stocker motion',
    bigger: 'Zoom in', smaller: 'Zoom out', home: 'Reset the view', full: 'Full screen', window: 'Exit full screen',
    canvas: '3D view of the assembly and routing line for high-voltage junction boxes. Drag or use the arrow keys to turn it, and the plus and minus keys to zoom.',
    moves: { loads: ['Waiting above the carriage', 'Moving to the chosen position', 'Lowering the gripper and grasping', 'Lifting the housing', 'Moving it over the carriage', 'Setting it on the carriage fixture', 'Clamping it with the hold-down jaws', 'Opening the gripper and raising it', 'Carrying it to the assembly area'],
      returns: ['Waiting in the assembly area', 'Coming back to the stocker', 'Lowering the gripper and grasping', 'Opening the hold-down jaws', 'Lifting it off the locating pins', 'Carrying it to its position', 'Lowering it onto the supports', 'Returning the gripper'] },
  },
};
// centre, width and height to show, turn, tilt
const VIEWS = {
  all: [[960, 520, 900], 12700, 5200, -.23, .6], stock: [[-3560, 850, 1330], 4900, 4500, -.51, .49], asm: [[60, 520, 860], 4900, 3500, -.3, .62],
  route: [[3560, 2160, 880], 2700, 2350, -.41, .62], bus: [[5480, -120, 760], 2900, 2300, -.3, .52],
};
const LABELS = { stock: [-3600, 720, 2660], asm: [30, 550, 1750], route: [3600, 2000, 1560], bus: [5770, 0, 1530] };
// floor of each area: centre and half size
const FLOORS = [[-3600, 900, 1690, 1950], [50, 565, 2085, 2690], [3510, 2300, 1290, 960], [4610, -110, 2390, 1450]];
const ICON = {
  play: 'M7 4v16l13-8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z', plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z', minus: 'M5 11h14v2H5z',
  home: 'M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z', full: 'M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z',
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const bound = (x, a, b) => Math.min(b, Math.max(a, x));
const lastOf = (list, test) => { let i = list.length - 1; while (i >= 0 && !test(list[i])) i--; return i; };
const STILL = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// Triangles with a normal at every corner. Corners shared by faces of similar direction get a mean normal.
function solid(points, faces) {
  const n = faces.length, tri = new Float32Array(n * 6), at = Array.from({ length: points.length / 3 }, () => []);
  for (let i = 0; i < n; i++) { at[faces[i]].push(i); for (let k = 0; k < 3; k++) tri[6 * i + k] = points[3 * faces[i] + k]; }
  for (let i = 0; i < tri.length; i += 18) {
    const p = tri.subarray(i, i + 3), u = unit(cross(sub(tri.subarray(i + 6, i + 9), p), sub(tri.subarray(i + 12, i + 15), p)));
    for (let k = 3; k < 18; k += 6) tri.set(u, i + k);
  }
  if (n > 150) {
    const flat = tri.slice();
    for (const same of at) for (const i of same) {
      const a = flat.subarray(6 * i + 3, 6 * i + 6), sum = [0, 0, 0];
      for (const j of same) { const b = flat.subarray(6 * j + 3, 6 * j + 6); if (dot(a, b) > .59) for (let k = 0; k < 3; k++) sum[k] += b[k]; }
      tri.set(unit(sum), 6 * i + 3);
    }
  }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < points.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], points[i]); hi[k] = Math.max(hi[k], points[i]); }
  return { tri, centre: lo.map((x, i) => (x + hi[i]) / 2), radius: Math.hypot(...sub(hi, lo)) / 2 };
}
function unpackShape([xyz, faces]) {
  const n = xyz.length / 3, points = new Float32Array(3 * n), idx = new Int32Array(faces.length);
  for (let k = 0; k < 3; k++) for (let i = 0, v = 0; i < n; i++) points[3 * i + k] = (v += xyz[k * n + i]) / 20;
  for (let i = 0, v = 0; i < faces.length; i++) idx[i] = v += faces[i];
  return solid(points, idx);
}
function body(round, size) {
  const [x, y, z] = size.map(v => v / 2), p = [], f = [], n = round ? 16 : 4;
  for (const h of [-z, z]) for (let i = 0; i < n; i++) {
    const a = round ? 2 * Math.PI * i / n : 0;
    p.push(...(round ? [x * Math.cos(a), y * Math.sin(a), h] : [i === 1 || i === 2 ? x : -x, i > 1 ? y : -y, h]));
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(i, j, n + i, n + i, j, n + j); if (i && j) f.push(0, j, i, n, n + i, n + j); }
  return solid(new Float32Array(p), f);
}
function cable(radius, line) {
  const pts = [], p = [0, 0, 0], sides = 8, rings = [], out = [], faces = [];
  line.forEach((d, i) => { p[i % 3] += d; if (i % 3 === 2) pts.push(p.map(v => v / 10)); });
  let u = null;
  pts.forEach((q, i) => {
    const t = unit(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]));
    u = u || unit(cross(t, [.3, .5, .81]));
    const along = dot(u, t); u = unit(u.map((v, k) => v - along * t[k])); const w = cross(t, u);
    for (let j = 0; j < sides; j++) { const a = 2 * Math.PI * j / sides; for (let k = 0; k < 3; k++) out.push(q[k] + radius * (Math.cos(a) * u[k] + Math.sin(a) * w[k])); }
    if (i) for (let j = 0; j < sides; j++) { const a = (i - 1) * sides + j, b = (i - 1) * sides + (j + 1) % sides; faces.push(a, b, b + sides, a, b + sides, a + sides); }
  });
  return solid(new Float32Array(out), faces);
}

// Orthographic picture with a depth for every point.
function painter(canvas) {
  const ctx = canvas.getContext('2d'), t = new Float64Array(18);
  let w, h, image, pixel, depth, kept, X, Y, Z, eye, k, ox, oy;
  return {
    start(view, scale, cx, cy) {
      w = canvas.width; h = canvas.height;
      if (!image || image.width !== w || image.height !== h) { image = ctx.createImageData(w, h); pixel = new Uint32Array(image.data.buffer); depth = new Float32Array(w * h); kept = null; }
      ({ X, Y, Z, eye } = view); k = scale; ox = cx - .5; oy = cy - .5;
    },
    clear() { depth.fill(-Infinity); pixel.fill(0); },
    keep() { kept = kept || [new Uint32Array(w * h), new Float32Array(w * h)]; kept[0].set(pixel); kept[1].set(depth); },
    back() { pixel.set(kept[0]); depth.set(kept[1]); },
    show() { ctx.putImageData(image, 0, 0); },
    add(tri, [red, green, blue], m) {
      const tx = m[12] - eye[0], ty = m[13] - eye[1], tz = m[14] - eye[2], half = unit([Z[0] - .376, Z[1] + .327, Z[2] + .867]);
      for (let j = 0; j < tri.length; j += 18) {
        for (let r = 0; r < 18; r += 6) {
          const a = tri[j + r], b = tri[j + r + 1], c = tri[j + r + 2];
          const x = a * m[0] + b * m[4] + c * m[8] + tx, y = a * m[1] + b * m[5] + c * m[9] + ty, z = a * m[2] + b * m[6] + c * m[10] + tz;
          t[r] = ox + k * (x * X[0] + y * X[1] + z * X[2]); t[r + 1] = oy - k * (x * Y[0] + y * Y[1] + z * Y[2]); t[r + 2] = x * Z[0] + y * Z[1] + z * Z[2];
        }
        const x0 = t[0], y0 = t[1], x1 = t[6], y1 = t[7], x2 = t[12], y2 = t[13];
        const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2))), right = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2)));
        if (left > right) continue;
        const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2))), bottom = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2)));
        if (top > bottom) continue;
        const ax = x1 - x0, ay = y1 - y0, bx = x2 - x0, by = y2 - y0, det = ax * by - ay * bx;
        if (Math.abs(det) < 1e-10) continue;
        for (let r = 0; r < 18; r += 6) {
          const a = tri[j + r + 3], b = tri[j + r + 4], c = tri[j + r + 5];
          let x = a * m[0] + b * m[4] + c * m[8], y = a * m[1] + b * m[5] + c * m[9], z = a * m[2] + b * m[6] + c * m[10], f = x * Z[0] + y * Z[1] + z * Z[2];
          if (f < 0) { x = -x; y = -y; z = -z; f = -f; }
          const light = .714 + .16 * z + .16 * (-.376 * x + .327 * y + .867 * z) + .06 * Math.max(0, .7 * x - .73 * y);
          const l = Math.max(0, x * half[0] + y * half[1] + z * half[2]), rim = 1 - f, shine = 255 * (.112 * l ** 23 + .044 * l ** 4 + .112 * rim ** 3);
          t[r + 3] = Math.min(255, red * light + .87 * shine + 7 * rim); t[r + 4] = Math.min(255, green * light + .95 * shine + 11 * rim); t[r + 5] = Math.min(255, blue * light + shine + 18 * rim);
        }
        const du = by / det, dv = -ay / det, zu = t[8] - t[2], zv = t[14] - t[2], ru = t[9] - t[3], rv = t[15] - t[3], gu = t[10] - t[4], gv = t[16] - t[4], bu = t[11] - t[5], bv = t[17] - t[5];
        for (let y = top; y <= bottom; y++) {
          let u = (left - x0) * du - (y - y0) * bx / det, v = (left - x0) * dv + (y - y0) * ax / det, id = y * w + left;
          for (let x = left; x <= right; x++, u += du, v += dv, id++) {
            if (u < -1e-7 || v < -1e-7 || u + v > 1.0000001) continue;
            const z = t[2] + zu * u + zv * v;
            if (z <= depth[id]) continue;
            depth[id] = z;
            pixel[id] = 0xff000000 | (t[3] + ru * u + rv * v) | (t[4] + gu * u + gv * v) << 8 | (t[5] + bu * u + bv * v) << 16;
          }
        }
      }
    },
  };
}

export async function open(figure) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ja', words = TEXT[lang], stage = figure.querySelector('.line-3d-stage');
  const answer = await fetch(figure.dataset.modelSrc);
  if (!answer.ok) throw new Error('line-3d ' + answer.status);
  const data = await answer.json();
  const colours = data.colours.map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))), shapes = data.meshes.map(unpackShape), bodies = new Map();
  const centre = (s, m) => [0, 1, 2].map(i => s.centre[0] * m[i] + s.centre[1] * m[i + 4] + s.centre[2] * m[i + 8] + m[i + 12]);
  function part([shape, colour, ...p]) {
    const s = shapes[shape], m = STILL.slice();
    p.forEach((v, i) => { m[4 * (i % 4) + Math.floor(i / 4)] = v / (i % 4 === 3 ? 100 : 100000); });
    return { s, m, c: centre(s, m), colour: colours[colour] };
  }
  function piece([round, colour, x, y, z, w, d, h, ...angles]) {
    const key = [round, w, d, h].join();
    if (!bodies.has(key)) bodies.set(key, body(round, [w, d, h]));
    const [a, b, c] = angles.map(v => v * Math.PI / 180), [A, B, C] = [a, b, c].map(Math.cos), [e, f, g] = [a, b, c].map(Math.sin);
    return { s: bodies.get(key), m: [B * C, B * g, -f, 0, e * f * C - A * g, e * f * g + A * C, e * B, 0, A * f * C + e * g, A * f * g - e * C, A * B, 0, x, y, z, 1], c: [x, y, z], colour: colours[colour] };
  }
  const line = ([colour, radius, pts]) => { const s = cable(radius, pts); return { s, m: STILL, c: s.centre, colour: colours[colour] }; };
  const fixed = [...data.static.map(part), ...data.bodies.map(piece), ...data.wires.map(line)], moving = {};
  for (const [name, g] of Object.entries(data.moving)) moving[name] = [...g.items.map(part), ...g.bodies.map(b => ({ ...piece(b), fromFloor: true })), ...g.wires.map(line)];
  const shell = part(data.shell), chain = [body(0, [47, 200, 44]), body(0, [47, 150, 44])], link = [[64, 87, 103], [38, 59, 74]];

  // ---- controls
  const make = (tag, name, html = '') => { const e = document.createElement(tag); if (name) e.className = name; e.innerHTML = html; return e; };
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const button = (parent, name, html, press, title) => { const b = make('button', name, html); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } b.onclick = press; parent.append(b); return b; };
  const floor = make('canvas'), screen = make('canvas', 'line-3d-canvas'), labels = make('div', 'line-3d-labels'), tools = make('div', 'line-3d-tools'), tabs = make('div', 'line-3d-views'), bar = make('div', 'line-3d-bar');
  floor.setAttribute('aria-hidden', 'true'); labels.setAttribute('aria-hidden', 'true'); screen.tabIndex = 0; screen.setAttribute('role', 'application'); screen.setAttribute('aria-label', words.canvas); tabs.setAttribute('role', 'group');
  const view = { X: 0, Y: 0, Z: 0, eye: [0, 0, 0] }, paint = painter(screen), pointers = new Map();
  let area = 'all', extent = [1, 1], turn = 0, tilt = 0, zoom = 1, scale = 1, W = 0, H = 0, place = 12, way = 'loads', time = 0, playing = false, last = 0, asked = 0, drawn = '', rough = false, settle = 0, fine = 2, slow = 0;
  const tabOf = Object.fromEntries(Object.entries(words.views).map(([k, name]) => [k, button(tabs, '', name, () => look(k))]));
  button(tools, '', icon(ICON.plus), () => closer(1.35), words.bigger); button(tools, '', icon(ICON.minus), () => closer(1 / 1.35), words.smaller); button(tools, '', icon(ICON.home), () => look(area), words.home);
  const full = document.fullscreenEnabled ? button(tools, '', icon(ICON.full), () => document.fullscreenElement ? document.exitFullscreen() : figure.requestFullscreen(), words.full) : null;
  const run = button(bar, 'line-3d-play', '', () => playing ? stop() : go()), ways = make('div', 'line-3d-ways');
  bar.append(ways);
  const wayOf = Object.fromEntries(['loads', 'returns'].map(k => [k, button(ways, '', words[k], () => { way = k; time = 0; go(); })]));
  const pick = make('label', 'line-3d-place', `<span>${words.place}</span>`), select = make('select');
  data.slots.forEach((_, i) => select.add(new Option(i + 1, i))); select.value = place; select.onchange = () => { place = +select.value; time = 0; go(); }; pick.append(select);
  const caption = make('p', 'line-3d-caption'), seek = make('input'); caption.setAttribute('aria-live', 'off');
  Object.assign(seek, { type: 'range', min: 0, max: 1000, value: 0, step: 1 }); seek.setAttribute('aria-label', words.seek); seek.oninput = () => { stop(); time = length() * seek.value / 1000; ask(); };
  bar.append(pick, caption, seek);
  stage.append(floor, screen, labels, tools); figure.querySelector('.line-3d-panel').append(tabs, bar);
  const labelOf = Object.fromEntries(Object.keys(LABELS).map(k => { const e = make('span', '', words.views[k]); labels.append(e); return [k, e]; }));

  // ---- motion of the stocker
  const route = () => data[way][place], length = () => route().slice(-1)[0][3];
  function now() {
    const r = route(); const i = Math.max(0, lastOf(r, s => s[2] <= time + 1e-8));
    const [p, q, from, to] = r[i], u = to > from ? bound((time - from) / (to - from), 0, 1) : 1, e = u ** 3 * (10 + u * (6 * u - 15));
    return [i, p.map((v, k) => v + e * (q[k] - v))];
  }
  function go() { if (time >= length() - 1e-6) time = 0; if (!playing) { playing = true; last = 0; requestAnimationFrame(tick); } ask(); }
  function stop() { playing = false; ask(); }
  function tick(t) {
    if (!playing || !figure.isConnected) return;
    if (last) time += Math.min(.2, (t - last) / 1000);
    last = t; if (time >= length()) { time = length(); playing = false; }
    const begin = performance.now(), before = drawn; draw();
    // the motion is drawn finely too, unless this computer is too slow for it
    if (fine > 1 && drawn === before) { slow = performance.now() - begin > 24 ? slow + 1 : 0; if (slow > 3) fine = 1; }
    if (playing) requestAnimationFrame(tick);
  }

  // ---- view
  function look(k) { area = k; const [c, w, h, a, b] = VIEWS[k]; view.eye = c.slice(); extent = [w, h]; turn = a; tilt = b; zoom = 1; ask(); }
  function closer(f, px = W / 2, py = H / 2) {
    const z = bound(zoom * f, .6, 7), move = (1 - zoom / z) / scale;
    view.eye = view.eye.map((v, i) => v + move * ((px - W / 2) * view.X[i] - (py - H / 2) * view.Y[i])); zoom = z; moved();
  }
  const rotate = (x, y) => { turn -= x; tilt = bound(tilt + y, .06, 1.5); moved(); };
  const ask = () => { if (!asked) asked = requestAnimationFrame(draw); };
  // coarse while the view turns or grows, fine again shortly after
  const moved = () => { rough = true; clearTimeout(settle); settle = setTimeout(() => { rough = false; ask(); }, 180); ask(); };
  const spot = p => { const d = sub(p, view.eye); return [W / 2 + scale * dot(view.X, d), H / 2 - scale * dot(view.Y, d)]; };
  function ground(ratio) {
    floor.width = screen.width; floor.height = screen.height;
    const g = floor.getContext('2d'); g.scale(ratio, ratio);
    const path = (pts, fill, stroke) => { g.beginPath(); pts.forEach(p => g.lineTo(...spot(p))); if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
    for (const [x, y, w, h] of FLOORS) {
      path([[x - w, y - h, 0], [x + w, y - h, 0], [x + w, y + h, 0], [x - w, y + h, 0]], '#e3ecf1', '#b4c6d2');
      for (let i = 500; i < 2 * w; i += 500) path([[x - w + i, y - h, 0], [x - w + i, y + h, 0]], '', '#c4d3dc');
      for (let j = 500; j < 2 * h; j += 500) path([[x - w, y - h + j, 0], [x + w, y - h + j, 0]], '', '#c4d3dc');
    }
    for (const q of fixed) if (q.c[2] < 26 && q.s.radius > 25) {   // soft shadow under every foot
      const r = q.s.radius + 150, [u, v] = spot([q.c[0] + 30, q.c[1] + 30, 0]), e = scale * r;
      if (u < -e || u > W + e || v < -e || v > H + e || e < 3) continue;
      g.save(); g.translate(u, v); g.scale(1, Math.max(.06, Math.sin(tilt)));
      const s = g.createRadialGradient(0, 0, 0, 0, 0, e); s.addColorStop(0, 'rgba(7,28,46,.24)'); s.addColorStop(1, 'rgba(7,28,46,0)'); g.fillStyle = s; g.fillRect(-e, -e, 2 * e, 2 * e); g.restore();
    }
  }
  function draw() {
    cancelAnimationFrame(asked); asked = 0; W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
    const plain = rough || playing && fine < 2, ratio = Math.min(plain ? 1 : 2, Math.sqrt((plain ? 1.1e6 : 3.2e6) / (W * H))), w = Math.round(W * ratio), h = Math.round(H * ratio);
    if (screen.width !== w || screen.height !== h) { screen.width = w; screen.height = h; }
    const c = Math.cos(turn), s = Math.sin(turn), r = Math.cos(tilt), u = Math.sin(tilt);
    view.X = [c, s, 0]; view.Y = [-s * u, c * u, r]; view.Z = [s * r, -c * r, u]; scale = zoom * Math.min(.93 * W / extent[0], .9 * H / extent[1]);
    const k = scale * ratio, key = [w, h, W, H, scale, turn, tilt, view.eye, place].join();
    const put = ({ s: q, m, c: p, colour }, d) => {
      const x = p[0] + (d ? d[0] : 0) - view.eye[0], y = p[1] + (d ? d[1] : 0) - view.eye[1], z = p[2] + (d ? d[2] : 0) - view.eye[2];
      if (Math.abs(x * c + y * s) > W / 2 / scale + q.radius || Math.abs(x * view.Y[0] + y * view.Y[1] + z * r) > H / 2 / scale + q.radius || q.radius * k < .7) return;
      if (d) { m = m.slice(); m[12] += d[0]; m[13] += d[1]; m[14] += d[2]; }
      paint.add(q.tri, colour, m);
    };
    paint.start(view, k, w / 2, h / 2);
    if (drawn === key) paint.back(); else {
      paint.clear(); ground(ratio); for (const q of fixed) put(q);
      data.slots.forEach((p, i) => { if (i !== place) put(shell, p); });
      paint.keep(); drawn = key;
    }
    const [step, p] = now(), [x, y, z, hx, hy, hz, px, opening, slide, lift] = p, back = way === 'returns';
    const at = { gantryX: [hx, 0, 0], gantryXY: [hx, hy, 0], gantryZ: [hx, hy, hz], hand: [hx, hy, hz], 'hand-': [hx - opening, hy, hz], 'hand+': [hx + opening, hy, hz], slideC1: [px - slide, 0, 0], slideC2: [px + slide, 0, 0], toeC1: [px - slide, 0, lift], toeC2: [px + slide, 0, lift] };
    for (const [name, list] of Object.entries(moving)) {
      if (name === (back ? 'productIn' : 'productOut')) continue;
      const d = name.startsWith('product') ? [x, y, z] : at[name] || [px, 0, name === 'pallet' ? 800 : 0];
      for (const q of list) put(q, name === 'pallet' && q.fromFloor ? [px, 0, 0] : d);
    }
    if (k > .048) {                                               // energy chains: a loop of constant length for each axis
      const loop = (o, ax, span, tip, rad, shape, rot) => {
        const arc = rad * Math.PI, bend = (span + 236 + tip) / 2, total = bend - span / 2 + arc + bend - tip, n = Math.ceil(total / 49), e = total / n, a = bend - span / 2;
        const place = v => v < a ? [span / 2 + v, 0] : v < a + arc ? [bend + rad * Math.sin((v - a) / rad), rad * (1 - Math.cos((v - a) / rad))] : [bend - (v - a - arc), 2 * rad];
        for (let i = 0; i < n; i++) {
          const [q, l] = place(i * e), [b, f] = place((i + 1) * e), v = o.slice(); v[ax] += (q + b) / 2; v[ax === 2 ? 0 : 2] += (l + f) / 2;
          const m = piece([0, 0, ...v, 1, 1, 1, ...rot(-Math.atan2(f - l, b - q) * 180 / Math.PI)]);
          put({ s: shape, m: m.m, c: v, colour: link[i % 4 ? 1 : 0] });
        }
      };
      loop([-4712, 2671, 2379], 0, 1800, hx + 4500, 200, chain[0], d => [0, d, 0]); loop([hx - 449, 43, 2653], 1, 1600, hy + 100, 200, chain[0], d => [0, d, 90]); loop([hx + 145, hy, 1482], 2, 1600, hz + 326, 150, chain[1], d => [0, -90 - d, 0]);
    }
    paint.show(); state(step);
  }
  let shown = '';
  function state(step) {
    const set = [];
    for (const [k, b] of Object.entries(labelOf)) {
      const at = spot(LABELS[k]), hide = area !== 'all' || at[0] < 0 || at[0] > W || at[1] < 30 || at[1] > H - 12;
      b.hidden = hide; if (hide) continue;
      const half = b.offsetWidth / 2 + 4, high = b.offsetHeight + 3;   // each name stays whole, clear of the buttons and of the other names
      let y = at[1], x = bound(at[0], half, W - half);
      if (y - high < tools.offsetTop + tools.offsetHeight && x + half > tools.offsetLeft) {
        if (tools.offsetWidth > tools.offsetHeight) y = tools.offsetTop + tools.offsetHeight + high; else x = tools.offsetLeft - half;
      }
      for (const [u, v, w] of set) if (Math.abs(x - u) < half + w - 4 && Math.abs(y - v) < high) y = v + (y < v ? -high : high);
      // no room after turning the view: leave this name out
      if (y - high + 3 < tools.offsetTop + tools.offsetHeight && x + half - 4 > tools.offsetLeft || y > H - 4 || set.some(([u, v, w]) => Math.abs(x - u) < half + w - 8 && Math.abs(y - v) < high - 3)) { b.hidden = true; continue; }
      set.push([x, y, half]);
      b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    }
    seek.value = Math.round(1000 * time / length()); seek.style.setProperty('--played', seek.value / 10 + '%');
    const phase = lastOf(data.heads[way], i => i <= step) + 1, text = words.moves[way][phase], mark = [area, way, playing, text].join();
    if (mark === shown) return;
    shown = mark; caption.textContent = text; seek.setAttribute('aria-valuetext', text);
    for (const [k, b] of Object.entries(tabOf)) b.setAttribute('aria-pressed', k === area);
    for (const [k, b] of Object.entries(wayOf)) b.setAttribute('aria-pressed', k === way);
    run.innerHTML = icon(playing ? ICON.pause : ICON.play); run.title = playing ? words.pause : words.play; run.setAttribute('aria-label', run.title);
  }

  // ---- pointer and keys. The page keeps scrolling with the wheel and with a finger moving up or down.
  screen.onpointerdown = e => { screen.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); };
  screen.onpointermove = e => {
    const old = pointers.get(e.pointerId); if (!old) return;
    const x = e.clientX - old[0], y = e.clientY - old[1];
    if (pointers.size > 1) { const o = [...pointers].find(q => q[0] !== e.pointerId)[1], d = Math.hypot(o[0] - old[0], o[1] - old[1]); if (d > 4) closer(Math.hypot(o[0] - e.clientX, o[1] - e.clientY) / d); }
    else if (e.buttons === 2 || e.shiftKey) { view.eye = view.eye.map((v, i) => v + (y * view.Y[i] - x * view.X[i]) / scale); moved(); }
    else rotate(x * .007, e.pointerType === 'touch' && !document.fullscreenElement ? 0 : y * .007);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  screen.onpointerup = screen.onpointercancel = screen.onlostpointercapture = e => { pointers.delete(e.pointerId); ask(); };
  screen.oncontextmenu = e => e.preventDefault();
  screen.addEventListener('wheel', e => { if (!e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); closer(Math.exp(bound(-e.deltaY * .002, -.6, .6)), e.offsetX, e.offsetY); }, { passive: false });
  screen.onkeydown = e => {
    const act = { ArrowLeft: () => rotate(-.12, 0), ArrowRight: () => rotate(.12, 0), ArrowUp: () => rotate(0, .08), ArrowDown: () => rotate(0, -.08), '+': () => closer(1.35), '=': () => closer(1.35), '-': () => closer(1 / 1.35) }[e.key];
    if (act && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); act(); }
  };
  document.addEventListener('fullscreenchange', () => { if (full) { full.title = document.fullscreenElement ? words.window : words.full; full.setAttribute('aria-label', full.title); } });
  new ResizeObserver(ask).observe(stage);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing) stop(); }).observe(stage);
  look('all'); draw();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) go();
  figure.line3d = { look, closer, go, stop, seek: t => { stop(); time = t; draw(); }, draw, state: () => ({ area, way, place, time, length: length(), playing, turn, tilt, zoom, step: now()[0], pixels: [screen.width, screen.height] }) };
  return screen;
}
