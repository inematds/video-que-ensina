import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { estimar, alinhar, marcar, achar, legendas } from '../motor/tempo.js';
import { regras, MODELO } from '../ferramentas/regras.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const base = () => ({
  formato: '16x9', fala: 'Como nasce a chuva? A água sobe quente do mar. Lá em cima ela esfria e vira nuvem. Quando pesa demais, cai.',
  mundos: { m: { objetos: [{ tipo: 'bola', nome: 'gota', cor: 'heroi', move: [{ em: 'A água sobe', para: [0, 5, 0] }] }, { tipo: 'cubo', nome: 'mar', surge: 'do mar' }] } },
  cenas: [{ tipo: 'capa', titulo: 'Como nasce a chuva?', mundo: 'm' }, { entra: 'Lá em cima', tipo: 'maquete', mundo: 'm' }, { entra: 'Quando pesa', tipo: 'fecho', titulo: 'Fim' }],
});
const roda = (a) => { const { aula, erros } = marcar(a, estimar(a.fala)); return { aula, erros, ...(() => { const r = regras(aula); return { reg: r.erros, avisos: r.avisos }; })() }; };

test('a cena entra no segundo em que a frase é dita', () => {
  const { aula, erros } = roda(base()); assert.deepEqual(erros, []);
  const k = achar(aula.palavras, 'Lá em cima'); assert.ok(Math.abs(aula.cenas[1].ini - aula.palavras[k].ini) < 0.2);
  assert.equal(aula.cenas[0].fim, aula.cenas[1].ini); assert.equal(aula.cenas.at(-1).fim, aula.duracao);
});
test('objeto da maquete anda e surge na palavra marcada', () => {
  const { aula } = roda(base()), [g, m] = aula.mundos.m.objetos;
  assert.ok(g.move[0].t > 1); assert.ok(m.tSurge > g.move[0].t);
});
test('deixa que não está na fala vira erro com o número da cena', () => {
  const a = base(); a.cenas[1].entra = 'palavra inventada'; assert.match(roda(a).erros[0], /cena 2.*palavra inventada/);
});
test('a deixa seguinte não reaproveita palavra da anterior', () => {
  const a = { ...base(), fala: 'Abre a aula agora mesmo. Não peça para correr. Peça um número certo. Fim da aula.', mundos: {}, cenas: [{ tipo: 'capa', titulo: 'x' }, { entra: 'Não peça', tipo: 'palavra', texto: 'a' }, { entra: 'Peça', tipo: 'palavra', texto: 'b' }] };
  const { aula } = roda(a); assert.equal(aula.cenas[2].palavra, achar(aula.palavras, 'Peça um'));
});
test('gravação com palavra errada continua alinhada', () => {
  const r = alinhar('o gato subiu no telhado azul', [['o', 0, .1], ['gato', .1, .5], ['sumiu', .5, .9], ['no', .9, 1], ['telhado', 1, 1.5], ['azul', 1.5, 2]].map(([p, ini, fim]) => ({ p, ini, fim })));
  assert.equal(r.palavras[2].p, 'subiu'); assert.equal(r.palavras[2].ini, .5); assert.equal(r.palavras[4].ini, 1); assert.ok(r.casadas > .8);
});
test('dois objetos laranja no mesmo mundo é erro', () => { const a = base(); a.mundos.m.objetos[1].cor = 'heroi'; assert.match(roda(a).reg.join(), /Só um/); });
test('a primeira cena é capa e fica o tempo mínimo', () => {
  const a = base(); a.cenas[0].tipo = 'palavra'; assert.match(roda(a).reg.join(), /capa/);
  const b = base(); b.cenas[1].entra = 'A água'; assert.match(roda(b).reg.join(), new RegExp(`mínimo é ${MODELO.capaMin}`));
});
test('mundo, tipo e arquivo que não existem são barrados', () => {
  const a = base(); a.cenas[1].mundo = 'z'; a.cenas[2] = { entra: 'Quando pesa', tipo: 'midia', arquivo: 'nada.png' };
  const { aula } = marcar(a, estimar(a.fala)), e = regras(aula, () => false).erros.join(); assert.match(e, /"z" não existe/); assert.match(e, /nada.png/);
  const b = base(); b.cenas[1].tipo = 'explosao'; assert.match(roda(b).reg.join(), /explosao/);
});
test('número que não termina de contar é barrado', () => {
  const a = base(); a.cenas[1] = { entra: 'Lá em cima', tipo: 'numero', valor: 300, conta: 9 }; assert.match(roda(a).reg.join(), /não termina de contar/);
});
test('legenda tem até 3 palavras e não atravessa ponto', () => {
  for (const g of legendas(estimar(base().fala))) { assert.ok(g.palavras.length <= 3); assert.ok(!g.palavras.slice(0, -1).some((p) => /[.!?]$/.test(p.p))); }
});
test('mesma aula, mesmo tempo', () => assert.deepEqual(roda(base()).aula, roda(base()).aula));
test('todas as aulas do kit passam no conferir', () => {
  for (const f of readdirSync(path.join(RAIZ, 'aulas')).filter((x) => x.endsWith('.json'))) assert.match(execFileSync('node', ['aula.mjs', 'conferir', 'aulas/' + f], { cwd: RAIZ }).toString(), /✓ roteiro/);
});
test('JSON quebrado para com mensagem clara', () => {
  const f = path.join(mkdtempSync(path.join(tmpdir(), 'vqe-')), 'x.json'); writeFileSync(f, '{ruim');
  const r = spawnSync('node', ['aula.mjs', 'conferir', f], { cwd: RAIZ }); assert.equal(r.status, 1); assert.match(r.stderr.toString(), /não é um JSON válido/);
});
test('nenhum endereço da internet dentro do motor', () => { for (const f of readdirSync(path.join(RAIZ, 'motor'))) assert.doesNotMatch(readFileSync(path.join(RAIZ, 'motor', f), 'utf8'), /https?:\/\/(?!www\.w3)/); });
