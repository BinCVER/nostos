/* Nostos project page */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = window.matchMedia('(max-width: 700px)');
  const SEG = 2; // seconds per segment (48 frames at 24 fps)

  /* ---------------- 1. Flowing two-row video strip ---------------- */
  const HERO_ITEMS = [
    { id: 'museum', title: 'Clockwork museum', tag: 'Look away & back' },
    { id: 'knight', title: 'Knight in a town square', tag: 'Orbit & back' },
    { id: 'skymount', title: 'Winged mount over a bay', tag: 'Image start · orbit & back' },
    { id: 'courier', title: 'Courier at a night crossing', tag: 'Look away & back' },
    { id: 'cargo', title: 'Technician in a cargo bay', tag: 'Orbit & back' },
    { id: 'space', title: 'Orbital space station', tag: 'First person · 360° turn' },
    { id: 'hiker', title: 'Hiker in an alpine village', tag: 'Orbit & back' },
    { id: 'astronaut', title: 'Astronaut at a Mars outpost', tag: 'Look away & back' },
    { id: 'hatchback', title: 'Hatchback at a roundabout', tag: '360° lap & second pass' },
    { id: 'snow', title: 'Snowy street', tag: 'First person' },
    { id: 'rider', title: 'Show jumper in an arena', tag: 'Orbit & back' },
  ];

  const heroSection = $('#heroSection');
  const heroReel = $('#heroReel');
  const reelTrack = $('#heroReelTrack');
  const pauseBtn = $('#reelPause');

  if (reelTrack && heroReel) {
    const BASE_SPEED = 30;
    const col = (item, copy) => `
      <figure class="reel-col"${copy ? ' aria-hidden="true"' : ''}>
        <div class="reel-clip src"><span class="rtag">Baseline</span>
          <video muted loop playsinline preload="none" poster="assets/img/reel/${item.id}.jpg" data-src="assets/video/reel_${item.id}_hy.mp4"></video></div>
        <div class="reel-clip mem"><span class="rtag mem">Nostos</span>
          <video muted loop playsinline preload="none" poster="assets/img/reel/${item.id}.jpg" data-src="assets/video/reel_${item.id}_ours.mp4"></video></div>
        <figcaption class="reel-cap"><strong>${item.title}</strong><span>${item.tag}</span></figcaption>
      </figure>`;
    reelTrack.innerHTML = HERO_ITEMS.map((it) => col(it, false)).join('') + HERO_ITEMS.map((it) => col(it, true)).join('');

    let offset = 0;
    let speed = 0;
    let pending = 0;
    let paused = reduceMotion;
    let hovering = false;
    let heroVisible = true;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let dragV = 0;
    let half = 0;
    let colStep = 0;
    const measure = () => {
      const kids = reelTrack.children;
      half = kids[HERO_ITEMS.length].offsetLeft - kids[0].offsetLeft;
      colStep = kids[1].offsetLeft - kids[0].offsetLeft;
    };
    const wrap = () => {
      if (half <= 0) return;
      while (offset <= -half) offset += half;
      while (offset > 0) offset -= half;
    };
    const apply = () => { reelTrack.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`; };

    const cols = $$('.reel-col', reelTrack);
    const near = new Set();
    const pairs = cols.map((c) => $$('video', c));
    const shouldPlay = () => heroVisible && !paused;
    const playPair = ([a, b]) => {
      [a, b].forEach((v) => { if (!v.getAttribute('src')) v.src = v.dataset.src; });
      if (shouldPlay()) { a.play().catch(() => {}); b.play().catch(() => {}); }
    };
    const pausePair = ([a, b]) => { a.pause(); b.pause(); };
    pairs.forEach(([a, b]) => {
      a.addEventListener('timeupdate', () => {
        if (!b.paused && Math.abs(b.currentTime - a.currentTime) > 0.12 && b.readyState >= 2) b.currentTime = a.currentTime;
      });
      a.addEventListener('playing', () => { b.currentTime = a.currentTime; });
    });
    const colIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const i = cols.indexOf(en.target);
        if (en.isIntersecting) { near.add(i); playPair(pairs[i]); } else { near.delete(i); pausePair(pairs[i]); }
      });
    }, { root: heroReel, rootMargin: '0px 240px 0px 240px', threshold: 0 });
    cols.forEach((c) => colIO.observe(c));
    const syncPlayback = () => near.forEach((i) => (shouldPlay() ? playPair(pairs[i]) : pausePair(pairs[i])));

    new IntersectionObserver((entries) => {
      heroVisible = entries.some((e) => e.isIntersecting);
      syncPlayback();
    }, { threshold: 0.02 }).observe(heroSection);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPlayback(); });

    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!dragging) {
        const target = paused || hovering || !heroVisible ? 0 : BASE_SPEED;
        speed += (target - speed) * Math.min(1, dt * 2.6);
        offset -= speed * dt;
        if (Math.abs(pending) > 0.3) {
          const step = pending * Math.min(1, dt * 7);
          offset += step;
          pending -= step;
        } else {
          pending = 0;
        }
        wrap();
        apply();
      }
      requestAnimationFrame(tick);
    };

    heroReel.addEventListener('pointerdown', (e) => {
      dragging = true;
      pending = 0;
      lastX = e.clientX;
      lastT = performance.now();
      dragV = 0;
      heroReel.classList.add('dragging');
      heroReel.setPointerCapture?.(e.pointerId);
    });
    heroReel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
    heroReel.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      offset += dx;
      dragV = 0.8 * dragV + 0.2 * (dx / Math.max(0.001, (now - lastT) / 1000));
      lastX = e.clientX;
      lastT = now;
      wrap();
      apply();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      heroReel.classList.remove('dragging');
      speed = Math.max(-1600, Math.min(1600, -dragV));
    };
    heroReel.addEventListener('pointerup', endDrag);
    heroReel.addEventListener('pointercancel', endDrag);
    heroReel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hovering = false; });

    $('#reelPrev')?.addEventListener('click', () => { pending += colStep; });
    $('#reelNext')?.addEventListener('click', () => { pending -= colStep; });
    if (pauseBtn) {
      const label = () => { pauseBtn.textContent = paused ? 'Play' : 'Pause'; };
      label();
      pauseBtn.addEventListener('click', () => { paused = !paused; label(); syncPlayback(); });
    }

    measure();
    window.addEventListener('resize', () => { measure(); wrap(); apply(); });
    window.addEventListener('load', measure);
    requestAnimationFrame(tick);
  }

  /* ---------------- 2. Current section in the top bar ---------------- */
  // Windows app clip: plays only while it is on screen.
  const playClip = $('#playClip');
  if (playClip && !reduceMotion) {
    let byScroll = false;
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { if (playClip.paused && (byScroll || !playClip.played.length)) playClip.play().catch(() => {}); byScroll = false; }
      else if (!playClip.paused) { byScroll = true; playClip.pause(); }
    }, { threshold: 0.35 }).observe(playClip);
  }

  const navLinks = $$('.nav a').map((a) => [a, $(a.getAttribute('href'))]);
  const markNav = () => {
    const line = window.innerHeight * 0.35;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const passed = navLinks.filter(([, s]) => s.getBoundingClientRect().top <= line);
    const current = atEnd ? navLinks[navLinks.length - 1] : passed[passed.length - 1];
    navLinks.forEach(([a, s]) => a.classList.toggle('on', Boolean(current) && s === current[1]));
  };
  window.addEventListener('scroll', markNav, { passive: true });
  window.addEventListener('resize', markNav);
  markNav();

  /* ---------------- 3. Clips ---------------- */
  // keys: one entry per 2 s segment; "X / Y" switches halfway through the segment.
  // path: camera path seen from above; `deg` is covered in `span` segments on the way out.
  const thereBack = (a, b) => [a, a, a, b, b, b];
  const LOOP_PHASES = [['way out', 1, 3, 'out'], ['way back', 4, 6, 'back']];
  const LAP_PHASES = [['first lap', 1, 6, 'out'], ['second pass', 7, 8, 'back']];
  const look = (dir) => ({ path: { kind: 'look', dir, deg: 110, span: 3 }, big: '110°', small: 'Look away & back · 12 s',
    keys: dir === 'cw' ? thereBack('Right', 'Left') : thereBack('Left', 'Right'), phases: LOOP_PHASES });
  const orbit = (dir) => ({ path: { kind: 'orbit', dir, deg: 110, span: 3 }, big: '110°', small: 'Orbit & back · 12 s',
    keys: dir === 'cw' ? thereBack('A + Right', 'D + Left') : thereBack('D + Left', 'A + Right'), phases: LOOP_PHASES });
  const world = (id, short, title, spec) => ({ id, short, title, thumb: id, src: (o) => `tp_${id}_${o}`, ...spec });

  const WR_PHASES = [['hold', 1, 1, 'still'], ['way out', 2, 4, 'out'], ['turn', 5, 5, 'out'], ['way back', 6, 8, 'back']];
  const started = (id, title, short, small, kind, dir, deg, out, back) => ({
    id, short, title, thumb: id, src: (o) => `${id}_${o}`, path: { kind, dir, deg, span: 3.5 }, big: `${deg}°`, small: `${small} · 16 s`,
    keys: ['hold', out, out, out, `${out} / ${back}`, back, back, back], phases: WR_PHASES });
  const HORSE = 'Rider on a forest road';
  const SKY = 'Rider on a winged mount over a coastal bay';

  const RETRACE_PHASES = [['hold', 1, 1, 'still'], ['way out', 2, 3, 'out'], ['way back', 4, 5, 'back'], ['hold', 6, 6, 'still']];
  const quad = (id, title, small, out, back) => ({
    id, short: title, sub: '4 online models', title, thumb: `fp_${id}`, src: () => `fp_${id}`, quad: true, big: '12 s', small,
    keys: ['hold', out, out, back, back, 'hold'], phases: RETRACE_PHASES });

  const VIEWERS = {
    worlds: [
      { name: 'Look away & back', items: [
        world('courier', 'Courier', 'Courier at a rainy night crossing', look('cw')),
        world('museum', 'Museum', 'Apprentice in a clockwork museum', look('cw')),
        world('astronaut', 'Astronaut', 'Astronaut at a Mars outpost', look('ccw')),
        world('surveyor', 'Surveyor', 'Surveyor in desert temple ruins', look('ccw')),
      ] },
      { name: 'Orbit & back', items: [
        world('hiker', 'Hiker', 'Hiker in a snowy alpine village', orbit('cw')),
        world('knight', 'Knight', 'Knight in a medieval town square', orbit('cw')),
        world('cargo', 'Cargo bay', 'Technician in a starship cargo bay', orbit('cw')),
        world('rider', 'Show jumper', 'Show jumper in an equestrian arena', orbit('ccw')),
        world('hatchback_ob', 'Hatchback', 'Hatchback at a lakeside roundabout', orbit('cw')),
      ] },
    ],
    image: [
      { name: 'Woodland horseback rider', items: [
        started('wr_turn110', HORSE, 'Look away 110°', 'Turn right, then return to start', 'look', 'cw', 110, 'Right', 'Left'),
        started('wr_orbit110', HORSE, 'Orbit 110°', 'Orbit the rider, then return to start', 'orbit', 'cw', 110, 'A + Right', 'D + Left'),
        started('wr_orbit180', HORSE, 'Orbit 180° to the front', 'Orbit to the front, then return to start', 'orbit', 'cw', 180, 'A + Right', 'D + Left'),
      ] },
      { name: 'Coastal winged mount', items: [
        started('wr_sky_look110', SKY, 'Look away 110°', 'Turn left, then return to start', 'look', 'ccw', 110, 'Left', 'Right'),
        started('wr_sky_orbit_l', SKY, 'Orbit 110° left', 'Orbit the rider, then return to start', 'orbit', 'cw', 110, 'A + Right', 'D + Left'),
        started('wr_sky_orbit_r', SKY, 'Orbit 110° right', 'Orbit the other way, then return to start', 'orbit', 'ccw', 110, 'D + Left', 'A + Right'),
        started('wr_sky_orbit180', SKY, 'Orbit 180° to the front', 'Orbit to the front, then return to start', 'orbit', 'cw', 180, 'A + Right', 'D + Left'),
      ] },
    ],
    subjects: [
      { items: [
        { id: 'hiker', short: 'Hiker', sub: 'Orbit 110° & back', title: 'Hiker', thumb: 'hiker', src: (o) => `live_hiker_${o}`, ...orbit('cw') },
        { id: 'hatchback', short: 'Hatchback', sub: 'Closed lap & 2nd pass', title: 'Hatchback', thumb: 'hatchback', src: (o) => `live_hatchback_${o}`,
          path: { kind: 'lap', dir: 'ccw', deg: 360, span: 6 }, big: '360°', small: 'Closed lap & second pass · 16 s', keys: Array(8).fill('W + Left'), phases: LAP_PHASES },
        { id: 'redpanda', short: 'Red panda', sub: 'Full 360° orbit', title: 'Red panda', thumb: 'redpanda', src: (o) => `live_redpanda_${o}`,
          path: { kind: 'orbit', dir: 'ccw', deg: 360, span: 6 }, big: '360°', small: 'Full orbit & second pass · 16 s', keys: Array(8).fill('D + Left'), phases: LAP_PHASES },
      ] },
    ],
    first: [
      { items: [
        quad('1583', 'Mountain lake', 'Move left, pull out & pan left, then retrace', 'A + S + Left', 'Right + W + D'),
        quad('0731', 'Snowy street', 'Pan right, then retrace', 'Right', 'Left'),
        quad('1122', 'Living room', 'Pan left, then retrace', 'Left', 'Right'),
        quad('1407', 'Office', 'Pan right, then retrace', 'Right', 'Left'),
        { id: 'space360', short: 'Space station 360°', sub: '16 s full turn', title: 'Orbital space station', thumb: 'fp_space360', src: (o) => `fp_space360_${o}`,
          baseline: 'Hy-Nomas', path: { kind: 'look', dir: 'cw', deg: 360, span: 6 }, big: '360°', small: 'Full turn back to start · 16 s',
          keys: ['hold', ...Array(6).fill('Right'), 'hold'], phases: [['hold', 1, 1, 'still'], ['full 360° turn', 2, 7, 'out'], ['hold', 8, 8, 'still']] },
      ] },
    ],
  };

  /* ---------------- 4. Camera path from above ---------------- */
  let sketchId = 0;
  function makeSketch({ kind, dir, deg, span }, keys) {
    const id = ++sketchId;
    const s = dir === 'ccw' ? -1 : 1;
    const ORANGE = '#e07b28', BLUE = '#2f6db5', DARK = '#121212';
    const look = kind === 'look';
    const cx = 130, cy = look ? (deg === 360 ? 94 : 108) : 80, R = look && deg < 360 ? 84 : 66, r = R - 15, a0 = look ? -90 : 90;
    const pt = (rad, a) => [cx + rad * Math.cos(a * Math.PI / 180), cy + rad * Math.sin(a * Math.PI / 180)];
    const arc = (rad, from, to) => {
      const mid = (from + to) / 2; // two pieces, so that arcs above 180 degrees need no special case
      const p = [from, mid, to].map((a) => pt(rad, a).map((v) => v.toFixed(1)).join(' '));
      const sweep = to > from ? 1 : 0;
      return `M${p[0]} A${rad} ${rad} 0 0 ${sweep} ${p[1]} A${rad} ${rad} 0 0 ${sweep} ${p[2]}`;
    };

    // Signed progress in degrees at every half segment.
    const out = keys.find((k) => k !== 'hold').split(' / ')[0];
    const halves = keys.flatMap((k) => { const g = k.split(' / '); return [g[0], g[g.length - 1]]; });
    const angles = [0];
    const steps = halves.map((k) => (k === 'hold' ? 0 : k === out ? 1 : -1));
    steps.forEach((d) => angles.push(angles[angles.length - 1] + d * deg / (2 * span)));
    const returns = steps.includes(-1);
    const extra = Math.max(...angles) - deg; // second pass after a full lap

    const a1 = a0 + s * (deg === 360 ? 350 : deg);
    const marker = (name, colour) => `<marker id="${name}${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${colour}"/></marker>`;
    let body = `<defs>${marker('o', ORANGE)}${marker('b', BLUE)}</defs>`;
    body += `<path d="${arc(R, a0, a1)}" fill="none" stroke="${ORANGE}" stroke-width="2.6" marker-end="url(#o${id})"/>`;
    const second = returns ? arc(r, a1, a0) : extra > 1 ? arc(r, a0, a0 + s * extra) : '';
    if (second) body += `<path d="${second}" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-dasharray="6 5" marker-end="url(#b${id})"/>`;
    if (!look) body += `<circle cx="${cx}" cy="${cy}" r="6" fill="${DARK}"/>${kind === 'orbit' ? `<text x="${cx}" y="${cy - 12}">subject</text>` : ''}`;
    const startY = look ? (deg === 360 ? cy - R - 9 : cy + 24) : cy + R + 22;
    body += `<text x="${cx}" y="${startY}">start</text>`;
    body += `<g class="cam"><path d="M0 0L32 -15L32 15Z" fill="${DARK}" fill-opacity="0.16" stroke="${DARK}" stroke-width="1.1" stroke-linejoin="round"/><circle r="5.5" fill="#fff" stroke="${DARK}" stroke-width="2.4"/></g>`;

    return {
      svg: `<svg viewBox="0 0 260 176" role="img" aria-label="Camera path seen from above">${body}</svg>`,
      legend: look && deg === 360 ? '' : `<p class="sketch-key"><i></i>${returns ? 'out' : 'first lap'}<i class="back"></i>${returns ? 'return' : 'second pass'}</p>`,
      place(cam, t) {
        const h = Math.max(0, Math.min(angles.length - 1.001, t / (SEG / 2)));
        const i = Math.floor(h);
        const a = a0 + s * (angles[i] + (angles[i + 1] - angles[i]) * (h - i));
        const inner = steps[i] < 0 || angles[i] >= 359.9 || (returns && steps.slice(0, i).includes(-1));
        const [x, y] = look ? [cx, cy] : pt(inner ? r : R, a);
        const facing = look ? a : kind === 'lap' ? a + s * 90 : a + 180;
        cam.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${facing.toFixed(1)})`);
      },
    };
  }

  /* ---------------- 5. Viewer ---------------- */
  const ARROWS = { Up: '↑', Left: '←', Down: '↓', Right: '→' };
  const cluster = (names) => `<div class="cluster">${names.map((k) => `<kbd data-k="${k}">${ARROWS[k] || k}</kbd>`).join('')}</div>`;
  const clock = (t) => `0:${String(Math.floor(t)).padStart(2, '0')}`;
  const pressed = (buttons, index) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  const QUAD = ['Hy-Nomas', 'Matrix-Game 3.5', 'Memorizon', 'Nostos'];

  // Every clip is one video file holding all models; each tile draws its own part of the current frame, so they stay in sync.
  function tilesOf(item, orient) {
    if (item.quad) return QUAD.map((label, i) => ({ label, crop: [(i % 2) / 2, Math.floor(i / 2) / 2, 0.5, 0.5] }));
    const crops = orient === 'v' ? [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] : [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]];
    return [item.baseline || 'Baseline', 'Nostos'].map((label, i) => ({ label, crop: crops[i] }));
  }
  const viewsOf = (item) => (item.quad
    ? [{ name: 'All four models' }, ...QUAD.slice(0, 3).map((m, i) => ({ name: `${m} vs. Nostos`, split: i }))]
    : [{ name: 'Side by side' }, { name: 'Split', split: 0 }]);

  function mountViewer(root, groups) {
    const note = $('.note', root);
    root.innerHTML = `
      ${groups.length > 1 ? `<div class="switch groups">${groups.map((g) => `<button type="button">${g.name}</button>`).join('')}</div>` : ''}
      <div class="viewer-grid">
        <div class="viewer-main">
          <div class="stage"><video class="stage-src" muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video></div>
          <div class="bar">
            <button type="button" class="pp" aria-label="Play"><svg class="i-play" viewBox="0 0 20 20"><path d="M5 3v14l12-7z"/></svg><svg class="i-pause" viewBox="0 0 20 20"><path d="M5 3h3.6v14H5zM11.4 3H15v14h-3.6z"/></svg></button>
            <div class="scrub"><div class="track"></div><input type="range" min="0" step="0.02" value="0" aria-label="Position in the clip"><div class="phases"></div></div>
            <span class="time"></span>
          </div>
          <div class="cards"></div>
        </div>
        <aside class="panel">
          <div class="panel-head"><h3></h3><p class="metric"><strong></strong><span></span></p></div>
          <div class="p-path"><h4>Camera path</h4><div class="sketch"></div><div class="p-legend"></div></div>
          <div class="p-controls"><div><h4>Camera keys</h4><div class="keys">${cluster(['W', 'A', 'S', 'D'])}${cluster(['Up', 'Left', 'Down', 'Right'])}</div></div><div><h4>View</h4><div class="p-view switch"></div></div></div>
        </aside>
      </div>`;

    $('.viewer-main', root).append(note);

    const stage = $('.stage', root);
    const video = $('.stage-src', root);
    const playBtn = $('.pp', root);
    const scrub = $('.scrub', root);
    const range = $('input', scrub);
    const timeEl = $('.time', root);
    const cardsEl = $('.cards', root);
    const groupBtns = $$('.groups button', root);
    const kbds = $$('kbd', root);
    const poster = new Image();

    let group = groups[0];
    let item = group.items[0];
    let tiles = [];
    let sketch = null;
    let cam = null;
    let view = 0;
    let length = 0;
    let src = '';
    let near = false;
    let visible = false;
    let userPaused = reduceMotion;
    let seekTo = 0;
    let raf = 0;
    let lastKeys = null;

    /* --- drawing --- */
    const draw = () => {
      const pic = video.readyState >= 2 ? video : poster.complete && poster.naturalWidth ? poster : null;
      if (!pic) return;
      const W = pic.videoWidth || pic.naturalWidth;
      const H = pic.videoHeight || pic.naturalHeight;
      tiles.forEach(({ el, canvas, crop: [x, y, w, h] }) => {
        if (el.hidden) return;
        const cw = Math.round(w * W);
        const ch = Math.round(h * H);
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
        canvas.getContext('2d').drawImage(pic, x * W, y * H, cw, ch, 0, 0, cw, ch);
      });
    };
    const paint = () => {
      const t = Math.min(video.readyState >= 1 ? video.currentTime : seekTo, length);
      scrub.style.setProperty('--p', t / length);
      if (document.activeElement !== range || !video.paused) range.value = t;
      timeEl.textContent = `${clock(t)} / ${clock(length)}`;
      range.setAttribute('aria-valuetext', timeEl.textContent);
      const half = Math.min(item.keys.length * 2 - 1, Math.floor(t / (SEG / 2)));
      const parts = item.keys[half >> 1].split(' / ');
      const now = parts[half % 2] || parts[0];
      if (now !== lastKeys) {
        lastKeys = now;
        const held = now.split(' + ');
        kbds.forEach((k) => k.classList.toggle('on', held.includes(k.dataset.k)));
      }
      if (sketch) sketch.place(cam, t);
    };
    const loop = () => { paint(); if (!video.requestVideoFrameCallback) draw(); raf = requestAnimationFrame(loop); };
    const onFrame = () => { draw(); if (!video.paused) video.requestVideoFrameCallback(onFrame); };

    /* --- playback --- */
    const attach = () => { if (video.getAttribute('src') !== src) video.src = src; };
    const tryPlay = () => {
      if (!visible || userPaused) return;
      attach();
      video.play().catch(() => {});
    };
    const seek = (t) => {
      seekTo = t;
      attach();
      if (video.readyState >= 1) video.currentTime = t;
      paint();
    };
    video.addEventListener('loadedmetadata', () => { if (seekTo) video.currentTime = seekTo; });
    video.addEventListener('loadeddata', draw);
    video.addEventListener('seeked', () => { draw(); paint(); });
    video.addEventListener('play', () => {
      playBtn.classList.add('playing');
      playBtn.setAttribute('aria-label', 'Pause');
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
      video.requestVideoFrameCallback?.(onFrame);
    });
    video.addEventListener('pause', () => {
      playBtn.classList.remove('playing');
      playBtn.setAttribute('aria-label', 'Play');
      cancelAnimationFrame(raf);
      paint();
    });
    poster.addEventListener('load', draw);
    const toggle = () => {
      userPaused = !video.paused;
      if (userPaused) video.pause(); else { attach(); video.play().catch(() => {}); }
    };
    playBtn.addEventListener('click', toggle);
    range.addEventListener('input', () => seek(Number(range.value)));

    /* --- split handle --- */
    const setSplit = (pct) => {
      const p = Math.max(3, Math.min(97, pct));
      stage.style.setProperty('--split', `${p}%`);
      $('.handle', stage)?.setAttribute('aria-valuenow', String(Math.round(p)));
      return p;
    };
    let split = 50;
    let pulling = false;
    const pull = (e) => { const b = stage.getBoundingClientRect(); split = setSplit((e.clientX - b.left) / b.width * 100); };
    stage.addEventListener('pointerdown', (e) => {
      if (!stage.classList.contains('split')) return;
      pulling = true;
      stage.setPointerCapture?.(e.pointerId);
      pull(e);
    });
    stage.addEventListener('pointermove', (e) => { if (pulling) pull(e); });
    ['pointerup', 'pointercancel'].forEach((n) => stage.addEventListener(n, () => { pulling = false; }));
    stage.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -3, ArrowRight: 3 }[e.key];
      if (d && e.target.classList.contains('handle')) { e.preventDefault(); split = setSplit(split + d); }
    });

    /* --- selection --- */
    const setView = (i) => {
      const views = viewsOf(item);
      view = i < views.length ? i : 0;
      const v = views[view];
      const isSplit = v.split !== undefined;
      stage.classList.toggle('split', isSplit);
      stage.classList.toggle('quad', Boolean(item.quad) && !isSplit);
      tiles.forEach((t, k) => { t.el.hidden = isSplit && k !== v.split && k !== tiles.length - 1; });
      pressed($$('.p-view button', root), view);
      draw();
    };
    const load = () => {
      const o = narrow.matches ? 'v' : 'h';
      src = `assets/video/${item.src(o)}.mp4`;
      tiles = tilesOf(item, o);
      $$('.tile, .handle', stage).forEach((el) => el.remove());
      tiles.forEach((t, i) => {
        t.el = document.createElement('div');
        t.el.className = `tile${i === tiles.length - 1 ? ' ours' : ''}`;
        t.el.innerHTML = `<canvas width="640" height="352" role="img" aria-label="${t.label}: ${item.title}"></canvas><span class="chip">${t.label}</span>`;
        t.canvas = t.el.firstChild;
        stage.append(t.el);
      });
      stage.insertAdjacentHTML('beforeend', '<div class="handle" role="slider" tabindex="0" aria-label="Split position" aria-valuemin="3" aria-valuemax="97"></div>');
      setSplit(split);
      video.removeAttribute('src');
      video.load();
      if (near) poster.src = src.replace('.mp4', '.jpg');
      setView(view);
      paint();
      tryPlay();
    };
    const select = (next) => {
      const viewKind = item.quad === next.quad;
      item = next;
      if (!viewKind) view = 0;
      seekTo = 0;
      lastKeys = null;
      length = item.keys.length * SEG;
      range.max = length;
      pressed($$('.card', cardsEl), group.items.indexOf(item));
      $('h3', root).textContent = item.title;
      $('.metric strong', root).textContent = item.big;
      $('.metric span', root).textContent = item.small.replace(/(\d+) s$/, '$1 s');
      $('.track', scrub).innerHTML = item.keys.slice(1).map((_, i) => `<i style="left:${(i + 1) / item.keys.length * 100}%"></i>`).join('');
      const phases = $('.phases', scrub);
      phases.style.gridTemplateColumns = `repeat(${item.keys.length}, minmax(0, 1fr))`;
      phases.innerHTML = item.phases.map(([label, a, b, kind]) => `<span class="${kind}" style="grid-column:${a}/${b + 1}">${label}</span>`).join('');
      $('.p-path', root).hidden = !item.path;
      sketch = item.path ? makeSketch(item.path, item.keys) : null;
      if (sketch) {
        $('.sketch', root).innerHTML = sketch.svg;
        $('.p-legend', root).innerHTML = sketch.legend;
        cam = $('.cam', root);
      }
      const viewEl = $('.p-view', root);
      viewEl.innerHTML = viewsOf(item).map((v) => `<button type="button">${v.name}</button>`).join('');
      $$('button', viewEl).forEach((b, i) => b.addEventListener('click', () => setView(i)));
      load();
    };
    const selectGroup = (g) => {
      group = g;
      pressed(groupBtns, groups.indexOf(g));
      cardsEl.innerHTML = g.items.map((w) => `<button type="button" class="card"><img src="assets/img/thumb/${w.thumb}.jpg" alt="" loading="lazy"><span>${w.short}${w.sub ? `<small>${w.sub}</small>` : ''}</span></button>`).join('');
      $$('.card', cardsEl).forEach((b, i) => b.addEventListener('click', () => { userPaused = reduceMotion; select(g.items[i]); }));
      select(g.items[0]);
    };
    groupBtns.forEach((b, i) => b.addEventListener('click', () => { userPaused = reduceMotion; selectGroup(groups[i]); }));
    narrow.addEventListener('change', () => { seekTo = video.currentTime || 0; load(); });

    /* --- load the poster when close, play while on screen --- */
    new IntersectionObserver(([en], io) => {
      if (!en.isIntersecting) return;
      near = true;
      poster.src = src.replace('.mp4', '.jpg');
      io.disconnect();
    }, { rootMargin: '900px 0px' }).observe(stage);
    new IntersectionObserver((entries) => {
      const en = entries[entries.length - 1];
      visible = en.isIntersecting && en.intersectionRatio > 0.25;
      if (visible) tryPlay(); else video.pause();
    }, { threshold: [0, 0.25, 0.6] }).observe(stage);

    selectGroup(groups[0]);
  }

  $$('[data-viewer]').forEach((el) => mountViewer(el, VIEWERS[el.dataset.viewer]));

  /* ---------------- 6. Copy the citation ---------------- */
  const copyBtn = $('#copyBib');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#bibText').textContent);
      copyBtn.textContent = 'Copied';
    } catch (e) {
      const r = document.createRange();
      r.selectNodeContents($('#bibText'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      copyBtn.textContent = 'Selected';
    }
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
  });

  /* ---------------- Visitor counter (busuanzi, unique visitors) ---------------- */
  // Calls the busuanzi JSONP endpoint directly; its async loader script can miss the DOM-ready event and leave "-".
  const uv = $('#busuanzi_value_site_uv');
  if (uv) {
    const cb = `busuanziCallback_${Date.now()}`;
    const s = document.createElement('script');
    window[cb] = (data) => {
      if (data && data.site_uv) uv.textContent = Number(data.site_uv).toLocaleString('en-GB');
      delete window[cb];
      s.remove();
    };
    s.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${cb}`;
    s.async = true;
    document.body.appendChild(s);
  }
})();
