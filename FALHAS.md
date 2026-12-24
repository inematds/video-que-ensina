# Falhas

| data | o que quebrou | menor correção | tipo |
|---|---|---|---|
| 24/12/2026 | A cena "Peça" entrava no meio de "Não peça para…" e durava 0,2 s | a busca da deixa começa depois da frase inteira da cena anterior | infra |
| 24/12/2026 | Primeira maquete com a cidade densa: o carro laranja sumia entre os prédios | praça vazia no centro (`vazio: 2`), prédios baixos no meio, herói 2,3 vezes maior | prompt |
| 24/12/2026 | Título branco sobre janelas acesas, difícil de ler | sombra azul só do lado do texto | infra |
| 24/12/2026 | O título ficava em cima do rótulo de um satélite | a `folha` passou a acusar texto sobre rótulo | infra |
| 24/12/2026 | O contador da distância saía da tela em 17.663 km, sem chegar a 20.000 | regra nova: número que não termina de contar antes do fim da cena impede de gerar | infra |
| 24/12/2026 | A ferramenta de tempo ouvia toda gravação como português | sem `--idioma`, o Whisper descobre a língua | infra |
| 24/12/2026 | Fundo preto em cenas sem maquete, só no vídeo gerado: cada trabalhador começa num ponto, e o quadro 3D nunca desenhado é preto | esconder o quadro 3D quando a cena não tem maquete; olhar uma folha do vídeo pronto, não só a das cenas | infra |
