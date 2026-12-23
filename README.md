# Meridiano

Um app de previsão do tempo em um arquivo só. HTML, CSS e JavaScript puros, sem build, sem framework, sem dependência: abrir o `index.html` já roda.

**Ver rodando:** https://rmanzarotto.github.io/meridiano/

## O que tem dentro

Quatro telas e uma folha de detalhe.

* **Agora.** A temperatura do momento, o resumo em prosa do dia, as próximas horas que você percorre com o scrubber e dez cartões de instrumento (qualidade do ar, índice UV, umidade, vento, chuva, pressão, visibilidade, nascer e pôr do sol, fase da lua e a amplitude das 24 h).
* **Previsão.** Dez dias com a faixa de mínima e máxima em escala comum, a tendência de 30 dias contra a média histórica e a curva de temperatura hora a hora do período inteiro.
* **Radar.** A próxima hora minuto a minuto, o quadro de alertas, as próximas 12 horas, o acumulado por dia e onde está chovendo agora entre os 18 locais monitorados.
* **Locais.** Favoritos, 79 cidades de sugestão e um filtro por condição do céu. A busca abre com `⌘K` ou `Ctrl+K`.

Cada cartão abre uma folha de detalhe com o dado inteiro, não um resumo maior.

## Como foi feito

O céu é desenhado em canvas e muda com a hora e a condição de cada local, não com um tema claro ou escuro. Quando o céu escurece, a tipografia inteira troca de regime para continuar legível; é a mesma estrutura, nunca uma segunda folha de estilo.

Os ícones de clima são vetoriais, feitos à mão para o projeto. As bandeiras também: emoji de bandeira não renderiza no Windows, que é justamente onde o app roda.

Auditado em WCAG AA, sem falhas de contraste.

## O processo

O processo inteiro está documentado: o problema e o benchmark de doze produtos, as nove decisões com o custo de cada uma, as fundações, a biblioteca de componentes, os fluxos, as telas anotadas região por região, os estados de erro e o responsivo.

**Sem precisar de Figma:** [processo/](processo/) traz as 49 pranchas em imagem, com índice.

**No Figma, com protótipo navegável:** https://www.figma.com/design/sAAUg0jY3OksP25dVSfbhi/Meridiano

## Créditos

Criado por Rafael Manzarotto.
