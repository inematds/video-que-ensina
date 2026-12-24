// Cartões que entram por cima da maquete. Cada tipo monta o HTML uma vez e se redesenha para o segundo `t`.
import { suave, sai } from './palco.js';

const esc = (s = '') => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const forte = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const entrada = (el, t, ini, dy = 46, dur = 0.5) => {
  const k = sai((t - ini) / dur);
  el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * dy}px) scale(${0.94 + 0.06 * k})`; el.style.filter = k < 1 ? `blur(${(1 - k) * 14}px)` : '';
};
let LINGUA = 'pt-BR'; // campo "idioma" da aula: muda ponto e vírgula dos números
export const usarLingua = (x) => { LINGUA = x; };
const numero = (v, casas) => v.toLocaleString(LINGUA, { minimumFractionDigits: casas, maximumFractionDigits: casas });
const casas = (v) => (String(v).split('.')[1] ?? '').length;
const filhos = (el, t, c) => [...el.children].forEach((f, i) => entrada(f, t, c.itens?.[i]?.t ?? c.ini + 0.1 + i * 0.16));

export const TIPOS = {
  maquete: { html: (c) => (c.titulo ? `<h2>${forte(c.titulo)}</h2>` : '') + (c.sub ? `<p class="sub">${forte(c.sub)}</p>` : ''), quadro: filhos },
  capa: {
    html: (c) => `${c.selo ? `<span class="selo">${esc(c.selo)}</span>` : ''}<h1>${forte(c.titulo)}</h1>${c.sub ? `<p class="sub">${forte(c.sub)}</p>` : ''}`,
    // o primeiro quadro do vídeo já sai completo: é a capa
    quadro: (el, t, c) => { if (c.ini > 0) filhos(el, t, c); },
  },
  numero: {
    html: (c) => `<div class="num"></div><p class="sub">${forte(c.rotulo)}</p>`,
    quadro(el, t, c) {
      const k = sai((t - c.ini - 0.1) / (c.conta ?? 1.4)), d = casas(c.valor);
      const s = `${c.antes ?? ''}${numero((c.de ?? 0) + (c.valor - (c.de ?? 0)) * k, d)}${c.depois ?? ''}`, fim = `${c.antes ?? ''}${numero(c.valor, d)}${c.depois ?? ''}`;
      el.firstChild.textContent = s; el.firstChild.className = 'num' + (fim.length > 9 ? ' menor' : fim.length > 5 ? ' medio' : '');
      entrada(el.firstChild, t, c.ini); entrada(el.lastChild, t, c.ini + 0.3);
    },
  },
  passo: { // carrossel de capítulos
    html: (c) => `<div class="trilho">${c.passos.map((p, i) => `<div class="passo vidro"><i>${i + 1}</i><b>${esc(p)}</b></div>`).join('')}</div>`,
    quadro(el, t, c) {
      const u = +getComputedStyle(document.documentElement).getPropertyValue('--u').replace('px', '');
      const alvo = c.numero - 1, k = c.numero === 1 ? alvo - 0.6 * (1 - sai((t - c.ini) / 0.8)) : alvo - 1 + suave((t - c.ini) / 0.9);
      [...el.firstChild.children].forEach((p, i) => {
        const d = i - k, l = Math.abs(d);
        p.style.transform = `translateX(${d * 600 * u}px) translateZ(${-l * 260 * u}px) rotateY(${Math.max(-1, Math.min(1, d)) * -24}deg)`;
        p.style.opacity = Math.max(0, 1 - l * 0.55); p.style.filter = l > 0.05 ? `blur(${Math.min(9, l * 7)}px)` : ''; p.style.zIndex = 20 - Math.round(l * 4);
      });
      entrada(el.firstChild, t, c.ini, 0, 0.35);
    },
  },
  pedido: { // caixa de pedido com o texto sendo digitado; *palavra* sai marcada
    html: (c) => `<div class="pedido"><small>${esc(c.titulo ?? 'Pedido para a sua IA')}</small><p></p><div class="pe"><span>+</span><u>↑</u></div></div>`,
    quadro(el, t, c) {
      const cru = c.texto, limpo = cru.replace(/\*/g, ''), dur = Math.max(0.5, Math.min(c.fim - c.ini - 1.2, c.digita ?? limpo.length / 26)) /* termina antes de a cena sair */;
      const n = Math.floor(limpo.length * Math.min(1, Math.max(0, (t - c.ini - 0.35) / dur)));
      if (el._n !== n) {
        let k = 0, dentro = false, s = '';
        for (const ch of cru) { if (ch === '*') { dentro = !dentro; continue; } s += (k < n ? (dentro ? `<mark>${esc(ch)}</mark>` : esc(ch)) : `<s>${esc(ch)}</s>`); k++; }
        el.querySelector('p').innerHTML = s.replace(/<\/mark><mark>/g, '').replace(/<\/s><s>/g, ''); el._n = n;
      }
      entrada(el.firstChild, t, c.ini);
    },
  },
  medida: { // ficha de números: cada valor conta até chegar
    html: (c) => `${c.titulo ? `<h2>${forte(c.titulo)}</h2>` : ''}<div class="ficha vidro" style="--col:${c.colunas ?? Math.min(3, c.itens.length)}">${c.itens.map((i) => `<div><small>${esc(i.nome)}</small><b></b></div>`).join('')}</div>`,
    quadro(el, t, c) {
      const f = el.querySelector('.ficha'); if (c.titulo) entrada(el.firstChild, t, c.ini); entrada(f, t, c.ini + 0.1);
      [...f.children].forEach((x, i) => { const it = c.itens[i], t0 = it.t ?? c.ini + 0.4 + i * 0.35, k = sai((t - t0) / 0.7); x.lastChild.textContent = typeof it.valor === 'number' ? numero(it.valor * k, casas(it.valor)) + (it.un ?? '') : it.valor; x.style.opacity = Math.min(1, Math.max(0.0, (t - t0) / 0.25)); });
    },
  },
  compara: {
    html: (c) => `${c.titulo ? `<h2>${forte(c.titulo)}</h2>` : ''}<div class="par"><div class="vidro errado"><span class="marca" data-i="✕">${esc(c.itens[0].nome)}</span><p>${esc(c.itens[0].texto)}</p></div><div class="vidro certo"><span class="marca" data-i="✓">${esc(c.itens[1].nome)}</span><p>${esc(c.itens[1].texto)}</p></div></div>`,
    quadro(el, t, c) { if (c.titulo) entrada(el.firstChild, t, c.ini); [...el.querySelector('.par').children].forEach((x, i) => entrada(x, t, c.itens[i].t ?? c.ini + 0.15 + i * 0.9)); },
  },
  lista: {
    html: (c) => `${c.titulo ? `<h2>${forte(c.titulo)}</h2>` : ''}<div class="lista">${c.itens.map((i, n) => `<div class="vidro"><i>${i.icone ? esc(i.icone) : n + 1}</i><span>${esc(i.texto)}</span></div>`).join('')}</div>`,
    quadro(el, t, c) { if (c.titulo) entrada(el.firstChild, t, c.ini); [...el.querySelector('.lista').children].forEach((x, i) => entrada(x, t, c.itens[i].t ?? c.ini + 0.3 + i * 0.7)); },
  },
  palavra: { html: (c) => `<div class="gigante">${esc(c.texto)}</div>${c.sub ? `<p class="sub">${forte(c.sub)}</p>` : ''}`, quadro: filhos },
  midia: { // imagem ou trecho de vídeo num cartão de vidro
    html: (c) => `${c.titulo ? `<h2>${forte(c.titulo)}</h2>` : ''}<div class="midia vidro"><img alt=""></div>`,
    async quadro(el, t, c) {
      const img = el.querySelector('img'), src = c.quadros ? `${c.quadros}/${String(Math.min(c.total, Math.max(1, Math.floor((t - c.ini + (c.de ?? 0)) * c.qps) + 1))).padStart(5, '0')}.jpg` : c.arquivo;
      if (img._s !== src) { img._s = src; img.src = src; await img.decode(); }
      if (c.titulo) entrada(el.firstChild, t, c.ini); entrada(el.lastChild, t, c.ini + 0.05, 60);
    },
  },
  fecho: { html: (c) => `<h2>${forte(c.titulo)}</h2>${c.sub ? `<p class="sub">${forte(c.sub)}</p>` : ''}${c.selo ? `<span class="selo">${esc(c.selo)}</span>` : ''}`, quadro: filhos },
};
