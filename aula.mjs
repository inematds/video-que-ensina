#!/usr/bin/env node
// Vídeo que Ensina. Uso: node aula.mjs <conferir|folha|gerar> <aulas/minha-aula.json> [--trabalhadores 4]
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, createReadStream, statSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { estimar, alinhar, marcar } from './motor/tempo.js';
import { regras } from './ferramentas/regras.mjs';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const [cmd, arq] = process.argv.slice(2);
const op = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const parar = (m) => { console.error('ERRO: ' + m); process.exit(1); };
if (!['conferir', 'folha', 'gerar'].includes(cmd) || !arq) parar('uso: node aula.mjs <conferir|folha|gerar> <aula.json>');
if (!existsSync(arq)) parar(`não achei ${arq}`);

const PASTA = path.dirname(path.resolve(arq)), NOME = path.basename(arq, '.json'), SAIDA = path.resolve(op('saida', path.join(RAIZ, 'saida', NOME))), TMP = path.join(RAIZ, '.tmp');
let aula; try { aula = JSON.parse(readFileSync(arq, 'utf8')); } catch (e) { parar(`${arq} não é um JSON válido: ${e.message}`); }
aula.qps ??= 30; aula.formato ??= '16x9';
const local = (f) => (path.isAbsolute(f) ? f : path.resolve(PASTA, f));
const dura = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);

// 1. tempo das palavras
let palavras = estimar(aula.fala), voz = null, durVoz = 0;
if (aula.gravacao && existsSync(local(aula.gravacao))) {
  voz = local(aula.gravacao); durVoz = dura(voz);
  const pj = voz.replace(/\.[^.]+$/, '.palavras.json');
  if (!existsSync(pj)) parar(`falta o tempo das palavras. Rode: python3 ferramentas/palavras.py "${voz}"`);
  const r = alinhar(aula.fala, JSON.parse(readFileSync(pj, 'utf8'))); palavras = r.palavras;
  if (r.casadas < 0.8) parar(`só ${Math.round(r.casadas * 100)}% das palavras do roteiro aparecem na gravação. O roteiro e a gravação são da mesma aula?`);
  console.log(`voz: ${durVoz.toFixed(1)} s, ${Math.round(r.casadas * 100)}% das palavras achadas na gravação`);
} else console.log(aula.gravacao ? `aviso: ${aula.gravacao} ainda não existe; usando tempo estimado` : 'sem gravação: tempo estimado pelo texto');
const { aula: pronta, erros } = marcar(aula, palavras, durVoz);

// 2. regras do modelo
const r = regras(pronta, (f) => existsSync(local(f)));
[...erros, ...r.erros].forEach((e) => console.log('✕ ' + e)); r.avisos.forEach((e) => console.log('• ' + e));
if (erros.length + r.erros.length) parar(`${erros.length + r.erros.length} problema(s) no roteiro`);
console.log(`✓ roteiro: ${pronta.cenas.length} cenas, ${pronta.duracao.toFixed(1)} s, uma troca a cada ${r.ritmo.toFixed(1)} s`);
if (cmd === 'conferir') process.exit(0);

// 3. quadros da gravação e dos trechos de vídeo
const extrair = (f, larg, ate) => {
  const s = statSync(f), id = createHash('sha1').update(`${f}${s.size}${s.mtimeMs}${larg}${aula.qps}${ate}`).digest('hex').slice(0, 12), d = path.join(TMP, id);
  if (!existsSync(path.join(d, 'ok'))) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); execFileSync('ffmpeg', ['-v', 'error', '-i', f, ...(ate ? ['-t', String(ate)] : []), '-vf', `fps=${aula.qps},scale='min(${larg},iw)':-2`, '-q:v', '3', path.join(d, '%05d.jpg')]); writeFileSync(path.join(d, 'ok'), ''); }
  return { quadros: `/.tmp/${id}`, total: readdirSync(d).length - 1, qps: aula.qps };
};
const temImagem = voz && execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', voz]).toString().trim();
pronta.voce = temImagem ? { ...aula.voce, ...extrair(voz, 1600) } : null;
for (const c of pronta.cenas) if (c.tipo === 'midia') {
  const f = local(c.arquivo);
  if (/\.(mp4|webm|mov)$/i.test(f)) Object.assign(c, extrair(f, 1400, (c.de ?? 0) + c.fim - c.ini + 1)); else c.arquivo = '/@/' + encodeURIComponent(f);
}

// 4. página servida só neste computador
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const permitidos = new Set(pronta.cenas.filter((c) => c.arquivo?.startsWith('/@/')).map((c) => decodeURIComponent(c.arquivo.slice(3))));
const srv = createServer((q, s) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = u.startsWith('/@/') ? u.slice(3) : path.join(RAIZ, path.normalize(u));
  if ((u.startsWith('/@/') ? !permitidos.has(f) : !f.startsWith(RAIZ + path.sep)) || !existsSync(f) || !statSync(f).isFile()) { s.writeHead(404).end(); return; }
  s.writeHead(200, { 'content-type': TIPO[path.extname(f)] ?? 'application/octet-stream' }); createReadStream(f).pipe(s);
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const URL_ = `http://127.0.0.1:${srv.address().port}/motor/index.html`;
const { chromium } = await import('playwright');
// usa o Chromium do Playwright; se faltar a versão certa, aceita CHROME=<caminho> ou outra versão já baixada
const achaChrome = () => {
  if (process.env.CHROME) return process.env.CHROME;
  if (existsSync(chromium.executablePath())) return undefined;
  const b = path.join(homedir(), '.cache/ms-playwright');
  if (existsSync(b)) for (const d of readdirSync(b).filter((x) => /^chromium-\d+$/.test(x)).sort((x, y) => y.split('-')[1] - x.split('-')[1])) for (const x of readdirSync(path.join(b, d))) if (existsSync(path.join(b, d, x, 'chrome'))) return path.join(b, d, x, 'chrome');
  parar('falta o navegador. Rode: npx playwright install chromium');
};
const abrir = async () => {
  const n = await chromium.launch({ executablePath: achaChrome(), args: ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.env.GL ? [`--use-angle=${process.env.GL}`] : []), '--enable-unsafe-swiftshader'] });
  const [w, h] = pronta.formato === '9x16' ? [1080, 1920] : [1920, 1080];
  const p = await n.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => console.log('página: ' + e.message)); p.on('console', (m) => m.type() === 'error' && console.log('página: ' + m.text()));
  await p.goto(URL_); await p.waitForFunction('window.pronto'); await p.evaluate((a) => window.montar(a), pronta);
  return { n, p };
};
mkdirSync(SAIDA, { recursive: true });
const foto = (p) => p.screenshot({ type: 'jpeg', quality: 95 });

if (cmd === 'folha') { // um quadro no fim de cada cena: é aqui que se corrige antes de gerar
  const { n, p } = await abrir(), d = path.join(SAIDA, 'quadros'); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
  let ruins = 0;
  for (const [i, c] of pronta.cenas.entries()) {
    for (const [z, t] of [[0, c.ini + (c.fim - c.ini) * 0.45], [1, Math.max(c.ini, c.fim - 0.3)]]) {
      await p.evaluate((x) => window.desenhar(x), t);
      for (const m of await p.evaluate(() => window.medir())) { ruins++; console.log(`✕ cena ${i + 1} (${t.toFixed(1)} s): ${m}`); }
      if (z) writeFileSync(path.join(d, `${String(i + 1).padStart(2, '0')}.jpg`), await foto(p));
    }
  }
  await p.evaluate((x) => window.desenhar(x), 0); writeFileSync(path.join(SAIDA, 'capa.jpg'), await foto(p));
  await n.close(); srv.close();
  const col = pronta.formato === '9x16' ? 6 : 4;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(d, '%02d.jpg'), '-vf', `scale=${pronta.formato === '9x16' ? 300 : 480}:-1,tile=${col}x${Math.ceil(pronta.cenas.length / col)}:padding=8:margin=8`, '-frames:v', '1', path.join(SAIDA, 'folha.jpg')]);
  console.log(`${ruins ? '✕ ' + ruins + ' defeito(s) na tela' : '✓ nada cortado nem por cima do rosto'}\nfolha: ${path.join(SAIDA, 'folha.jpg')}`); process.exit(ruins ? 1 : 0);
}

// 5. gerar: cada trabalhador desenha um pedaço; o FFmpeg junta com o som
const total = Math.round(pronta.duracao * aula.qps), T = Math.max(1, +op('trabalhadores', 4)), t0 = Date.now(), partes = [];
let feitos = 0;
await Promise.all(Array.from({ length: T }, async (_, k) => {
  const de = Math.floor((total * k) / T), ate = Math.floor((total * (k + 1)) / T), f = path.join(SAIDA, `parte-${k}.mp4`); partes[k] = f;
  const { n, p } = await abrir();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(aula.qps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, no) => ff.on('close', (c) => (c ? no(new Error('FFmpeg parou')) : ok())));
  for (let i = de; i < ate; i++) {
    await p.evaluate((x) => window.desenhar(x), i / aula.qps);
    if (!ff.stdin.write(await foto(p))) await new Promise((ok) => ff.stdin.once('drain', ok));
    if (++feitos % 150 === 0) console.log(`${feitos}/${total} quadros, ${((Date.now() - t0) / feitos).toFixed(0)} ms cada`);
  }
  ff.stdin.end(); await fim; await n.close();
}));
srv.close();
writeFileSync(path.join(SAIDA, 'partes.txt'), partes.map((f) => `file '${f}'`).join('\n'));
const final = path.join(SAIDA, 'video.mp4'), trilha = aula.trilha && existsSync(local(aula.trilha)) ? local(aula.trilha) : null, D = pronta.duracao;
const ent = ['-f', 'concat', '-safe', '0', '-i', path.join(SAIDA, 'partes.txt')], filtro = [];
if (voz) { ent.push('-i', voz); filtro.push(`[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-13.5:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:${D}[v]`); }
if (trilha) { ent.push('-stream_loop', '-1', '-i', trilha); filtro.push(`[${voz ? 2 : 1}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-${voz ? 34 : 20}:TP=-3,aresample=48000,atrim=0:${D},afade=t=in:d=1,afade=t=out:st=${D - 2}:d=2[m]`); }
if (voz && trilha) filtro.push('[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.86:level=false[a]');
const som = voz && trilha ? '[a]' : voz ? '[v]' : trilha ? '[m]' : null;
execFileSync('ffmpeg', ['-v', 'error', '-y', ...ent, ...(filtro.length ? ['-filter_complex', filtro.join(';')] : []), '-map', '0:v', ...(som ? ['-map', som, '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-t', String(D), '-movflags', '+faststart', final]);
partes.forEach((f) => rmSync(f)); rmSync(path.join(SAIDA, 'partes.txt'));
console.log(`✓ ${final} · ${dura(final).toFixed(1)} s · feito em ${((Date.now() - t0) / 60000).toFixed(1)} min`);
process.exit(0);
