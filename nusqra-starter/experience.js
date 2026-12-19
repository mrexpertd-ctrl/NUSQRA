// NUSQRA experience layer: slide transitions, 3D cards, a 3D Gulf globe and scroll polish.
// No dependencies. It never touches React state or text: it only adds data-attributes,
// CSS variables and one decorative canvas, so removing the import restores the old look.

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// [selector, variant]. First match wins. Variants are styled in experience.css.
const TARGETS = [
  ['.saudi-public > main > *', 'page'],
  ['.saudi-benefits > div', 'flip'],
  ['.saudi-service', 'flip'],
  ['.saudi-banner', 'rise'],
  ['.saudi-network-copy > *', 'slide'],
  ['.entry-how-grid article', 'flip'],
  ['.entry-why-grid > *', 'rise'],
  ['.entry-faq-list details', 'slide'],
  ['.saudi-footer', 'rise'],
  ['.section', 'page'],
];

const isRtl = (el) => (el.closest('[dir]')?.getAttribute('dir') || document.documentElement.dir) === 'rtl';

function startExperience() {
  if (typeof window === 'undefined' || window.__nqExperience) return;
  window.__nqExperience = true;
  const reduce = reduceMotion();
  const root = document.documentElement;
  if (!reduce) root.classList.add('nq-motion');

  /* ---------- reveal on scroll ---------- */
  const seen = new WeakSet();
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          io.unobserve(el);
          el.setAttribute('data-nq-in', '1');
          setTimeout(() => el.getAttribute('data-nq-in') && el.setAttribute('data-nq-in', 'done'), 1400);
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })
    : null;

  function tag(node) {
    if (reduce || !node || node.nodeType !== 1) return;
    for (const [selector, variant] of TARGETS) {
      const list = node.matches(selector) ? [node] : [];
      list.push(...node.querySelectorAll(selector));
      for (const el of list) {
        if (seen.has(el) || el.hasAttribute('data-nq')) continue;
        seen.add(el);
        const siblings = el.parentElement ? [...el.parentElement.children] : [el];
        el.style.setProperty('--nq-i', String(Math.min(siblings.indexOf(el), 8)));
        el.style.setProperty('--nq-sx', isRtl(el) ? '-1' : '1');
        el.setAttribute('data-nq', variant);
        if (io) io.observe(el);
        else el.setAttribute('data-nq-in', 'done');
      }
    }
  }

  /* ---------- 3D Gulf globe ---------- */
  const CITIES = [ // lat, lon
    [24.71, 46.68], [21.49, 39.19], [25.2, 55.27], [25.29, 51.53],
    [29.38, 47.99], [23.59, 58.41], [26.23, 50.59], [24.47, 54.37],
  ];
  const ARCS = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 5], [3, 6], [0, 7], [4, 6], [1, 7]];
  const toVec = (lat, lon) => {
    const phi = (lat * Math.PI) / 180, lam = (lon * Math.PI) / 180;
    return [Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)];
  };
  const DOTS = (() => { // fibonacci sphere
    const n = 520, out = [], g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
      out.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    return out;
  })();
  const CITY_VEC = CITIES.map(([a, b]) => toVec(a, b));
  const arcPoints = (a, b, steps = 28) => {
    const pts = [];
    const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const omega = Math.acos(dot) || 0.0001, s = Math.sin(omega);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, k1 = Math.sin((1 - t) * omega) / s, k2 = Math.sin(t * omega) / s;
      const lift = 1 + Math.sin(Math.PI * t) * 0.22 * (omega / 0.6);
      pts.push([(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift]);
    }
    return pts;
  };
  const ARC_PTS = ARCS.map(([i, j]) => arcPoints(CITY_VEC[i], CITY_VEC[j]));

  const NAMES = [['Riyadh', 'الرياض'], ['Jeddah', 'جدة'], ['Dubai', 'دبي'], ['Doha', 'الدوحة'],
    ['Kuwait City', 'الكويت'], ['Muscat', 'مسقط'], ['Manama', 'المنامة'], ['Abu Dhabi', 'أبوظبي']];
  const LABELLED = new Set([0, 1, 2, 4, 5]);
  // graticule: latitude rings every 20 degrees and meridians every 30
  const RINGS = [];
  for (let lat = -60; lat <= 60; lat += 20) {
    const ring = []; for (let lon = 0; lon <= 360; lon += 6) ring.push(toVec(lat, lon)); RINGS.push(ring);
  }
  for (let lon = 0; lon < 360; lon += 30) {
    const mer = []; for (let lat = -90; lat <= 90; lat += 6) mer.push(toVec(lat, lon)); RINGS.push(mer);
  }

  function mountGlobe(stage) {
    if (reduce || stage.querySelector('.nq-globe')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'nq-globe';
    canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, visible = true, raf = 0;
    const start = performance.now();
    let drag = 0, dragging = false, lastX = 0; // drag the globe with finger or mouse

    const resize = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    };
    const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    ro?.observe(stage); resize();
    const vis = 'IntersectionObserver' in window
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); })
      : null;
    vis?.observe(stage);

    stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; stage.setPointerCapture?.(e.pointerId); });
    stage.addEventListener('pointermove', (e) => { if (dragging) { drag += (e.clientX - lastX) * 0.008; lastX = e.clientX; } });
    const end = () => { dragging = false; };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);

    function frame(now) {
      raf = 0;
      if (!stage.isConnected) { ro?.disconnect(); vis?.disconnect(); return; }
      if (!visible || document.hidden) return;
      const t = (now - start) / 1000;
      const ar = isRtl(stage);
      if (!dragging) drag *= 0.96; // glide back to face the Gulf
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.max(w, h) * 1.15;
      const cx = w * 0.5, cy = h * 0.5;
      const yaw = (48 * Math.PI) / 180 + Math.sin(t * 0.35) * 0.13 + drag;
      const pitch = 0.43 + Math.sin(t * 0.27) * 0.025;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const project = (v) => {
        const x1 = v[0] * cyw - v[2] * syw, z1 = v[0] * syw + v[2] * cyw;
        const y2 = v[1] * cp - z1 * sp, z2 = v[1] * sp + z1 * cp;
        const persp = 1 / (1 - z2 * 0.16);
        return [cx + x1 * R * persp, cy - y2 * R * persp, z2];
      };
      // atmosphere and body
      const glow = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.25);
      glow.addColorStop(0, 'rgba(227,196,122,0.22)'); glow.addColorStop(1, 'rgba(227,196,122,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, 7); ctx.fill();
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, 'rgba(41,97,77,0.92)'); body.addColorStop(1, 'rgba(7,40,29,0.96)');
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      // graticule (front half only)
      ctx.lineWidth = 0.7;
      for (const ring of RINGS) {
        ctx.beginPath(); let pen = false;
        for (const v of ring) {
          const q = project(v);
          if (q[2] < 0) { pen = false; continue; }
          if (!pen) { ctx.moveTo(q[0], q[1]); pen = true; } else ctx.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = 'rgba(227,196,122,0.13)'; ctx.stroke();
      }
      // dots
      for (const d of DOTS) {
        const [x, y, z] = project(d);
        if (z < 0) continue;
        ctx.fillStyle = `rgba(240,225,185,${(0.12 + z * 0.4).toFixed(3)})`;
        ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
      }
      ctx.strokeStyle = 'rgba(227,196,122,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      // arcs with travelling light
      ARC_PTS.forEach((pts, k) => {
        const p = pts.map(project);
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(227,196,122,0.6)';
        ctx.beginPath(); let pen = false;
        for (const q of p) {
          if (q[2] < 0) { pen = false; continue; }
          if (!pen) { ctx.moveTo(q[0], q[1]); pen = true; } else ctx.lineTo(q[0], q[1]);
        }
        ctx.stroke();
        const head = ((t * 0.3 + k * 0.17) % 1) * (p.length - 1);
        const q = p[Math.floor(head)];
        if (q && q[2] > 0) {
          ctx.fillStyle = '#fff3cf'; ctx.shadowColor = 'rgba(255,230,160,0.95)'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(q[0], q[1], 2.6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        }
      });
      // cities with labels
      ctx.textBaseline = 'middle';
      CITY_VEC.forEach((v, k) => {
        const [x, y, z] = project(v);
        if (z < 0.05) return;
        const pulse = (Math.sin(t * 2 + k) + 1) / 2;
        ctx.strokeStyle = `rgba(255,230,160,${(0.55 - pulse * 0.45).toFixed(3)})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, 5 + pulse * 11, 0, 7); ctx.stroke();
        ctx.fillStyle = k === 0 ? '#f2c75c' : '#fff3cf';
        ctx.beginPath(); ctx.arc(x, y, k === 0 ? 5.4 : 3.8, 0, 7); ctx.fill();
        if (!LABELLED.has(k)) return;
        const name = NAMES[k][ar ? 1 : 0];
        ctx.font = `${k === 0 ? 700 : 600} ${k === 0 ? 14 : 12}px Tajawal, "IBM Plex Sans Arabic", system-ui, sans-serif`;
        ctx.fillStyle = `rgba(255,248,230,${Math.min(1, 0.35 + z).toFixed(2)})`;
        ctx.textAlign = 'start';
        ctx.direction = ar ? 'rtl' : 'ltr';
        const off = 11;
        ctx.textAlign = 'left';
        const wid = ctx.measureText(name).width;
        // label to the side with more room, away from the globe edge
        const left = k === 1 || (k !== 2 && x - cx > w * 0.3);
        ctx.fillText(name, left ? x - off - wid : x + off, y - 1);
      });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf && visible) raf = requestAnimationFrame(frame); });
  }

  /* ---------- scan existing and future DOM ---------- */
  function scan(node) {
    tag(node);
    if (node.nodeType !== 1) return;
    const stages = node.matches('.saudi-network-stage') ? [node] : node.querySelectorAll('.saudi-network-stage');
    stages.forEach(mountGlobe);
  }
  const mo = new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach(scan);
  });
  const boot = () => {
    scan(document.body);
    mo.observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot, { once: true });

  // safety net: never leave content hidden if something goes wrong
  setTimeout(() => document.querySelectorAll('[data-nq]:not([data-nq-in])').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 1.2) el.setAttribute('data-nq-in', '1');
  }), 3000);

  if (reduce) return;

  /* ---------- scroll progress + header shadow ---------- */
  const bar = document.createElement('div');
  bar.className = 'nq-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--nq-p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : '0');
      bar.style.transformOrigin = isRtl(document.querySelector('.saudi-public') || document.body) ? '100% 50%' : '0 50%';
      root.classList.toggle('nq-scrolled', window.scrollY > 8);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- pointer tilt and glow (mouse and pen only) ---------- */
  const TILT = '.saudi-service, .entry-how-grid article';
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest?.(TILT);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--nq-ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
    el.style.setProperty('--nq-rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
    el.style.setProperty('--nq-mx', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--nq-my', (py * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest?.(TILT);
    if (el && !el.contains(e.relatedTarget)) {
      el.style.setProperty('--nq-rx', '0deg');
      el.style.setProperty('--nq-ry', '0deg');
    }
  }, { passive: true });
}

startExperience();
export default startExperience;
