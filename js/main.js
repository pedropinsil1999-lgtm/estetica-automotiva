/* ==========================================================================
   main.js: conteúdo vindo do config.js + movimento (GSAP, ScrollTrigger,
   SplitText, Lenis). Um easing global (power3.out), 0.6 a 1.1s, stagger .06 a .1.
   Só transform, opacity e clip-path são animados (exceção: altura dos acordeões).
   ========================================================================== */
(function () {
  'use strict';

  var S = window.SITE;
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return (v && v[k]) || ''; }); };
  var waUrl = function (msg) { return 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(msg); };
  var byId = {};
  S.services.forEach(function (s) { byId[s.id] = s; });

  /* ------------------------------------------------------------ conteúdo */
  function get(path) { return path.split('.').reduce(function (o, k) { return o && o[k]; }, S); }

  function img(base, alt, sizes, lazy) {
    return '<img src="' + base + '.webp" srcset="' + base + '-800.webp 800w, ' + base + '.webp 1600w" sizes="' + sizes +
      '" width="1600" height="1000" alt="' + alt + '"' + (lazy ? ' loading="lazy" decoding="async"' : '') + '>';
  }

  function hydrate() {
    $$('[data-cfg]').forEach(function (el) { el.textContent = get(el.dataset.cfg) || ''; });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    document.title = S.brand.name + ' | ' + S.brand.tagline + ', ' + S.city;
    var set = function (sel, val) { var m = $(sel); if (m) m.setAttribute('content', val); };
    set('meta[property="og:site_name"]', S.brand.name);
    set('meta[property="og:title"]', S.brand.name + ' | Onde o verniz volta a ter profundidade');

    var addr = $('[data-address]');
    if (addr) addr.innerHTML = S.address.join('<br>');
    var hours = $('[data-hours]');
    if (hours) hours.innerHTML = S.hours.map(function (h) { return '<div><dt>' + h[0] + '</dt><dd>' + h[1] + '</dd></div>'; }).join('');
    var ig = $('[data-ig]');
    if (ig) { ig.href = 'https://instagram.com/' + S.instagram; ig.textContent = '@' + S.instagram; }
    var route = $('[data-route]');
    if (route) route.href = S.mapsUrl;

    $$('[data-wa]').forEach(function (a) {
      var key = a.dataset.waMsg || 'agendar';
      a.href = waUrl(fmt(S.messages[key] || S.messages.agendar, { brand: S.brand.name }));
    });
  }

  function svcLink(s) {
    return waUrl(fmt(S.messages.service, { brand: S.brand.name, service: s.name }));
  }

  function renderServices() {
    var desk = $('[data-svc-desk]');
    var mob = $('[data-svc-mob]');
    desk.innerHTML = S.services.map(function (s, i) {
      return '<li class="row" data-i="' + i + '">' +
        '<span class="row__n mono">' + pad(i + 1) + '</span>' +
        '<h3 class="row__t display">' + s.name + '</h3>' +
        '<div class="row__aside"><p class="row__d">' + s.line + '</p>' +
        '<a class="row__cta" href="' + svcLink(s) + '" target="_blank" rel="noopener" aria-label="Pedir orçamento deste serviço: ' + s.name + '">Pedir orçamento deste serviço</a></div>' +
        '</li>';
    }).join('');

    mob.innerHTML = S.services.map(function (s, i) {
      return '<li class="acc"><h3><button class="acc__head" type="button" aria-expanded="false" aria-controls="acc-' + i + '" id="acch-' + i + '">' +
        '<span class="acc__n mono">' + pad(i + 1) + '</span><span class="acc__t display">' + s.name + '</span>' +
        '<svg class="ico ico--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></h3>' +
        '<div class="acc__panel" id="acc-' + i + '" role="region" aria-labelledby="acch-' + i + '" hidden><div class="acc__inner">' +
        '<figure class="photo"><div class="photo__in">' + img(s.image, s.alt, '100vw', true) + '</div></figure>' +
        '<p>' + s.detail + '</p>' +
        '<a class="btn btn--sm acc__cta" href="' + svcLink(s) + '" target="_blank" rel="noopener" aria-label="Pedir orçamento deste serviço: ' + s.name + '">Pedir orçamento deste serviço</a>' +
        '</div></div></li>';
    }).join('');

    $('.hover-img').innerHTML = S.services.map(function (s) {
      return img(s.image, '', '340px', true).replace('alt=""', 'alt="" aria-hidden="true"');
    }).join('');

    var track = $('[data-marquee]');
    var group = S.services.map(function (s) { return '<span class="marquee__item">' + s.name + '</span>'; }).join('');
    track.innerHTML = group + group;
  }

  function renderCase() {
    var opts = $('[data-case-opts]');
    opts.innerHTML = S.cases.map(function (c, i) {
      return '<label class="opt"><input type="radio" name="goal" value="' + c.id + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="opt__n mono">' + pad(i + 1) + '</span><span class="opt__t">' + c.label + '</span></label>';
    }).join('');
  }

  /* -------------------------------------------------------- acordeões */
  var refreshSoon = (function () {
    var t;
    return function () { clearTimeout(t); t = setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 60); };
  })();

  function toggle(btn, panel, open) {
    var willOpen = typeof open === 'boolean' ? open : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(willOpen));
    if (!window.gsap || reduce) {
      panel.hidden = !willOpen;
      if (window.gsap && willOpen) gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .3 });
      refreshSoon();
      return;
    }
    gsap.killTweensOf(panel);
    if (willOpen) {
      panel.hidden = false;
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: .8, onComplete: function () { gsap.set(panel, { clearProps: 'height' }); refreshSoon(); } });
    } else {
      gsap.to(panel, { height: 0, duration: .6, onComplete: function () { panel.hidden = true; gsap.set(panel, { clearProps: 'height' }); refreshSoon(); } });
    }
  }

  function initAccordions() {
    $$('.qa').forEach(function (qa) {
      var btn = $('button', qa), panel = $('.qa__p', qa);
      panel.hidden = true;
      btn.addEventListener('click', function () { toggle(btn, panel); });
    });
    var accs = $$('.acc');
    accs.forEach(function (acc) {
      var btn = $('.acc__head', acc), panel = $('.acc__panel', acc);
      btn.addEventListener('click', function () {
        var opening = btn.getAttribute('aria-expanded') !== 'true';
        if (opening) accs.forEach(function (o) {
          var ob = $('.acc__head', o);
          if (o !== acc && ob.getAttribute('aria-expanded') === 'true') toggle(ob, $('.acc__panel', o), false);
        });
        toggle(btn, panel);
      });
    });
  }

  /* ---------------------------------------------- antes e depois (slider) */
  function initBA() {
    var ba = $('[data-ba]');
    var stage = $('.ba__stage', ba), before = $('.ba__before', ba), handle = $('.ba__handle', ba);
    var pct = 50, w = stage.clientWidth, dragging = false, touched = false;

    function render() {
      before.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
      handle.style.transform = 'translateX(' + (pct / 100 * w) + 'px)';
      var r = Math.round(pct);
      handle.setAttribute('aria-valuenow', r);
      handle.setAttribute('aria-valuetext', 'Antes ' + r + ' por cento, depois ' + (100 - r) + ' por cento');
    }
    function setPct(p) { pct = clamp(p, 0, 100); render(); }
    function fromEvent(e) { var r = stage.getBoundingClientRect(); setPct((e.clientX - r.left) / r.width * 100); }

    new ResizeObserver(function () { w = stage.clientWidth; render(); }).observe(stage);

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; touched = true;
      stage.setPointerCapture(e.pointerId);
      fromEvent(e);
      handle.focus({ preventScroll: true });
    });
    stage.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { stage.addEventListener(t, function () { dragging = false; }); });

    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2, k = e.key, used = true;
      if (k === 'ArrowLeft' || k === 'ArrowDown') setPct(pct - step);
      else if (k === 'ArrowRight' || k === 'ArrowUp') setPct(pct + step);
      else if (k === 'PageDown') setPct(pct - 10);
      else if (k === 'PageUp') setPct(pct + 10);
      else if (k === 'Home') setPct(0);
      else if (k === 'End') setPct(100);
      else used = false;
      if (used) { e.preventDefault(); touched = true; }
    });

    render();

    // Dica de uso: uma varrida suave quando entra na tela (se a pessoa ainda não mexeu).
    if (window.gsap && !reduce && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: ba, start: 'top 70%', once: true,
        onEnter: function () {
          var o = { p: 50 };
          var tl = gsap.timeline({ delay: .9, onUpdate: function () { if (!touched) setPct(o.p); else tl.kill(); } });
          tl.to(o, { p: 24, duration: 1.1 }).to(o, { p: 72, duration: 1.1 }, '+=.15').to(o, { p: 50, duration: .9 }, '+=.1');
        }
      });
    }
  }

  /* --------------------------------------------------- "Qual é o seu caso?" */
  function initCase() {
    var out = $('[data-case-out]');
    var kicker = $('.case__kicker', out), svcEl = $('.case__svc', out), why = $('.case__why', out);
    var cta = $('[data-case-cta]', out), photo = $('.case__img', out), im = $('img', photo);
    var split = null, tl = null;

    function fill(c) {
      var s = byId[c.service];
      svcEl.textContent = s.name;
      why.innerHTML = c.why.map(function (l) { return '<span>' + l + '</span>'; }).join(' ');
      im.src = s.image + '.webp';
      im.srcset = s.image + '-800.webp 800w, ' + s.image + '.webp 1600w';
      im.sizes = '(min-width: 900px) 50vw, 100vw';
      im.alt = s.alt;
      cta.href = waUrl(fmt(c.message, { brand: S.brand.name }));
    }

    function choose(id, animate) {
      var c = S.cases.filter(function (x) { return x.id === id; })[0];
      if (tl) tl.kill();
      if (split) { split.revert(); split = null; }
      if (!animate || !window.gsap) { fill(c); return; }
      var items = [kicker, why, cta];
      if (reduce) {
        tl = gsap.timeline().to(out, { opacity: 0, duration: .15 }).add(function () { fill(c); }).to(out, { opacity: 1, duration: .3 });
        return;
      }
      tl = gsap.timeline();
      tl.to(items.concat(svcEl), { opacity: 0, y: -10, duration: .3, stagger: .04 })
        .to(photo, { clipPath: 'inset(0% 0% 100% 0%)', duration: .5 }, 0)
        .add(function () {
          fill(c);
          gsap.set(photo, { clipPath: 'inset(100% 0% 0% 0%)' });
          gsap.set(svcEl, { opacity: 1, y: 0 });
          if (window.SplitText) {
            split = SplitText.create(svcEl, { type: 'lines', mask: 'lines' });
            split.masks.forEach(function (m) { m.style.paddingBlock = '.12em'; m.style.marginBlock = '-.12em'; });
            gsap.from(split.lines, { yPercent: 115, duration: 1, stagger: .09 });
          } else {
            gsap.from(svcEl, { y: 16, opacity: 0, duration: .8 });
          }
          gsap.fromTo(items, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .8, stagger: .08, delay: .1 });
          gsap.to(photo, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 });
          gsap.fromTo(im, { scale: 1.15 }, { scale: 1, duration: 1.4 });
        });
    }

    $$('input[name="goal"]').forEach(function (r) {
      r.addEventListener('change', function () { choose(r.value, true); });
    });
    choose(S.cases[0].id, false);
  }

  /* ------------------------------------------------------------ movimento */
  // O trabalho é dividido em tarefas pequenas, com "yield" entre elas, para não bloquear
  // a thread principal logo depois do carregamento (TBT).
  var scheduleRefresh = function () {};
  var yieldMain = function () {
    return (window.scheduler && scheduler.yield) ? scheduler.yield() : new Promise(function (r) { setTimeout(r, 0); });
  };

  function motion() {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    gsap.defaults({ ease: 'power3.out', duration: .9 });

    var lenis = null;
    var mm = null;

    function fixMasks(self) {
      self.masks.forEach(function (m) { m.style.paddingBlock = '.12em'; m.style.marginBlock = '-.12em'; });
    }

    /* Imagens: clip-path inset + scale 1.15 para 1 */
    function reveal(el) {
      if (reduce) { gsap.to(el, { opacity: 1, duration: .5, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); return; }
      var st = { trigger: el, start: 'top 88%', once: true };
      gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, scrollTrigger: st });
      gsap.from($$('img', el), { scale: 1.15, duration: 1.4, scrollTrigger: st });
    }

    /* Títulos: SplitText por linha com máscara. Cada título é dividido em uma tarefa ociosa própria
       (ou antes, se chegar perto da tela), para o layout estabilizar cedo sem bloquear a thread. */
    var splitDone = new Set();
    function splitTitle(el) {
      if (splitDone.has(el)) return;
      splitDone.add(el);
      if (reduce || !window.SplitText) {
        el.classList.add('is-split');
        gsap.from(el, { opacity: 0, duration: .5, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        return;
      }
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          fixMasks(self);
          el.classList.add('is-split');
          return gsap.from(self.lines, { yPercent: 115, duration: 1.05, stagger: .09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        }
      });
    }
    function splitAllWhenIdle(heads) {
      var queue = heads.slice();
      var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 30); };
      (function pump() {
        var el = queue.shift();
        if (!el) { scheduleRefresh(150); return; }
        splitTitle(el);
        idle(pump, { timeout: 1200 });
      })();
    }

    /* 1. Scroll: Lenis integrado ao ScrollTrigger, âncoras, progresso, header, botão flutuante */
    function setupScroll() {
      if (!reduce && window.Lenis) {
        lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
      }

      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href');
          if (id.length < 2) return;
          var t = $(id);
          if (!t) return;
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(id === '#inicio' ? 0 : t, {
              duration: 1.4,
              onComplete: function () { // o layout pode ter mudado no caminho (títulos, fontes): corrige o pouso
                var d = id === '#inicio' ? -window.scrollY : t.getBoundingClientRect().top;
                if (Math.abs(d) > 3) lenis.scrollTo(window.scrollY + d, { immediate: true, force: true });
              }
            });
          }
          else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
          history.replaceState(null, '', id);
        });
      });

      gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

      // Direção calculada pelo delta real de scroll (self.direction oscila após um refresh).
      var hdr = $('.hdr'), lastY = 0;
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: function (self) {
          if (ScrollTrigger.isRefreshing) return; // durante o refresh o scroll é zerado temporariamente
          var y = self.scroll(), d = y - lastY;
          if (y < 80) hdr.classList.remove('is-hidden');
          else if (Math.abs(d) > 4) {
            if (d < 0) hdr.classList.remove('is-hidden');
            else if (y > 160) hdr.classList.add('is-hidden');
          }
          if (Math.abs(d) > 4 || y < 80) lastY = y;
        }
      });
      hdr.addEventListener('focusin', function () { hdr.classList.remove('is-hidden'); });

      // Botão flutuante (mobile): depois do hero; some perto do CTA final e sempre que um CTA já está na tela.
      var fab = $('.fab'), pastHero = false, inCta = false, ctaSeen = new Set();
      var syncFab = function () { fab.classList.toggle('is-on', pastHero && !inCta && ctaSeen.size === 0); };
      if ('IntersectionObserver' in window) {
        var cio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) ctaSeen.add(en.target); else ctaSeen.delete(en.target); });
          syncFab();
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.6 });
        $$('.hero__cta .btn, .acc__cta, [data-case-cta], .cta .btn--lg').forEach(function (b) { cio.observe(b); });
      }
      ScrollTrigger.create({ trigger: '.hero', start: 'bottom 40%', onEnter: function () { pastHero = true; syncFab(); }, onLeaveBack: function () { pastHero = false; syncFab(); } });
      ScrollTrigger.create({ trigger: '#contato', start: 'top 75%', end: '+=100000', onToggle: function (st) { inCta = st.isActive; syncFab(); } });
    }

    /* 2. Texto, imagens e fades de entrada */
    function setupReveals() {
      var heads = $$('[data-split]');
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); splitTitle(en.target); } });
        }, { rootMargin: '120% 0px' });
        heads.forEach(function (h) { io.observe(h); });
        setTimeout(function () { splitAllWhenIdle(heads); }, 400);
      } else {
        heads.forEach(splitTitle);
      }

      var fades = $$('[data-fade]');
      ScrollTrigger.batch(fades, {
        start: 'top 90%', once: true,
        onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: reduce ? .4 : .9, stagger: reduce ? 0 : .08 }); }
      });

      $$('.step__img').forEach(function (f) { f.setAttribute('data-reveal', ''); });
      $$('.ba').forEach(reveal);
    }

    /* 3. Marquee (pausa no hover e só gira quando está na tela) */
    function setupMarquee() {
      if (reduce) return;
      var mq = $('.marquee'), track = $('[data-marquee]');
      var mtw = gsap.to(track, { xPercent: -50, duration: 90, ease: 'none', repeat: -1, paused: true });
      ScrollTrigger.create({
        trigger: mq, start: 'top bottom', end: 'bottom top',
        onToggle: function (st) { track.style.willChange = st.isActive ? 'transform' : 'auto'; st.isActive ? mtw.play() : mtw.pause(); }
      });
      mq.addEventListener('pointerenter', function () { gsap.to(mtw, { timeScale: 0, duration: .8, overwrite: true }); });
      mq.addEventListener('pointerleave', function () { gsap.to(mtw, { timeScale: 1, duration: .8, overwrite: true }); });
    }

    /* 4. Cursor personalizado e botões magnéticos (só ponteiro fino) */
    function setupPointer() {
      if (!finePointer) return;
      var cur = $('.cursor'), lbl = $('span', cur);
      var cd = reduce ? .12 : .35;
      var cx = gsap.quickTo(cur, 'x', { duration: cd }), cy = gsap.quickTo(cur, 'y', { duration: cd });
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        cur.classList.add('is-on'); cx(e.clientX); cy(e.clientY);
      }, { passive: true });
      document.documentElement.addEventListener('mouseleave', function () { cur.classList.remove('is-on'); });
      document.addEventListener('pointerover', function (e) {
        var v = e.target.closest && e.target.closest('[data-cursor]');
        if (v) { lbl.textContent = v.dataset.cursor; cur.classList.add('is-view'); cur.classList.remove('is-link'); return; }
        cur.classList.remove('is-view');
        cur.classList.toggle('is-link', !!(e.target.closest && e.target.closest('a, button, label, [role="slider"]')));
      });

      if (reduce) return;
      $$('.btn--primary').forEach(function (b) {
        var bx = gsap.quickTo(b, 'x', { duration: .6 }), by = gsap.quickTo(b, 'y', { duration: .6 });
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          bx(clamp((e.clientX - r.left - r.width / 2) * .28, -10, 10));
          by(clamp((e.clientY - r.top - r.height / 2) * .28, -10, 10));
        });
        b.addEventListener('pointerleave', function () { bx(0); by(0); });
      });
    }

    /* 5. Serviços (desktop): imagem que segue o cursor com atraso suave */
    function setupHoverImage() {
      mm.add('(min-width: 900px) and (hover: hover)', function () {
        var fi = $('.hover-img'), imgs = $$('img', fi), list = $('[data-svc-desk]'), rows = $$('.row', list);
        var fx = gsap.quickTo(fi, 'x', { duration: .8 }), fy = gsap.quickTo(fi, 'y', { duration: .8 });
        var shown = false;

        function move(x, y) {
          var w = fi.offsetWidth, h = fi.offsetHeight;
          var nx = Math.min(x + 40, innerWidth - w - 16), ny = clamp(y - h / 2, 16, innerHeight - h - 16);
          if (!shown) gsap.set(fi, { x: nx, y: ny });
          fx(nx); fy(ny);
        }
        function show(i) {
          imgs.forEach(function (m, k) { m.classList.toggle('is-on', k === i); });
          if (shown) return;
          shown = true;
          gsap.fromTo(fi, { autoAlpha: 0, scale: .92, clipPath: 'inset(10% 10% 10% 10%)' }, { autoAlpha: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: .7, overwrite: true });
        }
        function hide() {
          shown = false;
          gsap.to(fi, { autoAlpha: 0, scale: .96, duration: .5, overwrite: true });
        }
        var onMove = function (e) { move(e.clientX, e.clientY); };
        list.addEventListener('pointermove', onMove);
        list.addEventListener('pointerleave', hide);
        var offs = rows.map(function (r, i) {
          var enter = function (e) {
            if (e.type === 'pointerenter') move(e.clientX, e.clientY);
            else { var b = r.getBoundingClientRect(); move(innerWidth * .62, b.top + b.height / 2); }
            show(i);
          };
          r.addEventListener('pointerenter', enter);
          r.addEventListener('focusin', enter);
          r.addEventListener('focusout', hide);
          return function () { r.removeEventListener('pointerenter', enter); r.removeEventListener('focusin', enter); r.removeEventListener('focusout', hide); };
        });
        return function () {
          list.removeEventListener('pointermove', onMove);
          list.removeEventListener('pointerleave', hide);
          offs.forEach(function (f) { f(); });
          gsap.set(fi, { clearProps: 'all' });
        };
      });
    }

    /* 6. Processo: pin no desktop; lista vertical no mobile e em reduced motion */
    function setupProcess() {
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
        root.classList.add('pin-on');
        var steps = $$('.step'), bar = $('.proc__bar i'), labels = $$('.proc__rail li');
        steps.forEach(function (st, i) {
          gsap.set(st, { autoAlpha: i === 0 ? 1 : 0 });
          gsap.set($('.step__img', st), { clipPath: 'inset(0% 0% 0% 0%)' });
        });
        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.proc', start: 'top top', end: '+=340%', pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: function (self) {
              var idx = Math.min(3, Math.floor(self.progress * 4 + .02));
              labels.forEach(function (l, k) { l.classList.toggle('is-on', k <= idx); });
            }
          }
        });
        tl.fromTo(bar, { scaleX: .25 }, { scaleX: 1, duration: 4 }, 0);
        steps.forEach(function (st, i) {
          var fig = $('.step__img', st), inner = $('.photo__in', st), txt = $$('.step__txt > *', st);
          tl.fromTo(inner, { yPercent: 5 }, { yPercent: -5, duration: 4 }, 0);
          if (i === 0) return;
          var prev = steps[i - 1], pfig = $('.step__img', prev), ptxt = $$('.step__txt > *', prev);
          var t = i - .12;
          tl.to(ptxt, { autoAlpha: 0, y: -22, duration: .22, stagger: .03, ease: 'power3.out' }, t)
            .to(pfig, { clipPath: 'inset(0% 0% 100% 0%)', duration: .3, ease: 'power3.out' }, t)
            .set(prev, { autoAlpha: 0 }, t + .4)
            .set(st, { autoAlpha: 1 }, t)
            .fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .42, ease: 'power3.out' }, t + .08)
            .fromTo(txt, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .32, stagger: .05, ease: 'power3.out' }, t + .14);
        });
        return function () { root.classList.remove('pin-on'); };
      });

      mm.add('(max-width: 899.98px), (prefers-reduced-motion: reduce)', function () {
        $$('.step').forEach(function (st) {
          reveal($('.step__img', st));
          gsap.from($$('.step__txt > *', st), { opacity: 0, y: reduce ? 0 : 16, duration: reduce ? .4 : .9, stagger: reduce ? 0 : .08, scrollTrigger: { trigger: st, start: 'top 80%', once: true } });
        });
      });
    }

    /* 7. Parallax leve (±6%) só no desktop */
    function setupParallax() {
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
        gsap.fromTo('.hero__media', { yPercent: 0, scale: 1.08 }, { yPercent: 6, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.fromTo('.case__img .photo__in', { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.case__img', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    var steps = [
      setupScroll, setupReveals, setupMarquee, setupPointer,
      function () { mm = gsap.matchMedia(); setupHoverImage(); },
      setupProcess, setupParallax, initHero
    ];
    return steps.reduce(function (p, fn) { return p.then(function () { fn(); return yieldMain(); }); }, Promise.resolve());
  }

  /* ------------------------------------------------------------------ hero */
  // A entrada do hero é CSS puro (já roda no primeiro paint). Aqui ficam o vídeo e o reflexo único.
  function initHero() {
    var video = $('.hero__video');
    var saveData = navigator.connection && navigator.connection.saveData;
    if (video && (reduce || saveData)) { video.pause(); video.removeAttribute('autoplay'); }
    if (reduce) return;

    var sweep = function () {
      setTimeout(function () {
        gsap.fromTo('.shine', { xPercent: -130, opacity: 1 }, { xPercent: 260, duration: 1.9, onComplete: function () { gsap.set('.shine', { opacity: 0 }); } });
      }, 700);
    };
    if (document.readyState === 'complete') sweep(); else window.addEventListener('load', sweep, { once: true });
  }

  /* ------------------------------------------------------------------ boot */
  hydrate();
  renderServices();
  renderCase();

  if (!window.gsap || !window.ScrollTrigger) {
    // Sem as bibliotecas (CDN fora do ar): página estática, tudo visível e funcional.
    root.classList.remove('js');
    initAccordions();
    initBA();
    initCase();
    return;
  }

  window.__ready = true;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  initAccordions();
  initBA();
  initCase();

  // ScrollTrigger.refresh depois de fontes e imagens, e sempre que a altura do documento mudar
  // (fontes que entram tarde, acordeões, quebra de linha diferente). Um único refresh com debounce.
  var lastH = 0, rt;
  var doRefresh = function () { ScrollTrigger.refresh(); lastH = document.documentElement.scrollHeight; };
  scheduleRefresh = function (ms) { clearTimeout(rt); rt = setTimeout(doRefresh, ms); };

  motion().then(function () {
    scheduleRefresh(150);
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(function () { scheduleRefresh(150); });
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { scheduleRefresh(150); });
    }
    window.addEventListener('load', function () { scheduleRefresh(200); });
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        if (Math.abs(document.documentElement.scrollHeight - lastH) > 24) scheduleRefresh(250);
      }).observe(document.body);
    }
  });
})();
