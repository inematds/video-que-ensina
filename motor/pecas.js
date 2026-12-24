// Peças da maquete: tudo montado com caixas, cilindros e esferas. Sem arquivo 3D baixado.
import * as T from 'three';

export const COR = {
  heroi: '#ff7a1a', alerta: '#e5322d', branco: '#f2f6ff', azul: '#2f63e6', claro: '#7ea6ff',
  medio: '#3a5fc4', escuro: '#1b2f7d', noite: '#101f5c', preto: '#141a33', luz: '#ffe9a8', verde: '#2fbf71',
};
const mat = new Map();
const m = (cor, brilho = 0) => {
  const c = COR[cor] ?? cor, k = c + brilho;
  if (!mat.has(k)) mat.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.04, flatShading: true, emissive: brilho ? c : '#000', emissiveIntensity: brilho }));
  return mat.get(k);
};
const peca = (geo, cor, x = 0, y = 0, z = 0, brilho = 0) => {
  const o = new T.Mesh(geo, m(cor, brilho)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
};
const cx = (l, a, p, cor, x, y, z, b) => peca(new T.BoxGeometry(l, a, p), cor, x, y, z, b);
const cil = (r1, r2, a, cor, x, y, z, lados = 20, b) => peca(new T.CylinderGeometry(r1, r2, a, lados), cor, x, y, z, b);
const esf = (r, cor, x, y, z, b) => peca(new T.IcosahedronGeometry(r, 2), cor, x, y, z, b);
const junta = (...ps) => { const g = new T.Group(); g.add(...ps); return g; };
const giro = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };

// sorteio com semente: a mesma cidade em toda geração
export const sorteio = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function predio({ cor = 'medio', larg = 1.4, alt = 3, prof = 1.4, semente = 1 }) {
  const g = junta(cx(larg, alt, prof, cor, 0, alt / 2, 0), cx(larg * 0.5, 0.16, prof * 0.5, 'escuro', 0, alt + 0.08, 0));
  const r = sorteio(semente), geo = new T.BoxGeometry(0.18, 0.24, 0.03), lado = new T.BoxGeometry(0.03, 0.24, 0.18);
  for (let y = 0.5; y < alt - 0.25; y += 0.52) for (let k = -1; k <= 1; k++) {
    const acesa = r() > 0.62, c = acesa ? 'luz' : 'escuro', b = acesa ? 0.75 : 0;
    g.add(peca(geo, c, k * larg * 0.29, y, prof / 2 + 0.01, b), peca(lado, c, larg / 2 + 0.01, y, k * prof * 0.29, b));
  }
  return g;
}

export const PECAS = {
  predio,
  cidade({ lado = 5, semente = 7, passo = 3, vazio = 1 }) {
    const g = new T.Group(), r = sorteio(semente);
    g.add(cx(lado * passo * 2 + 4, 0.2, lado * passo * 2 + 4, 'azul', 0, -0.1, 0));
    for (let i = -lado; i <= lado; i++) {
      g.add(cx(1.1, 0.02, lado * passo * 2 + 4, 'escuro', i * passo + passo / 2, 0.015, 0), cx(lado * passo * 2 + 4, 0.021, 1.1, 'escuro', 0, 0.015, i * passo + passo / 2));
    }
    for (let i = -lado; i <= lado; i++) for (let j = -lado; j <= lado; j++) {
      if (Math.abs(i) < vazio && Math.abs(j) < vazio) continue;
      const alt = 0.7 + r() * 1.5 + Math.max(0, Math.max(Math.abs(i), Math.abs(j)) - vazio) * 0.55; // baixa no meio, alta na borda
      const p = predio({ cor: ['medio', 'azul', 'claro', 'medio'][Math.floor(r() * 4)], alt, larg: 1.45, prof: 1.45, semente: i * 31 + j * 7 + semente });
      p.position.set(i * passo, 0, j * passo); g.add(p);
    }
    return g;
  },
  chao({ larg = 14, prof = 10, cor = 'azul' }) { return junta(cx(larg, 0.3, prof, cor, 0, -0.15, 0)); },
  casa({ cor = 'claro' }) {
    const t = peca(new T.ConeGeometry(1.25, 0.9, 4), 'escuro', 0, 1.65, 0); t.rotation.y = Math.PI / 4;
    return junta(cx(1.6, 1.2, 1.6, cor, 0, 0.6, 0), t, cx(0.4, 0.7, 0.05, 'noite', 0, 0.35, 0.81), cx(0.34, 0.34, 0.05, 'luz', 0.5, 0.75, 0.81, 0.7));
  },
  carro({ cor = 'heroi' }) {
    const g = junta(cx(1.7, 0.42, 0.82, cor, 0, 0.42, 0), cx(0.95, 0.36, 0.72, cor, -0.08, 0.8, 0), cx(0.98, 0.24, 0.6, 'noite', -0.08, 0.8, 0), cx(0.8, 0.22, 0.74, 'noite', -0.08, 0.8, 0),
      cx(0.05, 0.12, 0.2, 'luz', 0.86, 0.45, 0.25, 0.9), cx(0.05, 0.12, 0.2, 'luz', 0.86, 0.45, -0.25, 0.9));
    for (const x of [-0.52, 0.52]) for (const z of [-0.42, 0.42]) g.add(giro(cil(0.2, 0.2, 0.14, 'preto', x, 0.2, z), Math.PI / 2));
    return g;
  },
  pessoa({ cor = 'heroi' }) {
    return junta(cx(0.2, 0.62, 0.22, 'noite', -0.13, 0.31, 0), cx(0.2, 0.62, 0.22, 'noite', 0.13, 0.31, 0), cx(0.56, 0.7, 0.32, cor, 0, 0.95, 0),
      cx(0.14, 0.6, 0.2, cor, -0.37, 0.96, 0), cx(0.14, 0.6, 0.2, cor, 0.37, 0.96, 0), cx(0.4, 0.4, 0.38, '#e9b48c', 0, 1.52, 0), cx(0.44, 0.14, 0.42, 'preto', 0, 1.75, 0));
  },
  celular({ cor = 'heroi' }) {
    return junta(cx(1.1, 2.1, 0.16, cor, 0, 1.05, 0), cx(0.98, 1.86, 0.02, 'noite', 0, 1.05, 0.09), cx(0.7, 0.12, 0.02, 'claro', 0, 1.65, 0.105, 0.5), cx(0.7, 0.8, 0.02, 'azul', 0, 1.05, 0.105, 0.4), cx(0.3, 0.05, 0.02, 'branco', 0, 0.3, 0.105, 0.5));
  },
  satelite({ cor = 'branco' }) {
    const g = junta(cx(0.7, 0.7, 0.9, cor, 0, 0, 0), giro(cil(0.36, 0.08, 0.26, 'claro', 0, -0.5, 0)), cx(0.3, 0.06, 0.06, 'claro', 0.5, 0, 0), cx(0.3, 0.06, 0.06, 'claro', -0.5, 0, 0));
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.add(cx(0.5, 0.04, 0.8, 'escuro', s * (0.92 + k * 0.54), 0, 0), cx(0.42, 0.05, 0.7, 'azul', s * (0.92 + k * 0.54), 0.005, 0, 0.35));
    return g;
  },
  antena({ cor = 'branco' }) {
    const g = new T.Group();
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const h = cil(0.05, 0.07, 3, cor, x * 0.28, 1.5, z * 0.28, 6); h.rotation.set(-z * 0.09, 0, x * 0.09); g.add(h); }
    for (let y = 0.5; y < 3; y += 0.6) g.add(cx(0.66 - y * 0.12, 0.05, 0.66 - y * 0.12, cor, 0, y, 0));
    return g.add(esf(0.14, 'alerta', 0, 3.15, 0, 0.9)), g;
  },
  pino({ cor = 'alerta' }) { return junta(giro(peca(new T.ConeGeometry(0.42, 1.1, 24), cor, 0, 0.55, 0), Math.PI), esf(0.5, cor, 0, 1.28, 0), esf(0.2, 'branco', 0, 1.3, 0.38)); },
  cubo({ cor = 'heroi', tam = 1 }) { return junta(cx(tam, tam, tam, cor, 0, tam / 2, 0)); },
  bola({ cor = 'heroi', tam = 0.6 }) { return junta(esf(tam, cor, 0, tam, 0, cor === 'luz' ? 1.4 : 0)); },
  arvore({ cor = 'claro' }) { return junta(cil(0.09, 0.12, 0.6, 'escuro', 0, 0.3, 0, 8), peca(new T.ConeGeometry(0.55, 0.9, 8), cor, 0, 0.95, 0), peca(new T.ConeGeometry(0.42, 0.8, 8), cor, 0, 1.4, 0)); },
  camera({ cor = 'branco' }) {
    const g = junta(cx(1.1, 0.8, 0.6, cor, 0, 0, 0), giro(cil(0.42, 0.42, 0.24, cor, -0.3, 0.75, 0), Math.PI / 2), giro(cil(0.34, 0.34, 0.24, cor, 0.42, 0.68, 0), Math.PI / 2),
      giro(cil(0.12, 0.12, 0.26, 'preto', -0.3, 0.75, 0), Math.PI / 2), giro(cil(0.1, 0.1, 0.26, 'preto', 0.42, 0.68, 0), Math.PI / 2), giro(cil(0.3, 0.18, 0.42, 'preto', 0.74, 0, 0), 0, 0, -Math.PI / 2));
    return g;
  },
  // cone de visão da câmera: as linhas que mostram o que ela enxerga
  visao({ alcance = 6, larg = 5, alt = 2.8 }) {
    const o = [0, 0, 0], q = [[alcance, alt / 2, -larg / 2], [alcance, alt / 2, larg / 2], [alcance, -alt / 2, larg / 2], [alcance, -alt / 2, -larg / 2]], v = [];
    q.forEach((p, i) => v.push(...o, ...p, ...p, ...q[(i + 1) % 4]));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    return junta(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })));
  },
  livro({ cor = 'heroi' }) { return junta(cx(1.5, 0.12, 2, cor, 0, 0.06, 0), cx(1.4, 0.26, 1.9, 'branco', 0.03, 0.24, 0), cx(1.5, 0.12, 2, cor, 0, 0.43, 0), cx(0.12, 0.48, 2, cor, -0.72, 0.24, 0)); },
  lampada({ cor = 'heroi' }) { return junta(esf(0.62, cor, 0, 1.25, 0, 0.55), cil(0.3, 0.26, 0.34, 'branco', 0, 0.56, 0), cil(0.24, 0.16, 0.2, 'escuro', 0, 0.3, 0)); },
  engrenagem({ cor = 'claro', dentes = 10 }) {
    const g = junta(giro(cil(0.8, 0.8, 0.3, cor, 0, 0, 0, 28), Math.PI / 2), giro(cil(0.28, 0.28, 0.34, 'escuro', 0, 0, 0), Math.PI / 2));
    for (let k = 0; k < dentes; k++) { const a = (k / dentes) * Math.PI * 2; g.add(giro(cx(0.26, 0.28, 0.3, cor, Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0), 0, 0, a)); }
    return g;
  },
  globo({ cor = 'azul', tam = 2 }) {
    const g = junta(esf(tam, cor, 0, 0, 0)), r = sorteio(4);
    for (let k = 0; k < 26; k++) { const u = r() * 6.283, v = Math.acos(2 * r() - 1), p = cx(0.5 + r() * 0.5, 0.12, 0.4 + r() * 0.5, 'claro', 0, 0, 0); p.position.setFromSphericalCoords(tam * 0.985, v, u); p.lookAt(0, 0, 0); p.rotateX(Math.PI / 2); g.add(p); }
    return g;
  },
  moeda({ cor = 'luz' }) { return junta(giro(cil(0.6, 0.6, 0.14, cor, 0, 0.6, 0, 28, 0.25), Math.PI / 2), giro(cil(0.42, 0.42, 0.16, 'heroi', 0, 0.6, 0, 28), Math.PI / 2)); },
  relogio({ cor = 'branco' }) { return junta(giro(cil(0.9, 0.9, 0.2, cor, 0, 0.9, 0, 32), Math.PI / 2), cx(0.07, 0.6, 0.04, 'preto', 0, 1.15, 0.13), cx(0.42, 0.07, 0.04, 'alerta', 0.18, 0.9, 0.13)); },
};
