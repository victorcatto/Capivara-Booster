# Capivara Booster v3.0.4

## PT-BR
- Corrige a visibilidade dos botões do Quick Boost e do CS2 em janelas compactas, mantendo os controles sempre acessíveis.
- Reorganiza o painel de ping para uma faixa compacta com chips por jogo, sem overflow horizontal.
- Adiciona navegação lateral mobile com botão de menu, backdrop e fechamento por Escape.
- Reforça o speedtest: falha claramente quando o TCP não responde, calcula jitter pela média das diferenças entre amostras, exige exatamente 10 MB no download e confirma o status HTTP no upload.
- Protege a página do CS2 contra resposta nula do backend e exibe N/A nos cards quando a telemetria não estiver disponível.
- Esclarece na página de Rede que o ping medido é TCP até o Cloudflare Anycast, não o ping do servidor do jogo.

## EN-US
- Fixes Quick Boost and CS2 button visibility in compact windows, keeping controls always accessible.
- Reorganizes the ping panel into a compact chip strip with no horizontal overflow.
- Adds mobile sidebar navigation with a menu button, backdrop, and Escape-to-close.
- Hardens the speedtest: fails clearly when TCP does not respond, computes jitter as the mean of neighboring sample differences, requires exactly 10 MB on download, and confirms the HTTP status on upload.
- Protects the CS2 page against a null backend response and shows N/A on cards when telemetry is unavailable.
- Clarifies on the Network page that the measured ping is TCP to Cloudflare Anycast, not game-server ping.
