// Tempo da aula: descobre em que segundo cada frase é dita e prende as cenas nela.
// Roda igual no Node e no navegador. Não usa relógio: o mesmo arquivo dá sempre o mesmo resultado.

export const limpa = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
export const palavrasDe = (texto) => texto.split(/\s+/).filter((p) => limpa(p));

// Sem gravação: estima o tempo pelo tamanho das palavras, para dar para ver a prévia antes de gravar.
export function estimar(texto) {
  let t = 0.3;
  return palavrasDe(texto).map((p) => {
    const ini = t;
    t += 0.09 + p.length * 0.052;
    const fim = t;
    if (/[,;:]$/.test(p)) t += 0.18;
    if (/[.!?]$/.test(p)) t += 0.42;
    return { p, ini, fim };
  });
}

// Com gravação: casa o roteiro com as palavras ouvidas. O texto na tela é o do roteiro; o tempo é o da voz.
export function alinhar(texto, ouvidas) {
  const a = palavrasDe(texto), A = a.map(limpa), B = ouvidas.map((o) => limpa(o.p));
  const n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const r = a.map((p) => ({ p, ini: null, fim: null }));
  let i = 0, j = 0, iguais = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { r[i].ini = ouvidas[j].ini; r[i].fim = ouvidas[j].fim; i++; j++; iguais++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  // o que não casou é distribuído entre os vizinhos que casaram
  for (let k = 0; k < n; k++) if (r[k].ini === null) {
    let q = k; while (q < n && r[q].ini === null) q++;
    const de = k ? r[k - 1].fim : (ouvidas[0]?.ini ?? 0);
    const ate = q < n ? r[q].ini : (ouvidas[m - 1]?.fim ?? de);
    const passo = Math.max(0, ate - de) / (q - k);
    for (let x = k; x < q; x++) { r[x].ini = de + passo * (x - k); r[x].fim = de + passo * (x - k + 1); }
    k = q - 1;
  }
  return { palavras: r, casadas: n ? iguais / n : 0 };
}

// Acha a frase no roteiro a partir da palavra `desde`. Devolve o índice da primeira palavra ou -1.
export function achar(palavras, frase, desde = 0) {
  const f = palavrasDe(frase).map(limpa);
  if (!f.length) return -1;
  for (let i = desde; i <= palavras.length - f.length; i++)
    if (f.every((x, k) => limpa(palavras[i + k].p) === x)) return i;
  return -1;
}

// Troca toda deixa ("entra", "em", "surge") pelo segundo em que ela é dita. Junta os erros em vez de parar no primeiro.
export function marcar(aula, palavras, duracaoVoz = 0) {
  const a = structuredClone(aula), erros = [];
  let cursor = 0;
  a.cenas.forEach((c, n) => {
    if (n === 0) { c.ini = 0; return; }
    const k = achar(palavras, c.entra ?? '', cursor);
    if (k < 0) { erros.push(`cena ${n + 1}: a deixa "${c.entra}" não aparece na fala depois da cena ${n}`); c.ini = a.cenas[n - 1].ini + 1; return; }
    c.ini = Math.max(0, palavras[k].ini - 0.12); c.palavra = k; cursor = k + palavrasDe(c.entra).length;
  });
  const fimVoz = Math.max(duracaoVoz, palavras.at(-1)?.fim ?? 0);
  a.duracao = +(fimVoz + (a.sobra ?? 1.6)).toFixed(3);
  a.cenas.forEach((c, n) => { c.fim = a.cenas[n + 1]?.ini ?? a.duracao; });

  const resolve = (v, base, desde, onde) => {
    if (typeof v === 'number') return base + v;
    const k = achar(palavras, v, desde);
    if (k < 0) { erros.push(`${onde}: a deixa "${v}" não aparece na fala`); return base; }
    return Math.max(0, palavras[k].ini - 0.08);
  };
  a.cenas.forEach((c, n) => {
    for (const it of c.itens ?? []) if (it.em !== undefined) it.t = resolve(it.em, c.ini, c.palavra ?? 0, `cena ${n + 1}`);
    if (c.rascunho?.em !== undefined) c.rascunho.t = resolve(c.rascunho.em, c.ini, c.palavra ?? 0, `cena ${n + 1}`);
  });
  for (const [nome, m] of Object.entries(a.mundos ?? {})) {
    const c0 = a.cenas.find((c) => c.mundo === nome), base = c0?.ini ?? 0, desde = c0?.palavra ?? 0;
    for (const o of m.objetos) {
      if (o.surge !== undefined) o.tSurge = resolve(o.surge, base, desde, `mundo ${nome}`);
      if (o.some !== undefined) o.tSome = resolve(o.some, base, desde, `mundo ${nome}`);
      for (const mv of o.move ?? []) mv.t = resolve(mv.em ?? 0, base, desde, `mundo ${nome}`);
    }
  }
  a.palavras = palavras;
  return { aula: a, erros };
}

// Legenda: até 3 palavras e 22 letras por vez, sem atravessar ponto final.
export function legendas(palavras) {
  const g = [];
  let atual = [];
  const fecha = () => { if (atual.length) g.push({ palavras: atual, ini: atual[0].ini, fim: atual.at(-1).fim }); atual = []; };
  for (const p of palavras) {
    const letras = atual.reduce((s, x) => s + x.p.length + 1, 0) + p.p.length;
    if (atual.length === 3 || letras > 22) fecha();
    atual.push(p);
    if (/[.!?:,]$/.test(p.p)) fecha();
  }
  fecha();
  g.forEach((x, i) => { const prox = g[i + 1]?.ini ?? x.fim + 0.6; x.fim = Math.min(prox, x.fim + 0.5); });
  return g;
}
