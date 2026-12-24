// Junta tudo: recebe a aula já marcada (window.AULA) e desenha qualquer segundo com window.desenhar(t).
import { criarPalco, suave } from './palco.js';
import { TIPOS, usarLingua } from './cenas.js';
import { legendas } from './tempo.js';

const q = (s) => document.querySelector(s);
const FORMATOS = { '16x9': [1920, 1080], '9x16': [1080, 1920] };

window.montar = async (aula) => {
  const [L, A] = FORMATOS[aula.formato], pe = A > L, raiz = document.documentElement.style;
  raiz.setProperty('--L', L + 'px'); raiz.setProperty('--A', A + 'px'); raiz.setProperty('--u', '1px');
  if (aula.voce?.foco) q('#voce').style.setProperty('--foco', aula.voce.foco);
  q('#palco').width = L; q('#palco').height = A;
  const palco = criarPalco(q('#palco'), L, A); palco.preparar(aula.mundos);
  usarLingua(aula.idioma ?? 'pt-BR');
  document.body.classList.toggle('em-pe', pe);

  // onde você aparece: nunca passa de metade da tela
  const VOCE = pe
    ? { meia: [40, 1090, 1000, 790], canto: [690, 1410, 330, 330], fora: [690, 1960, 330, 330] }
    : { meia: [60, 70, 850, 940], canto: [1500, 700, 350, 320], fora: [1500, 1100, 350, 320] };
  const AREA = pe
    ? { meia: { x: 60, y: 130, l: 960, a: 800 }, canto: { x: 60, y: 150, l: 960, a: 1050 }, fora: { x: 60, y: 150, l: 960, a: 1050 } }
    : { meia: { x: 970, y: 90, l: 890, a: 900 }, canto: { x: 110, y: 80, l: 1700, a: 920 }, fora: { x: 110, y: 80, l: 1700, a: 920 } };
  const LEG = { meia: 1010, canto: 1300, fora: 1300 };
  const temRosto = !!aula.voce?.quadros, modo = (c) => (temRosto ? c.voce ?? 'fora' : 'fora');

  const cenas = aula.cenas.map((c) => {
    const el = document.createElement('div'); let ar = AREA[modo(c)], cx = ar;
    // `lado`: o cartão fica de um lado (ou em cima, no vídeo em pé) e a maquete aparece inteira do outro
    if (c.lado && c.mundo && c.tipo !== 'maquete') {
      const h = c.lado === 'dir';
      if (pe || ar.l < 900) { const m = ar.a * 0.46; cx = { ...ar, a: m }; ar = { ...ar, y: ar.y + m, a: ar.a - m }; }
      else { const m = ar.l * 0.5; cx = { ...ar, x: h ? ar.x + m : ar.x, l: m }; ar = { ...ar, x: h ? ar.x : ar.x + m, l: m }; }
      c.fundo = 'nitido';
    } else if (c.titulo && (c.tipo === 'maquete' || c.fundo === 'nitido')) ar = { ...ar, y: ar.y + 130, a: ar.a - 130 };
    el.className = `cena ${c.lugar ?? (c.tipo === 'maquete' ? 'alto' : '')} ${cx.l < 900 ? 'estreita' : ''}`;
    // cartão com você no canto não passa por baixo do rosto
    const l = !pe && modo(c) === 'canto' && c.tipo !== 'maquete' && !c.lado ? cx.l - 380 : cx.l;
    Object.assign(el.style, { left: cx.x + 'px', top: cx.y + 'px', width: l + 'px', height: cx.a + 'px' });
    el.style.setProperty('--altmidia', cx.a - (c.titulo ? 180 : 40) + 'px');
    el.innerHTML = TIPOS[c.tipo].html(c); q('#cenas').append(el); el.style.visibility = 'hidden';
    return { c, el, ar };
  });
  const leg = aula.legenda ? legendas(aula.palavras) : [];
  await document.fonts.load('800 40px Sora'); await document.fonts.load('700 40px Inter'); await document.fonts.ready;

  window.desenhar = async (t) => {
    const n = Math.max(0, cenas.findIndex((x) => t < x.c.fim)), i = t >= aula.duracao ? cenas.length - 1 : n, at = cenas[i], an = cenas[i - 1];
    q('#ceu').style.setProperty('--raio', Math.sin(t * 0.35) * 60);
    // câmera emoldurada na área livre, deslizando quando você muda de lugar
    const k = an ? suave((t - at.c.ini) / 0.6) : 1, mix = (a, b) => a + (b - a) * k;
    const arA = (an ?? at).ar, area = { x: mix(arA.x, at.ar.x), y: mix(arA.y, at.ar.y), l: mix(arA.l, at.ar.l), a: mix(arA.a, at.ar.a) };
    const mundo = palco.desenhar(at.c, t, at.c.mundo && an?.c.mundo ? area : at.ar);
    // sem maquete, o quadro 3D some: antes do primeiro desenho ele é preto e taparia o palco azul
    q('#palco').style.visibility = at.c.mundo ? 'visible' : 'hidden';
    const cartao = at.c.mundo && at.c.tipo !== 'maquete' && at.c.fundo !== 'nitido';
    const borr = (x) => (x?.c.mundo && x.c.tipo !== 'maquete' && x.c.fundo !== 'nitido' ? 1 : 0), b = i === 0 ? borr(at) : mix(borr(an), borr(at));
    // troca de maquete: entra saindo do desfoque, sem corte seco
    const nova = an && at.c.mundo && at.c.mundo !== an.c.mundo ? 1 - suave((t - at.c.ini) / 0.55) : 0;
    q('#palco').style.filter = b + nova > 0.01 ? `blur(${b * 9 + nova * 22}px)` : ''; q('#palco').style.opacity = 1 - nova * 0.85;
    q('#veu').style.opacity = b * 0.9;
    // sombra só do lado do texto, para ler sem apagar a maquete
    const claro = at.c.mundo && !cartao && (at.c.titulo || at.c.lado), base = '#071048';
    const lado = !claro ? '' : at.c.lado && !pe && modo(at.c) !== 'meia' ? (at.c.lado === 'dir' ? 'to left' : 'to right') : 'to bottom';
    q('#sombra').style.background = claro ? `linear-gradient(${lado},${base}e6 0%,${base}${lado === 'to bottom' ? '99 16%' : 'b8 30%'},${base}00 ${lado === 'to bottom' ? (at.c.lado ? 56 : 36) : 60}%)` : '';
    q('#sombra').style.opacity = claro ? (i === 0 ? 1 : suave((t - at.c.ini) / 0.4)) : 0;
    q('#rotulos').innerHTML = cartao || !mundo ? '' : mundo.rot.map((r) => `<b style="left:${r.x}px;top:${r.y}px;opacity:${r.forca}">${r.texto}</b>`).join('');
    q('#risca').style.opacity = mundo?.corte ? 1 : 0; q('#risca').style.left = (mundo?.corte ?? 0) + 'px';

    for (const x of cenas) {
      const vis = x === at; x.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) continue;
      const s = x.c === aula.cenas.at(-1) ? 0 : suave((t - (x.c.fim - 0.22)) / 0.22);
      x.el.style.opacity = 1 - s; x.el.style.filter = s > 0 ? `blur(${s * 16}px)` : ''; x.el.style.transform = `translateX(${-s * 50}px)`;
      await TIPOS[x.c.tipo].quadro(x.el, t, x.c);
    }

    if (temRosto) {
      const a = VOCE[an ? modo(an.c) : modo(at.c)], d = VOCE[modo(at.c)], v = a.map((p, z) => mix(p, d[z])), box = q('#voce');
      const op = mix(an ? +(modo(an.c) !== 'fora') : +(modo(at.c) !== 'fora'), +(modo(at.c) !== 'fora'));
      Object.assign(box.style, { left: v[0] + 'px', top: v[1] + 'px', width: v[2] + 'px', height: v[3] + 'px', opacity: op, borderRadius: Math.min(v[2], v[3]) * 0.09 + 'px' });
      if (op > 0) {
        const f = Math.min(aula.voce.total, Math.floor(t * aula.qps) + 1), src = `${aula.voce.quadros}/${String(f).padStart(5, '0')}.jpg`, img = q('#rosto');
        if (img._s !== src) { img._s = src; img.src = src; await img.decode(); }
      }
    }
    const g = leg.find((x) => t >= x.ini - 0.04 && t < x.fim - 0.04), el = q('#legenda');
    el.innerHTML = g && t > (aula.legendaDepois ?? 0) ? `<span style="top:${pe ? mix(LEG[modo((an ?? at).c)], LEG[modo(at.c)]) : 1020}px">${g.palavras.map((p) => `<b class="${t >= p.ini - 0.04 ? 'dita' : ''}">${p.p}</b>`).join('')}</span>` : '';
  };

  // defeitos que só aparecem desenhando: texto fora do quadro, cortado ou por baixo do rosto
  window.medir = () => {
    const ruim = [], rosto = +q('#voce').style.opacity > 0.5 ? q('#voce').getBoundingClientRect() : null, vis = cenas.find((x) => x.el.style.visibility === 'visible');
    const alvos = vis.c.tipo === 'passo' ? [] : [...vis.el.querySelectorAll('h1,h2,p,.num,.sub,.selo,.vidro,.gigante,.pedido')];
    for (const e of [...alvos, ...document.querySelectorAll('#legenda span')]) {
      const r = e.getBoundingClientRect(), nome = `"${e.textContent.trim().slice(0, 34)}"`; if (!r.width) continue;
      if (r.left < 8 || r.top < 8 || r.right > L - 8 || r.bottom > A - 8) ruim.push(`${nome} sai do quadro`);
      if (e.scrollWidth > e.clientWidth + 4 && e.clientWidth) ruim.push(`${nome} não cabe na caixa`);
      if (rosto && r.left < rosto.right && r.right > rosto.left && r.top < rosto.bottom && r.bottom > rosto.top) ruim.push(`${nome} passa por cima do rosto`);
    }
    const rot = [...document.querySelectorAll('#rotulos b')].filter((e) => +e.style.opacity > 0.5).map((e) => e.getBoundingClientRect());
    for (const e of vis.el.querySelectorAll('h1,h2,.vidro,.num')) { const r = e.getBoundingClientRect(); if (rot.some((o) => o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top)) ruim.push(`"${e.textContent.trim().slice(0, 34)}" fica em cima do rótulo de um objeto`); }
    return ruim;
  };
  return { L, A };
};
window.pronto = true;
