// As regras do modelo, em números. Erro impede de gerar; aviso só chama a atenção.
export const MODELO = { capaMin: 3, paradoMax: 8, cenaMax: 14, manchete: 9, cartao: 80, pedido: 230, itens: 5, zoomMax: 0.35 };
const TIPOS = ['maquete', 'capa', 'numero', 'passo', 'pedido', 'medida', 'compara', 'lista', 'palavra', 'midia', 'fecho'];
const conta = (s = '') => s.replace(/\*/g, '').split(/\s+/).filter(Boolean).length;

export function regras(a, existe = () => true) {
  const erros = [], avisos = [];
  if (a.cenas[0]?.tipo !== 'capa') erros.push('a primeira cena tem de ser a "capa": a pergunta ou a promessa, já escrita na tela');
  if (a.cenas[0] && a.cenas[0].fim - a.cenas[0].ini < MODELO.capaMin) erros.push(`a capa fica só ${(a.cenas[0].fim - a.cenas[0].ini).toFixed(1)} s; o mínimo é ${MODELO.capaMin} s`);
  if (a.cenas.at(-1)?.tipo !== 'fecho') avisos.push('a última cena não é um "fecho"');
  let trocas = 0;
  a.cenas.forEach((c, i) => {
    const n = `cena ${i + 1}`, d = c.fim - c.ini;
    if (!TIPOS.includes(c.tipo)) { erros.push(`${n}: tipo "${c.tipo}" não existe. Use: ${TIPOS.join(', ')}`); return; }
    if (c.mundo && !a.mundos?.[c.mundo]) erros.push(`${n}: o mundo "${c.mundo}" não existe`);
    if (c.tipo === 'maquete' && !c.mundo) erros.push(`${n}: maquete sem "mundo"`);
    if (d < 0.9) erros.push(`${n}: dura só ${d.toFixed(1)} s; ninguém consegue ler`);
    if (c.titulo && conta(c.titulo) > MODELO.manchete) avisos.push(`${n}: título com ${conta(c.titulo)} palavras; até ${MODELO.manchete} lê melhor`);
    if (c.tipo === 'pedido' && c.texto.length > MODELO.pedido) erros.push(`${n}: pedido com ${c.texto.length} letras; o máximo é ${MODELO.pedido}`);
    if ((c.itens?.length ?? 0) > MODELO.itens) erros.push(`${n}: ${c.itens.length} itens; o máximo é ${MODELO.itens}`);
    if (c.tipo === 'passo' && !(c.numero >= 1 && c.numero <= c.passos?.length)) erros.push(`${n}: "numero" fora da lista de passos`);
    if (c.tipo === 'midia' && !existe(c.arquivo)) erros.push(`${n}: não achei ${c.arquivo}`);
    for (const x of c.itens ?? []) if ((x.texto?.length ?? 0) > MODELO.cartao) avisos.push(`${n}: cartão com ${x.texto.length} letras; até ${MODELO.cartao} lê melhor`);
    // contador que some antes de chegar mostra um número errado
    const chega = c.tipo === 'numero' ? c.ini + 0.1 + (c.conta ?? 1.4) : c.tipo === 'medida' ? Math.max(...c.itens.map((x, k) => (typeof x.valor === 'number' ? (x.t ?? c.ini + 0.4 + k * 0.35) + 0.7 : 0))) : 0;
    if (chega > c.fim - 0.4) erros.push(`${n}: o número não termina de contar antes de a cena sair (faltam ${(chega - c.fim + 0.4).toFixed(1)} s). Adiante a deixa ou alongue a cena`);
    const cam = c.camera; if (cam?.para?.dist && Math.abs(1 - cam.para.dist / (cam.de?.dist ?? 16)) > MODELO.zoomMax && d < 3) avisos.push(`${n}: a câmera anda ${Math.round(Math.abs(1 - cam.para.dist / (cam.de?.dist ?? 16)) * 100)}% em ${d.toFixed(1)} s; pode parecer um tranco`);
    // o que muda dentro da cena: itens, objetos que surgem ou andam
    const ev = [c.ini, ...(c.itens ?? []).map((x) => x.t).filter(Number.isFinite)];
    if (c.mundo) for (const o of a.mundos?.[c.mundo]?.objetos ?? []) ev.push(...[o.tSurge, o.tSome, ...(o.move ?? []).map((m) => m.t)].filter((t) => t > c.ini && t < c.fim));
    if (c.tipo === 'pedido') ev.push(Math.min(c.fim, c.ini + 0.35 + c.texto.length / 26));
    if (c.rascunho) ev.push((c.rascunho.t ?? c.ini) + (c.rascunho.dur ?? 2.5));
    ev.sort((x, y) => x - y); trocas += new Set(ev.map((x) => x.toFixed(1))).size;
    const vazio = Math.max(...ev.map((x, k) => (ev[k + 1] ?? c.fim) - x));
    if (vazio > MODELO.paradoMax && c.tipo !== 'fecho') (vazio > MODELO.cenaMax ? erros : avisos).push(`${n}: ${vazio.toFixed(1)} s sem nada novo na tela`);
  });
  for (const [nome, m] of Object.entries(a.mundos ?? {})) {
    const h = m.objetos.filter((o) => o.cor === 'heroi');
    if (h.length > 1) erros.push(`mundo "${nome}": ${h.length} objetos laranja (${h.map((o) => o.nome ?? o.tipo).join(', ')}). Só um: é ele que os olhos seguem`);
    const nomes = new Set(m.objetos.map((o) => o.nome));
    for (const o of m.objetos) if (o.tipo === 'sinal' && (!nomes.has(o.de) || !nomes.has(o.ate))) erros.push(`mundo "${nome}": sinal de "${o.de}" até "${o.ate}" aponta para um nome que não existe`);
  }
  return { erros, avisos, ritmo: a.duracao / Math.max(1, trocas) };
}
