# Tarefas Finalizadas

## 2026-12-01
- 1-Click auditado: set_hpet_state agora propaga falha de bcdedit em vez de retornar sucesso cego.
- Debloat endurecido: snapshot com nome unico e falha explicita, rollback por lote, guardrail anti-cheat ampliado e restore validado por exit code.
- Debloat renovado: níveis Seguro/Avançado nos pacotes, chip de nível na UI, guardrails anti-cheat (bloqueia remoção de Xbox com jogos competitivos instalados) e snapshot antes da remoção.
- v3.0.5 publicada: console mostra link clicável para a versão nova, além do popup de atualização; build e CI Rust verdes.
- v3.0.4 publicada: botões Quick Boost e CS2 sempre visíveis em janelas compactas, painel de ping compacto, navegação mobile, speedtest endurecido (falha clara sem TCP, jitter médio, download de 10 MB exato, status HTTP no upload) e página de Rede com nota de ping TCP; backend Rust validado apenas por CI.

## 2026-11-30
- v3.0.1 publicada: aba Rede com speedtest (ping, jitter, download, upload), widget de servidores (CS2, VALORANT, LoL, PoE 2), updater com fallback e SHA verificado, backups sem undefined, CS2 sem alterar vídeo, painel e baixa latência refatorados, 1-Click restrito a GameDVR/captura com rollback pelo snapshot.


