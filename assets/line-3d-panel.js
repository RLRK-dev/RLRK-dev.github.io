// The line that wires a small control panel, puts its plate into the box and closes the door, played through. Loaded only after its button is pressed.
// Drawn with the CPU on a 2D canvas: it also works where the browser has no hardware 3D.
// Lengths in mm, z up; the motion comes from the recording in line-3d-panel.bin.
const TEXT = {
  ja: {
    views: { all: 'ライン全体', wire: '配線', box: '取付板', door: '扉' },
    steps: ['配線 1本目', '配線 2本目', '配線 3本目', '工具の交換', '取付板の組込み', '扉の配線', '扉を閉める'],
    on: '再生', again: 'もう一度再生', pause: '一時停止', seek: '再生位置', list: '工程', area: '見る範囲', cart: '',
    bigger: '拡大', smaller: '縮小', home: '視点を戻す', full: '全画面', window: '全画面を閉じる',
    canvas: '小型制御盤の配線・組込みラインの3D。ドラッグか矢印キーで向きを変え、＋と−のキーで拡大・縮小できます。',
  },
  en: {
    views: { all: 'Whole line', wire: 'Wiring', box: 'Mounting plate', door: 'Door' },
    steps: ['First wire', 'Second wire', 'Third wire', 'Tool change', 'Plate into the box', 'Door wiring', 'Closing the door'],
    on: 'Play', again: 'Play again', pause: 'Pause', seek: 'Time in the playback', list: 'Processes', area: 'Part of the line to show', cart: '',
    bigger: 'Zoom in', smaller: 'Zoom out', home: 'Reset the view', full: 'Full screen', window: 'Exit full screen',
    canvas: '3D view of the wiring and installation line for a small control panel. Drag or use the arrow keys to turn it, and the plus and minus keys to zoom.',
  },
};
// the same work for each of the three wires
const WIRE = [
  ['2台の|アームで|電線を|取り上げ、|取付板の|上へ運ぶ', 'Two arms pick up the wire and carry it over the mounting plate'],
  ['一方の|端子を、|機器の|ねじの|下へ|差し込む', 'Inserting one terminal under the screw of a device'],
  ['機器の|ねじを|締め、|端子を|固定する', 'Tightening the screw to fasten the terminal'],
  ['電線を|引いて|張り、|長さを|測る', 'Pulling the wire taut to measure its length'],
  ['電線を|配線ダクトの|切れ目に|通す', 'Passing the wire through the slots of the wiring duct'],
  ['つかむ位置を|変え、|電線の|先端を|加工する|位置へ運ぶ', 'Changing the grip and moving the wire end to be processed'],
  ['余った|長さを|切る', 'Cutting off the excess length'],
  ['切れ端を|捨てる', 'Discarding the offcut'],
  ['先端の|被覆を|むく', 'Stripping the insulation from the end'],
  ['むいた|被覆を|捨て、|次の|端子を取る', 'Discarding the insulation and picking up the next terminal'],
  ['マークチューブと|端子を、|電線の|先端に通す', 'Putting a marker tube and a terminal on the end of the wire'],
  ['端子を|圧着する', 'Crimping the terminal'],
  ['圧着の|工具を|離し、|電線の|向きを戻す', 'Moving the crimping tool away and turning the wire back'],
  ['電線を|もう一度張り、|残す余りを決める', 'Pulling the wire taut again and setting the slack to leave'],
  ['もう一度、|配線ダクトの|切れ目に通す', 'Passing the wire through the slots of the duct again'],
  ['もう|一方の|端子を|端子台に|差し込み、|ねじを締める', 'Fastening the other terminal in the terminal block'],
  ['電線を|ダクトの|底へ|下ろし、|グリッパーを離す', 'Lowering the wire to the bottom of the duct and releasing it'],
];
const wire = (n, starts) => starts.map((s, i) => [n, s, ...WIRE[i]]);
// process, second at which it begins, captions
const STORY = [
  ...wire(0, [0, 4.2, 6, 13.1, 15, 18.2, 24.3, 30.6, 36.6, 43.7, 48.7, 54.7, 56.9, 69, 73.6, 75.7, 82.6]),
  [0, 86.4, '次の|電線を|取りに|戻る', 'Going back for the next wire'],
  ...wire(1, [92.1, 96.6, 99.5, 107, 109.2, 111.7, 117.3, 124.2, 130.9, 138.6, 144.3, 149.9, 152, 162.8, 165.1, 167.2, 174.2]),
  [1, 177.1, '次の|電線を|取りに|戻る', 'Going back for the next wire'],
  ...wire(2, [184.5, 188.8, 190.6, 197.7, 200.3, 201.8, 207.6, 214.3, 220.6, 228, 233.3, 239.1, 241.3, 252.5, 257.4, 259.1, 266.1]),
  [2, 270.7, '3本の|配線を|終え、|アームを|戻す', 'The three wires are connected and the arms move back'],
  [3, 276.9, '4台の|アームが、|使い|終えた|工具を|置き場へ戻す', 'The four arms return their tools to the stands'],
  [3, 300.8, '次に|使う|グリッパーを|取り付ける', 'Attaching the grippers for the next process'],
  [4, 333.5, '取付板と|箱を|載せた|台の|出っ張りに、|グリッパーを掛ける', 'Hooking the gripper onto the tabs of the table under the box'],
  [4, 336.2, '台を、|手前へ|引く', 'Pulling the table forward'],
  [4, 337.9, '扉に|つながる|ケーブルの|束を|取りに行く', 'Moving an arm to the cable bundle that leads to the door'],
  [4, 356.4, '束の|端を、|箱の|外へ|引き上げる', 'Drawing the end of the bundle up out of the box'],
  [4, 359.5, '束の|端を|扉の|裏へ|運び、|持ったまま待つ', 'Moving the end of the bundle behind the door and holding it'],
  [4, 363.2, '箱の|底に|ある|柱の|位置を|測る', 'Measuring where the posts stand in the box'],
  [4, 378.9, '2台の|アームで、|取付板の|前後の|縁を持つ', 'Two arms take hold of the front and rear edges of the plate'],
  [4, 392.8, '取付板を|持ち上げ、|箱の|上へ|運ぶ', 'Lifting the plate and carrying it over the box'],
  [4, 395.6, '取付板を|箱の|中へ|下ろす', 'Lowering the plate into the box'],
  [4, 398.1, '1本目の|ボルトを|入れる', 'Starting the first bolt'],
  [4, 407.6, '2本目の|ボルトを|入れる', 'Starting the second bolt'],
  [4, 419.1, '取付板を|動かし、|穴の|位置を|ボルトに|合わせる', 'Moving the plate to bring its holes in line with the bolts'],
  [4, 433.7, '3本目の|ボルトを|入れる', 'Starting the third bolt'],
  [4, 446, '4本目の|ボルトを|入れる', 'Starting the fourth bolt'],
  [4, 456.1, '4本の|ボルトを|締め付ける', 'Tightening all four bolts'],
  [4, 474, 'グリッパーを|取付板から|抜く', 'Withdrawing the grippers from the plate'],
  [4, 477.3, '2台の|アームが、|グリッパーを|置き場へ|戻しに行く', 'Two arms carry the grippers back to their stands'],
  [5, 494.6, '束の|端を、|扉の|裏から箱の|上へ運ぶ', 'Moving the end of the bundle from the door to above the box'],
  [5, 497, '2台の|アームが、|グリッパーを|置き、|次の|物に|付け替える', 'The two arms set the grippers down and attach the next ones'],
  [5, 512.8, '別の|アームが|扉の|端を|つかみ、|途中まで|閉じて支える', 'Another arm grips the edge of the door and holds it partly closed'],
  [5, 521.4, '束の|端を、|2つの|グリッパーで持つ', 'Holding the end of the bundle with two grippers'],
  [5, 535.4, '束を|箱の|中へ|通し、|留め具に載せる', 'Passing the bundle into the box and laying it in a clamp'],
  [5, 542.6, '留め具の|ふたを|閉じる', 'Closing the lid of the clamp'],
  [5, 555.3, 'グリッパーを|離し、|扉の|通る|所を空ける', 'Releasing the bundle and clearing the way for the door'],
  [6, 559.4, '扉を|閉め、|グリッパーを|離す', 'Closing the door and releasing it'],
];
// centre, width and height to show, turn, tilt
const VIEWS = {
  all: [[-119, -592, 700], 3656, 3755, -.17, .85], wire: [[0, -70, 390], 640, 420, -.2, 1.05], box: [[20, -90, 380], 1300, 960, 0, .95], door: [[170, 90, 470], 1050, 800, -.5, 1],
};
const LABELS = {};
// where the work is done in each view: the zoom buttons keep this place in the picture
const WORK = { wire: [0, -100, 340], box: [0, 60, 330], door: [200, 60, 450] };
const areaOf = ['wire', 'wire', 'wire', 'wire', 'box', 'door', 'door'];
// floor: centre and half size
const FLOORS = [[-200, -610, 1560, 1840]];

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
// A cable or a hose through its points, round enough for its size in the picture. Thin wires stay visible in the view of the whole line.
function hose(points, radius, k) {
  const r = Math.max(radius, .9 / k), sides = r * k > 5 ? 10 : 6, n = points.length / 3, ring = [], turn = [];
  for (let j = 0; j <= sides; j++) turn.push([Math.cos(2 * Math.PI * j / sides), Math.sin(2 * Math.PI * j / sides)]);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], at = i => [points[3 * i], points[3 * i + 1], points[3 * i + 2]];
  let u = null, last = null;
  for (let i = 0; i < n; i++) {
    const p = at(i);
    if (last && Math.hypot(...sub(p, last)) < .05) continue;      // points on the same place give no direction
    let e = i + 1; while (e < n - 1 && Math.hypot(...sub(at(e), p)) < .05) e++;
    const t = unit(sub(e < n ? at(e) : p, last || p));
    u = u || unit(cross(t, Math.abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0]));
    const along = dot(u, t); u = unit(u.map((v, q) => v - along * t[q]));
    ring.push([p, u, cross(t, u)]); last = p;
    for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q]); hi[q] = Math.max(hi[q], p[q]); }
  }
  const tri = new Float32Array(ring.length > 1 ? ring.length * sides * 36 : 0);
  let o = 0;
  const corner = ([p, a, b], [c, s]) => { for (let q = 0; q < 3; q++) { const d = c * a[q] + s * b[q]; tri[o + q] = p[q] + r * d; tri[o + 3 + q] = d; } o += 6; };
  for (let i = 1; i < ring.length; i++) for (let j = 0; j < sides; j++) {
    const a = ring[i - 1], b = ring[i], f = turn[j], g = turn[j + 1];
    corner(a, f); corner(a, g); corner(b, g); corner(a, f); corner(b, g); corner(b, f);
  }
  if (ring.length > 1) for (const [i, e] of [[0, -1], [ring.length - 1, 1]]) {      // the two ends are closed
    const [p, a, b] = ring[i], d = cross(a, b);
    for (let j = 0; j < sides; j++) for (const [c, s] of [[0, 0], turn[j], turn[j + 1]]) {
      for (let q = 0; q < 3; q++) { tri[o + q] = p[q] + r * (c * a[q] + s * b[q]); tri[o + 3 + q] = e * d[q]; }
      o += 6;
    }
  }
  return { tri, centre: lo.map((x, q) => (x + hi[q]) / 2), radius: Math.hypot(...sub(hi, lo)) / 2 + r };
}

// Places: 16 numbers, the three axes and the origin of a part, each followed by 0 or 1.
function times(a, b) {
  const m = new Float64Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) m[4 * c + r] = a[r] * b[4 * c] + a[r + 4] * b[4 * c + 1] + a[r + 8] * b[4 * c + 2] + a[r + 12] * b[4 * c + 3];
  return m;
}
function placed(x, y, z, a, b, c, d) {                            // a turn of the form cosine, axis (a quaternion)
  const l = Math.hypot(a, b, c, d); a /= l; b /= l; c /= l; d /= l;
  return [1 - 2 * (c * c + d * d), 2 * (b * c + a * d), 2 * (b * d - a * c), 0, 2 * (b * c - a * d), 1 - 2 * (b * b + d * d), 2 * (c * d + a * b), 0, 2 * (b * d + a * c), 2 * (c * d - a * b), 1 - 2 * (b * b + c * c), 0, x, y, z, 1];
}
// the seven bodies of an arm: from each joint to the next (x, y, z, tip), with its turn about z
function arm(base, joints, angles) {
  const out = [[-1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, ...base, 1]];
  joints.forEach(([x, y, z, tip], i) => {
    const c = Math.cos(angles[i]), s = Math.sin(angles[i]);
    out.push(times(out[i], tip ? [c, 0, tip * s, 0, -s, 0, tip * c, 0, 0, -tip, 0, 0, x, y, z, 1] : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, x, y, z, 1]));
  });
  return out;
}

// One line of JSON, then columns of whole numbers (seven bits a byte, sign in the lowest bit); neighbours are stored as differences.
async function load(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error('line-3d ' + answer.status);
  const bytes = new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  let at = bytes.indexOf(10) + 1;
  const data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, at)));
  const number = () => {
    let v = 0, shift = 0, b;
    do { if (at >= bytes.length || shift > 28) throw new Error('line-3d data'); b = bytes[at++]; v |= (b & 127) << shift; shift += 7; } while (b & 128);
    return v >>> 1 ^ -(v & 1);
  };
  const column = n => Array.from({ length: n }, number);
  // moments in seconds and the values of each of them
  const moments = (e, units) => {
    const n = e.keys, m = units.length; e.t = new Float64Array(n); e.v = new Float64Array(n * m);
    for (let i = 0, v = 0; i < n; i++) e.t[i] = (v += number()) / 1000;
    for (let j = 0; j < m; j++) for (let i = 0, v = 0; i < n; i++) e.v[i * m + j] = (v += number()) * units[j];
    e.seen = (e.seen || [[0, 1e9]]).map(w => w.map(x => x / 1000)); e.wide = m;
  };
  data.meshes = data.meshes.map(s => s.map(column));
  for (const e of data.tracks) moments(e, [.1, .1, .1, 1, 1, 1, 1]);
  for (const e of data.lines) moments(e, Array(3 * e.points).fill(.1));
  for (const e of data.arms) moments(e, Array(6).fill(Math.PI / 18000));
  if (at !== bytes.length) throw new Error('line-3d data');
  return data;
}
// number of the last moment that is not later than t
function since(list, t) {
  let a = 0, b = list.length;
  while (b - a > 1) { const m = a + b >> 1; if (list[m] <= t) a = m; else b = m; }
  return a;
}
// the values at a time: even change between two moments
function values(e, t) {
  const i = since(e.t, t), m = e.wide, v = e.v.slice(i * m, i * m + m);
  if (i + 1 < e.t.length && t > e.t[i]) { const u = (t - e.t[i]) / (e.t[i + 1] - e.t[i]); for (let j = 0; j < m; j++) v[j] += u * (e.v[i * m + m + j] - v[j]); }
  return v;
}
const there = (e, t) => e.seen.some(([a, b]) => t >= a - 1e-8 && t < b - 1e-8);
// does nothing change between two times?
function rests(e, from, to) {
  const a = since(e.t, from), b = Math.min(e.t.length - 1, since(e.t, to - 1e-8) + 1), m = e.wide;
  for (let i = a + 1; i <= b; i++) for (let j = 0; j < m; j++) if (Math.abs(e.v[i * m + j] - e.v[a * m + j]) > 1e-9) return false;
  return !e.seen.some(w => w.some(x => x > from + 1e-8 && x < to - 1e-8));
}

export async function open(figure) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ja', words = TEXT[lang], stage = figure.querySelector('.line-3d-stage');
  const data = await load(figure.dataset.modelSrc), total = Math.floor(data.end / 100) / 10;
  // '|' in a Japanese caption: a line may end here and nowhere else (zero-width space)
  const joint = lang === 'ja' ? '\u200b' : '';
  const story = STORY.map(([group, start, ja, en], i) => {
    const text = lang === 'en' ? en : ja;
    return { group, start, seconds: (i + 1 < STORY.length ? STORY[i + 1][1] : total) - start, title: text.replaceAll('|', ''), lines: joint + text.replaceAll('|', joint) };
  });
  const colours = data.colours.map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))), shapes = data.meshes.map(unpackShape), bodies = new Map();
  const parts = data.parts.map(([track, mesh, colour, x, y, z, w, d, h, ...q]) => {
    if (mesh >= 0) return { track, s: shapes[mesh], colour: colours[colour], own: STILL };
    const key = [mesh, w, d, h].join();
    if (!bodies.has(key)) bodies.set(key, body(mesh === -2, [w, d, h]));
    return { track, s: bodies.get(key), colour: colours[colour], own: placed(x, y, z, ...q) };
  });
  const links = data.links.map(i => shapes[i]), skin = [111, 163, 196];
  const show = (s, m, colour) => ({ s, m, colour, c: [0, 1, 2].map(i => s.centre[0] * m[i] + s.centre[1] * m[i + 4] + s.centre[2] * m[i + 8] + m[i + 12]) });
  // where everything is at a time. The places that were asked for are kept until the next time
  function scene(t) {
    const arms = [], tracks = [];
    const bodyOf = i => arms[i] = arms[i] || arm(data.arms[i].base, data.joints, values(data.arms[i], t));
    const placeOf = i => {
      if (!tracks[i]) { const e = data.tracks[i], m = placed(...values(e, t)); tracks[i] = e.arm !== undefined ? times(bodyOf(e.arm)[6], m) : e.on !== undefined ? times(placeOf(e.on), m) : m; }
      return tracks[i];
    };
    const pointsOf = e => {
      const v = values(e, t); if (e.on === undefined) return v;
      const m = placeOf(e.on);
      for (let i = 0; i < v.length; i += 3) { const [x, y, z] = [v[i], v[i + 1], v[i + 2]]; for (let k = 0; k < 3; k++) v[i + k] = x * m[k] + y * m[k + 4] + z * m[k + 8] + m[k + 12]; }
      return v;
    };
    return { bodyOf, placeOf, pointsOf };
  }

  // ---- controls: one button plays the whole line, the slider goes to any moment
  const make = (tag, name, html = '') => { const e = document.createElement(tag); if (name) e.className = name; e.innerHTML = html; return e; };
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const button = (parent, name, html, press, title) => { const b = make('button', name, html); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } b.onclick = press; parent.append(b); return b; };
  const floor = make('canvas'), screen = make('canvas', 'line-3d-canvas'), past = make('canvas', 'line-3d-past'), labels = make('div', 'line-3d-labels'), tools = make('div', 'line-3d-tools'), tabs = make('div', 'line-3d-views'), bar = make('div', 'line-3d-bar');
  for (const e of [floor, past, labels]) e.setAttribute('aria-hidden', 'true'); screen.tabIndex = 0; screen.setAttribute('role', 'application'); screen.setAttribute('aria-label', words.canvas); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', words.area);
  const view = { X: 0, Y: 0, Z: 0, eye: [0, 0, 0] }, paint = painter(screen), pointers = new Map();
  let area = 'all', extent = [1, 1], turn = 0, tilt = 0, zoom = 1, scale = 1, own = false, W = 0, H = 0, playing = false, last = 0, asked = 0, drawn = '', rough = false, settle = 0;
  let time = 0, at = -1, shot = story[0], frame = 0, place = null, fixed = [];
  const tabOf = Object.fromEntries(Object.entries(words.views).map(([k, name]) => [k, button(tabs, '', name, () => look(k))]));
  button(tools, '', icon(ICON.plus), () => closer(1.35), words.bigger); button(tools, '', icon(ICON.minus), () => closer(1 / 1.35), words.smaller); button(tools, '', icon(ICON.home), () => look(area), words.home);
  const full = document.fullscreenEnabled ? button(tools, '', icon(ICON.full), () => document.fullscreenElement ? document.exitFullscreen() : figure.requestFullscreen(), words.full) : null;
  const steps = make('ol', 'line-3d-steps'), stepOf = words.steps.map((name, i) => {
    const e = make('li'); steps.append(e);
    return button(e, '', `<b>${i + 1}</b><span>${name}</span>`, () => jump(story.find(s => s.group === i).start));
  });
  steps.setAttribute('aria-label', words.list);
  const run = button(bar, 'line-3d-play', '', () => playing ? stop() : go()), caption = make('p', 'line-3d-caption'), clock = make('span', 'line-3d-clock'), seek = make('input');
  caption.setAttribute('aria-live', 'off'); caption.innerHTML = '<span class="line-3d-step"></span><span class="line-3d-title"></span>';
  Object.assign(seek, { type: 'range', min: 0, max: Math.round(total * 10), value: 0, step: 1 }); seek.setAttribute('aria-label', words.seek);
  seek.oninput = () => jump(seek.value / 10);
  seek.onkeydown = e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (by) { e.preventDefault(); jump(time + by); }
  };
  bar.append(caption, clock, seek);
  stage.append(floor, screen, past, labels, tools); figure.querySelector('.line-3d-panel').append(steps, bar, tabs);
  const label = (k, name) => { const e = make('span', k, name); labels.append(e); return e; };
  const labelOf = Object.fromEntries(Object.keys(LABELS).map(k => [k, label('', words.views[k])])), cart = label('line-3d-cart', words.cart);
  // ---- the playback
  const begun = s => s.start <= time + 1e-8;                       // adding up the steps between the pictures leaves a rounding error
  let resting = null, active = null;                              // what stays as it is during a step, and what moves
  function moment() {
    const n = Math.max(0, lastOf(story, begun));
    if (n === at) return;
    at = n; shot = story[n];
    const from = shot.start, to = from + shot.seconds, now = scene(from);
    const armRests = data.arms.map(e => rests(e, from, to));
    const trackRests = []; const still = i => { const e = data.tracks[i]; return trackRests[i] ??= rests(e, from, to) && (e.arm === undefined || armRests[e.arm]) && (e.on === undefined || still(e.on)); };
    const lineRests = e => rests(e, from, to) && (e.on === undefined || still(e.on));
    resting = { lines: data.lines.filter(e => lineRests(e) && there(e, from)) };
    active = { arms: data.arms.map((_, i) => i).filter(i => !armRests[i]), parts: parts.filter(p => !still(p.track)), lines: data.lines.filter(e => !lineRests(e)) };
    fixed = parts.filter(p => still(p.track) && there(data.tracks[p.track], from)).map(p => show(p.s, times(now.placeOf(p.track), p.own), p.colour));
    armRests.forEach((r, i) => { if (r) now.bodyOf(i).forEach((m, j) => fixed.push(show(links[j], m, skin))); });
  }
  let beat = 0;
  function go() { if (time >= total) time = 0; if (!playing) { playing = true; last = 0; cancelAnimationFrame(beat); beat = requestAnimationFrame(tick); } ask(); }
  function stop() { playing = false; ask(); }
  // where the design has no motion between two scenes, the last picture of the one fades into the other
  let fading = null;
  function fade() {
    past.width = screen.width; past.height = screen.height;
    const g = past.getContext('2d'); g.drawImage(floor, 0, 0); g.drawImage(screen, 0, 0);
    fading = past.animate({ opacity: [1, 0] }, 450);
  }
  const clear = () => { if (fading) fading.cancel(); };           // no old picture over the new one when the view changes or the visitor goes to another moment
  const jump = t => { time = bound(t, 0, total); last = 0; clear(); ask(); };
  function tick(t) {
    if (!playing || !figure.isConnected) return;
    if (last) {
      const next = story[at + 1];
      time += Math.min(.2, Math.max(0, (t - last) / 1000));
      if (next && next.clip && next.clip.cut && next.clip !== shot.clip && begun(next)) fade();
    }
    last = t; if (time >= total) { time = total; playing = false; }
    draw();
    if (playing) beat = requestAnimationFrame(tick);
  }
  // ---- view
  function look(k) { area = k; const [c, w, h, a, b] = VIEWS[k]; view.eye = c.slice(); extent = [w, h]; turn = a; tilt = b; zoom = 1; own = false; clear(); ask(); }
  const shift = (x, y) => { own = true; view.eye = view.eye.map((v, i) => v + (y * view.Y[i] - x * view.X[i]) / scale); moved(); };
  function closer(f, px, py) {                                    // the place under the pointer or between the fingers stays where it is
    const z = bound(zoom * f, .6, 7), r = zoom / z, first = VIEWS[area][0], gone = q => Math.max(0, 1 - q ** -1.5);
    if (px === undefined && !own && z < zoom) {                   // smaller: back on the way to the first view
      const k = gone(z) / (gone(zoom) || 1); view.eye = view.eye.map((v, i) => first[i] + k * (v - first[i]));
    } else {
      let part = 1 - r;
      if (px === undefined) {                                     // buttons and keys: the place of work comes nearer to the middle, or the middle stays
        const at = spot(area !== 'all' ? WORK[area] : place || WORK[areaOf[shot.group]]);
        if (own || z < 1.01 || at[0] < 0 || at[0] > W || at[1] < 0 || at[1] > H) [px, py] = [W / 2, H / 2];
        else { [px, py] = at; part = 1 - r ** 1.5; }
      } else own = true;                                          // the visitor has chosen a place; the view buttons begin again
      view.eye = view.eye.map((v, i) => v + part / scale * ((px - W / 2) * view.X[i] - (py - H / 2) * view.Y[i]));
    }
    zoom = z; scale /= r; moved();
  }
  const rotate = (x, y) => { turn -= x; tilt = bound(tilt + y, .06, 1.5); moved(); };
  const ask = () => { if (!asked) asked = requestAnimationFrame(draw); };
  // coarse while the view turns or grows, fine again shortly after
  const moved = () => { rough = true; clear(); clearTimeout(settle); settle = setTimeout(() => { rough = false; ask(); }, 180); ask(); };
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
    moment();
    const plain = rough || playing, ratio = Math.min(plain ? 1 : 2, Math.sqrt((plain ? 1.1e6 : 3.2e6) / (W * H))), w = Math.round(W * ratio), h = Math.round(H * ratio);
    if (screen.width !== w || screen.height !== h) { screen.width = w; screen.height = h; if (playing) clear(); }
    const c = Math.cos(turn), s = Math.sin(turn), r = Math.cos(tilt), u = Math.sin(tilt);
    view.X = [c, s, 0]; view.Y = [-s * u, c * u, r]; view.Z = [s * r, -c * r, u]; scale = zoom * Math.min(.93 * W / extent[0], .9 * H / extent[1]);
    const k = scale * ratio, key = [w, h, W, H, scale, turn, tilt, view.eye, at].join();
    const put = ({ s: q, m, c: p, colour }) => {
      const x = p[0] - view.eye[0], y = p[1] - view.eye[1], z = p[2] - view.eye[2];
      if (Math.abs(x * c + y * s) > W / 2 / scale + q.radius || Math.abs(x * view.Y[0] + y * view.Y[1] + z * r) > H / 2 / scale + q.radius || q.radius * k < .7) return;
      paint.add(q.tri, colour, m);
    };
    const cord = (e, now) => { const q = hose(now.pointsOf(e), e.radius, k); put({ s: q, m: STILL, c: q.centre, colour: colours[e.colour] }); };
    paint.start(view, k, w / 2, h / 2);
    if (drawn === key) paint.back(); else {
      const now = scene(shot.start);
      paint.clear(); ground(ratio); for (const q of fixed) put(q);
      for (const e of resting.lines) cord(e, now);
      paint.keep(); drawn = key;
    }
    const now = scene(time);
    for (const i of active.arms) now.bodyOf(i).forEach((m, j) => put(show(links[j], m, skin)));
    for (const p of active.parts) if (there(data.tracks[p.track], time)) put(show(p.s, times(now.placeOf(p.track), p.own), p.colour));
    for (const e of active.lines) if (there(e, time)) cord(e, now);
    paint.show(); state();
  }
  let shown = '';
  const minutes = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function state() {
    const set = [];
    const settleAt = (b, p, hide) => {
      const [px, py] = spot(p);
      hide = hide || px < 0 || px > W || py < 30 || py > H - 12;
      b.hidden = hide; if (hide) return;
      const half = b.offsetWidth / 2 + 4, high = b.offsetHeight + 3;   // each name stays whole, clear of the buttons and of the other names
      let y = py, x = bound(px, half, W - half);
      if (y - high < tools.offsetTop + tools.offsetHeight && x + half > tools.offsetLeft) {
        if (tools.offsetWidth > tools.offsetHeight) y = tools.offsetTop + tools.offsetHeight + high; else x = tools.offsetLeft - half;
      }
      for (const [u, v, w] of set) if (Math.abs(x - u) < half + w - 4 && Math.abs(y - v) < high) y = v + (y < v ? -high : high);
      // no room after turning the view: leave this name out
      if (y - high + 3 < tools.offsetTop + tools.offsetHeight && x + half - 4 > tools.offsetLeft || y > H - 4 || set.some(([u, v, w]) => Math.abs(x - u) < half + w - 8 && Math.abs(y - v) < high - 3)) { b.hidden = true; return; }
      set.push([x, y, half]);
      b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
    };
    for (const [k, b] of Object.entries(labelOf)) settleAt(b, LABELS[k], area !== 'all');
    settleAt(cart, place ? [place[0], place[1], place[2] + 230] : [0, 0, 0], !place);
    const ended = time >= total, title = shot.title;
    seek.value = Math.round(10 * time); seek.style.setProperty('--played', 100 * time / total + '%');
    clock.textContent = minutes(time) + ' / ' + minutes(total); seek.setAttribute('aria-valuetext', clock.textContent + ' ' + words.steps[shot.group] + ' ' + title);
    const mode = playing ? 'pause' : ended ? 'again' : 'on', now = [area, at, mode].join();
    if (now === shown) return;
    shown = now;
    caption.firstChild.textContent = words.steps[shot.group]; caption.lastChild.textContent = shot.lines;
    stepOf.forEach((e, i) => { if (i === shot.group) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    for (const [k, b] of Object.entries(labelOf)) b.classList.toggle('at-work', !place && k === areaOf[shot.group]);
    cart.classList.toggle('at-work', !!place);
    for (const [k, b] of Object.entries(tabOf)) b.setAttribute('aria-pressed', k === area);
    run.innerHTML = icon(playing ? ICON.pause : ICON.play) + `<span>${words[mode]}</span>`; run.title = words[mode]; run.setAttribute('aria-label', words[mode]);
  }
  // ---- pointer and keys. The page keeps scrolling with the wheel and with a finger moving up or down.
  screen.onpointerdown = e => { screen.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); };
  screen.onpointermove = e => {
    const old = pointers.get(e.pointerId); if (!old) return;
    const x = e.clientX - old[0], y = e.clientY - old[1];
    if (pointers.size > 1) {                                      // two fingers move the picture and change its size
      const o = [...pointers].find(q => q[0] !== e.pointerId)[1], d = Math.hypot(o[0] - old[0], o[1] - old[1]), box = screen.getBoundingClientRect();
      shift(x / 2, y / 2);
      if (d > 4) closer(Math.hypot(o[0] - e.clientX, o[1] - e.clientY) / d, (o[0] + e.clientX) / 2 - box.left, (o[1] + e.clientY) / 2 - box.top);
    } else if (e.buttons === 2 || e.shiftKey) shift(x, y);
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
  look('all'); draw(); go();                                     // the button that was pressed says play
  figure.line3d = { look, closer, go, stop, spot, seek: t => { stop(); time = bound(t, 0, total); draw(); }, draw, story, state: () => ({ area, time, total, playing, turn, tilt, zoom, shot: at, group: shot.group, frame, place, pixels: [screen.width, screen.height] }) };
  return run;
}
