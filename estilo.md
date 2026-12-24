# O estilo, em números

"Bonito" e "devagar" não dizem nada para uma IA. Este arquivo troca adjetivo por número. A sua IA deve ler antes de escrever uma aula.

## Estrutura

| Parte | O que aparece | Tempo |
|---|---|---|
| Capa | a pergunta ou a promessa, já escrita no primeiro quadro | 3 s no mínimo |
| Prova | o resultado, antes da explicação | 5 a 15 s |
| Passos | cada passo: número, por quê, demonstração, erro a evitar | 10 a 25 s cada |
| Fecho | uma frase que responde à pergunta da capa | 3 a 6 s |

## Ritmo

- Algo novo na tela a cada 2 a 3 s: cena, item, objeto que surge ou que anda.
- 8 s sem nada novo gera aviso. 14 s impede de gerar.
- A imagem entra na palavra que ela mostra, 0,12 s antes.

## Palco

- Azul em tudo: `#1f68fd` no centro, `#1233a4` no meio, `#0a1a68` na borda.
- **Uma coisa laranja por maquete** (`#ff7a1a`). É ela que os olhos seguem. Duas impedem de gerar.
- Vermelho só para alerta ou destino. Amarelo só para luz.
- Peças de blocos simples. Se a pessoa reconhece, está pronto.

## Câmera

| Em vez de | Escreva |
|---|---|
| "aproxime devagar" | `dist` de 20 para 18 (10%) em 3 s |
| "mostre de cima" | `altura` 34 graus |
| "dê uma volta" | `giro` de 0 para 24 graus |
| "mais dramático" | `altura` 12 graus, `dist` 14 |

- Um movimento por cena, num sentido só. Nunca aproxima e afasta na mesma cena.
- Mais de 35% de aproximação em menos de 3 s gera aviso: parece um tranco.

## Texto na tela

- Título: até 9 palavras. Cartão: até 80 letras. Lista: até 5 itens. Pedido digitado: até 230 letras.
- `*palavra*` destaca a palavra.
- Certo e errado levam ✓ e ✕, nunca só a cor.
- Legenda no vídeo em pé: até 3 palavras por vez.

## Você na tela

- Três lugares: `meia` (no máximo metade da tela), `canto` e `fora`.
- `meia` para falar com a pessoa. `canto` ou `fora` quando a maquete explica melhor.

## Som

- A voz na frente. Trilha opcional, bem baixa. Sem efeito sonoro nas trocas.
