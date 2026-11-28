# Passos do release v2.5.0

1. Commit `f201ce1` otimizações do bgamerson-cs2-optimizer (Game Mode, telemetria NVIDIA, CEIP, Copilot, efeitos visuais, IRQ core 0) já no ar na `main`.
2. Tag `v2.5.0` disparada, aguardando build do `release.yml`.
3. Quando o CI verde: preencher corpo da release (`notes-v2.5.0.md`), atualizar `releases-data.json` via `node docs/video/gen-releases-data.js`, redeploy Pages.
