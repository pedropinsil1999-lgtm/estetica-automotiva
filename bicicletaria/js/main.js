/* Pé de Vela. Sem bibliotecas: cada peça é uma foto com posição em milímetros,
   e a cena inteira é uma interpolação entre três poses (montada, desmontada, em foco). */
{
const L = window.LOJA, P = window.PECAS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion: reduce)"), celular = matchMedia("(max-width: 820px), (max-width: 1100px) and (orientation: portrait)");
const prende = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mistura = (a, b, t) => a + (b - a) * t, suave = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const reais = n => "R$ " + n.toLocaleString("pt-BR");
const zap = msg => `https://wa.me/${L.whatsapp}?text=${encodeURIComponent(msg)}`;

/* ------------------------------------------------------------ textos da loja */
$$("[data-loja]").forEach(e => e.textContent = L[e.dataset.loja]);
$$("[data-zap]").forEach(e => { e.href = zap(L.mensagem); e.target = "_blank"; e.rel = "noopener"; });
$$("[data-mapa]").forEach(e => { e.href = L.mapa; e.target = "_blank"; e.rel = "noopener"; });
$$("[data-insta]").forEach(e => { e.href = L.instagram; e.target = "_blank"; e.rel = "noopener"; });

$("#lista").innerHTML = L.sintomas.map((s, i) => `<li><button type="button" aria-expanded="false" aria-controls="r${i}">${s.fala}</button>
  <div class="resp" id="r${i}"><div><p>${s.causa}</p><div class="conta"><b>${s.servico}<span>${s.prazo}</span></b><span class="preco"><small>a partir de</small>${reais(s.preco)}</span></div>
  <a class="btn" target="_blank" rel="noopener" href="${zap(`Oi! Minha bike está com este problema: "${s.fala}". Vi no site o serviço ${s.servico}. Podem me ajudar?`)}">Resolver isso</a></div></div></li>`).join("");

const R = L.revisoes;
$("#planos").innerHTML = `<table><thead><tr><th><span hidden>Item</span></th>${R.nomes.map((n, i) => `<th scope="col"><b>${n}</b><span class="preco">${reais(R.precos[i])}</span><i>${R.prazos[i]}</i></th>`).join("")}</tr></thead><tbody>
  ${R.itens.map(([t, q]) => `<tr><th scope="row">${t}</th>${R.nomes.map((_, i) => i >= 3 - q ? '<td><span class="tem" role="img" aria-label="Incluso"></span></td>' : '<td><span class="nao" role="img" aria-label="Não incluso"></span></td>').join("")}</tr>`).join("")}
  </tbody><tfoot><tr><th></th>${R.nomes.map(n => `<td><a class="btn" target="_blank" rel="noopener" href="${zap(`Oi! Quero agendar a revisão ${n.toLowerCase()} da minha bike.`)}">Agendar</a></td>`).join("")}</tr></tfoot></table>`;

/* horário, com aviso de aberto ou fechado no fuso da loja */
const dias = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"], H = L.horarios, grupos = [];
[1, 2, 3, 4, 5, 6, 0].forEach(d => { const k = H[d] ? H[d].join(" às ") : "fechado", g = grupos.at(-1); g && g.k === k ? g.ate = d : grupos.push({ k, de: d, ate: d }); });
$("#horas").innerHTML = grupos.map(g => `<span>${dias[g.de]}${g.ate !== g.de ? " a " + dias[g.ate].toLowerCase() : ""}, ${g.k}</span>`).join("");
const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })), hj = H[agora.getDay()], hm = agora.toTimeString().slice(0, 5);
$("#aberto").textContent = hj && hm >= hj[0] && hm < hj[1] ? "(aberto agora)" : "(fechado agora)";

/* ------------------------------------------------------------ a bicicleta */
const ORDEM = "pedal_e roda_t roda_d cassete garfo selim quadro freio_t freio_d direcao cabos guidao cambio coroa corrente pedivela pedal".split(" ");
const SOLTAS = ["t_chave", "t_allen", "t_rolamento", "t_porca", "t_parafuso"];
/* centro de cada peça na folha 2400 x 1450 mm, quando desmontada */
const FOLHA = { w: 2420, h: 1440, quadro: [1150, 370], roda_t: [360, 1080], roda_d: [2040, 1080], selim: [330, 190], cabos: [1990, 190], guidao: [2270, 170], garfo: [1725, 400], direcao: [2010, 490], freio_d: [2210, 480],
  freio_t: [610, 420], cassete: [420, 560], cambio: [160, 540], corrente: [1200, 850], coroa: [880, 1140], pedivela: [1240, 1070], pedal_e: [1240, 1170], pedal: [1500, 1120],
  t_chave: [1190, 1330], t_allen: [1490, 1320], t_rolamento: [870, 1370], t_porca: [985, 1330], t_parafuso: [1600, 1210] };
const GIRA = { roda_t: 1, roda_d: 1 };

class Bike {
  constructor(el, soltas) {
    this.el = el; this.p = {};
    el.innerHTML = '<div class="sombras"></div><div class="pecas"></div>';
    for (const k of [...(soltas ? SOLTAS : []), ...ORDEM]) {
      const [x, y, w, h] = P[k], s = new Image(), d = document.createElement("div"), im = new Image();
      s.src = `assets/pecas/${k}.s.webp`; s.className = "sombra"; s.alt = ""; im.src = `assets/pecas/${k}.webp`; im.alt = "";
      d.className = "peca" + (GIRA[k] ? " redonda" : ""); d.dataset.k = k; d.append(im);
      if (k === "quadro" || k === "garfo") { const t = new Image(); t.className = "tinta2"; t.alt = ""; d.append(t); }
      if (k === "quadro") { this.adesivo = document.createElement("span"); this.adesivo.className = "adesivo"; this.adesivo.textContent = L.nome; d.append(this.adesivo); this.adesivo.style.left = (212 - x) / w * 100 + "%"; this.adesivo.style.top = (y + h - 224) / h * 100 + "%"; }
      $(".sombras", el).append(s); $(".pecas", el).append(d);
      this.p[k] = { k, d, s, im, w, h, solta: k.startsWith("t_"), cx: x + w / 2, cy: y + h / 2, dx: 0, dy: 0, giro: 0 };
    }
    this.lista = Object.values(this.p); this.base = 0;
  }
  prontas() { return Promise.all(this.lista.map(q => q.im.decode().catch(() => {}))); }
  medir(u) { // tamanho de layout; o resto é transform
    if (Math.abs(u - this.base) < .001) return; this.base = u;
    for (const q of this.lista) { q.d.style.width = q.w * u + "px"; q.d.style.height = q.h * u + "px"; q.s.style.width = (q.w + 48) * u + "px"; q.s.style.height = (q.h + 48) * u + "px"; }
    this.adesivo.style.fontSize = 21 * u + "px";
  }
  por(q, x, y, u, r = 0, op = 1, alto = 1, sx = 1) { // centro em px, u = px por mm
    const s = u / this.base, W = q.w * this.base / 2, Hh = q.h * this.base / 2, F = 24 * this.base;
    q.d.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(r + q.giro).toFixed(3)}deg) scale(${(s * sx).toFixed(4)},${s.toFixed(4)}) translate(${-W}px,${-Hh}px)`;
    q.s.style.transform = `translate(${(x + 13 * alto * u).toFixed(2)}px,${(y + 19 * alto * u).toFixed(2)}px) rotate(${(r + (GIRA[q.k] ? 0 : q.giro)).toFixed(3)}deg) scale(${(s * sx).toFixed(4)},${s.toFixed(4)}) translate(${-W - F}px,${-Hh - F}px)`;
    q.d.style.opacity = q.s.style.opacity = op;
  }
  montada(ox, oy, u) { this.medir(u); for (const q of this.lista) if (!q.solta) this.por(q, ox + q.cx * u, oy - q.cy * u, u, 0, 1, .8); }
  pintar(id) {
    for (const k of ["quadro", "garfo"]) { const t = $(".tinta2", this.p[k].d); if (id) { const n = new Image(); n.src = `assets/pecas/${k}_${id}.webp`; n.decode().catch(() => {}).then(() => { if (cor.id !== id) return; t.src = n.src; t.classList.add("liga"); this.p[k].im.style.opacity = 0; }); } else { this.p[k].im.style.opacity = 1; t.classList.remove("liga"); } }
  }
}
/* caixa da bike montada, em mm */
const CX = { x0: -752, x1: 924, y0: -272, y1: 745 };

/* ------------------------------------------------------------ bancada */
const secao = $(".bancada"), cena = $(".cena"), diag = $("#diag"), abre = $(".abre"), volta = $(".volta"), itens = $$("#lista li"), N = L.sintomas.length;
const bike = new Bike($("#palco"), true);
let vw, vh, m = {}, alvo = 1.35, e = 1.35, sel = -1, foco = 0, focoAlvo = 0, atual = null, chegou = false, passo;
function medir() {
  vw = innerWidth; vh = cena.clientHeight; const cel = celular.matches, g = parseFloat(getComputedStyle($(".abre")).paddingLeft); passo = vh * (cel ? .5 : .55);
  secao.style.height = vh * (calmo.matches ? 2 : 2.9) + (calmo.matches ? 0 : passo * N) + "px"; $(".ancora").style.top = vh * (calmo.matches ? 1 : 1.12) + "px";
  const ajusta = (x, y, w, h, fx = .5, fy = .5) => { const u = Math.min(w / (CX.x1 - CX.x0), h / (CX.y1 - CX.y0)); return { u, x: x + (w - u * (CX.x1 - CX.x0)) * fx - CX.x0 * u, y: y + (h - u * (CX.y1 - CX.y0)) * fy + CX.y1 * u }; };
  if (cel) {
    const topo = $("h1").getBoundingClientRect().height + 84, pe = $(".abre-pe").offsetHeight + 40; m.abre = ajusta(-vw * .09, topo - 10, vw * 1.18, vh - topo - pe, .5, .5);
    m.area = { x: 14, y: 72, w: vw - 28, h: vh * .47 - 84 }; m.fim = ajusta(-vw * .06, vh * .2, vw * 1.12, vh * .62, .5, .55);
  } else {
    const x = Math.max(vw * .3, g + 400), h1 = $("h1"), y0 = h1.offsetTop + h1.offsetHeight - vh * .03; m.abre = ajusta(x, y0, vw - x - g * .6, vh * .97 - y0, 1, 1);
    const a = g + Math.min(vw * .33, 460) + vw * .035; m.area = { x: a, y: vh * .1, w: vw - a - g * .7, h: vh * .84 }; m.fim = ajusta(g, vh * .2, vw - 2 * g, vh * .76, .5, 1);
  }
  const A = m.area, u = Math.min(A.w / FOLHA.w, A.h / FOLHA.h); m.folha = { u, x: A.x + (A.w - FOLHA.w * u) / 2, y: A.y + (A.h - FOLHA.h * u) / 2 };
  bike.medir(m.abre.u);
}
function rolar() {
  if (!m.abre) return; const y = scrollY - secao.offsetTop;
  if (calmo.matches) { alvo = y > vh * .5 ? 1 : 0; focoAlvo = alvo; if (alvo && sel < 0) escolher(0); return; }
  const fimS = vh + passo * N; if (!chegou) return;
  alvo = y < vh ? prende((y - vh * .06) / (vh * .84)) : 1 - prende((y - fimS - vh * .1) / (vh * .62));
  m.saindo = y > fimS; const i = Math.floor((y - vh * 1.06) / passo);
  focoAlvo = i >= 0 && y < fimS + vh * .04 ? 1 : 0; escolher(focoAlvo ? prende(i, 0, N - 1) : -1);
}
function escolher(i) {
  if (i === sel) return; sel = i; if (i >= 0) atual = L.sintomas[i];
  itens.forEach((li, j) => { const on = j === i; li.classList.toggle("on", on); $("button", li).setAttribute("aria-expanded", on); });
  if (i >= 0 && celular.matches) { const o = $("#lista"), li = itens[i]; o.scrollTo({ left: li.offsetLeft - (vw - li.offsetWidth) / 2, behavior: calmo.matches ? "auto" : "smooth" }); }
}
const irPara = i => calmo.matches ? escolher(i) : scrollTo({ top: secao.offsetTop + vh * 1.06 + passo * (i + .45), behavior: "smooth" });
itens.forEach((li, i) => $("button", li).addEventListener("click", () => irPara(i)));

/* cada defeito se mexe como na vida real */
const TIQUE = {
  0: (k, t) => ({ r: k === "coroa" ? t * 34 : k === "pedivela" ? Math.sin(t * 2) * 5 + (t % 1.4 < .09 ? 5 : 0) : 0 }),
  1: (k, t) => ({ r: k === "cassete" ? t * 60 : 0, y: k === "corrente" && t % 1.7 < .16 ? -9 : 0 }),
  2: (k, t) => ({ x: k.startsWith("freio") ? Math.sin(t * 46) * 1.5 * (t % 2.2 < .7) : 0 }),
  3: (k, t) => ({ r: t * 90, s: 1 - .045 * (1 + Math.sin(t * 5)) / 2, x: Math.sin(t * 5) * 9 }),
  4: (k, t) => ({ r: Math.round(Math.sin(t * 1.5) * 3) * 2.2 }),
  5: (k, t) => ({ r: Math.sin(t * 1.1 + (k === "selim" ? 0 : 2)) * 3, y: Math.sin(t * 1.1) * 6 }),
  6: (k, t) => ({ r: Math.sin(t * .7) * 1.4 }),
};
const nivel = {}; let antes = 0, ultimoY = 0, vel = 0;
function quadro(t) {
  const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; const s = t / 1000, k1 = calmo.matches ? 1 : 1 - Math.exp(-dt * 7);
  vel = mistura(vel, (scrollY - ultimoY) / dt, .12); ultimoY = scrollY;
  if (scrollY < secao.offsetTop + secao.offsetHeight) {
    e = chegou || calmo.matches ? mistura(e, alvo, k1) : e; foco = mistura(foco, focoAlvo, k1); if (Math.abs(e - alvo) < 1e-4) e = alvo;
    const M = m.saindo ? m.fim : m.abre, F = m.folha, A = m.area, ord = bike.lista.length;
    const zf = atual ? Math.min(A.w / atual.cabe[0], A.h / atual.cabe[1]) * .94 : 1;
    bike.lista.forEach((q, i) => {
      const f = FOLHA[q.k], at = (ORDEM.length - ORDEM.indexOf(q.k)) / ord * .35, p = suave(prende((e * 1.35 - at) / 1)), noFoco = atual && atual.foco[q.k];
      nivel[q.k] = mistura(nivel[q.k] || 0, noFoco && focoAlvo ? 1 : 0, k1); const n = nivel[q.k];
      const mx = q.solta ? F.x + f[0] * F.u + (f[0] < 1210 ? -1 : 1) * vw * .2 : M.x + q.cx * M.u, my = q.solta ? vh * 1.15 : M.y - q.cy * M.u;
      let x = mistura(mx, F.x + f[0] * F.u, p), y = mistura(my, F.y + f[1] * F.u, p), u = mistura(q.solta ? F.u : M.u, F.u, p), r = Math.sin(p * Math.PI) * (i % 2 ? 16 : -13), sx = 1;
      if (GIRA[q.k] && !calmo.matches) q.giro += dt * (14 * (1 - p) + Math.abs(vel) * .05 * (1 - p) + 5 * p);
      if (noFoco) q.alvoF = noFoco;
      if (n > .002 && q.alvoF) {
        const [fx, fy] = q.alvoF, z = noFoco ? zf : q.zf || zf; q.zf = z; const c = suave(n), tq = noFoco && !calmo.matches && TIQUE[sel] ? TIQUE[sel](q.k, s) : {};
        x = mistura(x, A.x + A.w / 2 + (fx + (tq.x || 0)) * z, c); y = mistura(y, A.y + A.h / 2 + (fy + (tq.y || 0)) * z, c); u = mistura(u, z, c); r += (tq.r || 0) * c; sx = 1 - (1 - (tq.s || 1)) * c;
      }
      if (!q.pega) { q.dx *= 1 - k1; q.dy *= 1 - k1; }
      const some = foco * (1 - n), op = (q.solta ? prende(p * 3 - 1.4) : 1) * (1 - .86 * some);
      q.d.style.zIndex = n > .05 || q.pega ? 5 : "auto"; bike.por(q, x + q.dx, y + q.dy, u, r, op.toFixed(3), mistura(.8, 1.1, p) + n * .5 + (q.pega ? 1.4 : 0), sx);
    });
    const a = m.saindo ? 0 : 1 - prende(e * 3.2), entra = chegou || calmo.matches ? 1 : 0; abre.style.opacity = entra ? a : 1; abre.style.transform = `translateY(${entra ? -(1 - a) * 60 : 0}px)`; abre.style.visibility = entra && a < .01 ? "hidden" : "visible";
    const d = chegou || calmo.matches ? prende((e - .72) * 4) : 0; diag.style.opacity = d; diag.style.visibility = d > .02 ? "visible" : "hidden"; diag.style.transform = `translateX(${(1 - d) * -30}px)`;
    volta.style.opacity = m.saindo ? prende(1 - e * 2.6) : 0; $("#palco").classList.toggle("solta", d > .9);
  }
  pinturaQ(dt); rodapeQ(); requestAnimationFrame(quadro);
}
/* arrastar peças com o mouse; clique leva ao defeito daquela peça */
$("#palco").addEventListener("pointerdown", ev => {
  const d = ev.target.closest(".peca"); if (!d || ev.pointerType === "touch") return; const q = bike.p[d.dataset.k], x0 = ev.clientX - q.dx, y0 = ev.clientY - q.dy, xi = ev.clientX, yi = ev.clientY; ev.preventDefault(); q.pega = true; d.classList.add("pega"); d.setPointerCapture(ev.pointerId);
  const mv = v => { q.dx = v.clientX - x0; q.dy = v.clientY - y0; }, up = v => { q.pega = false; d.classList.remove("pega"); d.removeEventListener("pointermove", mv); if (Math.hypot(v.clientX - xi, v.clientY - yi) < 5) { const i = L.sintomas.findIndex(s => s.foco[q.k]); if (i >= 0) irPara(i); } };
  d.addEventListener("pointermove", mv); d.addEventListener("pointerup", up, { once: true }); d.addEventListener("pointercancel", up, { once: true });
});

/* ------------------------------------------------------------ pintura */
let cor = L.cores[0], mc, giroCor = 0; const bikeCor = new Bike($("#palcoCor")), nomeCor = $("#corNome");
$("#cores").innerHTML = L.cores.map((c, i) => `<button type="button" role="radio" style="--c:${c.chip}" aria-label="${c.nome}" aria-checked="${!i}" tabindex="${i ? -1 : 0}"></button>`).join("");
const chips = $$("#cores button");
function usarCor(i) {
  cor = L.cores[i]; chips.forEach((b, j) => { b.setAttribute("aria-checked", i === j); b.tabIndex = i === j ? 0 : -1; });
  const s = document.documentElement.style; s.setProperty("--fundo", cor.fundo); s.setProperty("--tinta", cor.tinta); s.setProperty("--letra", cor.letra); $("meta[name=theme-color]").content = cor.fundo;
  nomeCor.textContent = cor.nome; nomeCor.classList.remove("troca"); caberCor(); void nomeCor.offsetWidth; nomeCor.classList.add("troca"); giroCor = 540;
  [bike, bikeCor, bikeRola].forEach(b => b.pintar(cor.id)); $("#zapCor").href = zap(`Oi! Quero um orçamento para pintar o quadro da minha bike na cor ${cor.nome}.`);
}
chips.forEach((b, i) => { b.addEventListener("click", () => usarCor(i)); b.addEventListener("keydown", ev => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (d) { ev.preventDefault(); const j = (i + d + chips.length) % chips.length; usarCor(j); chips[j].focus(); } }); });
function medirCor() {
  const s = $(".pintura"), w = s.clientWidth, h = s.clientHeight, cel = celular.matches, B = CX.x1 - CX.x0, pe = $(".pintura-pe").offsetHeight + (cel ? 110 : 60), u = Math.min(w * (cel ? 1.12 : .8) / B, (h - pe) * (cel ? .74 : .8) / (CX.y1 - CX.y0));
  mc = { u, x: w / 2 - (CX.x0 + CX.x1) / 2 * u, y: h - pe + CX.y0 * u - (cel ? 20 : -14) }; bikeCor.montada(mc.x, mc.y, u);
}
const perto = new Map(), ob = new IntersectionObserver(es => es.forEach(x => perto.set(x.target, x.isIntersecting)), { rootMargin: "10% 0px" });
[$(".pintura"), $(".rodape")].forEach(x => ob.observe(x));
function pinturaQ(dt) { if (!perto.get($(".pintura")) || calmo.matches) return; giroCor *= Math.exp(-dt * 1.6); for (const k in GIRA) bikeCor.p[k].giro += dt * (10 + giroCor); bikeCor.montada(mc.x, mc.y, mc.u); }

/* ------------------------------------------------------------ rodapé: a bike vai embora rodando */
const bikeRola = new Bike($("#palcoRola")), letreiro = $("#letreiro"), rod = $(".rodape"); let mr = 0;
function rodapeQ(forca) {
  if (!forca && !perto.get(rod)) return; const h = $(".estrada").clientHeight, u = h / (CX.y1 - CX.y0), B = (CX.x1 - CX.x0) * u, tot = document.documentElement.scrollHeight - innerHeight, ini = rod.offsetTop - innerHeight;
  const t = calmo.matches ? 1 : prende((scrollY - ini) / (tot - ini)); mr = calmo.matches ? 1 : mistura(mr, t, .14); const x = mistura(-B * 1.02, innerWidth / 2 - B / 2, mr);
  for (const k in GIRA) bikeRola.p[k].giro = x / (340 * u) * 57.2958; bikeRola.montada(x - CX.x0 * u, h + CX.y0 * u, u); letreiro.style.fontStretch = mistura(50, 132, mr) + "%";
}

/* letreiros sempre cabem na tela, qualquer que seja o nome */
function caber(el, larguraMax, estica, teto) {
  const a = el.style.fontStretch, r = document.createRange(); el.style.fontStretch = estica + "%"; el.style.fontSize = "100px"; r.selectNodeContents(el);
  el.style.fontSize = Math.min(teto, larguraMax / r.getBoundingClientRect().width * 100) + "px"; el.style.fontStretch = a;
}
const caberCor = () => caber(nomeCor, innerWidth * .94, 150, Math.min(innerHeight * .3, innerWidth * .27));

/* ------------------------------------------------------------ vídeos, topo, partida */
const vid = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (calmo.matches) return; if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: "25% 0px" });
$$("video").forEach(v => vid.observe(v));
const topo = $(".topo"), escuras = [$(".revisao"), $(".visita")]; let yAnt = 0;
function cabeca() { const y = scrollY; topo.classList.toggle("noturno", escuras.some(s => { const r = s.getBoundingClientRect(); return r.top < 44 && r.bottom > 44; })); if (Math.abs(y - yAnt) > 6) { topo.classList.toggle("some", y > yAnt && y > innerHeight * .4); yAnt = y; } $(".flutua").classList.toggle("vem", y > secao.offsetTop + secao.offsetHeight - vh * 1.1); }
function tudo() { caberCor(); caber(letreiro, innerWidth * .95, 132, innerHeight * .5); medir(); medirCor(); rolar(); rodapeQ(true); cabeca(); }
let larg = innerWidth, alt = innerHeight; addEventListener("resize", () => { if (innerWidth === larg && celular.matches && Math.abs(innerHeight - alt) < 140) return; larg = innerWidth; alt = innerHeight; tudo(); });
addEventListener("scroll", () => { rolar(); cabeca(); }, { passive: true });
calmo.addEventListener("change", tudo); document.fonts.ready.then(tudo); tudo();
if (calmo.matches) e = alvo;
Promise.race([bike.prontas(), new Promise(r => setTimeout(r, 4000))]).then(() => { chegou = true; if (scrollY < vh * .3) e = calmo.matches ? 0 : .9; rolar(); });
requestAnimationFrame(quadro);
}
