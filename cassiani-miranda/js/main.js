(() => {
  const S = window.SITE || {};
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const zap = String(S.whatsapp || '').replace(/\D/g, '');
  const insta = S.instagram;

  /* ---------- contato: WhatsApp se houver número, senão Direct ---------- */
  const HELLO = 'Oi, Cassiani! Vim pelo site e quero agendar um horário.';
  const link = (msg) => zap ? `https://wa.me/${zap}?text=${encodeURIComponent(msg)}` : `https://ig.me/m/${insta}`;

  const toast = $('#toast');
  let toastTimer;
  const say = (t) => {
    toast.textContent = t;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 6000);
  };
  // O Direct não aceita texto pronto: copiamos a mensagem para a pessoa colar.
  const copy = (msg) => {
    if (zap || !navigator.clipboard) return;
    navigator.clipboard.writeText(msg).then(() => say('Mensagem copiada. É só colar na conversa.'), () => {});
  };

  $$('[data-contato]').forEach((a) => {
    const item = a.closest('.item');
    const msg = item ? `Oi, Cassiani! Vim pelo site e quero saber mais sobre ${item.dataset.nome}.` : HELLO;
    a.href = link(msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => copy(msg));
  });
  $$('[data-insta]').forEach((a) => { a.href = `https://www.instagram.com/${insta}/`; });

  /* ---------- dados opcionais do config ---------- */
  if (S.foto) {
    const img = new Image();
    img.src = S.foto;
    img.alt = 'Cassiani Miranda';
    img.loading = 'lazy';
    $('#foto').replaceChildren(img);
  }
  if (S.formacao) { $('#formacao').textContent = S.formacao; $('#formacao').hidden = false; }
  if (S.endereco || S.cidade) {
    const p = $('#ft-local');
    p.append([S.endereco, S.cidade].filter(Boolean).join(', '));
    if (S.mapa) {
      const a = document.createElement('a');
      a.href = S.mapa; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Como chegar';
      p.append(document.createElement('br'), a);
    }
    p.hidden = false;
  }
  if (S.horarios?.length) {
    const dl = $('#ft-horas');
    S.horarios.forEach(([d, h]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = d; dd.textContent = h; dl.append(dt, dd);
    });
    dl.hidden = false;
  }
  if (S.depoimentos?.length) {
    S.depoimentos.forEach(({ texto, nome }) => {
      const q = document.createElement('blockquote'), c = document.createElement('cite');
      q.textContent = texto; c.textContent = nome; q.append(c);
      $('.quotes-list').append(q);
    });
    $('#depoimentos').hidden = false;
  }

  /* ---------- espelho ---------- */
  const mirror = $('.mirror'), stage = $('.stage'), face = $('.face');
  const top = $('#top'), dock = $('#dock'), final = $('.final');
  const darks = $$('.talk, .about, .foot');
  let lastY = scrollY, ticking = false;

  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, vw = innerWidth;
    const run = mirror.offsetHeight - vh;
    let q = 0;
    if (!calm) {
      const t = clamp(y / run);
      const a = clamp(t / .55);
      const p = a * a * (3 - 2 * a) * a;           // sai devagar, para o gesto ser percebido
      q = clamp((t - .42) / .3);
      const cover = Math.max(vw / face.offsetWidth, vh / face.offsetHeight) * 1.25;
      stage.style.setProperty('--p', p.toFixed(4));
      stage.style.setProperty('--q', q.toFixed(4));
      stage.style.setProperty('--s', (1 + (Math.max(cover, 1) - 1) * p).toFixed(4));
      stage.classList.toggle('reading', q > .3);
      $('.intro').style.visibility = p > .2 ? 'hidden' : '';
    }
    const inHero = y < mirror.offsetHeight - 60;
    const dark = (inHero && stage.style.getPropertyValue('--p') > .12) || darks.some((d) => {
      const r = d.getBoundingClientRect();
      return r.top < 40 && r.bottom > 40;
    });
    top.classList.toggle('on-dark', dark);
    top.classList.toggle('solid', !inHero && !dark);
    if (Math.abs(y - lastY) > 6) {
      top.classList.toggle('away', y > lastY && y > vh * (calm ? .6 : .08));
      lastY = y;
    }
    dock.classList.toggle('light', darks.some((d) => {
      const r = d.getBoundingClientRect();
      return r.top < vh - 40 && r.bottom > vh - 40;
    }));
    dock.classList.toggle('show', y > mirror.offsetHeight - vh * .5 && final.getBoundingClientRect().top > vh * .55);
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();

  // o espelho acompanha o cursor de leve
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, on = false;
    const glide = () => {
      x += (tx - x) * .07; y += (ty - y) * .07;
      stage.style.setProperty('--mx', x.toFixed(2) + 'px');
      stage.style.setProperty('--my', y.toFixed(2) + 'px');
      on = Math.abs(tx - x) + Math.abs(ty - y) > .1;
      if (on) requestAnimationFrame(glide);
    };
    stage.addEventListener('pointermove', (e) => {
      tx = (e.clientX / innerWidth - .5) * 56;
      ty = (e.clientY / innerHeight - .5) * 28;
      if (!on) { on = true; requestAnimationFrame(glide); }
    });
  }

  /* ---------- tratamentos ---------- */
  const items = $$('.item'), pic = $('#treat-img'), oval = $('.treat-photo .oval');
  let shown = 'limpeza', swap;
  const show = (name) => {
    if (name === shown) return;
    shown = name;
    clearTimeout(swap);
    oval.classList.remove('back');
    oval.classList.add('turn');
    const src = `assets/img/${name}`;
    const pre = new Image();
    pre.src = `${src}-1100.webp`;
    swap = setTimeout(async () => {
      await pre.decode().catch(() => {});
      if (shown !== name) return;
      pic.srcset = `${src}-600.webp 600w, ${src}-1100.webp 1100w`;
      pic.src = `${src}-600.webp`;
      oval.classList.add('back');
      oval.classList.remove('turn');
    }, calm ? 0 : 320);
  };
  items.forEach((item) => {
    const b = $('button', item);
    b.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach((o) => {
        const is = o === item && open;
        o.classList.toggle('is-open', is);
        $('button', o).setAttribute('aria-expanded', is);
      });
      if (open) show(item.dataset.img);
    });
  });

  /* ---------- complete a frase ---------- */
  const QUEIXAS = {
    'do rosto': ['a oleosidade', 'os cravos e poros', 'as manchas', 'as marcas de acne', 'a pele sem viço', 'o ressecamento', 'algo que conto aí'],
    'do corpo': ['o inchaço', 'a tensão no corpo', 'a celulite', 'a gordura localizada', 'a flacidez', 'algo que conto aí'],
    'do rosto e do corpo': ['o cansaço', 'a pele sem viço', 'o inchaço', 'tudo um pouco', 'algo que conto aí'],
  };
  const area = $('#f-area'), queixa = $('#f-queixa'), hora = $('#f-hora');
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0';
  const fit = () => {                                // navegadores sem field-sizing
    if (CSS.supports('field-sizing', 'content')) return;
    $('.frase').append(probe);
    [area, queixa, hora].forEach((s) => {
      probe.style.font = getComputedStyle(s).font;
      probe.textContent = s.value;
      s.style.width = `calc(${Math.ceil(probe.offsetWidth)}px + .8em)`;
    });
    probe.remove();
  };
  const fill = () => {
    queixa.replaceChildren(...QUEIXAS[area.value].map((t) => new Option(t)));
    fit();
  };
  area.addEventListener('change', fill);
  [queixa, hora].forEach((s) => s.addEventListener('change', fit));
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
  fill();

  $('#f-send').textContent = zap ? 'Enviar pelo WhatsApp' : 'Copiar e abrir o Instagram';
  $('#f-hint').textContent = zap
    ? 'O WhatsApp abre com a mensagem pronta. Você confere antes de enviar.'
    : 'A mensagem fica copiada. Na conversa, é só colar e enviar.';
  $('#frase').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = `Oi, Cassiani! Quero cuidar ${area.value}. O que mais me incomoda é ${queixa.value}. Prefiro horário ${hora.value}.`;
    copy(msg);
    open(link(msg), '_blank', 'noopener');
  });
})();
