/* ==========================================================
   Bello Império · movimento e conteúdo
   Sem dependências além do Lenis (scroll suave) e do scroll-video.js.
   ========================================================== */
(() => {
  'use strict';
  const C = window.BELLO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  let vw = innerWidth, vh = innerHeight, sy = scrollY;

  /* ---------------- dados da loja ---------------- */
  const waURL = (msg) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg || C.mensagem || '')}`;
  $$('[data-wa]').forEach((a) => { a.href = waURL(); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-ig]').forEach((a) => { a.href = `https://www.instagram.com/${C.instagram}/`; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-wa-text]').forEach((a) => { if (C.whatsappTexto) a.textContent = C.whatsappTexto; });
  $$('[data-addr]').forEach((e) => { if (C.endereco) e.textContent = C.endereco; });
  $$('[data-hours]').forEach((e) => { if (C.horario) e.textContent = C.horario; });
  $$('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });

  /* ==========================================================
     DESENHOS DOS PLACEHOLDERS (elevações técnicas em latão)
     ========================================================== */
  const S = 'var(--stroke, #d6b47e)';
  const L = (x1, y1, x2, y2, o = .8) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-opacity="${o}"/>`;
  const R = (x, y, w, h, o = .8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-opacity="${o}"/>`;
  const doors = (x, y, w, h, n, knob = 'v') => {
    let s = R(x, y, w, h);
    const dw = w / n;
    for (let i = 1; i < n; i++) s += L(x + dw * i, y, x + dw * i, y + h, .55);
    for (let i = 0; i < n; i++) {
      const cx = x + dw * i + (i % 2 ? 6 : dw - 6);
      s += knob === 'v' ? L(cx, y + h * .4, cx, y + h * .6, .9) : L(x + dw * i + dw * .35, y + 6, x + dw * i + dw * .65, y + 6, .9);
    }
    return s;
  };
  const drawers = (x, y, w, h, n) => {
    let s = R(x, y, w, h); const dh = h / n;
    for (let i = 1; i < n; i++) s += L(x, y + dh * i, x + w, y + dh * i, .55);
    for (let i = 0; i < n; i++) s += L(x + w * .38, y + dh * i + 7, x + w * .62, y + dh * i + 7, .9);
    return s;
  };
  const slats = (x, y, w, h, gap) => { let s = R(x, y, w, h, .5); for (let i = x + gap; i < x + w; i += gap) s += L(i, y, i, y + h, .45); return s; };
  const dim = (x1, x2, y, label) =>
    `<g class="dim">${L(x1, y, x2, y, .45)}${L(x1, y - 5, x1, y + 5, .45)}${L(x2, y - 5, x2, y + 5, .45)}` +
    `<text x="${(x1 + x2) / 2}" y="${y - 7}" text-anchor="middle" fill="${S}" fill-opacity=".6" stroke="none" font-size="9" letter-spacing="2" font-family="Hanken, sans-serif">${label}</text></g>`;
  const floor = `${L(-600, 330, 1000, 330, .6)}`;
  const glow = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#ffd9a0" stroke-width="10" stroke-opacity=".18" style="filter:blur(6px)"/>${L(x1, y, x2, y, .9)}`;
  const pendant = (x, y) => `${L(x, -200, x, y, .5)}<path d="M${x - 14} ${y + 16} Q${x} ${y - 6} ${x + 14} ${y + 16} Z" stroke-opacity=".85"/><circle cx="${x}" cy="${y + 24}" r="22" fill="#ffd9a0" fill-opacity=".08" stroke="none"/>`;

  const ART = {
    kitchen: () => dim(40, 380, 26, '3.40 M') + doors(40, 60, 200, 86, 4) + glow(44, 236, 150) +
      `<path d="M262 60 L338 60 L330 120 L270 120 Z" stroke-opacity=".75"/>` + L(276, 120, 276, 146, .5) + L(324, 120, 324, 146, .5) +
      L(350, 80, 380, 80, .7) + L(350, 118, 380, 118, .7) + L(350, 156, 380, 156, .7) +
      R(30, 196, 360, 7, .9) + doors(40, 203, 120, 117, 2) + drawers(160, 203, 80, 117, 3) + doors(240, 203, 140, 117, 2) +
      `<rect x="282" y="186" width="60" height="10" rx="2" stroke-opacity=".6"/>` + `<path d="M300 186 v-22 h16" stroke-opacity=".7"/>` + floor,
    closet: () => dim(50, 350, 30, '3.00 M') + R(50, 50, 300, 280) + L(150, 50, 150, 330, .7) + L(250, 50, 250, 330, .7) +
      L(56, 86, 144, 86, .9) + [66, 80, 94, 108, 122, 134].map((x) => `<path d="M${x} 86 l-9 14 h18 z M${x} 100 v66" stroke-opacity=".55"/>`).join('') +
      [100, 140, 180].map((y) => L(150, y, 250, y, .6)).join('') + drawers(150, 240, 100, 90, 3) + glow(154, 246, 56) +
      L(256, 86, 344, 86, .9) + [268, 284, 300, 316, 332].map((x) => `<path d="M${x} 86 l-8 12 h16 z M${x} 98 v130" stroke-opacity=".5"/>`).join('') +
      [260, 285, 310].map((y) => L(254, y + 10, 346, y, .55)).join('') + drawers(50, 250, 100, 80, 2) + floor,
    bedroom: () => dim(60, 340, 34, '2.80 M') + slats(60, 90, 280, 150, 12) + pendant(30, 170) + pendant(370, 170) +
      `<rect x="82" y="220" width="236" height="64" rx="4" stroke-opacity=".85"/>` + `<rect x="90" y="206" width="220" height="22" rx="8" stroke-opacity=".6"/>` +
      `<ellipse cx="140" cy="204" rx="38" ry="12" stroke-opacity=".7"/><ellipse cx="260" cy="204" rx="38" ry="12" stroke-opacity=".7"/>` +
      L(82, 284, 82, 330, .6) + L(318, 284, 318, 330, .6) + drawers(10, 232, 56, 40, 1) + drawers(334, 232, 56, 40, 1) + floor,
    living: () => dim(40, 380, 26, '3.40 M') + slats(40, 50, 150, 280, 9) + glow(190, 380, 56) +
      R(214, 110, 156, 90, .9) + `<rect x="220" y="116" width="144" height="78" fill="#ffd9a0" fill-opacity=".05" stroke-opacity=".35"/>` +
      drawers(206, 242, 174, 36, 1) + L(206, 278, 206, 242, .5) + L(293, 242, 293, 278, .55) +
      L(214, 82, 370, 82, .55) + `<path d="M240 82 v-14 h8 v14 M256 82 v-20 h6 v20 M330 82 l6 -18 l6 18" stroke-opacity=".5"/>` + floor,
    office: () => dim(40, 360, 30, '3.20 M') + R(40, 50, 320, 120) + L(40, 110, 360, 110, .6) + [120, 200, 280].map((x) => L(x, 50, x, 170, .6)).join('') +
      [54, 60, 66, 72, 78].map((x) => L(x, 108, x, 80 + (x % 4) * 3, .55)).join('') + [214, 220, 226].map((x) => L(x, 168, x, 140, .55)).join('') +
      `<circle cx="320" cy="90" r="12" stroke-opacity=".5"/>` + glow(44, 356, 176) +
      R(36, 222, 328, 8, .9) + L(46, 230, 46, 330, .7) + drawers(280, 230, 80, 100, 3) +
      `<path d="M150 222 v-46 l-14 -10" stroke-opacity=".7"/><path d="M136 166 l-16 8" stroke-opacity=".7"/>` +
      `<path d="M190 330 l10 -30 h40 l10 30 M220 300 v-30 M196 270 h48 v-50 h-48 z" stroke-opacity=".55"/>` + floor,
    bath: () => dim(100, 300, 30, '2.00 M') + `<path d="M140 210 V120 A60 60 0 0 1 260 120 V210 Z" stroke-opacity=".85"/>` +
      `<path d="M150 204 V122 A50 50 0 0 1 250 122 V204 Z" stroke="#ffd9a0" stroke-opacity=".35" stroke-width="6" style="filter:blur(4px)"/>` +
      R(90, 236, 220, 8, .9) + drawers(100, 244, 200, 64, 2) + `<ellipse cx="200" cy="234" rx="40" ry="5" stroke-opacity=".7"/>` +
      `<path d="M200 229 v-12 h12" stroke-opacity=".8"/>` + L(100, 308, 100, 330, .5) + L(300, 308, 300, 330, .5) + floor,
    gourmet: () => dim(30, 370, 28, '3.40 M') + pendant(110, 120) + pendant(200, 120) + pendant(290, 120) +
      R(30, 196, 340, 8, .9) + doors(40, 204, 160, 116, 2) + drawers(200, 204, 80, 116, 3) + R(280, 204, 90, 116, .8) +
      [0, 1, 2, 3].map((i) => L(280, 214 + i * 28, 370, 242 + i * 28, .35) + L(370, 214 + i * 28, 280, 242 + i * 28, .35)).join('') +
      L(40, 70, 160, 70, .6) + L(40, 104, 160, 104, .6) + floor,
    detail: () => R(60, 40, 280, 300, .5) + [40, 140, 240].map((y) => `<rect x="70" y="${y + 6}" width="260" height="88" rx="1" stroke-opacity=".85"/>` + L(120, y + 16, 280, y + 16, .95) + L(120, y + 20, 280, y + 20, .35)).join('') +
      dim(70, 330, 26, '60 CM') + `<g class="dim">${L(352, 46, 352, 134, .45)}<text x="362" y="94" fill="${S}" fill-opacity=".6" stroke="none" font-size="9" letter-spacing="2" font-family="Hanken, sans-serif">18</text></g>`,
  };
  const drawArt = (el) => {
    const k = el.dataset.art; if (!ART[k] || el.querySelector('svg, img')) return;
    el.insertAdjacentHTML('afterbegin',
      `<svg class="ph__art" viewBox="0 0 400 360" preserveAspectRatio="xMidYMid meet" fill="none" stroke="${S}" stroke-width="1.1" stroke-linecap="round" aria-hidden="true" style="overflow:visible">${ART[k]()}</svg>`);
  };

  /* ==========================================================
     PROJETOS: grade
     ========================================================== */
  const grid = $('[data-grid]');
  const projetos = C.projetos || [];
  const catName = { cozinha: 'Cozinha', closet: 'Closet', dormitorio: 'Dormitório', sala: 'Sala', office: 'Office' };
  grid.innerHTML = projetos.map((p, i) => `
    <article class="card ${p.tamanho || ''}" data-cat="${p.cat}" data-i="${i}" tabindex="0" role="button" aria-label="Abrir projeto ${p.titulo}">
      <div class="card__media"><div class="ph" data-art="${p.art}" data-label="Foto · ${catName[p.cat] || ''}">${p.fotos && p.fotos[0] ? `<img src="${p.fotos[0]}" alt="${p.titulo}" loading="lazy">` : ''}</div></div>
      <span class="card__idx">${String(i + 1).padStart(2, '0')}</span>
      <div class="card__info"><div><h3>${p.titulo}</h3><p>${p.tipo} · ${p.area}</p></div><span class="card__go" aria-hidden="true">→</span></div>
    </article>`).join('');
  const nTodos = $('[data-n]'); if (nTodos) nTodos.textContent = projetos.length;

  /* ---------------- ambientes ---------------- */
  const track = $('[data-track]');
  const amb = C.ambientes || [];
  track.innerHTML = amb.map((a, i) => `
    <article class="room">
      <div class="ph" data-art="${a.art}"></div>
      <div class="room__body"><span class="room__n">${String(i + 1).padStart(2, '0')} / ${String(amb.length).padStart(2, '0')}</span><h3>${a.nome}</h3><p>${a.txt}</p></div>
    </article>`).join('') + `
    <article class="room room--end"><h3>O seu ambiente não está na lista?</h3><p>Se cabe numa planta, cabe num projeto. Conte para a gente.</p><a class="btn btn--dark" href="${waURL()}" target="_blank" rel="noopener"><span>Conversar</span><i class="arrow"></i></a></article>`;

  $$('.ph[data-art]').forEach(drawArt);

  /* ==========================================================
     TEXTO: palavras dividas (títulos e manifesto)
     ========================================================== */
  $$('.split').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = t; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  const manifesto = $('[data-words]');
  let mWords = [];
  if (manifesto) {
    const accent = /^(cada|canto|da|casa,|uma|vida|inteira\.)$/i;
    const words = manifesto.textContent.trim().split(/\s+/);
    // destaque: "cada canto da casa" e "uma vida inteira."
    const marks = new Set();
    words.forEach((w, i) => {
      if (w === 'cada' && words[i + 1] === 'canto') [0, 1, 2, 3].forEach((k) => marks.add(i + k));
      if (w === 'uma' && words[i + 1] === 'vida') [0, 1, 2].forEach((k) => marks.add(i + k));
    });
    manifesto.innerHTML = words.map((w, i) => `<span class="mw${marks.has(i) && accent.test(w) ? ' accent' : ''}">${w}</span>`).join(' ');
    mWords = $$('.mw', manifesto);
  }

  /* ==========================================================
     HERO: ripado que abre como uma persiana de marcenaria
     ========================================================== */
  const louver = $('.louver');
  const nSlats = vw < 600 ? 9 : 12;
  const woods = [['#7a5536', '#5c3c24', '#6e4a2f'], ['#835c3a', '#62412a', '#734d31'], ['#71502f', '#563820', '#694629']];
  louver.innerHTML = Array.from({ length: nSlats }, (_, i) => {
    const w = woods[i % 3];
    return `<i style="--w1:${w[0]};--w2:${w[1]};--w3:${w[2]}"></i>`;
  }).join('');
  const slatEls = $$('i', louver);
  const slatA = slatEls.map(() => 0);
  let louverOpenAt = Infinity;
  let mx = .5, my = .5, smx = .5, smy = .5;
  const arch = $('[data-tilt]');
  const hero = $('.hero');
  const heroCopy = $('.hero__copy');
  const heroVis = $('.hero__visual');

  /* ==========================================================
     SCROLL SUAVE (Lenis)
     ========================================================== */
  let lenis = null;
  function lenisStop() { lenis && lenis.stop(); }
  function lenisStart() { lenis && lenis.start(); }
  if (!REDUCED && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  }
  /* ==========================================================
     PRELOADER
     ========================================================== */
  const loader = $('.loader');
  const startIntro = () => {
    document.body.classList.add('is-intro');
    louverOpenAt = performance.now() + 650;
  };
  if (REDUCED || !loader) {
    loader && loader.classList.add('is-done');
    startIntro(); louverOpenAt = 0;
  } else {
    const slatsBox = $('.loader__slats', loader);
    slatsBox.innerHTML = Array.from({ length: vw < 600 ? 5 : 8 }, (_, i) => `<i style="transition-delay:${i * 55}ms"></i>`).join('');
    const counter = $('[data-count]', loader);
    const quick = sessionStorage.getItem('bi-seen');
    const dur = quick ? 500 : 1500;
    const t0 = performance.now();
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let fontsOk = false; fontsReady.then(() => { fontsOk = true; });
    lenisStop();
    const step = (t) => {
      const k = clamp((t - t0) / dur);
      counter.textContent = Math.round(ease(k) * 100);
      if (k < 1 || (!fontsOk && t - t0 < 3500)) return requestAnimationFrame(step);
      loader.classList.add('is-out');
      sessionStorage.setItem('bi-seen', '1');
      setTimeout(startIntro, 380);
      setTimeout(() => { loader.classList.add('is-done'); lenisStart(); }, 1500);
    };
    requestAnimationFrame(step);
  }

  // âncoras
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(t, { offset: id === '#topo' ? 0 : -10, duration: 1.6 });
    else t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  }));

  /* ==========================================================
     MENU (celular)
     ========================================================== */
  const burger = $('.burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
    lenisStart();
  }
  burger.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) return closeMenu();
    menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true'); lenisStop();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ==========================================================
     REVEALS
     ========================================================== */
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in'); io.unobserve(en.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: .01 });
  $$('.reveal, .split, .card').forEach((el, i) => {
    if (el.classList.contains('card')) el.style.transitionDelay = `${(i % 3) * 90}ms`;
    io.observe(el);
  });

  // link ativo na navegação
  const navLinks = $$('.nav__links a');
  const secIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => secIO.observe(s));

  /* ==========================================================
     PROJETOS: filtro com FLIP + vidro deslizante
     ========================================================== */
  const chips = $$('.chip');
  const glider = $('.chip-glider');
  const cards = $$('.card');
  const moveGlider = () => {
    const on = $('.chip.is-on'); if (!on || !glider) return;
    glider.style.width = on.offsetWidth + 'px';
    glider.style.transform = `translateX(${on.offsetLeft - 6}px)`;
    glider.style.left = '6px';
  };
  let filtering = false;
  const applyFilter = (f) => {
    if (filtering) return; filtering = true;
    const show = (c) => f === 'todos' || c.dataset.cat === f;
    const leaving = cards.filter((c) => !c.classList.contains('is-hidden') && !show(c));
    leaving.forEach((c) => c.classList.add('out'));
    setTimeout(() => {
      const first = new Map(cards.filter((c) => !c.classList.contains('is-hidden')).map((c) => [c, c.getBoundingClientRect()]));
      cards.forEach((c) => { c.classList.toggle('is-hidden', !show(c)); c.classList.remove('out', 'flip'); });
      cards.filter(show).forEach((c) => {
        c.classList.add('in');
        const a = first.get(c), b = c.getBoundingClientRect();
        if (a) c.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
        else { c.style.opacity = '0'; c.style.transform = 'translateY(30px) scale(.96)'; }
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cards.filter(show).forEach((c, i) => {
          c.classList.add('flip'); c.style.transitionDelay = `${i * 30}ms`;
          c.style.transform = ''; c.style.opacity = '';
        });
        setTimeout(() => { cards.forEach((c) => { c.classList.remove('flip'); c.style.transitionDelay = ''; }); filtering = false; }, 900);
      }));
    }, leaving.length ? 340 : 0);
  };
  chips.forEach((ch) => ch.addEventListener('click', () => {
    if (ch.classList.contains('is-on')) return;
    chips.forEach((c) => { c.classList.toggle('is-on', c === ch); c.setAttribute('aria-selected', c === ch); });
    moveGlider(); applyFilter(ch.dataset.filter);
  }));
  moveGlider();
  document.fonts && document.fonts.ready.then(moveGlider);

  /* ---------------- lightbox ---------------- */
  const lb = $('.lb');
  let lbIndex = 0;
  const visibleCards = () => cards.filter((c) => !c.classList.contains('is-hidden'));
  const openLB = (i) => {
    lbIndex = i; const p = projetos[i];
    $('[data-lb-cat]', lb).textContent = `${p.tipo} · ${p.area}`;
    $('[data-lb-title]', lb).textContent = p.titulo;
    $('[data-lb-desc]', lb).textContent = p.desc;
    $('[data-lb-specs]', lb).innerHTML = [['Ambiente', p.area], ['Tipo', p.tipo], ['Materiais', p.materiais]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const fotos = p.fotos && p.fotos.length ? p.fotos : null;
    const n = fotos ? fotos.length : 5;
    const arts = [p.art, 'detail', p.art, 'detail', p.art];
    $('[data-lb-gallery]', lb).innerHTML = Array.from({ length: n }, (_, k) =>
      fotos ? `<div class="ph"><img src="${fotos[k]}" alt="${p.titulo}, foto ${k + 1}"></div>`
            : `<div class="ph" data-art="${arts[k % 5]}" data-label="Foto ${k + 1}"></div>`).join('');
    $$('[data-lb-gallery] .ph[data-art]', lb).forEach(drawArt);
    $('[data-lb-wa]', lb).href = waURL(`Olá! Vi o projeto "${p.titulo}" no site da Bello Império e quero algo parecido.`);
    if (!lb.open) { lb.showModal(); lenisStop(); }
    $('.lb__gallery', lb).scrollTop = 0; $('.lb__info', lb).scrollTop = 0;
  };
  const closeLB = () => { lb.close(); };
  lb.addEventListener('close', () => { lenisStart(); const c = cards[lbIndex]; c && c.focus({ preventScroll: true }); });
  $('.lb__close', lb).addEventListener('click', closeLB);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  const stepLB = (d) => { const v = visibleCards(); const pos = v.findIndex((c) => +c.dataset.i === lbIndex); const nx = v[(pos + d + v.length) % v.length]; openLB(+nx.dataset.i); };
  $('[data-lb-prev]', lb).addEventListener('click', () => stepLB(-1));
  $('[data-lb-next]', lb).addEventListener('click', () => stepLB(1));
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') stepLB(1); if (e.key === 'ArrowLeft') stepLB(-1); });
  cards.forEach((c) => {
    c.addEventListener('click', () => openLB(+c.dataset.i));
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(+c.dataset.i); } });
  });

  /* ==========================================================
     ACABAMENTOS
     ========================================================== */
  const panel = $('[data-panel]');
  const swBox = $('[data-swatches]');
  const acab = C.acabamentos || [];
  $('.finish__slats', panel).innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  swBox.innerHTML = acab.map((a, i) => `<button class="sw" role="radio" aria-checked="${i === 0}" aria-label="${a.nome}" tabindex="${i === 0 ? 0 : -1}" style="--a:${a.a};--b:${a.b};--c:${a.c}"></button>`).join('');
  const sws = $$('.sw', swBox);
  const setSw = (i, focus) => {
    const a = acab[i]; if (!a) return;
    panel.style.setProperty('--sw-a', a.a); panel.style.setProperty('--sw-b', a.b); panel.style.setProperty('--sw-c', a.c);
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    sws.forEach((s, k) => { s.setAttribute('aria-checked', k === i); s.tabIndex = k === i ? 0 : -1; });
    $('[data-sw-name]').textContent = a.nome; $('[data-sw-desc]').textContent = a.desc;
    if (focus) sws[i].focus();
  };
  sws.forEach((s, i) => {
    s.addEventListener('click', () => setSw(i));
    if (FINE) s.addEventListener('mouseenter', () => setSw(i));
    s.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setSw((i + 1) % sws.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setSw((i - 1 + sws.length) % sws.length, true); }
    });
  });
  setSw(0);
  panel.classList.remove('swap');

  /* ==========================================================
     TOUR (scroll-video): o arco vira tela cheia
     ========================================================== */
  const tour = $('#tour');
  const chapterEl = $('[data-chapter]');
  tour.addEventListener('sv:progress', (e) => {
    const p = e.detail.smooth;
    const k = ease(clamp(p / .15));
    const portrait = vw < vh;
    const side = portrait ? 9 : Math.max(26, 50 - (vh * .36) / vw * 100); // largura inicial do arco
    tour.style.setProperty('--it', `${(1 - k) * 13}vh`);
    tour.style.setProperty('--ib', `${(1 - k) * 13}vh`);
    tour.style.setProperty('--is', `${(1 - k) * side}vw`);
    tour.style.setProperty('--rr', `${Math.pow(1 - k, 1.6) * 900}px`);
    tour.style.setProperty('--zs', (1.18 - .18 * k).toFixed(4));
    tour.style.setProperty('--hud', clamp((p - .17) / .04) * clamp((.99 - p) / .03));
    const ch = p < .17 ? 0 : p < .45 ? 1 : p < .705 ? 2 : 3;
    chapterEl.textContent = String(ch).padStart(2, '0');
  });

  /* ==========================================================
     CURSOR + BOTÕES MAGNÉTICOS
     ========================================================== */
  const cursor = $('.cursor');
  let cx = -100, cy = -100, tx = -100, ty = -100;
  if (FINE && !REDUCED) {
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY; cursor.classList.add('is-on');
      mx = e.clientX / vw; my = e.clientY / vh;
      const t = e.target;
      const view = t.closest && t.closest('.card');
      const link = !view && t.closest && t.closest('a, button, [role="button"], .sw');
      cursor.classList.toggle('is-view', !!view);
      cursor.classList.toggle('is-link', !!link);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = `translate(${dx * .22}px, ${dy * .32}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ==========================================================
     MEDIDAS + LAÇO PRINCIPAL
     ========================================================== */
  const nav = $('[data-nav]');
  const rooms = $('.rooms');
  const roomsBar = $('.rooms__bar');
  const processList = $('.process__list');
  const waFloat = $('.wa-float');
  const contato = $('#contato');
  const parallax = $$('[data-parallax]');
  let roomsTop = 0, roomsDist = 0, roomsOn = false, heroH = 1, lastY = 0;

  const offsetTop = (el) => { let t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; };
  const measure = () => {
    vw = innerWidth; vh = innerHeight;
    heroH = hero.offsetHeight;
    roomsOn = vw > 900 && !REDUCED;
    if (roomsOn) {
      roomsDist = Math.max(0, track.scrollWidth - vw);
      rooms.style.setProperty('--rooms-h', `${roomsDist + vh * 1.15}px`);
    } else { rooms.style.removeProperty('--rooms-h'); track.style.transform = ''; }
    roomsTop = offsetTop(rooms);
    moveGlider();
  };
  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);

  let navHidden = false;
  const frame = (t) => {
    if (lenis) lenis.raf(t);
    sy = scrollY;

    // nav
    nav.classList.toggle('is-scrolled', sy > 40);
    const dy = sy - lastY;
    if (Math.abs(dy) > 4) {
      const hide = dy > 0 && sy > vh * .8 && !menu.classList.contains('is-open');
      if (hide !== navHidden) { navHidden = hide; nav.classList.toggle('is-hidden', hide); }
    }
    lastY = sy;

    // hero: persiana + inclinação + saída
    const hp = clamp(sy / heroH);
    smx = lerp(smx, mx, .06); smy = lerp(smy, my, .06);
    if (hp < 1) {
      const now = performance.now();
      const mid = (nSlats - 1) / 2;
      slatEls.forEach((s, i) => {
        const open = now > louverOpenAt + i * 70;
        const target = open ? 78 * (1 - hp * 1.25) + (smx - .5) * 18 + (i - mid) * .9 : 0;
        slatA[i] = lerp(slatA[i], clamp(target, -4, 86), REDUCED ? 1 : .07);
        s.style.setProperty('--a', slatA[i].toFixed(2) + 'deg');
      });
      if (FINE && !REDUCED) arch.style.transform = `rotateY(${(smx - .5) * 7}deg) rotateX(${-(smy - .5) * 5}deg)`;
      if (!REDUCED) {
        heroCopy.style.transform = `translateY(${-hp * 90}px)`;
        heroCopy.style.opacity = 1 - hp * .9;
        heroVis.style.transform = `translateY(${hp * 70}px) scale(${1 - hp * .06})`;
      }
    }

    // parallax
    if (!REDUCED) parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${c * parseFloat(el.dataset.parallax)}px, 0)`;
    });

    // manifesto palavra por palavra
    if (mWords.length) {
      const r = manifesto.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const k = REDUCED ? 1 : clamp((vh * .82 - r.top) / (r.height + vh * .3));
        const n = Math.round(k * mWords.length);
        mWords.forEach((w, i) => w.classList.toggle('on', i < n));
      }
    }

    // ambientes: horizontal
    if (roomsOn) {
      const k = clamp((sy - roomsTop) / Math.max(1, rooms.offsetHeight - vh));
      track.style.transform = `translate3d(${-k * roomsDist}px,0,0)`;
      roomsBar.style.setProperty('--rp', k.toFixed(4));
    }

    // linha do processo
    const pr = processList.getBoundingClientRect();
    if (pr.top < vh && pr.bottom > 0) processList.style.setProperty('--lp', clamp((vh * .6 - pr.top) / pr.height).toFixed(4));

    // WhatsApp flutuante: aparece depois do hero, some no contato
    const cr = contato.getBoundingClientRect();
    waFloat.classList.toggle('is-on', sy > heroH * .7 && cr.top > vh * .6);

    // cursor
    if (FINE) { cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2); cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; }

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
