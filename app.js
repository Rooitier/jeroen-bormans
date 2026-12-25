{
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- email, kept out of the HTML so simple scrapers miss it ----------
const mail = ['jeroen', 'bormans.co.za'].join('@');
$('mail').textContent = mail;
$('mail').href = 'mailto:' + mail;

// ---------- plain version ----------
const setPlain = on => {
  document.body.classList.toggle('plain', on);
  $('plain').setAttribute('aria-pressed', on);
  $('plain').textContent = on ? 'Back to the 1990s' : 'In a hurry? Plain version';
  try { localStorage.setItem('plain', on ? 1 : ''); } catch {}
};
$('plain').onclick = () => { setPlain(!document.body.classList.contains('plain')); scrollTo(0, 0); };
try { if (localStorage.getItem('plain')) setPlain(true); } catch {}

// ---------- header: a tall ship heading for the island of stability ----------
const sea = $('sea'), deep = $('deep');
let sc = sea.getContext('2d');              // the canvas px() paints on
let W, H, D, stars;                         // D: how much of the header is under water
const px = (c, x, y, w, h) => { sc.fillStyle = c; sc.fillRect(Math.round(x), Math.round(y), w, h); };

const sizeSea = () => {
  const s = sea.clientWidth > 700 ? 3 : 2;
  W = sea.width = Math.ceil(sea.clientWidth / s);
  H = sea.height = Math.ceil(sea.clientHeight / s);
  D = Math.round(120 / s);
  deep.width = W; deep.height = Math.ceil(deep.clientHeight / s);
  let r = 7;
  const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  stars = Array.from({ length: W / 5 | 0 }, () => [rnd() * W | 0, rnd() * (H - D) * .36 | 0, rnd()]);
};

const sail = (x, y, w, h) => {              // a square sail, lit from the right
  for (let i = 0; i < h; i++) {
    const b = Math.round(Math.sin(i / h * Math.PI) * 2);
    px('#fff4d6', x + b, y + i, w, 1);
    px('#d9b98f', x + b, y + i, Math.ceil(w * .3), 1);
  }
  px('#5a2c17', x - 1, y - 1, w + 2, 1);
};
const ship = (x, y) => {
  const mast = [[14, 50], [32, 60], [50, 48]];
  sc.strokeStyle = '#3a2440'; sc.lineWidth = 1;
  for (const [a, b, c, d] of [[14, -50, -4, 0], [32, -60, 14, -8], [50, -48, 32, -8], [50, -46, 78, -9]]) {
    sc.beginPath(); sc.moveTo(x + a, y + b); sc.lineTo(x + c, y + d); sc.stroke();
  }
  for (const [m, h] of mast) px('#5a2c17', x + m, y - h, 2, h);
  for (const [m, h] of mast) {
    sail(x + m - 7, y - h + 5, 15, 9);
    sail(x + m - 8, y - h + 17, 18, 11);
    sail(x + m - 9, y - h + 31, 20, h - 38);
  }
  for (let i = 0; i < 14; i++) px(i < 5 ? '#d9b98f' : '#fff4d6', x + 58 + i, y - 34 + i * 2, Math.max(1, 12 - i), 2);
  px('#5a2c17', x + 60, y - 9, 20, 2);
  for (let i = 0; i < 13; i++) {            // hull
    const l = i < 4 ? 0 : (i - 4) * .9, w = 66 - l * 2;
    px(i === 3 || i === 4 ? '#ffd21f' : i < 10 ? '#7a3b1d' : '#4d2114', x - 2 + l, y - 5 + i, w, 1);
  }
  px('#7a3b1d', x - 3, y - 9, 13, 4);
  for (let i = 0; i < 8; i++) px('#2b1420', x + 6 + i * 7, y + 2, 3, 2);
  px('#5a2c17', x - 4, y - 24, 1, 16);      // Dutch flag at the stern
  ['#c8102e', '#fff', '#21468b'].forEach((c, i) => px(c, x - 14, y - 24 + i * 2, 10, 2));
};
const island = (x, y) => {                  // built from chart-of-nuclides squares
  const cols = [3, 5, 6, 8, 9, 9, 7, 6, 4, 2], red = '#ff8fb1', blue = '#6fb7ff', yellow = '#ffe066';
  // Like the real chart: mostly red on the proton-rich side, blue on the neutron-rich side, yellow mixed in.
  const mix = ['ryrrbyrry', 'rrybryrrb', 'yrrybrryr', 'rbyryrbyr', 'byrbyyrbb', 'yrbybbyrb', 'bybrbybby', 'bbyrbbybr', 'ybbrybbyb', 'bbybbrybb'];
  const pal = { r: red, b: blue, y: yellow };
  const n = W < 260 ? 6 : 8;
  cols.forEach((h, i) => { for (let j = 0; j < h; j++) {
    const c = j >= h - 2 && i > 2 && i < 7 ? '#2a2350' : pal[mix[i][j]];
    px('#1b2450', x + i * n, y - (j + 1) * n, n, n);
    px(c, x + i * n, y - (j + 1) * n, n - 1, n - 1);
    px('#ffffff55', x + i * n, y - (j + 1) * n, n - 1, 1);
  }});
  const tx = x + 4.5 * n, ty = y - 9 * n;   // palm tree
  for (let i = 0; i < 16; i++) px('#8a5a2b', tx + Math.sin(i / 7) * 3, ty - i, 2, 1);
  for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) for (let i = 0; i < 9; i++)
    px(dy ? '#1f8a5b' : '#35b56f', tx + 3 + dx * i, ty - 17 + (dy ? i * .8 : i * i * .06 - 2), 2, 2);
};

// ---------- sea life: each letter is one pixel, all drawn facing right ----------
const life = {
  fish: [{ o: '#ff8a3c', w: '#fff4d6', k: '#16163a', d: '#c9541a' }, [
    '....ooo....', 'o..owooow..', 'oo.owooowo.', 'ooooowooowko', 'oo.owooowoo.', 'o..dwoodw..', '....ddd....']],
  tang: [{ o: '#ffd21f', d: '#c99400', k: '#16163a', w: '#fff' }, [
    '.....ooo...', 'o..ooooooo.', 'oo.ooooooko', '.oooooooooo', 'oo.oooooood', 'o..ddddddd.', '.....ddd...']],
  small: [{ o: '#bff2ee', k: '#16163a' }, ['o.ooo.', '.ooooko', 'o.ooo.']],
  octo: [{ o: '#ff7fb0', d: '#c23a78', w: '#fff', k: '#16163a' }, [
    '....ooooo....', '..ooooooooo..', '..ooooooooo..', '.ooowkoowkoo.', '.ooowkoowkoo.', '.ooooooooooo.', '..ooooooooo..', '..ododododo..'],
    [['.oo.oo.oo.oo.', 'od.od...do.do', 'o..o.....o..o', '.o..o...o..o.'], ['..oo.o.o.oo..', '..od.o.o.do..', '...o.o.o.o...', '..o..o.o..o..']]],
  jelly: [{ o: '#cfb8ff', d: '#9a7be0', w: '#fff' }, ['...oooo...', '.oowooooo.', 'oowooooooo', 'oooooooooo', 'dodododood'],
    [['.d..d..d..', '.d..d..d..', '..d..d..d.', '..d..d..d.'], ['..d..d..d.', '..d..d..d.', '.d..d..d..', '.d..d..d..']]],
  turtle: [{ g: '#5fd08a', s: '#2f8f5b', d: '#1f6a42', k: '#16163a' }, [
    '.....ssss......', '...ssdssdss....', '..ssdssdssds.gg', '.gsssdssdsssggkg', 'ggggggggggggggg.'],
    [['...gg....gg....', '..gg.....gg....'], ['....gg....gg...', '.....gg....gg..']]],
};
const pineapple = [{ g: '#35b56f', d: '#1f8a5b', o: '#ffb52e', l: '#ffd96b', b: '#c9741a' }, [
  '......g.......', '..g...gg..g...', '..gg..gd.gg...', '...gg.gdgg..g.', 'gg..ggddg..gg.', '.ggg.gddg.gg..', '...gggddggg...', '.....gddg.....',
  '....llooob....', '..llobooboob..', '.lobooobooobb.', '.loobobooobob.', 'lloooboooboobb', 'loboobobooobob', 'lobooboobobobb', 'loobobooobooob',
  'llooboooboobbb', 'loboobobooobob', '.obooobooobbb.', '.loobobooobob.', '..obooobobbb..', '...oobooobb...', '....bbbbbb....']];
const animal = (kind, x, y, right, t) => {
  const [pal, body, legs] = life[kind], rows = legs ? body.concat(legs[(t * 2.5 | 0) % 2]) : body;
  const w = Math.max(...rows.map(r => r.length));
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(pal[r[i]], x + (right ? i : w - 1 - i), y + j, 1, 1); });
};
// kind, start (0 to 1), depth (0 to 1), speed in pixels a second (minus swims left)
const swim = (list, top, h, t) => {
  for (const [kind, at, depth, v] of list) {
    const span = W + 60, pulse = kind === 'octo' ? Math.sin(t * 2) * 4 : 0;
    const x = (((at * span + v * t + pulse) % span) + span) % span - 30;
    const y = top + depth * h + Math.sin(t * .9 + at * 20) * 2;
    animal(kind, x, y, v > 0, t + at * 7);
    if (kind === 'small') for (const [a, b] of [[-9, 3], [-7, -4], [-16, 0]]) animal(kind, x + (v > 0 ? a : -a), y + b, v > 0, t);
  }
};
const bubbles = (n, top, h, t) => {
  for (let i = 0; i < n; i++) {
    const p = (t * .12 + i * .37) % 1;
    px('#a9e6e6', (i * 97 + 31) % W + Math.sin(t * 2 + i) * 2, top + h * (1 - p), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
  }
};

const drawSea = t => {
  sc = sea.getContext('2d');
  const hz = Math.round((H - D) * .74), floor = H - D;
  const bands = ['#1b2a78', '#22388c', '#2b4b9f', '#3059aa', '#3a66b3', '#4a78bd', '#6b9acb', '#b9cbd0', '#f6d79a', '#ffc36b'];
  const bh = hz / bands.length;
  bands.forEach((c, i) => {
    px(c, 0, i * bh, W, Math.ceil(bh) + 1);
    if (i) for (let x = i % 2; x < W; x += 2) px(c, x, i * bh - 1, 1, 1);
  });
  for (const [x, y, r] of stars) if (still.matches || Math.sin(t * 1.5 + r * 40) > -.7) px(r > .85 ? '#ffd21f' : '#dfe8ff', x, y, 1, 1);
  const sx = Math.round(W * .76), R = W < 260 ? 18 : 26;
  for (let i = -R; i < 0; i++) { const w = Math.round(Math.sqrt(R * R - i * i)); px('#fff0b0', sx - w, hz + i, w * 2, 1); }
  island(W < 260 ? W - 70 : W * .985 - 80, hz + 2);
  px('#1f8f9c', 0, hz, W, floor - hz);
  for (let y = hz; y < floor; y++) if ((y - hz) % 4 === 0) {
    const d = (y - hz) / (floor - hz), off = t * (4 + d * 14);
    for (let x = -20; x < W; x += 13 + d * 16) {
      const X = x + (off + y * 7) % (13 + d * 16);
      px(d < .3 ? '#7fd0c8' : d < .7 ? '#4db3b5' : '#0f6f80', X, y, 4 + d * 8, 1);
    }
  }
  for (let y = hz; y < hz + 14; y += 2) px('#ffe6a0', sx - 14 + Math.sin(y * 3 + t * 2) * 6, y, 20, 1);
  const bx = W < 260 ? W * .1 : W * .53, bob = Math.round(Math.sin(t * 1.1) * 1.5), by = hz + (floor - hz) * .42 + bob;
  ship(bx, by);
  const wl = by + 7;
  for (let x = bx - 8; x < bx + 72; x += 7) px('#d8f5ee', x + Math.sin(t * 2 + x) * 2, wl + (x % 2 ? 1 : 0), 5, 1);
  px('#17808f', bx - 4, wl + 1, 70, 3);
  ['#14788a', '#11697f', '#0f5a74', '#0d4c69'].forEach((c, i) => {      // under water
    const y = floor + i * D / 4;
    px(c, 0, y, W, Math.ceil(D / 4) + 1);
    for (let x = 0; x < W; x += 2) px(c, x, y - 1 - (i ? 0 : Math.round(1 + Math.sin(x / 9 + t))), 2, i ? (x % 4 ? 1 : 0) : 3);
  });
  bubbles(W / 22 | 0, floor + 2, D - 4, t);
  swim(W < 260 ? [['fish', .1, .1, 9], ['octo', .75, .5, -6], ['small', .45, .7, 14], ['tang', .55, .2, -8]]
    : [['fish', .08, .15, 11], ['turtle', .3, .5, 6], ['octo', .62, .36, -7], ['small', .45, .2, 17], ['tang', .85, .55, -10], ['jelly', .17, .5, 2], ['fish', .95, .1, -9]], floor + 2, D - 8, t);
};

// ---------- the sea floor, just above the footer ----------
const drawDeep = t => {
  sc = deep.getContext('2d');
  const h = deep.height, bands = ['#0b6f7c', '#0b6176', '#0c526d', '#0d4363', '#0f3558'];
  sc.clearRect(0, 0, W, h);
  bands.forEach((c, i) => {
    const y = 4 + i * h / 5;
    px(c, 0, y, W, h);
    for (let x = 0; x < W; x += 4) px(c, x, y - 1, 2, 1);
  });
  bubbles(W / 18 | 0, 6, h - 22, t);
  swim(W < 260 ? [['tang', .2, .12, 8], ['turtle', .7, .3, -5], ['small', .5, .05, 13], ['octo', .4, .5, 5]]
    : [['turtle', .15, .1, 7], ['small', .5, .1, -16], ['jelly', .38, .2, 2], ['fish', .7, .35, 10], ['octo', .55, .5, 6], ['tang', .28, .5, -9], ['small', .9, .55, 14], ['jelly', .82, .05, -2]], 6, h - 26, t);
  for (let x = 0; x < W; x += 2) {                                     // sand
    const s = Math.round(9 + Math.sin(x / 23) * 2 + Math.sin(x / 7) * 1);
    px('#f0d48f', x, h - s, 2, s); px('#fff0b8', x, h - s, 2, 1);
    if (x % 14 === 0) px('#c9a55e', x, h - 4 + x % 3, 2, 1);
  }
  const pine = Math.round(W * .66);                                    // just the one
  const free = k => Math.abs(k - pine - 7) > 22;
  for (let k = 12; k < W; k += 41) if (free(k)) for (let i = 0; i < 12 + k % 9; i++)  // seaweed
    px(i % 3 ? '#35b56f' : '#1f8a5b', k + Math.sin(i / 3 + t * 1.3 + k) * 2, h - 8 - i, 2, 1);
  pineapple[1].forEach((r, y) => { for (let i = 0; i < r.length; i++) if (pineapple[0][r[i]]) px(pineapple[0][r[i]], pine + i, h - 29 + y, 1, 1); });
  for (let k = 30; k < W; k += 97) if (free(k)) {                      // coral
    for (const [a, b, c, d] of [[0, 0, 2, 12], [-4, 5, 2, 5], [-4, 4, 5, 2], [4, 7, 2, 4], [2, 3, 4, 2]]) px('#ff6b6b', k + a, h - 8 - b - d, c, d);
  }
};
sizeSea(); drawSea(0); drawDeep(0);
let ow = innerWidth;
addEventListener('resize', () => { if (innerWidth !== ow) { ow = innerWidth; sizeSea(); drawSea(0); drawDeep(0); } });
setInterval(() => {
  if (still.matches || document.hidden || document.body.classList.contains('plain')) return;
  const t = performance.now() / 1000;
  if (sea.getBoundingClientRect().bottom > 0) drawSea(t);
  if (deep.getBoundingClientRect().top < innerHeight) drawDeep(t);
}, 110);

// ---------- the lab: toy measurement of the 164Tb isomer ----------
const HALF = 159, TAU = HALF / Math.LN2, SLOW = 4, FLY = 1100;   // 1 ns is shown as 4 ms; the flight takes FLY ms
const beam = $('beam'), hist = $('hist');
const draw = () => -TAU * Math.log(1 - Math.random());
let times = [], hits = 0, ions = [], flash = Array(8).fill(-1e9), raf = 0;

const fit = (c, el) => {                    // crisp canvas at the size it is shown
  const d = devicePixelRatio || 1, w = el.clientWidth, h = el.clientHeight;
  if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
  c.setTransform(d, 0, 0, d, 0, 0);
  return [w, h];
};
const count = t => { times.push(t); hits++; };

const report = () => {
  const n = times.length;
  $('odo').textContent = String(hits).padStart(6, '0');
  if (!n) { $('half').textContent = 'no data'; $('say').textContent = 'Fire some ions to get started.'; return; }
  // Fast decays arrive first, so an estimate made mid-run would come out too short.
  if (ions.some(i => !i.done)) { $('half').textContent = 'counting...'; $('say').textContent = 'Waiting for the slow ones. They pull the average up.'; return; }
  const h = times.reduce((a, b) => a + b, 0) / n * Math.LN2, e = h / Math.sqrt(n), off = Math.abs(h - HALF) / e;
  $('half').textContent = `${Math.round(h)} ± ${Math.round(e)} ns`;
  $('say').textContent = `From ${n} decays. ` + (n < 30 ? 'Still a rough guess, so keep firing.'
    : off < 1 ? 'That agrees with the 159 ns we published. Nice work.'
    : off < 2 ? 'Within two error bars of 159 ns. That happens, so keep firing.'
    : 'More than two error bars from 159 ns. Bad luck, or a bug? More data will tell.');
};

const drawHist = () => {
  const c = hist.getContext('2d'), [w, h] = fit(c, hist), B = 20, bw = 50, L = 40, R = 14, T = 16, D = 48;
  if (!w) return;
  const bins = Array(B).fill(0); for (const t of times) if (t < B * bw) bins[t / bw | 0]++;
  const top = Math.max(8, ...bins) * 1.12, X = t => L + t / (B * bw) * (w - L - R), Y = v => h - D - v / top * (h - T - D);
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  c.font = '13px Verdana, "DejaVu Sans", sans-serif'; c.textBaseline = 'middle';
  const step = [2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(s => top / s <= 5) || 5000;
  c.textAlign = 'right';
  for (let v = 0; v <= top; v += step) { c.fillStyle = '#dcdbe4'; c.fillRect(L, Math.round(Y(v)), w - L - R, 1); c.fillStyle = '#16163a'; c.fillText(v, L - 6, Y(v)); }
  c.fillStyle = '#e0246e';
  bins.forEach((v, i) => c.fillRect(X(i * bw) + 1, Y(v), X(bw) - X(0) - 2, Y(0) - Y(v)));
  c.textAlign = 'center'; c.fillStyle = '#16163a';
  for (let t = 0; t <= 1000; t += 200) c.fillText(t, Math.min(X(t), w - 18), h - D + 13);
  c.fillText('Time until the gamma ray (ns)', L + (w - L - R) / 2, h - 13);
  if (times.length) {
    const e = t => times.length * bw / TAU * Math.exp(-t / TAU);
    c.strokeStyle = '#17206b'; c.lineWidth = 3; c.beginPath();
    for (let t = 0; t <= 1000; t += 10) c.lineTo(X(t), Math.max(T - 8, Y(e(t)))); c.stroke();
    c.textAlign = 'left'; c.fillStyle = '#17206b';
    const lx = X(w < 420 ? 430 : 400); c.fillText('Expected for 159 ns', lx, T + 34);
    c.lineWidth = 1; c.beginPath(); c.moveTo(lx + 6, T + 44); c.lineTo(X(300), Y(e(300)) - 4); c.stroke();
  }
};

const drawBeam = now => {
  const c = beam.getContext('2d'), [w, h] = fit(c, beam);
  if (!w) return;
  const S = w > 520 ? 4 : 3, P = (col, x, y, a, b) => { c.fillStyle = col; c.fillRect(Math.round(x / S) * S, Math.round(y / S) * S, a * S, b * S); };
  const my = h * .5, cx = w - Math.min(w * .27, 150), rad = Math.min(h * .36, w * .2), tx = w * .09;
  c.fillStyle = '#0c1247'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += S * 8) for (let y = 0; y < h; y += S * 8) P('#17206b', x, y, 1, 1);
  // The separator: magnets from m0 to m1, then slits at sx that catch what was bent away.
  const wide = w > 520, len = wide ? 14 : 10, m0 = w * (wide ? .21 : .17), m1 = m0 + len * S, sx = w * .41, reach = h * (wide ? .3 : .22);
  const bent = (x, k) => x < m0 ? 0 : x < m1 ? 3.5 * S * k * ((x - m0) / (m1 - m0)) ** 2     // curves inside the magnets
    : 3.5 * S * k + (reach - 3.5 * S) * k * (x - m1) / (sx - m1);                            // then flies straight
  for (let x = m1; x < sx; x += S) { const y = bent(x, 1) + 3 * S; P('#5a6bb0', x, my - y - S, 1, 2 * y / S + 2); P('#222d7d', x, my - y, 1, 2 * y / S); }
  P('#5a6bb0', 0, my - S * 3, m1 / S, 6); P('#222d7d', 0, my - S * 2, m1 / S, 4);                        // beam pipe
  P('#5a6bb0', sx, my - S * 3, (cx - 6 * S - sx) / S, 6); P('#222d7d', sx, my - S * 2, (cx - 6 * S - sx) / S, 4);
  for (let x = m0; x < sx - S; x += S * 3) for (const s of [-1, 1]) P('#4a58a8', x, my + s * bent(x, .75), 1, 1);
  P('#ffd21f', tx - S * 2, my - S * 8, 3, 16); P('#a87b00', tx + S, my - S * 8, 1, 16);                 // target
  for (const y of [my - S * 12, my + S * 5]) { P('#e0246e', m0, y, len, 7); P('#ff7fb0', m0, y, len, 1); P('#97104a', m0, y + S * 6, len, 1); }  // magnets
  const sh = reach / S + 1;
  for (const y of [my - S * 3 - sh * S, my + S * 3]) { P('#cfcdd6', sx, y, 3, sh); P('#77748a', sx + 2 * S, y, 1, sh); }  // slits
  const det = flash.map((f, i) => { const a = (i + .5) / 8 * Math.PI * 2; return [cx + Math.cos(a) * rad, my + Math.sin(a) * rad]; });
  det.forEach(([x, y], i) => {
    const on = now - flash[i] < 260;
    P('#0c1247', x - 5 * S, y - 5 * S, 10, 10);
    P(on ? '#fff' : '#22b8b0', x - 4 * S, y - 4 * S, 8, 8); P(on ? '#ffd21f' : '#8ff0e8', x - 4 * S, y - 4 * S, 8, 1); P(on ? '#ffd21f' : '#0b7d84', x - 4 * S, y + 3 * S, 8, 1);
  });
  for (let i = -1; i < 2; i++) { P('#cfcdd6', cx + i * 3 * S, my - S * 5, 1, 10); }                     // silicon
  let alive = false;
  for (const i of ions) {
    const a = now - i.t0;
    if (a < 0) { alive = true; continue; }
    const far = a / FLY * cx;
    if (far > tx) for (const u of i.junk) {       // unwanted fragments, made in the target with the good one
      const x = Math.min(far * u.v, sx - S), y = my + u.s * bent(x, u.k) + u.dy * S * (x < m0 ? 1 : 0);
      if (x < sx - S) { alive = true; P(u.c, x, y, 2, 2); }
      else { u.hit ??= now; if (now - u.hit < 160) { alive = true; P('#fff', x - S, y - S, 2, 3); } }
    }
    if (a < FLY) { alive = true; const x = far, y = my + i.dy * (x > tx ? S * .35 : 0) * (1 - x / cx); P(x < tx ? '#ff7fb0' : '#ffd21f', x, y, 2, 2); }
    else if (a < FLY + i.t * SLOW) { alive = true; P('#ffd21f', cx + i.dx * S, my + i.dy * S, 1, 1); }
    else if (!i.done) { i.done = alive = true; i.end = now; i.k = Math.random() * 8 | 0; flash[i.k] = now; count(i.t); }
    if (i.done && now - i.end < 260) { alive = true; const [x, y] = det[i.k]; for (let k = 1; k < 9; k++) P('#fff', cx + (x - cx) * k / 9 + (k % 2 ? S : -S), my + (y - my) * k / 9, 1, 1); }
  }
  c.font = `${w > 520 ? 20 : 17}px VT323, monospace`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const lab = (s, x, y) => c.fillText(s, x, y);
  c.textAlign = 'left'; lab('Erbium beam', 8, my + S * 8 + 20 + (w > 520 ? 0 : 30)); c.textAlign = 'center';
  lab('Target', Math.max(tx, 26), my - S * 10); lab('Magnets', (m0 + m1) / 2, my - S * 14);
  lab(wide ? 'Unwanted fragments' : 'Unwanted', sx, my + reach + S * 4 + 16);
  if (wide) { c.fillStyle = '#ffd21f'; lab('Terbium-164', (sx + cx - rad) / 2, my - S * 5); c.fillStyle = '#fff'; }
  c.textAlign = 'right'; lab(w > 520 ? 'Silicon stopper, ringed by gamma-ray detectors' : 'Silicon and gamma detectors', w - 10, h - 8);
  return alive;
};
const loop = () => {
  const n = times.length, alive = drawBeam(performance.now());
  if (times.length !== n) { report(); drawHist(); }
  if (alive) raf = requestAnimationFrame(loop); else { ions = []; raf = 0; }
};
const fire = n => {
  if (still.matches) { for (let i = 0; i < n; i++) count(draw()); report(); drawHist(); return; }
  const now = performance.now(), gap = n > 10 ? 18 : 110;
  for (let i = 0; i < n; i++) ions.push({ t0: now + i * gap, t: draw(), dx: (Math.random() - .5) * 6, dy: (Math.random() - .5) * 8,
    junk: Array.from({ length: n > 10 ? 2 : 3 }, (_, m) => ({ s: (i + m) % 2 ? 1 : -1, k: .45 + Math.random() * .55, v: .9 + Math.random() * .1,
      dy: (Math.random() - .5) * 2, c: ['#6fb7ff', '#cfcdd6', '#b79bff'][Math.random() * 3 | 0] })) });
  report();
  if (!raf) raf = requestAnimationFrame(loop);
};
$('f10').onclick = () => fire(10);
$('f100').onclick = () => fire(100);
$('clr').onclick = () => { times = []; ions = []; report(); drawHist(); drawBeam(performance.now()); };

for (let i = 0; i < 25; i++) count(draw());  // a little data to start with
report();
const both = () => { drawBeam(performance.now()); drawHist(); };
const ro = new ResizeObserver(both); ro.observe(beam); ro.observe(hist);
document.fonts?.ready.then(both);
}
