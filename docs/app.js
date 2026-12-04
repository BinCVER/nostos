/* Nostos visual showcase page */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = window.matchMedia('(max-width: 700px)');
  const orient = () => (narrow.matches ? 'v' : 'h');
  const SEG = 2; // seconds per segment (48 frames at 24 fps)
  const KEY = { Left: '←', Right: '→' };
  const keycaps = (k) => (k === 'hold' ? '<span class="hold">hold</span>'
    : k.split(' / ').map((g) => g.split(' + ').map((x) => `<kbd>${KEY[x] || x}</kbd>`).join('')).join('<span class="then">/</span>'));
  const phaseRow = (n, spans) => `<div class="phases" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${
    spans.map(([label, a, b, back]) => `<span class="${back ? 'back' : label === 'hold' ? 'still' : ''}" style="grid-column:${a}/${b + 1}">${label}</span>`).join('')}</div>`;

  /* ---------------- 1. Hero: flowing two-row video strip ---------------- */
  const HERO_ITEMS = [
    { id: 'museum', title: 'Clockwork museum', tag: 'Look away & back' },
    { id: 'knight', title: 'Knight in a town square', tag: 'Orbit & back' },
    { id: 'skymount', title: 'Winged mount over a bay', tag: 'Image start · orbit & back' },
    { id: 'courier', title: 'Courier at a night crossing', tag: 'Look away & back' },
    { id: 'cargo', title: 'Technician in a cargo bay', tag: 'Orbit & back' },
    { id: 'space', title: 'Orbital space station', tag: 'First person · 360° turn' },
    { id: 'hiker', title: 'Hiker in an alpine village', tag: 'Orbit & back' },
    { id: 'astronaut', title: 'Astronaut at a Mars outpost', tag: 'Look away & back' },
    { id: 'hatchback_ob', title: 'Hatchback at a roundabout', tag: 'Orbit & back' },
    { id: 'snow', title: 'Snowy street', tag: 'First person' },
    { id: 'rider', title: 'Show jumper in an arena', tag: 'Orbit & back' },
  ];

  const topbar = $('.topbar');
  const heroSection = $('#heroSection');
  const heroReel = $('#heroReel');
  const reelTrack = $('#heroReelTrack');
  const pauseBtn = $('#reelPause');

  if (heroSection && topbar) {
    const syncTopbar = () => topbar.classList.toggle('on-dark', heroSection.getBoundingClientRect().bottom > topbar.offsetHeight);
    window.addEventListener('scroll', syncTopbar, { passive: true });
    window.addEventListener('resize', syncTopbar);
    window.addEventListener('load', syncTopbar);
    syncTopbar();
    requestAnimationFrame(syncTopbar);
  }

  if (reelTrack && heroReel) {
    const BASE_SPEED = 30;
    const col = (item, copy) => `
      <figure class="reel-col"${copy ? ' aria-hidden="true"' : ''}>
        <div class="reel-clip src"><span class="rtag">Hy-Nomas</span>
          <video muted loop playsinline preload="none" data-src="assets/video/reel_${item.id}_hy.mp4"></video></div>
        <div class="reel-clip mem"><span class="rtag mem">Nostos</span>
          <video muted loop playsinline preload="none" data-src="assets/video/reel_${item.id}_ours.mp4"></video></div>
        <figcaption class="reel-cap"><span>${item.title}</span><strong>${item.tag}</strong></figcaption>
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

  /* ---------------- 2. Camera Path Sketches (from above) ---------------- */
  let sketchId = 0;
  function sketch(kind, dir, deg = 110) {
    const id = ++sketchId;
    const s = dir === 'ccw' ? -1 : 1;
    const W = 260, H = 176;
    const pt = (x0, y0, r, a) => [x0 + r * Math.cos(a * Math.PI / 180), y0 + r * Math.sin(a * Math.PI / 180)];
    const arc = (x0, y0, r, a0, a1) => {
      const [xa, ya] = pt(x0, y0, r, a0), [xb, yb] = pt(x0, y0, r, a1);
      const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
      return `M${xa.toFixed(1)} ${ya.toFixed(1)} A${r} ${r} 0 ${large} ${sweep} ${xb.toFixed(1)} ${yb.toFixed(1)}`;
    };
    const wedge = (x, y, aim, colour, alpha) => {
      const [x1, y1] = pt(x, y, 22, aim - 22), [x2, y2] = pt(x, y, 22, aim + 22);
      return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${colour}" fill-opacity="${alpha}" stroke="${colour}" stroke-width="1.4"/>`;
    };
    const defs = `<defs>
      <marker id="mo${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e07b28"/></marker>
      <marker id="mb${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f6db5"/></marker></defs>`;
    const out = (d) => `<path d="${d}" fill="none" stroke="#e07b28" stroke-width="3" stroke-linecap="round" marker-end="url(#mo${id})"/>`;
    const back = (d) => `<path d="${d}" fill="none" stroke="#2f6db5" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" marker-end="url(#mb${id})"/>`;
    const subject = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#1f3b63"/><text x="${x}" y="${y - 13}" text-anchor="middle" font-size="11" fill="#586172">subject</text>`;
    const startLabel = (x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="#586172">start</text>`;
    let body = '';
    if (kind === 'orbit' || kind === 'fullorbit') {
      const cx = 130, cy = 82, R = 60, r = 47, a0 = 90;
      body += subject(cx, cy);
      if (kind === 'orbit') {
        const a1 = a0 + s * deg;
        body += out(arc(cx, cy, R, a0, a1)) + back(arc(cx, cy, r, a1, a0));
        const [fx, fy] = pt(cx, cy, R, a1);
        body += wedge(fx, fy, a1 + 180, '#e07b28', 0.12);
      } else {
        body += out(arc(cx, cy, R, a0, a0 + s * 180)) + out(arc(cx, cy, R, a0 + s * 180, a0 + s * 348));
        body += back(arc(cx, cy, r, a0, a0 + s * 120));
      }
      const [sx, sy] = pt(cx, cy, R, a0);
      body += wedge(sx, sy, a0 + 180, '#e07b28', 0.3) + startLabel(sx, sy + 22);
    } else if (kind === 'look') {
      const cx = 130, cy = 120, R = 50, r = 38, a0 = -90, a1 = a0 + s * deg;
      body += out(arc(cx, cy, R, a0, a1)) + back(arc(cx, cy, r, a1, a0));
      body += wedge(cx, cy, a0, '#e07b28', 0.3) + wedge(cx, cy, a1, '#e07b28', 0.12);
      body += `<circle cx="${cx}" cy="${cy}" r="4" fill="#1f3b63"/>` + startLabel(cx, cy + 22);
    } else if (kind === 'lap') {
      const cx = 130, cy = 84, R = 60, r = 47, a0 = 90;
      body += out(arc(cx, cy, R, a0, a0 + s * 180)) + out(arc(cx, cy, R, a0 + s * 180, a0 + s * 348));
      body += back(arc(cx, cy, r, a0, a0 + s * 120));
      const [sx, sy] = pt(cx, cy, R, a0);
      const tangent = a0 + s * 90;
      const [vx, vy] = pt(sx, sy, 26, tangent);
      body += `<rect x="${(vx - 6).toFixed(1)}" y="${(vy - 4).toFixed(1)}" width="12" height="8" rx="2" fill="#1f3b63"/>`;
      body += wedge(sx, sy, tangent, '#e07b28', 0.3) + startLabel(sx, sy + 22);
    }
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}${body}</svg>`;
  }

  /* ---------------- 3. Reusable Lazy Video + Segment Scrubber ---------------- */
  function makePlayer(video, frame, playBtn, keysContainer) {
    let wanted = false;
    let userPaused = reduceMotion;
    let segEls = [];
    let raf = 0;

    const tryPlay = () => {
      if (!wanted || userPaused || !video.getAttribute('src')) return;
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };

    const paint = () => {
      if (!segEls.length) return;
      const t = video.currentTime || 0;
      const i = Math.min(Math.floor(t / SEG), segEls.length - 1);
      segEls.forEach((el, j) => {
        el.classList.toggle('on', j === i);
        $('.fill', el).style.width = j < i ? '100%' : j === i ? `${((t - j * SEG) / SEG) * 100}%` : '0%';
      });
    };

    const loop = () => { paint(); raf = requestAnimationFrame(loop); };

    video.addEventListener('play', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
      if (playBtn) { playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-label', 'Pause'); }
    });
    video.addEventListener('pause', () => {
      cancelAnimationFrame(raf);
      paint();
      if (playBtn) { playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play'); }
    });
    video.addEventListener('seeked', paint);
    if (playBtn) {
      if (reduceMotion) playBtn.textContent = 'Play';
      playBtn.addEventListener('click', () => api.toggle());
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        wanted = en.isIntersecting && en.intersectionRatio > 0.25;
        if (wanted) {
          if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
          tryPlay();
        } else {
          video.pause();
        }
      });
    }, { threshold: [0, 0.25, 0.6] });
    io.observe(frame);

    const api = {
      load(src, poster, vertical) {
        const t = video.currentTime || 0;
        frame.classList.toggle('v', Boolean(vertical));
        video.poster = poster;
        video.dataset.src = src;
        if (wanted) { video.src = src; tryPlay(); }
        else { video.removeAttribute('src'); video.load(); }
        paint();
        return t;
      },
      setSegments(segments, phasesHtml) {
        if (!keysContainer) return;
        const n = segments.length;
        keysContainer.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
        keysContainer.innerHTML = segments.map((s, i) => `
          <button type="button" class="seg${s.revisit ? ' revisit' : ''}" data-i="${i}" title="Segment ${i + 1}: ${s.title || s.html.replace(/<[^>]+>/g, '')}">
            <span class="seg-n">${i + 1}</span><span class="seg-k">${s.html}</span><span class="fill"></span>
          </button>`).join('') + (phasesHtml || '');
        segEls = $$('.seg', keysContainer);
        segEls.forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.dataset.i);
          if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
          const go = () => { video.currentTime = i * SEG + 0.02; paint(); };
          if (video.readyState >= 1) go(); else video.addEventListener('loadedmetadata', go, { once: true });
        }));
        paint();
      },
      toggle() {
        if (video.paused) {
          userPaused = false;
          if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
          tryPlay();
        } else {
          userPaused = true;
          video.pause();
        }
      },
    };
    return api;
  }

  const keyPhaseBar = (keys, outBack) => {
    const n = keys.length;
    const segs = keys.map((k, i) => ({
      html: keycaps(k),
      title: k,
      revisit: outBack ? i >= 3 : i >= 6,
    }));
    const phases = outBack
      ? `<div class="phases" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><span style="grid-column:1/4">way out</span><span class="back" style="grid-column:4/7">way back</span></div>`
      : `<div class="phases" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><span style="grid-column:1/7">first lap</span><span class="back" style="grid-column:7/9">second pass</span></div>`;
    return [segs, phases];
  };

  /* ---------------- 4. Third-Person Game Worlds (8 worlds, 2 per path) ---------------- */
  const out3 = (a, b) => [a, a, a, b, b, b];
  const WORLDS = [
    { id: 'courier', short: 'Courier', title: 'Courier at a rainy night crossing', path: 'Look away 110° & back', kind: 'look', dir: 'cw',
      keys: out3('Right', 'Left') },
    { id: 'museum', short: 'Museum', title: 'Apprentice in a clockwork museum', path: 'Look away 110° & back', kind: 'look', dir: 'cw',
      keys: out3('Right', 'Left') },
    { id: 'astronaut', short: 'Astronaut', title: 'Astronaut at a Mars outpost', path: 'Look away 110° & back', kind: 'look', dir: 'ccw',
      keys: out3('Left', 'Right') },
    { id: 'surveyor', short: 'Surveyor', title: 'Surveyor in desert temple ruins', path: 'Look away 110° & back', kind: 'look', dir: 'ccw',
      keys: out3('Left', 'Right') },
    { id: 'hiker', short: 'Hiker', title: 'Hiker in a snowy alpine village', path: 'Orbit 110° & back', kind: 'orbit', dir: 'cw',
      keys: out3('A + Right', 'D + Left') },
    { id: 'knight', short: 'Knight', title: 'Knight in a medieval town square', path: 'Orbit 110° & back', kind: 'orbit', dir: 'cw',
      keys: out3('A + Right', 'D + Left') },
    { id: 'cargo', short: 'Cargo bay', title: 'Technician in a starship cargo bay', path: 'Orbit 110° & back', kind: 'orbit', dir: 'cw',
      keys: out3('A + Right', 'D + Left') },
    { id: 'rider', short: 'Show jumper', title: 'Show jumper in an equestrian arena', path: 'Orbit 110° & back', kind: 'orbit', dir: 'ccw',
      keys: out3('D + Left', 'A + Right') },
    { id: 'hatchback_ob', short: 'Hatchback', title: 'Hatchback at a lakeside roundabout', path: 'Orbit 110° & back', kind: 'orbit', dir: 'cw',
      keys: out3('A + Right', 'D + Left') },
  ];

  const tabsEl = $('#worldTabs');
  const tpVideo = $('#tpVideo');
  const tpFrame = $('#tpFrame');
  const tp = makePlayer(tpVideo, tpFrame, $('#tpPlay'), $('#tpKeys'));
  let tpCurrent = WORLDS[0];

  const GROUPS = [['look', 'Look away 110° & back'], ['orbit', 'Orbit 110° around the subject & back']];
  const PER_ROW = Math.max(...GROUPS.map(([kind]) => WORLDS.filter((w) => w.kind === kind).length));
  const renderTab = (w) => `
    <button type="button" class="world-tab" role="tab" aria-selected="false" data-id="${w.id}" title="${w.title}: ${w.path}">
      <img src="assets/img/thumb/${w.id}.jpg" alt="" width="256" height="141" loading="lazy"><span class="wt-title">${w.short}</span>
    </button>`;
  tabsEl.innerHTML = GROUPS.map(([kind, title]) => {
    const ws = WORLDS.filter((w) => w.kind === kind);
    return `<div class="wg full" style="--n:${PER_ROW}"><div class="wg-h">${title}</div><div class="wg-tabs">${ws.map(renderTab).join('')}</div></div>`;
  }).join('');

  function selectWorld(id, keepTime) {
    const w = WORLDS.find((x) => x.id === id) || WORLDS[0];
    tpCurrent = w;
    $$('.world-tab', tabsEl).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.id === w.id)));
    const o = orient();
    const t = tp.load(`assets/video/tp_${w.id}_${o}.mp4`, `assets/video/tp_${w.id}_${o}.jpg`, o === 'v');
    if (keepTime) tpVideo.addEventListener('loadedmetadata', () => { tpVideo.currentTime = t; }, { once: true });
    const [segs, phases] = keyPhaseBar(w.keys, w.kind === 'orbit' || w.kind === 'look');
    tp.setSegments(segs, phases);
    $('#tpTitle').textContent = w.title;
    $('#tpPath').textContent = w.path;
    $('#tpSketch').innerHTML = sketch(w.kind, w.dir);
  }
  $$('.world-tab', tabsEl).forEach((b) => b.addEventListener('click', () => selectWorld(b.dataset.id)));
  selectWorld(tpCurrent.id);

  /* ---------------- 5. Image Reference Worlds ---------------- */
  const WR_PHASES = [['hold', 1, 1], ['way out', 2, 4], ['turn', 5, 5], ['way back', 6, 8, true]];
  const wrKeys = (out, back) => ['hold', out, out, out, `${out} / ${back}`, back, back, back];
  const SKY = 'Rider on a winged mount over a coastal bay';
  const HORSE = 'Rider on a forest road';
  const WR_GROUPS = [['horse', 'Woodland horseback rider'], ['sky', 'Coastal winged mount']];
  const WR = [
    { id: 'wr_turn110', world: 'horse', short: 'Look away 110°', title: HORSE, deg: 110, kind: 'look', dir: 'cw',
      path: 'Turn 110° right, then return to start', keys: wrKeys('Right', 'Left') },
    { id: 'wr_orbit110', world: 'horse', short: 'Orbit 110°', title: HORSE, deg: 110, kind: 'orbit', dir: 'cw',
      path: 'Orbit 110° around the rider, then return to start', keys: wrKeys('A + Right', 'D + Left') },
    { id: 'wr_orbit180', world: 'horse', short: 'Orbit 180° to the front', title: HORSE, deg: 180, kind: 'orbit', dir: 'cw',
      path: 'Orbit 180° to the front, then return to start', keys: wrKeys('A + Right', 'D + Left') },
    { id: 'wr_sky_look110', world: 'sky', short: 'Look away 110°', title: SKY, deg: 110, kind: 'look', dir: 'ccw',
      path: 'Turn 110° left, then return to start', keys: wrKeys('Left', 'Right') },
    { id: 'wr_sky_orbit_l', world: 'sky', short: 'Orbit 110° left', title: SKY, deg: 110, kind: 'orbit', dir: 'cw',
      path: 'Orbit 110° around the rider, then return to start', keys: wrKeys('A + Right', 'D + Left') },
    { id: 'wr_sky_orbit_r', world: 'sky', short: 'Orbit 110° right', title: SKY, deg: 110, kind: 'orbit', dir: 'ccw',
      path: 'Orbit 110° around the rider the other way, then return to start', keys: wrKeys('D + Left', 'A + Right') },
    { id: 'wr_sky_orbit180', world: 'sky', short: 'Orbit 180° to the front', title: SKY, deg: 180, kind: 'orbit', dir: 'cw',
      path: 'Orbit 180° to the front, then return to start', keys: wrKeys('A + Right', 'D + Left') },
  ];
  const wrTabs = $('#wrTabs');
  if (wrTabs) {
    const wrVideo = $('#wrVideo');
    const wrPlayer = makePlayer(wrVideo, $('#wrFrame'), $('#wrPlay'), $('#wrKeys'));
    const wrTab = (w) => `
      <button type="button" class="world-tab" role="tab" aria-selected="false" data-id="${w.id}" title="${w.path}">
        <img src="assets/img/thumb/${w.id}.jpg" alt="" width="256" height="141" loading="lazy"><span class="wt-title">${w.short}</span>
      </button>`;
    const counts = WR_GROUPS.map(([g]) => WR.filter((w) => w.world === g).length);
    wrTabs.style.setProperty('--wr-cols', counts.map((n) => `minmax(0, ${n}fr)`).join(' '));
    wrTabs.innerHTML = WR_GROUPS.map(([g, title], i) => `<div class="wg" style="--n:${counts[i]}"><div class="wg-h">${title}</div><div class="wg-tabs">${
      WR.filter((w) => w.world === g).map(wrTab).join('')}</div></div>`).join('');
    let wrCurrent = WR[0];
    const selectWr = (id, keepTime) => {
      const w = WR.find((x) => x.id === id) || WR[0];
      wrCurrent = w;
      $$('.world-tab', wrTabs).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.id === w.id)));
      const o = orient();
      const t = wrPlayer.load(`assets/video/${w.id}_${o}.mp4`, `assets/video/${w.id}_${o}.jpg`, o === 'v');
      if (keepTime) wrVideo.addEventListener('loadedmetadata', () => { wrVideo.currentTime = t; }, { once: true });
      wrPlayer.setSegments(w.keys.map((k, i) => ({ html: keycaps(k), title: k, revisit: i >= 4 })), phaseRow(w.keys.length, WR_PHASES));
      $('#wrTitle').textContent = w.title;
      $('#wrPath').textContent = w.path;
      $('#wrSketch').innerHTML = sketch(w.kind, w.dir, w.deg);
    };
    $$('.world-tab', wrTabs).forEach((b) => b.addEventListener('click', () => selectWr(b.dataset.id)));
    narrow.addEventListener('change', () => selectWr(wrCurrent.id, true));
    selectWr(wrCurrent.id);
  }

  /* ---------------- 6. Dynamic Subjects Comparison ---------------- */
  const COPY = [
    { id: 'hiker', title: 'Hiker', sub: 'Orbit 110° & back', keys: out3('A + Right', 'D + Left'), outBack: true },
    { id: 'hatchback', title: 'Hatchback', sub: 'Closed lap & 2nd pass', keys: Array(8).fill('W + Left'), outBack: false },
    { id: 'redpanda', title: 'Red panda', sub: 'Full 360° orbit', keys: Array(8).fill('D + Left'), outBack: false },
  ];
  const copyTabs = $('#copyTabs');
  const copyVideo = $('#copyVideo');
  const copyFrame = $('#copyFrame');
  const cp = makePlayer(copyVideo, copyFrame, $('#copyPlay'), $('#copyKeys'));
  copyTabs.innerHTML = COPY.map((w) => `
    <button type="button" class="world-tab" role="tab" aria-selected="false" data-id="${w.id}">
      <img src="assets/img/thumb/${w.id}.jpg" alt="" width="256" height="141" loading="lazy">
      <span class="wt-title">${w.title}</span><span class="wt-sub">${w.sub}</span>
    </button>`).join('');

  let copyCurrent = COPY[0].id;
  function selectCopy(id, keepTime) {
    const w = COPY.find((x) => x.id === id) || COPY[0];
    copyCurrent = w.id;
    $$('.world-tab', copyTabs).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.id === w.id)));
    const o = orient();
    const t = cp.load(`assets/video/wosn_${w.id}_${o}.mp4`, `assets/video/wosn_${w.id}_${o}.jpg`, o === 'v');
    if (keepTime) copyVideo.addEventListener('loadedmetadata', () => { copyVideo.currentTime = t; }, { once: true });
    const [segs, phases] = keyPhaseBar(w.keys, w.outBack);
    cp.setSegments(segs, phases);
  }
  $$('.world-tab', copyTabs).forEach((b) => b.addEventListener('click', () => selectCopy(b.dataset.id)));
  selectCopy(copyCurrent);

  /* ---------------- 7. First-Person Worlds ---------------- */
  const retrace = (out, back) => ['hold', out, out, back, back, 'hold'];
  const FP_PHASES = [['hold', 1, 1], ['way out', 2, 3], ['way back', 4, 5, true], ['hold', 6, 6, true]];
  const FP_WORLDS = [
    { id: '1583', short: 'Mountain lake', sub: '4 online models', title: 'Mountain lake',
      path: 'Move left, pull out & pan left, then retrace', mode: 'quad',
      keys: retrace('A + S + Left', 'Right + W + D'), phases: FP_PHASES, revisitFrom: 3 },
    { id: '0731', short: 'Snowy street', sub: '4 online models', title: 'Snowy street',
      path: 'Pan right, then retrace', mode: 'quad',
      keys: retrace('Right', 'Left'), phases: FP_PHASES, revisitFrom: 3 },
    { id: '1122', short: 'Living room', sub: '4 online models', title: 'Living room',
      path: 'Pan left, then retrace', mode: 'quad',
      keys: retrace('Left', 'Right'), phases: FP_PHASES, revisitFrom: 3 },
    { id: '1407', short: 'Office', sub: '4 online models', title: 'Office',
      path: 'Pan right, then retrace', mode: 'quad',
      keys: retrace('Right', 'Left'), phases: FP_PHASES, revisitFrom: 3 },
    { id: 'space360', short: 'Space station 360°', sub: '16 s full turn', title: 'Orbital space station',
      path: 'Full 360° turn back to start', mode: 'pair',
      keys: ['hold', ...Array(6).fill('Right'), 'hold'], phases: [['hold', 1, 1], ['full 360° turn', 2, 7], ['hold', 8, 8, true]], revisitFrom: 7 },
  ];

  const fpTabs = $('#fpTabs');
  const fpVideo = $('#fpVideo');
  const fpFrame = $('#fpFrame');
  const fpPlayer = makePlayer(fpVideo, fpFrame, $('#fpPlay'), $('#fpKeys'));
  fpTabs.innerHTML = FP_WORLDS.map((w) => `
    <button type="button" class="world-tab" role="tab" aria-selected="false" data-id="${w.id}">
      <img src="assets/img/thumb/fp_${w.id}.jpg" alt="" width="256" height="141" loading="lazy">
      <span class="wt-title">${w.short}</span><span class="wt-sub">${w.sub}</span>
    </button>`).join('');

  let fpCurrent = FP_WORLDS[0];
  function selectFp(id, keepTime) {
    const w = FP_WORLDS.find((x) => x.id === id) || FP_WORLDS[0];
    fpCurrent = w;
    $$('.world-tab', fpTabs).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.id === w.id)));
    const isPair = w.mode === 'pair';
    const o = orient();
    fpFrame.classList.toggle('quad', !isPair);
    fpFrame.classList.toggle('pair', isPair);

    let src, poster, vertical = false;
    if (isPair) {
      src = `assets/video/fp_space360_${o}.mp4`;
      poster = `assets/video/fp_space360_${o}.jpg`;
      vertical = o === 'v';
      $('#fpNote').textContent = '16-second 360° turn from the same prompt, seed, and keys; top-right inset on return shows frame 0.';
    } else {
      src = `assets/video/fp_${w.id}.mp4`;
      poster = `assets/video/fp_${w.id}.jpg`;
      $('#fpNote').textContent = 'Matched starting view and camera path; top-right inset on return shows frame 0.';
    }
    const t = fpPlayer.load(src, poster, vertical);
    if (keepTime) fpVideo.addEventListener('loadedmetadata', () => { fpVideo.currentTime = t; }, { once: true });

    const segs = w.keys.map((k, i) => ({ html: keycaps(k), title: k, revisit: i >= w.revisitFrom }));
    fpPlayer.setSegments(segs, phaseRow(w.keys.length, w.phases));
    $('#fpTitle').textContent = w.title;
    $('#fpPath').textContent = w.path;
  }
  $$('.world-tab', fpTabs).forEach((b) => b.addEventListener('click', () => selectFp(b.dataset.id)));
  selectFp(fpCurrent.id);

  narrow.addEventListener('change', () => {
    selectWorld(tpCurrent.id, true);
    selectCopy(copyCurrent, true);
    if (fpCurrent.mode === 'pair') selectFp(fpCurrent.id, true);
  });

  /* ---------------- 8. BibTeX Copy ---------------- */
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
