# Tarefas do Capivara Booster

## Fila (próxima versão)
- Debloat renovado: níveis Seguro/Avançado, guardrails anti-cheat, snapshot/rollback e auditoria atualizada para Windows 10/11 24H2/25H2.
- Auditar scripts 1-Click e converter spawns repetidos de PowerShell/CMD em APIs nativas quando seguro.
- Revisão de responsividade de todas as telas em janelas 900x600 e 1024x720.
- Validar speedtest (seleção real de servidor, ping, jitter, download e upload) contra medição de referência.
- Confirmar licença e limites de redistribuição da API Speedtest.net antes de manter a integração.
- Pesquisar na internet por novos scripts de otimização testados e validar cada um antes de adicionar: disponibilizar o máximo possível com confirmação de funcionamento (foco PoE2 e CS2).
- Assinatura de código para reduzir o aviso do SmartScreen.

## Dependências
- **Depende do Victor:** testes reais em Windows (Registro, DPAPI, HPET, Defender, telemetria, driver 1 clique, relatório PDF); certificado de assinatura de código, se desejar reduzir o aviso do SmartScreen.
- **Depende do Claude:** confirmar releases, manter CI verde e evoluir a UI.
- **Depende de outra pessoa:** autoridade certificadora, caso seja usada assinatura de código.

