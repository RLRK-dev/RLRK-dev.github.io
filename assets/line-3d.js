// The production line for high-voltage junction boxes, played through from loading to return. Loaded only after its button is pressed.
// Drawn with the CPU on a 2D canvas: it also works where the browser has no hardware 3D.
// Lengths in mm, z up.
const TEXT = {
  ja: {
    views: { all: 'ライン全体', stock: 'ストッカ', asm: '組立', route: '配索' },
    steps: ['搬入', '組立', '配索 前半', 'バスバー取付け', '配索 後半', '接続・検査', '回収'],
    on: '再生', again: 'もう一度再生', pause: '一時停止', seek: '全工程の再生位置', list: '工程', area: '見る範囲', cart: '台車',
    bigger: '拡大', smaller: '縮小', home: '視点を戻す', full: '全画面', window: '全画面を閉じる',
    canvas: '高電圧ジャンクションボックスの組立・配索ラインの3D。ドラッグか矢印キーで向きを変え、＋と−のキーで拡大・縮小できます。',
  },
  en: {
    views: { all: 'Whole line', stock: 'Stocker', asm: 'Assembly', route: 'Cable routing' },
    steps: ['Loading', 'Assembly', 'Routing, part 1', 'Busbars', 'Routing, part 2', 'Connection, inspection', 'Return'],
    on: 'Play', again: 'Play again', pause: 'Pause', seek: 'Time in the playback', list: 'Processes', area: 'Part of the line to show', cart: 'Carriage',
    bigger: 'Zoom in', smaller: 'Zoom out', home: 'Reset the view', full: 'Full screen', window: 'Exit full screen',
    canvas: '3D view of the assembly and routing line for high-voltage junction boxes. Drag or use the arrow keys to turn it, and the plus and minus keys to zoom.',
  },
};
// process, seconds shown, what moves (a number: that recording of the data; else the stocker, from and to in its own time), captions
const STORY = [
  [0, 1.6, ['loads', 0, 0], '組立・|配索ラインの|全体', 'The whole assembly and routing line'],
  [0, 6.5, ['loads', 0, 8.33], 'ストッカから|空の|筐体を|取り出す', 'Taking an empty housing out of the stocker'],
  [0, 2.4, ['loads', 8.33, 10.1], '筐体を|台車に|下ろす', 'Setting the housing on the carriage'],
  [0, 1.4, ['loads', 10.1, 11.2], '台車の|押さえで|筐体の|縁を|留める', 'Clamping the housing to the carriage by its edges'],
  [0, 2.4, ['loads', 11.2, 13.82], 'グリッパーを|開いて|引き上げる', 'Opening the gripper and raising it'],
  [1, 6, 0, 'ヒューズ|付きの|パネルを|取り出す', 'Picking up the panel with the fuses'],
  [1, 42, 1, 'ケーブルを|1組ずつ、|5組取り付ける', 'Attaching five sets of cables, one set at a time'],
  [1, 4.2, 2, 'ケーブルを|付けた|パネルを|移す', 'Moving the panel and its cables'],
  [1, 5.4, 3, '下板に|1つ目の|抵抗器を|置く', 'Placing the first resistor on the base plate'],
  [1, 5.8, 4, '2つ目の|抵抗器を|置く', 'Placing the second resistor'],
  [1, 5.8, 5, '主接触器を|置く', 'Placing the main contactor'],
  [1, 5.6, 6, 'リレーの|台座を|奥側に|置く', 'Placing the rear relay holder'],
  [1, 5.6, 7, 'リレーの|台座を|手前側に|置く', 'Placing the front relay holder'],
  [1, 6.4, 8, '奥側の|台座に|リレーを|載せる', 'Setting a relay on the rear holder'],
  [1, 7.6, 9, '手前側の|台座に|リレーを|載せる', 'Setting a relay on the front holder'],
  [1, 4.6, 10, '下板の|ねじの|位置|4か所に|工具を|合わせる', 'Aligning the tool with four screw positions on the base plate'],
  [1, 1.6, 11, '別の|アームが、|工具の|戻る|道を空ける', 'Another arm clears the way for the tool to return'],
  [1, 3, 12, '工具を|元の|位置へ戻す', 'Returning the tool to its place'],
  [1, 1.6, 13, '道を|空けた|アームも、|元の|位置へ戻る', 'The other arm goes back to its place as well'],
  [1, 3.7, 14, 'ケーブル付きの|パネルを|支える', 'Supporting the panel and its cables'],
  [1, 4.7, 15, '中央の|治具を|横へ移す', 'Moving the centre fixture aside'],
  [1, 4.6, 16, '下板を|運び、|パネルに|合わせる', 'Bringing the base plate to the panel'],
  [1, 4.8, 17, 'アームが|部品を|支える|間に、|台車が|筐体を運ぶ', 'The carriage brings the housing while the arms hold the parts'],
  [1, 3.4, 18, '筐体を|組立の|位置へ|送り込む', 'Feeding the housing into the assembly position'],
  [1, 4.8, 19, 'パネルを|支えたまま、|下板を|引き出す', 'Pulling out the base plate while the panel is held'],
  [1, 1.9, 20, '下板を|元の|台に|戻す', 'Setting the base plate back on its stand'],
  [1, 1.2, 21, 'グリッパーを|開いて|下板を|離す', 'Opening the gripper to release the base plate'],
  [1, 3.6, 22, 'アームを|待機の|位置へ戻す', 'Returning the arm to its waiting position'],
  [1, 11, 23, 'コネクタの|取付けに|使う|アームが、|1台ずつ作業位置に|入る', 'The arms that fit the connectors move in one at a time'],
  [1, 1.8, 24, 'コネクタの|取付けへ|移る', 'Moving on to the connectors'],
  [1, 10.5, 25, '1個目と|2個目の|コネクタを|取り付ける', 'Fitting the first and second connectors'],
  [1, 2.3, 26, '3個目の|コネクタを|持ち上げる', 'Lifting the third connector'],
  [1, 6.6, 27, '3個目を|筐体に|通し、|外側で|受け取って|差し込む', 'Passing the third connector out and inserting it from outside'],
  [1, 6.2, 28, 'ケーブルの|端を|手前の|治具に預ける', 'Resting the cable ends on the front fixture'],
  [1, 8, 29, '4個目の|コネクタを|カバーに|通して|差し込む', 'Passing the fourth connector through its cover and inserting it'],
  [1, 6.8, 30, '手前の|治具に|ケーブルを|留める', 'Securing the cables on the front fixture'],
  [1, 6, 31, '5個目の|コネクタを|合わせ、|端子を|治具に預ける', 'Aligning the fifth connector and resting its terminals on a fixture'],
  [1, 2.4, 32, 'パネルを|持ち直す', 'Changing the grip on the panel'],
  [1, 1.7, 33, 'パネルの|下の|治具を|引き抜く', 'Pulling out the fixture below the panel'],
  [1, 2.2, 34, 'ケーブルの|端子を|手前へ|逃がす', 'Moving the terminals out of the way'],
  [1, 2.7, 35, 'ヒューズ|付きの|パネルを|筐体へ下ろす', 'Lowering the panel with the fuses into the housing'],
  [1, 2.7, 36, '端子を|左の|治具に|預ける', 'Resting the terminals on the left fixture'],
  [1, 3.1, 37, 'グリッパーを|開いて|離れる', 'Opening the gripper and moving back'],
  [1, 7.5, 38, 'アームが|1台ずつ|離れ、|台車の|通り道を空ける', 'The arms withdraw one at a time to let the carriage pass'],
  [1, 3.2, 39, 'ケーブルを|付けた筐体を|台車へ|引き戻す', 'Drawing the housing and its cables back onto the carriage'],
  [1, 7.4, 40, 'ストッカの|前を|通り、|配索の|区画へ運ぶ', 'Carrying the housing past the stocker to the routing area'],
  [1, 3.3, 41, '配索の|作業位置へ|送り出す', 'Feeding the housing into the routing position'],
  [2, 3.3, 42, 'ケーブルを|角の|治具から外す', 'Taking a cable off the corner fixture'],
  [2, 3.5, 43, '一方の|アームで|支え、|もう|一方で|持ち替える', 'One arm holds the cable while the other changes its grip'],
  [2, 14, 44, 'ケーブルを|別の|治具に|移し、|アームを|退避させる', 'Moving the cable to another fixture, then moving the arm clear'],
  [2, 4.6, 45, 'アームを|角の|治具から離し、|次の|配索に備える', 'Moving an arm away from the corner fixture, ready for routing'],
  [2, 2.2, 46, '後半に|配索する|ケーブルの|端を|整える準備', 'Preparing to position the cable ends for part 2'],
  [2, 6.4, 47, '後半に|配索する|ケーブルの|端を|1本ずつ整える', 'Positioning the cable ends for part 2, one at a time'],
  [2, 6.4, 48, '後半に|配索する|ケーブルの|端を|1本ずつ整える', 'Positioning the cable ends for part 2, one at a time'],
  [2, 6.4, 49, '後半に|配索する|ケーブルの|端を|1本ずつ整える', 'Positioning the cable ends for part 2, one at a time'],
  [2, 5.4, 50, '残りの|2本を|まっすぐに|立てる', 'Setting the remaining two upright'],
  [2, 1.5, 51, '後半に|配索する|5本の|端を|整えた状態', 'The five cable ends for part 2, in position'],
  [2, 4.3, 52, '1本目の|ケーブルを|配索する', 'Routing the first cable'],
  [2, 3, 53, '2本目の|ケーブルを|根元から配索する', 'Routing the second cable from its base'],
  [2, 1.2, 54, 'アームを|ケーブルの|先端へ移す', 'Moving an arm to the end of the cable'],
  [2, 3, 55, '2本目の|ケーブルの|先端を|置く', 'Placing the end of the second cable'],
  [2, 3.3, 56, '3本目の|ケーブルを|配索する', 'Routing the third cable'],
  [2, 4.6, 57, '4本目の|ケーブルを|配索する', 'Routing the fourth cable'],
  [2, 3.3, 58, '5本目の|ケーブルを|配索する', 'Routing the fifth cable'],
  [3, 2.1, 59, 'バスバーを|運ぶ前に、|配索の|アームを|退避させる', 'Moving the routing arm out of the way of the busbars'],
  [3, 3.6, 60, 'ケーブルを|押さえ、|バスバーの|通り道を空ける', 'Holding the cables aside to clear the way for the busbars'],
  [3, 6.5, 61, '1枚目の|バスバーを|取り、|筐体へ運ぶ', 'Bringing the first busbar to the housing'],
  [3, .8, 62, '1枚目の|バスバーを|筐体の|上で持つ', 'Holding the first busbar above the housing'],
  [3, 2.1, 63, '1枚目の|バスバーを|下ろす', 'Lowering the first busbar'],
  [3, 1.8, 64, '1枚目の|バスバーを|取付け位置に|合わせた状態', 'The first busbar in its position'],
  [3, 2.2, 65, 'グリッパーを|開いて|離れる', 'Opening the gripper and moving back'],
  [3, 9, 66, 'アームを|遠ざけ、|工具を|ねじの|位置に|近づける', 'Moving the arm clear and bringing the tool near the screws'],
  [3, 5.6, 67, '2枚目の|バスバーを|取り、|筐体へ運ぶ', 'Bringing the second busbar to the housing'],
  [3, .8, 68, '2枚目の|バスバーを|筐体の|上で持つ', 'Holding the second busbar above the housing'],
  [3, 2.1, 69, '2枚目の|バスバーを|下ろす', 'Lowering the second busbar'],
  [3, 1.8, 70, '2枚目の|バスバーを|取付け位置に|合わせた状態', 'The second busbar in its position'],
  [3, 2.2, 71, 'グリッパーを|開いて|離れる', 'Opening the gripper and moving back'],
  [3, 7.2, 72, 'アームを|遠ざけ、|工具を|ねじの|位置に|近づける', 'Moving the arm clear and bringing the tool near the screws'],
  [3, 5.6, 73, '3枚目の|バスバーを|取り、|筐体へ運ぶ', 'Bringing the third busbar to the housing'],
  [3, .8, 74, '3枚目の|バスバーを|筐体の|上で持つ', 'Holding the third busbar above the housing'],
  [3, 2.1, 75, '3枚目の|バスバーを|下ろす', 'Lowering the third busbar'],
  [3, 1.8, 76, '3枚目の|バスバーを|取付け位置に|合わせた状態', 'The third busbar in its position'],
  [3, 2.2, 77, 'グリッパーを|開いて|離れる', 'Opening the gripper and moving back'],
  [3, 7.2, 78, 'アームを|遠ざけ、|工具を|ねじの|位置に|近づける', 'Moving the arm clear and bringing the tool near the screws'],
  [3, 5.6, 79, '4枚目の|バスバーを|取り、|筐体へ運ぶ', 'Bringing the fourth busbar to the housing'],
  [3, .8, 80, '4枚目の|バスバーを|筐体の|上で持つ', 'Holding the fourth busbar above the housing'],
  [3, 2.1, 81, '4枚目の|バスバーを|下ろす', 'Lowering the fourth busbar'],
  [3, 1.8, 82, '4枚目の|バスバーを|取付け位置に|合わせた状態', 'The fourth busbar in its position'],
  [3, 2.2, 83, 'グリッパーを|開いて|離れる', 'Opening the gripper and moving back'],
  [3, 9, 84, 'アームを|遠ざけ、|工具を|ねじの|位置に|近づける', 'Moving the arm clear and bringing the tool near the screws'],
  [3, 2.1, 85, 'ケーブルの|押さえを|引き上げる', 'Raising the supports that held the cables aside'],
  [3, 2.1, 86, '配索の|アームを|待機の|位置へ戻す', 'Returning the routing arm to its waiting position'],
  [3, 2.6, 87, 'バスバー|4枚を|取り付けた|状態', 'The four busbars in place'],
  [4, 3.5, 87, '後半の|ケーブルの|配索へ|移る', 'Moving on to the cables for part 2'],
  [4, 5.6, 88, '残る|2本の|うち、|1本を|取付け位置へ運ぶ', 'Bringing one of the last two cables into position'],
  [4, 4.8, 89, '最後の|1本を|取付け位置へ|運ぶ', 'Bringing the last cable into position'],
  [4, 7.2, 90, '1本目の|ケーブルの|端子を|ねじで留める', 'Fastening the terminal of the first cable with a screw'],
  [4, 6.3, 91, '2本目の|ケーブルの|端子を|ねじで留める', 'Fastening the terminal of the second cable with a screw'],
  [4, 7.5, 92, '3本目の|ケーブルの|端子を|ねじで留める', 'Fastening the terminal of the third cable with a screw'],
  [4, 6.4, 93, '4本目の|ケーブルの|端子を|ねじで留める', 'Fastening the terminal of the fourth cable with a screw'],
  [4, 6.4, 94, '5本目の|ケーブルの|端子を|ねじで留める', 'Fastening the terminal of the fifth cable with a screw'],
  [5, 6.6, 95, '抵抗器の|上へ|アームを|運ぶ', 'Moving an arm over the resistors'],
  [5, 5.2, 96, 'リレーの|端子の|上へ|移る', 'Moving the arm over the relay terminals'],
  [5, 3.4, 97, '低電圧コネクタの|位置に|アームを|合わせる', 'Aligning the arm with the low-voltage connector'],
  [5, 8.7, 98, 'ケーブルを|整える|位置を|順に|回る', 'Moving the arm to each position for arranging the cables'],
  [5, 2.8, 99, '筐体を|動かさずに|検査する', 'Inspection without moving the housing'],
  [6, 3.2, 100, '製品を|台車へ|引き戻す', 'Drawing the product back onto the carriage'],
  [6, 4.8, 101, 'ストッカの|受渡し位置へ|運ぶ', 'Carrying the product to the stocker'],
  [6, 2.4, ['returns', 9.4, 11.82], 'グリッパーを|下ろして|製品をつかむ', 'Lowering the gripper and grasping the product'],
  [6, 1.6, ['returns', 11.82, 13.26], 'グリッパーで|支えたまま、|台車の|押さえを外す', 'Releasing the clamps while the gripper holds the product'],
  [6, 2.2, ['returns', 13.26, 14.83], '台車から製品を|持ち上げる', 'Lifting the product off the carriage'],
  [6, 3.5, ['returns', 14.83, 18.38], '製品を|ストッカに|下ろす', 'Lowering the product into the stocker'],
  [6, 3.5, ['returns', 18.38, 23.12], 'グリッパーを|開き、|次の|搬入に備える', 'Opening the gripper, ready for the next housing'],
  [6, 1.7, ['returns', 23.12, 23.12], '製品を|ストッカに|戻し終える', 'The product is back in the stocker'],
];
// centre, width and height to show, turn, tilt
const VIEWS = {
  all: [[-510, 640, 1110], 11250, 5100, -.17, .67], stock: [[40, 850, 1330], 4900, 4500, -.51, .81],
  asm: [[-3950, 670, 780], 3900, 2820, .15, 1], route: [[3560, -710, 830], 2700, 1800, .6, .95],
};
const LABELS = { stock: [0, 1000, 2780], asm: [-3400, 660, 1750], route: [3600, -450, 1600] };
// where the work is done in each area: the zoom buttons keep this place in the picture
const WORK = { stock: [0, 300, 1100], asm: [-3400, 550, 839], route: [3600, -450, 840] };
// floor of each area: centre and half size
const FLOORS = [[0, 810, 1630, 2040], [-4080, 944, 1820, 2390], [3550, -485, 1240, 1280]];
const SLOT = 12;                                                  // the place in the stocker that is served
const ORANGE = [235, 125, 28];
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
  const column = n => Array.from({ length: n }, number), last = new Map();
  const placed = data.inst.filter(a => a[0] >= 0).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < 14; i++) for (const a of placed) a[i] = number();
  for (const a of data.inst) if (a[0] === -1) a[3] = column(a[3]);
  for (const s of data.meshes) s.forEach((n, i) => { s[i] = column(n); });
  if (at !== bytes.length) throw new Error('line-3d data');
  for (const a of data.inst) if (a[0] >= 0) {
    const key = a[0] + ',' + a[1], b = last.get(key);
    if (b) for (let i = 2; i < 14; i++) a[i] += b[i];
    last.set(key, a);
  }
  for (const { frames } of data.clips) for (let j = 1; j < frames.length; j++) frames[j].forEach((v, i, f) => { if (i < frames[j - 1].length) f[i] = v + frames[j - 1][i]; });
  return data;
}

export async function open(figure) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ja', words = TEXT[lang], stage = figure.querySelector('.line-3d-stage');
  const data = await load(figure.dataset.modelSrc);
  // '|' in a Japanese caption: a line may end here and nowhere else (zero-width space). Chrome alone would cut 通り道 in two.
  const joint = lang === 'ja' ? '\u200b' : '';
  let total = 0;
  const story = STORY.map(([group, seconds, what, ja, en]) => {
    const clip = data.clips[what], text = lang === 'en' ? en : ja;
    const shot = { group, seconds, clip, what, start: total, title: text.replaceAll('|', ''), lines: joint + text.replaceAll('|', joint) };
    total = Math.round((total + seconds) * 100) / 100;
    return shot;
  });
  const colours = data.colours.map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))), shapes = data.meshes.map(unpackShape), bodies = new Map();
  const centre = (s, m) => [0, 1, 2].map(i => s.centre[0] * m[i] + s.centre[1] * m[i + 4] + s.centre[2] * m[i + 8] + m[i + 12]);
  function part([shape, colour, ...p]) {
    const s = shapes[shape], m = STILL.slice();
    p.forEach((v, i) => { m[4 * (i % 4) + Math.floor(i / 4)] = v / (i % 4 === 3 ? 10 : 10000); });
    return { s, m, c: centre(s, m), colour: colours[colour] };
  }
  function piece([round, colour, x, y, z, w, d, h, ...angles]) {
    const key = [round, w, d, h].join();
    if (!bodies.has(key)) bodies.set(key, body(round, [w, d, h]));
    const [a, b, c] = angles.map(v => v * Math.PI / 180), [A, B, C] = [a, b, c].map(Math.cos), [e, f, g] = [a, b, c].map(Math.sin);
    return { s: bodies.get(key), m: [B * C, B * g, -f, 0, e * f * C - A * g, e * f * g + A * C, e * B, 0, A * f * C + e * g, A * f * g - e * C, A * B, 0, x, y, z, 1], c: [x, y, z], colour: colours[colour] };
  }
  const line = ([colour, radius, pts]) => { const s = cable(radius, pts); return { s, m: STILL, c: s.centre, colour: colours[colour] }; };
  // a part is made ready when it is first drawn; of the cables only the latest are kept
  const ready = [], cables = new Map();
  function get(j) {
    if (ready[j]) return ready[j];
    const a = data.inst[j];
    if (a[0] !== -1) return ready[j] = a[0] < 0 ? piece(a.slice(1)) : part(a);
    if (!cables.has(j)) { if (cables.size >= 160) cables.delete(cables.keys().next().value); cables.set(j, line(a.slice(1))); }
    return cables.get(j);
  }
  const moving = Object.entries(data.moving).map(([name, g]) => [name, [...g.items.map(part), ...g.bodies.map(piece), ...g.wires.map(line)]]);
  const shell = part(data.shell), chain = [body(0, [47, 200, 44]), body(0, [47, 150, 44])], link = [[64, 87, 103], [38, 59, 74]];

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
  const areaOf = [ 'stock', 'asm', 'route', 'route', 'route', 'route', 'stock' ];
  const begun = s => s.start <= time + 1e-8;                       // adding up the steps between the pictures leaves a rounding error
  function moment() {
    const n = Math.max(0, lastOf(story, begun));
    if (n !== at) {
      at = n; shot = story[n];
      if (shot.clip) shot.fixed ??= [...data.sets[shot.clip.set], ...shot.clip.fixed];
      const goal = shot.clip && shot.clip.focus;
      fixed = (shot.fixed || (shot.what[0] === 'loads' ? data.before : data.after)).map(j => goal && goal.includes(data.inst[j][0]) ? { ...get(j), colour: ORANGE } : get(j));
    }
    const u = bound((time - shot.start) / shot.seconds, 0, 1), travel = shot.clip && shot.clip.travel;
    place = travel ? travel.from.map((v, k) => v + u ** 3 * (10 + u * (6 * u - 15)) * (travel.to[k] - v)) : null;
    if (shot.clip) frame = Math.min(shot.clip.frames.length - 1, Math.floor(u * shot.clip.frames.length));
    return u;
  }
  function stocker(u) {                                           // where the parts of the stocker are
    if (shot.clip) return data.loads[0][0];
    const [way, from, to] = shot.what, t = from + (to - from) * u, r = data[way], [p, q, t0, t1] = r[Math.max(0, lastOf(r, s => s[2] <= t + 1e-8))];
    const v = t1 > t0 ? bound((t - t0) / (t1 - t0), 0, 1) : 1, e = v ** 3 * (10 + v * (6 * v - 15));
    return p.map((x, k) => x + e * (q[k] - x));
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
    const step = moment();
    const plain = rough || playing, ratio = Math.min(plain ? 1 : 2, Math.sqrt((plain ? 1.1e6 : 3.2e6) / (W * H))), w = Math.round(W * ratio), h = Math.round(H * ratio);
    if (screen.width !== w || screen.height !== h) { screen.width = w; screen.height = h; if (playing) clear(); }
    const c = Math.cos(turn), s = Math.sin(turn), r = Math.cos(tilt), u = Math.sin(tilt);
    view.X = [c, s, 0]; view.Y = [-s * u, c * u, r]; view.Z = [s * r, -c * r, u]; scale = zoom * Math.min(.93 * W / extent[0], .9 * H / extent[1]);
    const k = scale * ratio, key = [w, h, W, H, scale, turn, tilt, view.eye, shot.clip ? shot.what : shot.what[0]].join();
    const put = ({ s: q, m, c: p, colour }, d) => {
      const x = p[0] + (d ? d[0] : 0) - view.eye[0], y = p[1] + (d ? d[1] : 0) - view.eye[1], z = p[2] + (d ? d[2] : 0) - view.eye[2];
      if (Math.abs(x * c + y * s) > W / 2 / scale + q.radius || Math.abs(x * view.Y[0] + y * view.Y[1] + z * r) > H / 2 / scale + q.radius || q.radius * k < .7) return;
      if (d) { m = m.slice(); m[12] += d[0]; m[13] += d[1]; m[14] += d[2]; }
      paint.add(q.tri, colour, m);
    };
    paint.start(view, k, w / 2, h / 2);
    if (drawn === key) paint.back(); else {
      paint.clear(); ground(ratio); for (const q of fixed) put(q);
      data.slots.forEach((p, i) => { if (i !== SLOT) put(shell, p); });
      paint.keep(); drawn = key;
    }
    if (shot.clip) for (const j of shot.clip.frames[frame]) put(get(j), shot.clip.at);
    if (place) {                                                  // the carriage with what it carries
      const [x, y, z] = place, low = Math.min(y - 23, -28), high = Math.max(y + 17, 116), parts = data.cart;
      for (const j of parts.base) put(get(j), [x, 0, 0]);
      put(piece([0, parts.colour, x + 206, (low + high) / 2, 407, 80, high - low, 58, 0, 0, 0]));
      for (const j of parts.post) put(get(j), [x, y, 0]);
      for (const j of parts.tray) put(get(j), [x, y, z - 839]);
      for (const j of shot.clip.travel.items) put(get(j), place);
    }
    const [x, y, z, hx, hy, hz, , opening, slide, lift] = stocker(step), back = !shot.clip && shot.what[0] === 'returns';
    if (!shot.clip) for (const jaw of data.jaws) for (const j of jaw.items) put(get(j), [jaw.side * slide, 0, jaw.lift ? lift : 0]);
    const where = { gantryX: [hx, 0, 0], gantryXY: [hx, hy, 0], gantryZ: [hx, hy, hz], hand: [hx, hy, hz], 'hand-': [hx - opening, hy, hz], 'hand+': [hx + opening, hy, hz], productIn: [x, y, z], productOut: [x, y, z] };
    for (const [name, list] of moving) {
      if (name.startsWith('product') && (shot.clip || name === (back ? 'productIn' : 'productOut'))) continue;
      for (const q of list) put(q, where[name]);
    }
    // energy chains: a loop of constant length for each axis
    const loop = (o, ax, span, tip, rad, shape, rot) => {
      const arc = rad * Math.PI, bend = (span + 236 + tip) / 2, sum = bend - span / 2 + arc + bend - tip, n = Math.ceil(sum / 49), e = sum / n, a = bend - span / 2;
      const spotOf = v => v < a ? [span / 2 + v, 0] : v < a + arc ? [bend + rad * Math.sin((v - a) / rad), rad * (1 - Math.cos((v - a) / rad))] : [bend - (v - a - arc), 2 * rad];
      for (let i = 0; i < n; i++) {
        const [q, l] = spotOf(i * e), [b, f] = spotOf((i + 1) * e), v = o.slice(); v[ax] += (q + b) / 2; v[ax === 2 ? 0 : 2] += (l + f) / 2;
        const m = piece([0, 0, ...v, 1, 1, 1, ...rot(-Math.atan2(f - l, b - q) * 180 / Math.PI)]);
        put({ s: shape, m: m.m, c: v, colour: link[i % 4 ? 1 : 0] });
      }
    };
    loop([-1112, 2671, 2379], 0, 1800, hx + 900, 200, chain[0], d => [0, d, 0]); loop([hx - 449, 43, 2653], 1, 1600, hy + 100, 200, chain[0], d => [0, d, 90]); loop([hx + 145, hy, 1482], 2, 1600, hz + 326, 150, chain[1], d => [0, -90 - d, 0]);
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
