{
/* Phrasio Scènes — prototype.
   Données : data.json (exporté de Russtudy par scripts/export-russtudy.mjs).
   Une seule scène WebGL derrière toutes les vues ; un seul lecteur audio. */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MIN = 6e4, DAY = 864e5;
const LADDER = [15 * MIN, DAY, 3 * DAY, 7 * DAY, 30 * DAY, 90 * DAY, 150 * DAY];
/* Charte : paliers courts bleu, moyens ambre, longs violet. */
const LADDER_COL = ['#0a9fd0', '#0a9fd0', '#fdba23', '#fdba23', '#fdba23', '#882ffe', '#882ffe'];
const THEMES = { saluer: 'Saluer', converser: 'Prendre des nouvelles', 'se-presenter': 'Se présenter', politesse: 'Politesse', comprendre: 'Comprendre', acheter: 'Acheter', heure: "Demander l'heure", cafe: 'Au café', dialogue: 'Dialogue' };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const I = {
  replay: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  slow: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  cube: '<svg viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  flame: '<svg class="flame" viewBox="0 0 24 24"><path d="M12 2c1 3.5 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6.5.2 2 1 3.5 2.5 4C11 8 11 5 12 2z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg>',
};

/* ---------- mémoire locale ---------- */
const KEY = 'phrasio-scenes-v1';
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
let DATA = null, deck = null, P = null;
const prog = (id) => (store[id] ||= { cards: {}, seen: {}, done: {}, xp: 0, days: {}, quiz: { r: 0, t: 0 } });
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function award(n) {
  P.xp += n; const k = dayKey(Date.now()); P.days[k] = (P.days[k] || 0) + n; persist();
  const x = $('#xp'); x.textContent = `+${n} XP`; x.classList.add('show');
  clearTimeout(award.t); award.t = setTimeout(() => x.classList.remove('show'), 1300);
}
function saveCard(id) { if (!P.cards[id]) { P.cards[id] = { step: 0, due: Date.now() + LADDER[0] }; persist(); updateDue(); } }
function gradeCard(id, g) {
  const c = P.cards[id] || { step: 0 };
  c.step = g === 'hard' ? 0 : g === 'known' ? Math.min(c.step + 1, LADDER.length - 1) : c.step;
  c.due = Date.now() + LADDER[c.step]; P.cards[id] = c; persist(); updateDue();
}
const dueList = () => Object.entries(P.cards).filter(([, c]) => c.due <= Date.now()).map(([id]) => id);
function updateDue() { const n = P ? dueList().length : 0; const b = $('#due'); b.hidden = !n; b.textContent = n; }
function streak() {
  let n = 0, t = Date.now();
  if (!P.days[dayKey(t)]) t -= DAY;
  while (P.days[dayKey(t)]) { n++; t -= DAY; }
  return n;
}
function rel(due) {
  const d = due - Date.now();
  if (d <= 0) return 'maintenant';
  if (d < 3600e3) return `${Math.ceil(d / MIN)} min`;
  if (d < DAY) return `${Math.round(d / 3600e3)} h`;
  if (d < 14 * DAY) return `${Math.round(d / DAY)} j`;
  return `${Math.round(d / (7 * DAY))} sem`;
}

/* ---------- scène WebGL ---------- */
const Scene = (() => {
  const cv = $('#gl'), fb = $('#fb');
  let gl = null;
  try { gl = cv.getContext('webgl', { antialias: false, alpha: false }); } catch (e) {}
  const api = { show() {}, mood() {}, preload() {}, ok: !!gl };
  const bgOf = (k) => DATA.bgs[k];
  if (!gl) {
    cv.style.display = 'none'; fb.style.display = 'block';
    let vid = null;
    api.show = (k) => {
      const b = bgOf(k); fb.style.backgroundColor = b.color;
      if (b.video) { vid = Object.assign(document.createElement('video'), { src: b.video, playsInline: true }); vid.style.cssText = 'width:100%;height:100%;object-fit:contain;background:#120d24'; fb.replaceChildren(vid); fb.style.backgroundImage = 'none'; }
      else { vid = null; fb.replaceChildren(); fb.style.backgroundImage = `url("${b.src}")`; }
    };
    api.media = () => vid;
    Object.defineProperty(api, 'voice', { set() {} });
    return api;
  }
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 v;
uniform sampler2D uA,uB;uniform vec2 uRes,uSa,uSb,uPtr;uniform float uMix,uT,uVoice,uMood,uMotion,uKa,uKb;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 cover(vec2 uv,vec2 im){float ra=uRes.x/uRes.y,ri=im.x/im.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);return (uv-.5)*s+.5;}
vec2 contain(vec2 uv,vec2 im){float ra=uRes.x/uRes.y,ri=im.x/im.y;vec2 s=ra>ri?vec2(ra/ri,1.):vec2(1.,ri/ra);return (uv-.5)*s+.5;}
vec3 tap(sampler2D t,vec2 im,vec2 uv,float sd,float k){
 if(k>.5){
  vec2 c=contain(uv,im);
  float out_=step(c.x,0.)+step(1.,c.x)+step(c.y,0.)+step(1.,c.y);
  vec3 col=texture2D(t,clamp(c,.002,.998)).rgb;
  return out_>0.?col*.28:col;}
 vec2 c=cover(uv,im);
 float z=1.07+.025*sin(uT*.09+sd)*uMotion+uVoice*.012;
 c=(c-.5)/z+.5;
 float l=dot(texture2D(t,c).rgb,vec3(.3,.59,.11));
 float dp=mix(1.-l,1.-c.y,.6);
 c+=uPtr*(dp-.5)*.04;
 c.x+=sin(uT*.06+sd)*.006*uMotion;
 return texture2D(t,clamp(c,.002,.998)).rgb;}
void main(){
 vec2 uv=v;float ko=max(-uMood,0.),ok=max(uMood,0.);
 vec2 jit=vec2(ko*.008*sin(uT*41.),0.);
 vec3 a=vec3(tap(uA,uSa,uv+jit,0.,uKa).r,tap(uA,uSa,uv,0.,uKa).g,tap(uA,uSa,uv-jit,0.,uKa).b);
 vec3 b=tap(uB,uSb,uv,1.7,uKb);
 float nz=n(uv*5.+uT*.1)*.7+n(uv*13.)*.3;
 float e=uMix*1.3-.15;
 float m=1.-smoothstep(e-.07,e+.07,nz);
 vec3 col=mix(a,b,m);
 col+=smoothstep(.07,0.,abs(nz-e))*step(.001,uMix)*vec3(.55,.42,1.)*.9;
 float g=dot(col,vec3(.3,.59,.11));
 col=mix(vec3(g),col,1.+ok*.35-ko*.75);
 float ar=uRes.x/uRes.y;
 vec2 lp=vec2(.5+.18*sin(uT*.3),1.05);
 col+=uVoice*.6*vec3(.62,.48,1.)*smoothstep(.9,0.,distance(uv*vec2(ar,1.),lp*vec2(ar,1.)));
 vec2 gp=uv*vec2(14.*ar,14.)+vec2(0.,-uT*1.2);vec2 id=floor(gp),f=fract(gp)-.5;
 col+=step(.86,h(id))*smoothstep(.14,0.,length(f))*ok*vec3(1.,.88,.5);
 col*=mix(.42,1.,smoothstep(0.,.5,uv.y));
 col*=mix(1.,.72,smoothstep(.82,1.,uv.y));
 col*=1.-.3*pow(length(uv-.5)*1.25,2.);
 gl_FragColor=vec4(col,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['uA', 'uB', 'uRes', 'uSa', 'uSb', 'uPtr', 'uMix', 'uT', 'uVoice', 'uMood', 'uMotion', 'uKa', 'uKb']) U[k] = gl.getUniformLocation(pr, k);
  gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const cache = new Map();
  function tex(key) {
    if (cache.has(key)) return cache.get(key);
    const b = bgOf(key), t = { tex: gl.createTexture(), w: 1, h: 1, ready: false, media: null };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    const c = b.color.match(/\w\w/g).map((x) => parseInt(x, 16));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...c, 255]));
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
    if (b.video) {
      /* Clip vidéo e-learning (dossier du laptop) : la vidéo devient la texture, image par image. */
      const vd = document.createElement('video');
      Object.assign(vd, { src: b.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
      vd.addEventListener('loadeddata', () => { t.w = vd.videoWidth; t.h = vd.videoHeight; t.ready = true; });
      t.media = vd;
    } else {
      const im = new Image();
      im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); t.w = im.naturalWidth; t.h = im.naturalHeight; t.ready = true; };
      im.src = b.src;
    }
    cache.set(key, t); return t;
  }
  let A = null, B = null, mix = 0, mood = 0, voice = 0, last = performance.now(), T = 0;
  const ptr = [0, 0], ptrT = [0, 0];
  addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); ptrT[0] = ((e.clientX - r.left) / r.width - .5) * 2; ptrT[1] = -((e.clientY - r.top) / r.height - .5) * 2; });
  addEventListener('deviceorientation', (e) => { if (e.gamma != null) { ptrT[0] = Math.max(-1, Math.min(1, e.gamma / 30)); ptrT[1] = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); } });
  api.show = (k) => {
    const t = tex(k);
    if (t.media) t.media.play().catch(() => {});
    if (!A) { A = t; return; }
    if (A === t && !B) return;
    if (B && B !== t) A = B;
    B = t; mix = 0;
  };
  api.preload = (k) => { if (k) tex(k); };
  api.media = (k) => tex(k).media;
  api.mood = (m) => { mood = m; };
  Object.defineProperty(api, 'voice', { set(v) { voice += (v - voice) * .25; } });
  function upload(t, unit) {
    gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t.tex);
    if (t.media && t.ready && t.media.readyState >= 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.media);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    tick();
    if (document.hidden || !A) return;
    T += dt * (reduce ? .15 : 1);
    const dpr = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth * dpr | 0, h = cv.clientHeight * dpr | 0;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    if (B && B.ready) { mix += dt / (reduce ? .3 : .95); if (mix >= 1) { A = B; B = null; mix = 0; } }
    mood *= Math.pow(.25, dt);
    for (const i of [0, 1]) ptr[i] += ((ptrT[i] || Math.sin(T * .2 + i * 2) * .5) - ptr[i]) * Math.min(1, dt * 3);
    upload(A, gl.TEXTURE0); upload(B || A, gl.TEXTURE1);
    gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uSa, A.w, A.h); gl.uniform2f(U.uSb, (B || A).w, (B || A).h);
    gl.uniform2f(U.uPtr, ptr[0], ptr[1]); gl.uniform1f(U.uMix, B ? mix : 0); gl.uniform1f(U.uT, T);
    gl.uniform1f(U.uKa, A.media ? 1 : 0); gl.uniform1f(U.uKb, (B || A).media ? 1 : 0);
    gl.uniform1f(U.uVoice, voice); gl.uniform1f(U.uMood, mood); gl.uniform1f(U.uMotion, reduce ? 0 : 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(frame);
  return api;
})();

/* ---------- lecteur audio unique ---------- */
const au = new Audio(); au.preload = 'auto';
let actx = null, an = null, abuf = null, seg = null, kara = null;
function initAudio() {
  if (actx) { actx.resume?.(); return; }
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const src = actx.createMediaElementSource(au); an = actx.createAnalyser(); an.fftSize = 512;
    src.connect(an); an.connect(actx.destination); abuf = new Uint8Array(an.fftSize);
  } catch (e) { an = null; }
}
function level() {
  if (!an || au.paused) return 0;
  an.getByteTimeDomainData(abuf); let s = 0;
  for (const v of abuf) { const x = (v - 128) / 128; s += x * x; }
  return Math.min(1, Math.sqrt(s / abuf.length) * 5);
}
function finish(ok) { if (seg) { const r = seg.res; seg = null; r(ok); } }
function playSeg(src, from, to, rate = 1) {
  finish(false); au.pause();
  return new Promise((res) => {
    const url = new URL(src, location.href).href;
    if (au.src !== url) au.src = url;
    au.playbackRate = rate;
    seg = { to, res };
    const go = () => { try { au.currentTime = from; } catch (e) {} au.play().catch(() => finish(false)); };
    if (au.readyState >= 1) go(); else au.addEventListener('loadedmetadata', go, { once: true });
  });
}
function stopAudio() { finish(false); au.pause(); kara = null; }
au.addEventListener('ended', () => finish(true));
au.addEventListener('error', () => finish(false));
function tick() {
  if (seg && au.currentTime >= seg.to) { au.pause(); finish(true); }
  Scene.voice = level();
  if (kara) {
    const t = au.currentTime;
    kara.lines.forEach((ln, i) => {
      const [s, e] = kara.t[i], nx = kara.t[i + 1] ? kara.t[i + 1][0] : 1e9;
      ln.classList.toggle('cur', t >= s - .05 && t < nx);
      const p = (t - s) / Math.max(.05, e - s);
      for (const w of ln.children) w.classList.toggle('on', +w.dataset.a <= p + .02);
    });
  }
}
function words(text, key) {
  const ki = key ? text.toLowerCase().indexOf(key.toLowerCase()) : -1, kb = ki + (key || '').length;
  let html = '', pos = 0;
  for (const part of text.split(/(\s+)/)) {
    if (!part.trim()) { html += part; pos += part.length; continue; }
    const a = pos, b = pos + part.length, k = ki >= 0 && a < kb && b > ki;
    html += `<span class="w${k ? ' k' : ''}" data-a="${(a / text.length).toFixed(3)}">${esc(part)}</span>`;
    pos = b;
  }
  return html;
}
const lineOf = (s) => s.lines.find((l) => l.text.toLowerCase().includes(s.key.toLowerCase())) || s.lines[0];
const playShort = (s, rate = 1) => playSeg(s.audio, 0, s.duration, rate);
const playLine = (s, l, rate = 1) => playSeg(s.audio, Math.max(0, l.t[0] - .05), Math.min(s.duration, l.t[1] + .15), rate);

/* ---------- fil ---------- */
const feed = $('#feed');
let order = [], cur = -1, io = null;
function buildFeed() {
  const seen = (s) => (P.seen[s.id] ? 1 : 0);
  order = deck.shorts.map((s, i) => [s, i]).sort((a, b) => seen(a[0]) - seen(b[0]) || a[1] - b[1]).map((x) => x[0]);
  (DATA.gamma || []).filter((g) => g.deck === deck.id).forEach((g, k) =>
    order.splice(Math.min(order.length, 2 + k * 4), 0, { gamma: g, id: 'gamma:' + g.word, bg: 'gamma:' + g.video }));
  feed.innerHTML = order.map((s, i) => {
    if (s.gamma) return `<section class="slide" data-i="${i}" aria-label="${esc(s.gamma.word)} : ${s.gamma.clips.length} phrases">
  <div class="act"></div>
  <div class="rail">
   <button class="rb" data-a="replay"><i>${I.replay}</i>Rejouer</button>
   <button class="rb" data-a="gsave" aria-pressed="${gSaved(s)}"><i>${I.save}</i>Carnet</button>
  </div>
 </section>`;
    const b = DATA.bgs[s.bg];
    return `<section class="slide" data-i="${i}" aria-label="${esc(s.lines[0].tr)}">
  <div class="top"><span class="chip">${esc(THEMES[s.theme] || s.theme)} · ${esc(deck.level)}</span><ol class="steps" aria-label="Étapes">${['Regarde', 'Comprends', 'Réutilise', 'Parle'].map((n) => `<li>${n}</li>`).join('')}</ol></div>
  <div class="lines${s.lines.length > 1 ? ' many' : ''}" lang="${deck.target}">${s.lines.map((l) => `<div class="ln">${words(l.text, s.key)}</div>`).join('')}</div>
  ${s.pron ? `<div class="pron">[${esc(s.pron)}]</div>` : ''}
  <div class="tr">${esc(s.lines.length > 1 ? s.lines.map((l) => l.tr).join(' · ') : s.lines[0].tr)}</div>
  <div class="act"></div>
  <div class="rail">
   <button class="rb" data-a="replay"><i>${I.replay}</i>Rejouer</button>
   <button class="rb" data-a="slow"><i>${I.slow}</i>Lent</button>
   <button class="rb" data-a="save" aria-pressed="${!!P.cards[s.id]}"><i>${I.save}</i>Carnet</button>
   ${lessonOf(s) ? `<button class="rb" data-a="lesson"><i>${I.cube}</i>Leçon</button>` : ''}
  </div>
  ${b.credit ? `<div class="credit">${esc(b.credit)}</div>` : ''}
 </section>`;
  }).join('');
  io?.disconnect();
  io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) activate(+e.target.dataset.i); }, { root: feed, threshold: .6 });
  feed.querySelectorAll('.slide').forEach((el) => io.observe(el));
  feed.scrollTop = 0; cur = -1;
}
const slideEl = (i) => feed.children[i];
const stepOf = (s) => P.done[s.id] || 0;
const gIds = (s) => [...new Set(s.gamma.clips.map((c) => c.source.split(':')[1].split('#')[0]))].filter((id) => deck.shorts.some((x) => x.id === id));
const gSaved = (s) => gIds(s).every((id) => P.cards[id]);
let gv = null;
function stopVideo() { if (gv) { gv.pause(); gv.muted = true; gv.onended = null; gv = null; } }
function playGamma(i) {
  const s = order[i], v = Scene.media(s.bg);
  stopVideo(); if (!v) return;
  gv = v; v.loop = false; v.muted = false; v.currentTime = 0;
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  v.onended = () => { if (order[cur] !== s) return; if (!P.seen[s.id]) award(5); P.seen[s.id] = (P.seen[s.id] || 0) + 1; persist(); paint(i); };
}
function setStep(s, n) { if (n > stepOf(s)) { P.done[s.id] = n; persist(); } paint(order.indexOf(s)); }
const keyBox = (s) => `<div class="cta" style="display:block;margin-bottom:8px"><b>${esc(s.key)}</b> — ${esc(s.keyMeaning)}<small>${esc(s.note)}</small></div>`;
function paint(i) {
  const s = order[i], el = slideEl(i), st = stepOf(s);
  if (s.gamma) {
    el.querySelector('[data-a=gsave]').setAttribute('aria-pressed', gSaved(s));
    el.querySelector('.act').innerHTML = P.seen[s.id] ? `<button class="cta" data-a="gsave"><span class="ic">${I.save}</span><span>Un mot, ${s.gamma.clips.length} phrases<small>${gSaved(s) ? 'Phrases dans le carnet. Glisse vers le haut.' : 'Ajoute ces phrases au carnet de révision.'}</small></span></button>` : '';
    return;
  }
  el.querySelectorAll('.steps li').forEach((li, k) => li.classList.toggle('ok', k < st));
  el.querySelector('.tr').classList.toggle('show', st >= 1);
  el.querySelector('[data-a=save]').setAttribute('aria-pressed', !!P.cards[s.id]);
  const act = el.querySelector('.act');
  if (st < 1) act.innerHTML = `<button class="cta" data-a="listen"><span class="ic">${I.play}</span><span>Regarde et écoute<small>Le texte s'allume avec la voix.</small></span></button>`;
  else if (st === 1) act.innerHTML = `<button class="cta" data-a="understand"><span class="ic">${I.bulb}</span><span>Comprends l'expression<small>« ${esc(s.key)} »</small></span></button>`;
  else if (st === 2) {
    const others = shuffle([...new Set(deck.shorts.map((o) => o.keyMeaning))].filter((m) => m !== s.keyMeaning)).slice(0, 2);
    act.innerHTML = keyBox(s) + `<div class="opts"><p>Réutilise : que veut dire « ${esc(s.key)} » ?</p>${shuffle([s.keyMeaning, ...others]).map((m) => `<button class="opt" data-a="quiz" data-ok="${m === s.keyMeaning}">${esc(m)}</button>`).join('')}</div>`;
  } else if (st === 3) act.innerHTML = keyBox(s) + `<button class="cta" data-a="speak"><span class="ic">${I.mic}</span><span>Parle<small>Écoute lente, puis redis-le à voix haute.</small></span></button>`;
  else {
    const c = P.cards[s.id];
    act.innerHTML = `<div class="cta"><span class="ic">${I.check}</span><span>Short terminé.<small>${c ? `Révision dans ${rel(c.due)}. ` : ''}Glisse vers le haut.</small></span></div>`;
  }
}
function activate(i) {
  if (i === cur || $('#start') || !order[i]) return;
  cur = i; const s = order[i];
  stopVideo(); stopAudio();
  Scene.show(s.bg); Scene.preload(order[i + 1]?.bg); Scene.preload(order[i + 2]?.bg);
  paint(i);
  if (s.gamma) playGamma(i); else listen(i);
}
async function listen(i, rate = 1) {
  const s = order[i], el = slideEl(i);
  el.querySelectorAll('.w').forEach((w) => w.classList.remove('on'));
  kara = { lines: [...el.querySelectorAll('.ln')], t: s.lines.map((l) => l.t) };
  const ok = await playShort(s, rate);
  if (cur !== i) return;
  el.querySelectorAll('.w').forEach((w) => w.classList.add('on'));
  kara = null;
  if (ok && stepOf(s) < 1) { if (!P.seen[s.id]) award(5); P.seen[s.id] = (P.seen[s.id] || 0) + 1; setStep(s, 1); }
}
feed.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const i = +b.closest('.slide').dataset.i, s = order[i], a = b.dataset.a;
  if (i !== cur) return;
  if (s.gamma) {
    if (a === 'replay') playGamma(i);
    else if (a === 'gsave') { gIds(s).forEach(saveCard); Scene.mood(1); paint(i); }
    return;
  }
  if (a === 'lesson') return openLesson(lessonOf(s).id);
  if (a === 'listen' || a === 'replay') listen(i);
  else if (a === 'slow') listen(i, .7);
  else if (a === 'save') { if (P.cards[s.id]) delete P.cards[s.id]; else saveCard(s.id); persist(); updateDue(); paint(i); }
  else if (a === 'understand') { setStep(s, 2); Scene.mood(.5); playLine(s, lineOf(s)); }
  else if (a === 'quiz') {
    P.quiz.t++;
    if (b.dataset.ok === 'true') { P.quiz.r++; b.classList.add('ok'); Scene.mood(1); award(10); setTimeout(() => setStep(s, 3), 700); }
    else { b.classList.add('ko'); b.disabled = true; Scene.mood(-1); persist(); }
  } else if (a === 'speak') {
    const act = slideEl(i).querySelector('.act');
    act.innerHTML = `<div class="cta"><span class="ic">${I.slow}</span><span>Écoute lente…<small>${esc(lineOf(s).text)}</small></span></div>`;
    await playLine(s, lineOf(s), .7); if (cur !== i) return;
    act.innerHTML = `<div class="opts"><p>À toi. Dis-le à voix haute, avec le même rythme.</p><button class="opt" data-a="said">Je l'ai dit</button><button class="opt" data-a="speak">Réécouter</button></div>`;
  } else if (a === 'said') { award(5); saveCard(s.id); Scene.mood(1); setStep(s, 4); }
});

/* ---------- scènes à compléter ---------- */
function stories() {
  const out = deck.shorts.filter((s) => s.lines.length > 1).map((s) => ({ id: s.id, title: 'Dialogue : ' + s.lines[0].tr.replace(/[!.?]/g, '').trim(), steps: s.lines.map((l) => ({ s, l })), alt: true, card: s.id }));
  const by = {};
  for (const s of deck.shorts) if (s.lines.length === 1) (by[s.theme] ||= []).push(s);
  for (const [th, list] of Object.entries(by)) if (list.length >= 3) out.push({ id: 'th-' + th, title: 'Scène : ' + (THEMES[th] || th), steps: list.map((s) => ({ s, l: s.lines[0] })), alt: false });
  return out;
}
function renderStories() {
  const ls = (DATA.lessons || []).filter((l) => l.deck === deck.id);
  $('#stories').innerHTML = `<div class="panel">${ls.length ? `<h2>Leçons animées</h2><p class="lead">Un seul objet 3D, transformé chapitre après chapitre. Avec la voix et les sous-titres.</p><div class="list">${ls.map((l) => {
    const n = deck.shorts.filter((s) => s.lesson === l.slug).length;
    return `<button class="item" data-lesson="${esc(l.id)}"><span class="thumb" style="background-image:url('${esc(l.thumb || '')}')"></span><span><b>${esc(l.title)}</b><span>${l.chapters} chapitres · ${l.minutes} min · scène ${esc(l.scene)}${n ? ` · ${n} shorts liés` : ''}</span></span><span class="pill${P.done['lesson:' + l.id] ? ' due' : ''}">${P.done['lesson:' + l.id] ? 'Vue' : 'Ouvrir'}</span></button>`;
  }).join('')}</div><h2 style="margin-top:26px">Scènes à compléter</h2>` : '<h2>Scènes à compléter</h2>'}<p class="lead">La scène s'arrête avant chaque réplique. Tu choisis la suite, puis tu l'entends.</p><div class="list">${stories().map((st) => {
    const best = P.done['story:' + st.id], turns = st.steps.filter((_, j) => j > 0 && (!st.alt || j % 2 === 1)).length;
    return `<button class="item" data-story="${esc(st.id)}"><span class="thumb" style="background-image:url('${DATA.bgs[st.steps[0].s.bg].src}')"></span><span><b>${esc(st.title)}</b><span>${st.steps.length} répliques · ${st.alt ? 'dialogue' : 'un lieu par réplique'}</span></span><span class="pill${best != null ? ' due' : ''}">${best != null ? best + '/' + turns : 'Jouer'}</span></button>`;
  }).join('')}</div></div>`;
}
$('#stories').addEventListener('click', (e) => { const l = e.target.closest('[data-lesson]'); if (l) return openLesson(l.dataset.lesson); const b = e.target.closest('[data-story]'); if (b) playStory(stories().find((s) => s.id === b.dataset.story)); });
function playStory(st) {
  stopAudio(); show('play');
  const v = $('#play');
  v.innerHTML = `<div class="stage"><button class="back" aria-label="Retour">${I.back}</button><div class="count"></div><div class="chat" aria-live="polite"></div><div class="act"></div></div>`;
  const chat = $('.chat', v), act = $('.act', v), count = $('.count', v);
  let k = 0, first = 0, live = true;
  $('.back', v).onclick = () => { live = false; tab('stories'); };
  const mine = (j) => j > 0 && (!st.alt || j % 2 === 1);
  const turns = st.steps.filter((_, j) => mine(j)).length;
  const bubble = (x, me) => { chat.insertAdjacentHTML('beforeend', `<div class="bub${me ? ' me' : ''}" lang="${deck.target}">${esc(x.l.text)}<small>${esc(x.l.tr)}</small></div>`); chat.scrollTop = 1e6; };
  async function next() {
    if (!live) return;
    if (k >= st.steps.length) {
      award(10); if (st.card) saveCard(st.card);
      P.done['story:' + st.id] = Math.max(P.done['story:' + st.id] || 0, first); persist();
      act.innerHTML = `<div class="cta"><span class="ic">${I.check}</span><span>Scène terminée.<small>${first}/${turns} répliques justes du premier coup.</small></span></div><button class="big" id="again">Rejouer la scène</button>`;
      $('#again', v).onclick = () => playStory(st); return;
    }
    const x = st.steps[k];
    count.textContent = `${k + 1} / ${st.steps.length}`;
    Scene.show(x.s.bg); Scene.preload(st.steps[k + 1]?.s.bg);
    if (!mine(k)) { act.innerHTML = ''; bubble(x, false); await playLine(x.s, x.l); if (!live) return; k++; return next(); }
    const pool = shuffle(deck.shorts.flatMap((s) => s.lines).filter((l) => l.text !== x.l.text && l.tr !== x.l.tr));
    const opts = [x.l, ...pool.filter((l, j, a) => a.findIndex((m) => m.text === l.text) === j).slice(0, 2)];
    let miss = false;
    act.innerHTML = `<div class="opts"><p>Que dit-on ensuite ? « ${esc(x.l.tr)} »</p>${shuffle(opts).map((l) => `<button class="opt" lang="${deck.target}" data-ok="${l === x.l}">${esc(l.text)}</button>`).join('')}</div>`;
    act.onclick = async (e) => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      if (b.dataset.ok !== 'true') { miss = true; b.classList.add('ko'); b.disabled = true; Scene.mood(-1); return; }
      act.onclick = null; b.classList.add('ok'); Scene.mood(1);
      if (!miss) { first++; award(5); }
      bubble(x, true); await playLine(x.s, x.l); if (!live) return; k++; next();
    };
  }
  next();
}

/* ---------- révision espacée ---------- */
const byId = (id) => deck.shorts.find((s) => s.id === id);
function renderReview() {
  const cards = Object.entries(P.cards).filter(([id]) => byId(id)).sort((a, b) => a[1].due - b[1].due);
  const due = dueList().filter(byId), n = streak();
  $('#review').innerHTML = `<div class="panel"><h2>Mon calendrier</h2><p class="lead">${cards.length} carte${cards.length > 1 ? 's' : ''} dans le carnet</p>
  <div class="card">${I.flame}<b>${n} jour${n > 1 ? 's' : ''}<br>de suite${n ? ' !' : ''}</b><span class="xpb">${P.xp} XP</span></div>
  <button class="big" id="go" ${due.length ? '' : 'disabled'}>${due.length ? `Réviser maintenant (${due.length})` : 'Rien à réviser pour le moment'}</button>
  <h3>Prochaine révision</h3>
  ${cards.length ? `<ol class="tl">${cards.map(([id, c]) => { const s = byId(id); return `<li style="--c:${LADDER_COL[c.step]}"><div><b lang="${deck.target}">${esc(s.key)}</b><span>${esc(s.keyMeaning)}</span></div><span class="pill${c.due <= Date.now() ? ' due' : ''}">${rel(c.due)}</span></li>`; }).join('')}</ol>` : '<p class="lead">Ton carnet est vide. Termine un short ou touche « Carnet » pour y ajouter une expression.</p>'}
  </div>`;
  $('#go').onclick = () => due.length && runReview(due);
}
function runReview(ids) {
  stopAudio(); show('play'); $('.app').removeAttribute('data-light');
  const v = $('#play'); let k = 0;
  const step = () => {
    if (k >= ids.length) { tab('review'); return; }
    const s = byId(ids[k]), l = lineOf(s);
    Scene.show(s.bg); Scene.preload(byId(ids[k + 1] || '')?.bg);
    v.innerHTML = `<div class="stage"><button class="back" aria-label="Retour">${I.back}</button><div class="count">${k + 1} / ${ids.length}</div>
     <div class="fc"><div class="t" lang="${deck.target}">${esc(l.text)}</div><div class="m" aria-live="polite"></div>
     <button class="lnk" data-r="play">Réécouter</button>
     <div class="grade" hidden><button data-g="hard">Difficile</button><button data-g="again">À revoir</button><button data-g="known">Je sais</button></div>
     <button class="big" data-r="show">Voir le sens</button></div></div>`;
    $('.back', v).onclick = () => tab('review');
    playLine(s, l);
    $('.fc', v).onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.r === 'play') playLine(s, l);
      else if (b.dataset.r === 'show') { $('.m', v).textContent = `${s.key} — ${s.keyMeaning} · ${l.tr}`; b.hidden = true; $('.grade', v).hidden = false; }
      else if (b.dataset.g) { gradeCard(s.id, b.dataset.g); award({ hard: 1, again: 2, known: 4 }[b.dataset.g]); Scene.mood(b.dataset.g === 'hard' ? -.6 : 1); k++; setTimeout(step, 350); }
    };
  };
  step();
}

/* ---------- explorer : recherche dans tout le parcours ---------- */
// Chaque caractère reste à sa place : la mise en évidence retrouve la position du mot.
const fold = (t) => [...String(t)].map((c) => (c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase() || c)[0]).join('').replace(/ё/g, 'е');
const EX_F = [['all', 'Tout'], ['short', 'Expressions'], ['video', 'Vidéos'], ['lesson', 'Leçons'], ['scene', 'Scènes']];
let exQ = '', exF = 'all';
function exItems() {
  const out = deck.shorts.map((s) => ({ kind: 'short', id: s.id, title: s.key, sub: s.keyMeaning, thumb: DATA.bgs[s.bg]?.src, lines: s.lines,
    text: [s.key, s.keyMeaning, s.theme, THEMES[s.theme] || '', ...s.lines.flatMap((l) => [l.text, l.tr])].join(' ') }));
  for (const g of (DATA.gamma || []).filter((x) => x.deck === deck.id))
    out.push({ kind: 'video', id: 'gamma:' + g.word, title: g.word, sub: `${g.meaning} · ${g.clips.length} phrases`, lines: g.clips, text: [g.word, g.meaning, ...g.clips.flatMap((c) => [c.text, c.tr])].join(' ') });
  for (const l of (DATA.lessons || []).filter((x) => x.deck === deck.id))
    out.push({ kind: 'lesson', id: l.id, title: l.title, sub: `${l.chapters} chapitres · ${l.minutes} min`, thumb: l.thumb, text: l.title });
  for (const st of stories())
    out.push({ kind: 'scene', id: st.id, title: st.title, sub: `${st.steps.length} répliques`, thumb: DATA.bgs[st.steps[0].s.bg]?.src, text: [st.title, ...st.steps.map((x) => x.s.key)].join(' ') });
  return out;
}
const KIND = { short: 'Expression', video: 'Vidéo', lesson: 'Leçon animée', scene: 'Scène' };
function hl(t, q) {
  const i = q ? fold(t).indexOf(q) : -1;
  return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
}
function renderExploreResults() {
  const q = fold(exQ.trim()), all = exItems();
  const list = all.filter((x) => (exF === 'all' || x.kind === exF) && (!q || fold(x.text).includes(q)));
  if (q) list.sort((a, b) => !fold(a.title).includes(q) - !fold(b.title).includes(q));
  // Le mot est seulement dans une phrase : on montre cette phrase.
  const subOf = (x) => {
    if (!q || fold(x.title + ' ' + x.sub).includes(q) || !x.lines) return x.sub;
    const l = x.lines.find((l) => fold(l.text + ' ' + l.tr).includes(q));
    return l ? `${l.text} — ${l.tr}` : x.sub;
  };
  const n = list.length, word = { short: 'expression', video: 'vidéo', lesson: 'leçon', scene: 'scène' }[exF] || 'résultat';
  $('#exRes').innerHTML = `<p class="ex-h" aria-live="polite">${q ? `Résultats : ${n} ${word}${n > 1 ? 's' : ''}` : `Tout le parcours : ${n} ${word}${n > 1 ? 's' : ''}`}</p>
  ${n ? `<div class="list">${list.map((x) => `<button class="item" data-ex="${esc(x.kind)}" data-id="${esc(x.id)}">
   <span class="thumb${x.thumb ? '' : ' vid'}"${x.thumb ? ` style="background-image:url('${esc(x.thumb)}')"` : ''}><span class="pl">${I.play}</span></span>
   <span><span class="kind">${KIND[x.kind]}</span><b lang="${x.kind === 'lesson' || x.kind === 'scene' ? 'fr' : deck.target}">${hl(x.title, q)}</b><span>${hl(subOf(x), q)}</span></span><span></span></button>`).join('')}</div>`
    : '<p class="lead">Aucun résultat. Essaie un autre mot, en français ou dans la langue apprise.</p>'}`;
}
function renderExplore() {
  if (!$('#exQ')) {
    $('#explore').innerHTML = `<div class="panel"><h2>Explorer</h2>
    <label class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="exQ" type="text" enterkeyhint="search" placeholder="Une expression, un mot, un thème" aria-label="Rechercher" autocomplete="off"><button class="clr" id="exClr" aria-label="Effacer" hidden><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></label>
    <div class="filters" role="group" aria-label="Filtres">${EX_F.map(([k, n]) => `<button data-f="${k}" aria-pressed="${k === exF}">${n}</button>`).join('')}</div>
    <div id="exRes"></div></div>`;
    $('#exQ').value = exQ; $('#exClr').hidden = !exQ;
    $('#exQ').addEventListener('input', (e) => { exQ = e.target.value; $('#exClr').hidden = !exQ; renderExploreResults(); });
    $('#exClr').onclick = () => { exQ = ''; $('#exQ').value = ''; $('#exClr').hidden = true; renderExploreResults(); $('#exQ').focus(); };
    $('#explore .filters').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; exF = b.dataset.f; $('#explore .filters').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderExploreResults(); };
    $('#exRes').onclick = (e) => {
      const b = e.target.closest('[data-ex]'); if (!b) return;
      const { ex, id } = b.dataset;
      if (ex === 'lesson') return openLesson(id);
      if (ex === 'scene') return playStory(stories().find((s) => s.id === id));
      tab('feed');
      const i = order.findIndex((s) => s.id === id);
      if (i >= 0) { slideEl(i).scrollIntoView({ behavior: 'auto' }); activate(i); }
    };
  }
  renderExploreResults();
}

/* ---------- profil ---------- */
function renderProfile() {
  const today = P.days[dayKey(Date.now())] || 0, goal = 30, q = P.quiz.t ? Math.round(P.quiz.r / P.quiz.t * 100) : 0;
  $('#profile').innerHTML = `<div class="panel"><h2>Profil</h2><p class="lead">${esc(deck.title)}</p>
  <div class="card">${I.flame}<b>${streak()} jour${streak() > 1 ? 's' : ''}<br>de suite</b><span class="xpb">+${today} XP</span></div>
  <div class="stat"><span>Objectif du jour</span><b>${today} / ${goal} XP</b><div class="bar"><i style="width:${Math.min(100, today / goal * 100)}%"></i></div></div>
  <h3>Mes statistiques</h3>
  <div class="tiles">
   <div class="stat"><i style="color:#1181fd">${I.play}</i><b>${Object.keys(P.seen).length}</b><span>Shorts vus</span></div>
   <div class="stat"><i style="color:#40b780">${I.check}</i><b>${q}%</b><span>Réussite</span></div>
   <div class="stat"><i style="color:#faa122">${I.trophy}</i><b>${P.xp}</b><span>XP</span></div>
   <div class="stat"><i style="color:#6439fc">${I.save}</i><b>${Object.keys(P.cards).length}</b><span>Cartes</span></div>
  </div>
  <h3>Parcours</h3>
  <div class="seg">${DATA.decks.map((d, i) => `<button data-deck="${i}" aria-pressed="${d === deck}">${esc(d.title.split('—')[0].trim())}</button>`).join('')}</div>
  <h3>Sur cet appareil</h3>
  <p class="lead">La progression reste dans ce navigateur. Elle ne passe sur aucun serveur.</p>
  <button class="big reset" id="reset">Remettre ce parcours à zéro</button></div>`;
  $('#profile .seg').onclick = (e) => { const b = e.target.closest('[data-deck]'); if (b) { useDeck(+b.dataset.deck); tab('profile'); } };
  $('#reset').onclick = (e) => {
    const b = e.currentTarget;
    if (b.dataset.c) { delete store[deck.id]; persist(); useDeck(DATA.decks.indexOf(deck)); tab('profile'); }
    else { b.dataset.c = 1; b.textContent = 'Confirmer : tout effacer pour ce parcours'; b.style.background = '#b91c1c'; b.style.color = '#fff'; }
  };
}

/* ---------- navigation ---------- */
function show(id) { document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === id)); }
/* ---------- leçons animées (moteur Three.js Russtudy, dans un cadre) ---------- */
function lessonOf(s) { return s.lesson && (DATA.lessons || []).find((l) => l.id === deck.id + '/' + s.lesson); }
function openLesson(id) {
  stopAudio(); stopVideo();
  const box = $('#lesson');
  box.querySelector('iframe').src = 'cours/lecon.html?lecon=' + encodeURIComponent(id);
  box.hidden = false; $('#lessonClose').focus();
  if (!P.done['lesson:' + id]) { P.done['lesson:' + id] = 1; award(10); }
}
function closeLesson() {
  const box = $('#lesson'); if (box.hidden) return;
  box.querySelector('iframe').src = 'about:blank'; box.hidden = true;
  if ($('#stories').classList.contains('on')) renderStories();
}
$('#lessonClose').addEventListener('click', closeLesson);
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLesson(); });
function tab(t) {
  closeLesson();
  stopAudio(); stopVideo();
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
  $('.app').toggleAttribute('data-light', t !== 'feed');
  show(t);
  if (t === 'feed') { const i = cur; cur = -1; activate(Math.max(0, i)); }
  if (t === 'explore') renderExplore();
  if (t === 'stories') renderStories();
  if (t === 'review') renderReview();
  if (t === 'profile') renderProfile();
}
$('.tabs').addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) tab(b.dataset.tab); });
function useDeck(i) { deck = DATA.decks[i]; P = prog(deck.id); $('#explore').innerHTML = ''; store.last = i; persist(); buildFeed(); updateDue(); }
addEventListener('keydown', (e) => {
  if (!$('#feed').classList.contains('on') || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  slideEl(Math.max(0, Math.min(order.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1))))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

fetch('data.json').then((r) => r.json()).then(async (d) => {
  DATA = d;
  try {
    DATA.gamma = await fetch('media/gamma/manifest.json').then((r) => (r.ok ? r.json() : []));
    DATA.lessons = await fetch('cours/lecons.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
    for (const g of DATA.gamma) DATA.bgs['gamma:' + g.video] = { video: g.video, color: '#120d24' };
  } catch (e) { DATA.gamma = []; }
  const last = store.last ?? 0;
  $(`#pick [data-deck="${last}"]`)?.setAttribute('aria-pressed', 'true');
  Scene.show(DATA.decks[last].shorts[0].bg);
  $('#pick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-deck]'); if (!b) return;
    initAudio(); useDeck(+b.dataset.deck);
    $('#start').remove(); cur = -1; activate(0);
  });
}).catch(() => { $('#start p').textContent = 'Les données ne se chargent pas. Ouvre la page depuis un serveur.'; });
}
