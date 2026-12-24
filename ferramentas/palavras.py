#!/usr/bin/env python3
"""Descobre em que segundo cada palavra foi dita na sua gravação. Roda no seu computador (Whisper local).
Uso: python3 ferramentas/palavras.py minha-gravacao.mp4 [--modelo small] [--idioma pt]
Sem --idioma, ele descobre a língua sozinho.
Precisa de: pip install faster-whisper"""
import argparse, json, pathlib, sys
a = argparse.ArgumentParser(); a.add_argument("arquivo"); a.add_argument("--modelo", default="small"); a.add_argument("--idioma", default=None)
o = a.parse_args(); f = pathlib.Path(o.arquivo)
if not f.exists(): sys.exit(f"ERRO: não achei {f}")
try: from faster_whisper import WhisperModel
except ImportError: sys.exit("ERRO: falta o Whisper local. Rode: pip install faster-whisper")
seg, _ = WhisperModel(o.modelo, compute_type="int8").transcribe(str(f), language=o.idioma, word_timestamps=True)
p = [{"p": w.word.strip(), "ini": round(w.start, 3), "fim": round(w.end, 3)} for s in seg for w in s.words]
if not p: sys.exit("ERRO: não ouvi nenhuma palavra nessa gravação")
s = f.with_suffix(".palavras.json"); s.write_text(json.dumps(p, ensure_ascii=False), encoding="utf-8")
print(f"ok: {len(p)} palavras em {s}")
