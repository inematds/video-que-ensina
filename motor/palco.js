// O palco 3D: luz, piso, objetos da maquete, sinais e câmera. Tudo é função do segundo `t`.
import * as T from 'three';
import { PECAS, COR } from './pecas.js';

export const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const sai = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - (1 - x) ** 3; };
const mist = (a, b, k) => a + (b - a) * k;
const vet = (v, p) => (Array.isArray(v) ? v : p);

export function criarPalco(canvas, L, A) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(L, A, false); r.setPixelRatio(1);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.25;
  const cam = new T.PerspectiveCamera(34, L / A, 0.1, 200);
  const mundos = {};
  const cinza = new T.MeshLambertMaterial({ color: '#b9c0cc', flatShading: true });

  function criarMundo(def) {
    const cena = new T.Scene(); cena.fog = new T.Fog('#1b46c4', 26, 74);
    cena.add(new T.HemisphereLight('#9db8ff', '#0c1c66', 1.7));
    const sol = new T.DirectionalLight('#ffffff', 3.1); sol.position.set(9, 16, 10); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 60 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
    const contra = new T.DirectionalLight('#6fa0ff', 1.6); contra.position.set(-10, 6, -12);
    cena.add(sol, contra);
    if (def.grade !== false) { const g = new T.GridHelper(120, 60, '#5f8cff', '#3f6cf0'); g.position.y = -0.31; g.material.transparent = true; g.material.opacity = 0.4; cena.add(g); }
    const objs = def.objetos.map((d) => {
      if (d.tipo === 'sinal') return criarSinal(cena, d);
      const g = PECAS[d.tipo](d); cena.add(g); return { d, g };
    });
    const porNome = Object.fromEntries(objs.filter((o) => o.d.nome).map((o) => [o.d.nome, o]));
    return { cena, objs, porNome, sol, luz: def.luz };
  }

  // sinal: pontos de luz que viajam de um objeto a outro, com a linha por onde passam
  function criarSinal(cena, d) {
    const g = new T.Group(), cor = COR[d.cor ?? 'branco'] ?? d.cor;
    const linha = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 1, 6), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.4 }));
    const pulsos = Array.from({ length: 4 }, () => new T.Mesh(new T.SphereGeometry(0.13, 12, 10), new T.MeshBasicMaterial({ color: cor })));
    g.add(linha, ...pulsos); cena.add(g);
    return { d, g, linha, pulsos };
  }

  function posicao(o, t) {
    const d = o.d; let p = [...vet(d.pos, [0, 0, 0])], gi = d.giro ?? 0, e = d.escala ?? 1;
    for (const mv of d.move ?? []) {
      const k = suave((t - mv.t) / (mv.dur ?? 1.5)); if (k <= 0) continue;
      if (mv.para) p = p.map((v, i) => mist(v, mv.para[i], k));
      if (mv.giro !== undefined) gi = mist(gi, mv.giro, k);
      if (mv.escala !== undefined) e = mist(e, mv.escala, k);
    }
    if (d.flutua) p[1] += Math.sin(t * 1.3 + p[0]) * d.flutua;
    if (d.gira) gi += t * d.gira;
    let s = 1;
    if (d.tSurge !== undefined) { const k = (t - d.tSurge) / 0.6; s = k <= 0 ? 0 : sai(k) * (1 + 0.12 * Math.sin(Math.min(1, k) * Math.PI)); }
    if (d.tSome !== undefined) s *= 1 - suave((t - d.tSome) / 0.4);
    return { p, gi, e: e * s };
  }

  // `luz`: nome do objeto de onde vem a luz. Se ele anda, a sombra anda junto
  const iluminar = (w) => { const o = w.luz && w.porNome[w.luz]; if (o) w.sol.position.copy(o.g.position).setY(Math.max(1.5, o.g.position.y)).normalize().multiplyScalar(24); };
  const v1 = new T.Vector3(), v2 = new T.Vector3(), cima = new T.Vector3(0, 1, 0);
  function atualizar(w, t) {
    for (const o of w.objs) if (o.d.tipo !== 'sinal') {
      const { p, gi, e } = posicao(o, t);
      o.g.visible = e > 0.001; o.g.position.set(...p); o.g.rotation.set(0, (gi * Math.PI) / 180, ((o.d.inclina ?? 0) * Math.PI) / 180); o.g.scale.setScalar(Math.max(e, 0.001));
    }
    for (const o of w.objs) if (o.d.tipo === 'sinal') {
      const k = o.d.tSurge === undefined ? 1 : suave((t - o.d.tSurge) / 0.6);
      const a = w.porNome[o.d.de], b = w.porNome[o.d.ate];
      o.g.visible = k > 0 && a.g.visible && b.g.visible && !(o.d.tSome !== undefined && t > o.d.tSome); if (!o.g.visible) continue;
      v1.copy(a.g.position); v2.copy(b.g.position); v2.y += o.d.alto ?? 0.8;
      const fim = v1.clone().lerp(v2, k), dir = fim.clone().sub(v1), c = dir.length();
      o.linha.position.copy(v1).addScaledVector(dir, 0.5); o.linha.scale.set(1, c, 1); o.linha.quaternion.setFromUnitVectors(cima, dir.normalize());
      o.pulsos.forEach((p, i) => { const f = ((t * (o.d.vel ?? 0.6)) + i / o.pulsos.length) % 1; p.position.lerpVectors(v1, fim, f); });
    }
  }

  // câmera em números: alvo, distância, giro (graus) e altura (graus). `area` é onde a maquete deve aparecer no quadro.
  function mirar(c, t, area) {
    const de = { alvo: [0, 1, 0], dist: 16, giro: 30, altura: 28, ...c.camera?.de }, pa = { ...de, ...c.camera?.para };
    const k = suave((t - c.ini) / (c.camera?.dur ?? Math.max(2, c.fim - c.ini)));
    const alvo = de.alvo.map((v, i) => mist(v, pa.alvo[i], k)), dist = mist(de.dist, pa.dist, k);
    const g = (mist(de.giro, pa.giro, k) * Math.PI) / 180, h = (mist(de.altura, pa.altura, k) * Math.PI) / 180;
    cam.position.set(alvo[0] + dist * Math.cos(h) * Math.sin(g), alvo[1] + dist * Math.sin(h), alvo[2] + dist * Math.cos(h) * Math.cos(g));
    cam.lookAt(...alvo);
    cam.zoom = A > L ? 0.4 + 0.24 * (area.a / 1050) : Math.min(1, area.a / A, 0.42 + (area.l / L) * 0.62);
    cam.setViewOffset(L, A, -(area.x + area.l / 2 - L / 2), -(area.y + area.a / 2 - A / 2), L, A);
  }

  return {
    preparar(defs) { for (const [n, d] of Object.entries(defs ?? {})) mundos[n] = criarMundo(d); },
    desenhar(c, t, area) {
      r.setScissorTest(false); r.setViewport(0, 0, L, A);
      if (!c?.mundo) { r.clear(); return null; }
      const w = mundos[c.mundo]; atualizar(w, t); iluminar(w); mirar(c, t, area); cam.updateMatrixWorld();
      r.render(w.cena, cam);
      let corte = null;
      if (c.rascunho) { // à esquerda da divisória, a mesma maquete ainda sem cor nem sombra
        corte = 1 - suave((t - (c.rascunho.t ?? c.ini)) / (c.rascunho.dur ?? 2.5));
        const x = Math.round(area.x + area.l * corte) ;
        if (corte > 0) { r.setScissorTest(true); r.setScissor(0, 0, x, A); w.cena.overrideMaterial = cinza; r.shadowMap.enabled = false; r.autoClear = true; r.render(w.cena, cam); w.cena.overrideMaterial = null; r.shadowMap.enabled = true; r.setScissorTest(false); }
        corte = corte > 0 ? x : null;
      }
      // onde ficam os rótulos dos objetos
      const rot = [];
      for (const o of w.objs) if (o.d.rotulo && o.g.visible) {
        v1.copy(o.g.position); v1.y += o.d.rotuloAlto ?? 2.4; v1.project(cam);
        rot.push({ texto: o.d.rotulo, x: ((v1.x + 1) / 2) * L, y: ((1 - v1.y) / 2) * A, forca: Math.min(1, o.g.scale.x / (o.d.escala ?? 1)) });
      }
      return { rot, corte };
    },
  };
}
