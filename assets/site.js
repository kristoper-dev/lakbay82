// Lakbay 82 landing page. No libraries, no network calls: the picks stay in this browser.
{
const { provinces, emblems, landmarks, arts } = window.PH82;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LEVEL = ['#FAF3E3', '#FFDF6E', '#FFB31F', '#FF7A3D', '#D7263D'];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:820px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const byId = Object.fromEntries(provinces.map(p => [p.id, p]));
const counted = provinces.filter(p => p.id !== 'metro-manila');
let lang = 'en';

/* ---------- the app's drawings as SVG ---------- */
let clipN = 0;
const art = (name, style = '') => {
  const a = arts[name], id = 'c' + clipN++;
  const body = a.l.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
  return `<svg class="lm" viewBox="0 0 100 100" style="${style}">${a.c ? `<clipPath id="${id}"><path d="${a.c}"/></clipPath><g clip-path="url(#${id})">${body}</g>` : body}</svg>`;
};
const jeep = () => {
  const r = (x, y, w, h, c, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;
  return r(2, 3, 60, 7, '#FFC72C', 3) + r(8, 0, 20, 4, '#D7263D', 2) + r(4, 9, 58, 22, '#D7263D', 4) +
    [8, 20, 32, 44].map(x => r(x, 12, 10, 7, '#BFEDEB', 1.5)).join('') + r(4, 23, 58, 3, '#2D6CDF') + r(58, 15, 12, 16, '#2D6CDF', 3) +
    '<circle cx="67" cy="24" r="2" fill="#FFF4D6"/>' +
    [16, 54].map(x => `<g class="wheel" style="transform-origin:${x}px 32px"><circle cx="${x}" cy="32" r="5.500" fill="#13294B"/><circle cx="${x}" cy="32" r="2.200" fill="#FFC72C"/><path d="M${x - 4} 32h8M${x} 28v8" stroke="#FFC72C" stroke-width=".9"/></g>`).join('');
};
// A pale outline keeps the jeepney visible on every section's colour.
$('#jeep').innerHTML = '<g fill="#FFFCF3" stroke="#FFFCF3" stroke-width="4" stroke-linejoin="round"><path d="M8 0h20v3h34v12h8v16H4V10H2V3h6z"/><circle cx="16" cy="32" r="5"/><circle cx="54" cy="32" r="5"/></g>' + jeep();

// A traveler's sample map, used until the visitor marks a province.
const SAMPLE = {};
[...'batanes ilocos-norte ifugao albay cebu bohol palawan siquijor surigao-del-norte aklan'.split(' ')].forEach((k, i) => SAMPLE[k] = 2 + i % 2);
'pangasinan tarlac bulacan zambales mountain-province kalinga nueva-ecija leyte iloilo camiguin negros-oriental davao-del-sur misamis-oriental tawi-tawi sorsogon marinduque'.split(' ').forEach((k, i) => SAMPLE[k] = 1 + i % 3);
'laguna quezon benguet la-union samar'.split(' ').forEach((k, i) => SAMPLE[k] = 1 + i % 3);
SAMPLE.batangas = 4; SAMPLE['ilocos-sur'] = 2;

let picks = {};
try { const s = JSON.parse(localStorage.getItem('lakbay82') || '{}'); for (const k in s) if (byId[k] && s[k] >= 1 && s[k] <= 4) picks[k] = s[k] | 0; } catch {}
const shown = () => Object.keys(picks).length ? picks : SAMPLE;

// The flag's sun with 82 rays, grouped by island group like the app's.
const LEN = [74, 84, 90, 96, 102];
const sun = (levels, text, off) => {
  const slots = ['L', 'V', 'M'].flatMap(g => [...counted.filter(p => p.g === g).map(p => levels[p.id] || 0).sort((a, b) => b - a), null, null]);
  const rays = slots.map((lv, i) => {
    if (lv === null) return '';
    const a = -Math.PI / 2 + (i + .5) / slots.length * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), n = LEN[lv];
    return `<line x1="${c * 62}" y1="${s * 62}" x2="${c * n}" y2="${s * n}" stroke="${lv ? LEVEL[lv] : off}"/>`;
  }).join('');
  return `<g class="spin" stroke-width="3.600" stroke-linecap="round">${rays}</g><circle r="55" fill="#FFC72C"/><circle r="49" fill="none" stroke="#FFE7A0" stroke-width="1.500"/>
    <text text-anchor="middle" y="${text[1] ? 12 : 19}" font-family="Lilita" font-size="54" fill="#13294B">${text[0]}</text>${text[1] ? `<text text-anchor="middle" y="29" font-family="Nunito" font-weight="900" font-size="11" fill="#13294B">${text[1]}</text>` : ''}`;
};
$('#hero-sun').innerHTML = sun(SAMPLE, ['82'], '#ffffffd0');

/* ---------- hero scenery ---------- */
const hillY = (k, seed) => u => .5 + .3 * Math.sin(u * (3.6 + k * 1.3) + seed) + .2 * Math.sin(u * (8.3 - k) + seed * 2.1);
const hill = (f, base, amp, fill) => {
  let d = 'M0 100';
  for (let i = 0; i <= 80; i++) d += `L${(i / 80 * 100).toFixed(2)} ${(100 - base - amp * f(i / 80)).toFixed(2)}`;
  return `<svg class="hill" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="${fill}" d="${d}L100 100Z"/></svg>`;
};
// [art, x% wide, width wide (vw), x% phone, width phone (vw)]; 0 width hides it there.
const RANGES = [
  { base: 22, amp: 13, seed: 1, fill: '#7fc3b4', items: [['MOUNTAIN', 57, 15, 14, 38], ['MAYON', 78, 27, 77, 47], ['APO', 97, 18, 0, 0]] },
  { base: 15, amp: 11, seed: 3.4, fill: '#3e9d8b', items: [['BANAUE', 55, 14, 16, 36], ['CHOCOLATE_HILLS', 91, 15, 88, 40], ['WINDMILLS', 5, 13, 0, 0], ['KAWASAN', 33, 10, 0, 0]] },
  { base: 8, amp: 9, seed: 5.2, fill: '#0B6168', items: [['LIGHTHOUSE', 4, 9, 7, 22], ['CHURCH', 20, 10, 0, 0], ['BATANES_HOUSES', 44, 11, 36, 30], ['VIGAN', 68, 11, 66, 30], ['BEACH', 88, 11, 94, 28]] },
];
function scenery() {
  $$('.range').forEach(el => {
    const r = RANGES[el.dataset.range], f = hillY(+el.dataset.range, r.seed);
    el.innerHTML = r.items.map(([a, x, w, mx, mw]) => {
      if (small.matches) { x = mx; w = mw; }
      if (!w) return '';
      const y = r.base + r.amp * f((x + 4) / 108);
      return art(a, `left:${x}%;bottom:calc(${y.toFixed(1)}% - 1.2vw);width:${small.matches ? `min(${w}vw,${w * .42}vh)` : w + 'vw'}`);
    }).join('') + hill(f, r.base, r.amp, r.fill);
  });
  const n = small.matches ? 9 : 22, w = innerWidth, sag = x => 6 + 44 * (1 - ((x - w / 2) / (w / 2)) ** 2), step = w / n;
  const col = ['#D7263D', '#FFC72C', '#2D6CDF', '#FFFCF3', '#2BB673'];
  let d = `M0 ${sag(0)}`; for (let i = 1; i <= 40; i++) d += `L${w * i / 40} ${sag(w * i / 40)}`;
  $('.bunting').innerHTML = `<path d="${d}" fill="none" stroke="#13294B" stroke-width="2"/>` + Array.from({ length: n }, (_, i) => {
    const a = i * step + 5, b = (i + 1) * step - 5, m = (a + b) / 2;
    return `<path fill="${col[i % 5]}" d="M${a} ${sag(a)}L${b} ${sag(b)}L${m} ${sag(m) + step * .85}Z"/>`;
  }).join('');
}
const CLOUD = 'M12 40C2 40 2 26 13 25C14 12 32 8 38 18C48 10 62 16 62 27C76 24 82 40 70 40Z';
$('.clouds').innerHTML = [[4, 62, 11, .9], [47, 9, 8, .8], [84, 14, 13, .95], [62, 60, 8, .7]].map(([x, y, w, o]) => `<svg class="cloud" viewBox="0 0 80 44" style="left:${x}%;top:${y}%;width:max(${w}vw,90px);opacity:${o}"><path d="${CLOUD}"/></svg>`).join('');
$$('.deco').forEach(el => el.innerHTML = art(el.dataset.art, 'width:100%'));

/* ---------- night ---------- */
let rnd = 82; const rand = () => (rnd = rnd * 16807 % 2147483647) / 2147483647;
$('.stars').innerHTML = Array.from({ length: 82 }, () => { const s = 2 + rand() * 4, y = rand() * 100; let x = rand() * 100; if (y < 62 && x > 20 && x < 80) x = x < 50 ? x * .4 : 100 - (100 - x) * .4; return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px"></i>`; }).join('');
$('.parols').innerHTML = [[7, 60, 13], [20, 20, 8], [86, 16, 8], [93, 90, 13]].map(([x, h, w], i) => {
  const pts = [], n = 10; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 17 : 40; pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`); }
  const c = [['#D7263D', '#FFC72C'], ['#2BB673', '#FFE7A0'], ['#FFC72C', '#D7263D'], ['#2D6CDF', '#FFC72C']][i];
  const facets = pts.map((p, k) => `<path d="M50 50L${p}L${pts[(k + 1) % n]}Z" fill="${c[k % 2]}"/>`).join('');
  return `<div style="left:${x}%;margin-left:max(-${w / 2}vw,-60px);--h:${h}px;width:clamp(56px,${w}vw,120px);animation-delay:-${i * 1.3}s"><svg viewBox="0 0 100 128"><circle cx="50" cy="50" r="42" fill="none" stroke="${c[1]}" stroke-width="3"/>${facets}<path d="M27 84l-6 36M33 86l-1 38M73 84l6 36M67 86l1 38" stroke="${c[0]}" stroke-width="4" stroke-linecap="round"/></svg></div>`;
}).join('');
{
  const f = hillY(1, 2), g = hillY(2, 4.4);
  const put = (list, h, b, a) => list.map(([n, x, w]) => art(n, `left:${x}%;bottom:calc(${b + a * h(x / 100)}% - 6px);width:max(${w}vw,${w * 8}px)`)).join('');
  $('.town').innerHTML = put([['MAYON', 24, 20], ['BANAUE', 76, 14]], f, 30, 22) + hill(f, 30, 22, '#0a4957') +
    put([['CHURCH', 10, 11], ['RUINS', 38, 10], ['MOSQUE', 62, 12], ['FORT', 90, 12]], g, 14, 16) + hill(g, 14, 16, '#0D3F47');
}

/* ---------- the map ---------- */
const Q = 20;
for (const p of provinces) {
  p.rings = p.o.split('|').map(r => { let x = 0, y = 0; return r.split(' ').map(s => { const c = s.indexOf(','); x += +s.slice(0, c); y += +s.slice(c + 1); return [x / Q, y / Q]; }); });
  const all = p.rings.flat(), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  p.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  p.d = p.rings.map(r => 'M' + r.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('');
}
const map = $('#ph');
map.innerHTML = `<path transform="translate(0 5)" fill="#0D3F47" d="${provinces.map(p => p.d).join('')}"/>` + provinces.map(p => `<path class="p" data-id="${p.id}" d="${p.d}"/>`).join('');
const shape = Object.fromEntries($$('#ph .p').map(e => [e.dataset.id, e]));
$('#provs').innerHTML = counted.map(p => p.n).sort().map(n => `<option value="${n}">`).join('');
$$('.levels button').forEach(b => { b.querySelector('i').style.background = LEVEL[b.dataset.lv]; b.onclick = () => { level = +b.dataset.lv; $$('.levels button').forEach(o => o.setAttribute('aria-pressed', o === b)); }; });
let level = 2, last = null;

// The province under the finger, or the nearest one within reach, so small islands stay tappable.
const at = e => {
  if (e.target.dataset.id) return e.target.dataset.id;
  const m = map.getScreenCTM().inverse(), x = e.clientX * m.a + m.e, y = e.clientY * m.d + m.f, reach = 14 * m.a;
  let best = null, bd = reach * reach;
  for (const p of provinces) {
    if (x < p.box[0] - reach || x > p.box[2] + reach || y < p.box[1] - reach || y > p.box[3] + reach) continue;
    for (const r of p.rings) for (const q of r) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; best = p.id; } }
  }
  return best;
};
let hot = null;
const hover = (id, e) => {
  if (hot !== id) { shape[hot]?.classList.remove('hot'); hot = id; if (id) { shape[id].classList.add('hot'); map.append(shape[id]); } }
  const tip = $('#tip'); tip.hidden = !id;
  if (id) { const b = map.parentNode.getBoundingClientRect(); tip.textContent = byId[id].n; tip.style.left = clamp(e.clientX - b.left, 60, b.width - 60) + 'px'; tip.style.top = e.clientY - b.top + 'px'; }
};
map.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hover(at(e), e); });
map.addEventListener('pointerleave', e => hover(null, e));
map.addEventListener('click', e => { const id = at(e); if (id) mark(id); });
function mark(id, set) {
  if (!set && picks[id] === level) delete picks[id]; else picks[id] = level;
  last = id; save();
}
function save() { try { localStorage.setItem('lakbay82', JSON.stringify(picks)); } catch {} paint(); }
$('#reset').onclick = () => { picks = {}; last = null; save(); };
const plain = s => s.trim().toLowerCase();
$('#find').onsubmit = e => {
  e.preventDefault();
  const q = plain($('#prov').value), hit = q && (provinces.find(p => plain(p.n) === q) || provinces.find(p => plain(p.n).startsWith(q)));
  if (hit) { mark(hit.id, true); $('#prov').value = ''; }
  else if (q) $('#last').textContent = lang === 'fil' ? 'Walang ganyang probinsya' : 'No province by that name';
};
const TX = {
  en: { of: 'of 82', none: 'Your map is waiting', cleared: n => `${n} cleared`, togo: n => n ? `${n} to go` : 'All 82. Wow!', manila: 'Metro Manila has its own count', lv: ['', 'Passed through', 'Visited', 'Stayed', 'Lived'] },
  fil: { of: 'sa 82', none: 'Naghihintay ang mapa mo', cleared: n => `Binura ang ${n}`, togo: n => n ? `${n} na lang` : 'Lahat ng 82. Grabe!', manila: 'May sariling bilang ang Metro Manila', lv: ['', 'Dumaan', 'Bumisita', 'Nag-stay', 'Tumira'] },
};
function paint() {
  const t = TX[lang], done = counted.filter(p => picks[p.id]);
  for (const p of provinces) shape[p.id].style.fill = LEVEL[picks[p.id] || 0];
  $('#score-sun').innerHTML = sun(picks, [done.length, t.of], '#ffffff66');
  $('#last').textContent = !last ? (done.length ? t.togo(82 - done.length) : t.none) : last === 'metro-manila' ? t.manila : (picks[last] ? `${byId[last].n}: ${t.lv[picks[last]]}. ` : t.cleared(byId[last].n) + '. ') + t.togo(82 - done.length);
  for (const g of 'LVM') $('#g' + g).textContent = `${done.filter(p => p.g === g).length}/${counted.filter(p => p.g === g).length}`;
  $('#reset').hidden = !Object.keys(picks).length;
  stamps(); fly.dirty = true; kick();
}

/* ---------- stamps ---------- */
const PAPER = (() => { // 100 x 128 with half-round notches
  const W = 100, H = 128, r = 2.4; let d = 'M0 0';
  const run = (n, len, f) => { for (let i = 1; i < n; i++) d += f(len * i / n); };
  run(13, W, a => `L${a - r} 0A${r} ${r} 0 0 0 ${a + r} 0`); d += `L${W} 0`;
  run(17, H, a => `L${W} ${a - r}A${r} ${r} 0 0 0 ${W} ${a + r}`); d += `L${W} ${H}`;
  run(13, W, a => `L${W - a + r} ${H}A${r} ${r} 0 0 0 ${W - a - r} ${H}`); d += `L0 ${H}`;
  run(17, H, a => `L0 ${H - a + r}A${r} ${r} 0 0 0 0 ${H - a - r}`);
  return d + 'Z';
})();
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="paper" d="${PAPER}"/>${Object.entries(emblems).map(([k, ps]) => `<symbol id="e-${k}" viewBox="0 0 24 24">${ps.map(([d, n, st, bg]) => Array.from({ length: n }, (_, i) => `<path d="${d}" fill="${bg ? 'var(--plate)' : 'var(--mark)'}"${i ? ` transform="rotate(${i * st} 12 12)"` : ''}/>`).join('')).join('')}</symbol>`).join('')}</defs></svg>`);
const twoLines = n => { if (n.length < 15) return [n]; const w = n.split(' '); let a = w.shift(); while (w.length > 1 && (a + ' ' + w[0]).length <= n.length * .62) a += ' ' + w.shift(); return [a, w.join(' ')]; };
function stamps() {
  const lv = shown(), rows = $('.rows'), keep = [...rows.children].map(r => r.style.transform);
  const cell = p => {
    const l = lv[p.id] || 0, name = twoLines(p.n);
    return `<svg viewBox="0 0 100 128" style="--plate:${LEVEL[l]};--mark:${l === 4 ? '#fff' : l ? '#13294B' : '#13294b66'}"><use href="#paper" y="3" fill="#a86f0055"/><use href="#paper" fill="#FFFBEF"/><text x="50" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="6.500" fill="#4A5568">PILIPINAS</text><rect x="10" y="17" width="80" height="78" fill="var(--plate)" stroke="#13294B" stroke-opacity=".55"/><use href="#e-${p.e}" x="21" y="27" width="58" height="58"/>${name.map((s, i) => `<text x="50" y="${(name.length > 1 ? 107 : 112) + i * 11}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="${Math.max(...name.map(q => q.length)) > 15 ? 9 : 10.5}" fill="#13294B">${s}</text>`).join('')}${l ? '<g transform="translate(80 86) rotate(-14)" fill="none" stroke="#A3361E" stroke-opacity=".85"><circle r="13" stroke-width="1.800"/><circle r="9.800" stroke-width=".8"/><path d="M-4.500 0l3 3.500 6-7" stroke-width="2.400"/><path d="M-13-4q-4-3-8 0t-8 0t-8 0M-13 1q-4-3-8 0t-8 0t-8 0M-13 6q-4-3-8 0t-8 0t-8 0" stroke-width="1.400"/></g>' : ''}</svg>`;
  };
  rows.innerHTML = [0, 1, 2].map(k => `<div class="row">${counted.filter((_, i) => i % 3 === k).map(cell).join('')}</div>`).join('');
  [...rows.children].forEach((r, i) => r.style.transform = keep[i] || '');
}

/* ---------- the flight: the province map in perspective, like the app's tilt ---------- */
const canvas = $('#sky'), ctx = canvas.getContext('2d');
const fly = { t: 0, want: 0, dirty: true, W: 0, H: 0, sprites: {} };
const ROUTE = [[180, 30], [150, 112], [146, 190], [205, 262], [248, 312], [232, 392], [292, 402], [318, 440], [292, 505], [196, 496], [112, 562]];
const route = t => {
  const n = ROUTE.length - 1, f = clamp(t) * n, i = Math.min(n - 1, f | 0), u = f - i, P = k => ROUTE[clamp(k, 0, n)];
  return [0, 1].map(c => { const [a, b, d, e] = [P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c]]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); });
};
const sprite = name => fly.sprites[name] ||= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 360; const g = c.getContext('2d'); g.scale(3.6, 3.6);
  const a = arts[name]; if (a.c) g.clip(new Path2D(a.c));
  for (const [col, d] of a.l) { g.fillStyle = col; g.fill(new Path2D(d)); }
  return c;
})();
function size() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  fly.W = r.width; fly.H = r.height; canvas.width = r.width * dpr; canvas.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); fly.dirty = true;
}
const TH = 27 * Math.PI / 180, SN = Math.sin(TH), CS = Math.cos(TH);
function drawFly() {
  const { W, H, t } = fly, [cx, cy] = route(t), f = H * .95, mid = H * .6;
  const scale = W / (W < 700 ? 82 : 150), dist = f / scale, D = dist * CS, up = dist * SN;
  const proj = (x, y) => { const g = cy - y + D, z = Math.max(g * CS + up * SN, dist * .12), k = f / z; return [W / 2 + (x - cx) * k, mid - (g * SN - up * CS) * k, k]; };
  const sea = ctx.createLinearGradient(0, H * .1, 0, H); sea.addColorStop(0, '#8FE0DC'); sea.addColorStop(.35, '#1f9aa0'); sea.addColorStop(1, '#0B7C84');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  // Swell lines give the sea its speed.
  ctx.strokeStyle = '#ffffff24'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let y = Math.ceil((cy - 150) / 9) * 9; y < cy + 60; y += 9) { const q = proj(cx, y); if (q[1] > H * .2 && q[1] < H) { ctx.moveTo(0, q[1]); ctx.lineTo(W, q[1]); } }
  ctx.stroke();
  const lv = shown(), seen = [];
  for (const p of provinces) {
    const [x0, y0, x1, y1] = p.box, a = proj(x0, y1), b = proj(x1, y1), c = proj(x0, y0), d = proj(x1, y0);
    if (a[1] < H * .1 || c[1] > H + 20 || Math.min(a[0], c[0]) > W || Math.max(b[0], d[0]) < 0) continue;
    const path = new Path2D(), sc = a[2], skip = sc < scale * .45 ? 3 : 1;
    for (const r of p.rings) { if (skip > 1 && r.length < 12) continue; for (let i = 0; i < r.length; i += skip) { const q = proj(r[i][0], r[i][1]); i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]); } path.closePath(); }
    seen.push([path, p, Math.max(1.5, 1.1 * proj((x0 + x1) / 2, (y0 + y1) / 2)[2])]);
  }
  ctx.fillStyle = '#0D3F47';
  for (const [path, , h] of seen) { ctx.save(); ctx.translate(0, h); ctx.fill(path); ctx.restore(); }
  ctx.strokeStyle = '#0D3F47'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
  for (const [path, p] of seen) { ctx.fillStyle = LEVEL[lv[p.id] || 0]; ctx.fill(path); ctx.stroke(path); }
  const labels = []; let near = null, nd = 1e9;
  const stand = landmarks.map(l => ({ l, q: proj(l.x, l.y) })).sort((a, b) => a.q[1] - b.q[1]);
  for (const { l, q: [x, y, k] } of stand) {
    const s = k * (W < 700 ? 15 : 13), dd = (l.x - cx) ** 2 + (l.y - cy) ** 2;
    if (dd < nd) { nd = dd; near = l; }
    if (y < H * .16 || y - s > H || x < -s || x > W + s) continue;
    ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.ellipse(x, y, s * .5, s * .11, 0, 0, 7); ctx.fill();
    ctx.drawImage(sprite(l.a), x - s / 2, y - s, s, s);
    if (s > (W < 700 ? 52 : 74)) labels.push([l, x, y, s]);
  }
  const hud = $('.hud'), put = [[W / 2 - hud.offsetWidth / 2 - 8, hud.offsetTop - 8, hud.offsetWidth + 16, H]]; // keep names clear of the caption
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [l, x, y, s] of labels.sort((a, b) => (b[0] === near) - (a[0] === near) || b[3] - a[3])) {
    const fs = clamp(s * .135, 12, 19); ctx.font = `800 ${fs}px Nunito`;
    const n = byId[l.p].n, w = ctx.measureText(n).width + fs * 1.2, h = fs * 1.7, X = x - w / 2, Y = y + s * .07;
    if (put.some(b => X < b[0] + b[2] && X + w > b[0] && Y < b[1] + b[3] && Y + h > b[1])) continue;
    put.push([X, Y, w, h]);
    ctx.fillStyle = l === near ? '#FFC72C' : '#FFFCF3'; ctx.beginPath(); ctx.roundRect(X, Y, w, h, h * .3); ctx.fill();
    ctx.fillStyle = '#13294B'; ctx.fillText(n, x, Y + h * .54);
  }
  if (near) { $('#hud-n').textContent = near.n[lang === 'fil' ? 1 : 0]; $('#hud-p').textContent = byId[near.p].n; const g = 'LVM'.indexOf(byId[near.p].g); $$('.jump button').forEach((b, i) => b.classList.toggle('on', i === g)); }
}
$$('.jump button').forEach(b => b.onclick = () => {
  if (still) { fly.want = +b.dataset.t; kick(); return; }
  const s = $('.fly'); scrollTo({ top: s.offsetTop + b.dataset.t * (s.offsetHeight - innerHeight), behavior: 'smooth' });
});

/* ---------- parallax: one frame per scroll, reads before writes ---------- */
const hero = $('.hero'), layers = $$('[data-d]').map(e => ({ e, d: +e.dataset.d, m: +(e.dataset.m || 0) }));
const rel = $$('[data-p],[data-x]').map(e => ({ e, box: e.parentNode, p: +(e.dataset.p || 0), x: +(e.dataset.x || 0) }));
const flySec = $('.fly'), jeepEl = $('#jeep'), spins = () => $$('.spin');
let queued = false, mx = 0, tx = 0;
function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
function frame() {
  queued = false;
  const y = scrollY, vh = innerHeight, vw = innerWidth, max = Math.max(1, document.documentElement.scrollHeight - vh), hh = hero.offsetHeight;
  const fr = flySec.getBoundingClientRect(), rr = $('.rows').getBoundingClientRect();
  const boxes = still ? [] : rel.map(r => r.box.getBoundingClientRect());
  $('.top').classList.toggle('on', y > vh * .5);
  jeepEl.style.transform = `translateX(${clamp(y / max) * (vw - jeepEl.clientWidth - 8) + 4}px)`;
  if (!still) {
    $$('.wheel').forEach(w => w.style.transform = `rotate(${y * .9}deg)`);
    if (y < hh) {
      mx += (tx - mx) * .12;
      for (const { e, d, m } of layers) e.style.transform = `translate3d(${mx * m}px,${y * d}px,0)`;
      $('.bunting').style.transform = `translate3d(0,${-y * .35}px,0)`;
      $('.boat').style.transform = `translateX(${y / hh * vw * .7}px) rotate(${Math.sin(y / 60) * 4}deg)`;
      if (Math.abs(tx - mx) > .004) kick();
    }
    spins().forEach(s => s.setAttribute('transform', `rotate(${(y * .04).toFixed(2)})`));
    rel.forEach((r, i) => {
      const b = boxes[i]; if (b.bottom < -300 || b.top > vh + 300) return;
      const o = b.top + b.height / 2 - vh / 2;
      r.e.style.transform = r.x ? `translateX(${clamp(o * r.x, -vw * .4, vw * .4)}px)` : `translate3d(0,${o * r.p}px,0)`;
    });
  }
  if (rr.bottom > -50 && rr.top < vh + 50) {
    const k = clamp((vh - rr.top) / (vh + rr.height));
    [...$('.rows').children].forEach((row, i) => { const room = row.scrollWidth - vw, u = i % 2 ? 1 - k : k; row.style.transform = `translate3d(${-room * (still ? .5 : .15 + u * .7)}px,0,0)`; });
  }
  if (fr.bottom > 0 && fr.top < vh) {
    if (!still) fly.want = clamp(-fr.top / (fr.height - vh));
    const gap = fly.want - fly.t;
    if (Math.abs(gap) > .0004 || fly.dirty) { fly.t = still ? fly.want : fly.t + gap * .16; fly.dirty = false; drawFly(); if (Math.abs(fly.want - fly.t) > .0004) kick(); }
  }
}
addEventListener('scroll', kick, { passive: true });
if (!still && matchMedia('(pointer:fine)').matches) hero.addEventListener('pointermove', e => { tx = .5 - e.clientX / innerWidth; kick(); });
let lastW = 0;
new ResizeObserver(() => { size(); if (innerWidth !== lastW) { lastW = innerWidth; scenery(); } kick(); }).observe(canvas);

/* ---------- language ---------- */
const texts = $$('[data-fil]').map(e => [e, e.innerHTML, e.dataset.fil]);
function speak(l, keep) {
  lang = l; document.documentElement.lang = l;
  texts.forEach(([e, en, fil]) => e.innerHTML = l === 'fil' ? fil : en); // both are this page's own markup
  $$('[data-shot]').forEach(i => { const s = `assets/${i.dataset.shot}-${l}.jpg`; if (i.getAttribute('src') !== s) i.src = s; });
  $('#lang-en').setAttribute('aria-pressed', l === 'en'); $('#lang-fil').setAttribute('aria-pressed', l === 'fil');
  if (keep) try { localStorage.setItem('lakbay82-lang', l); } catch {}
  paint();
}
$('#lang-en').onclick = () => speak('en', true); $('#lang-fil').onclick = () => speak('fil', true);
let l0 = null; try { l0 = localStorage.getItem('lakbay82-lang'); } catch {}
speak(l0 || (/^(fil|tl)/i.test(navigator.language) ? 'fil' : 'en'));
document.fonts?.ready.then(() => { fly.dirty = true; kick(); });
}
