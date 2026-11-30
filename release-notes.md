## Capivara Booster v3.0.0 (Major Release)

### PT-BR
- **Rollback Transacional (`v3.0.0`):** Snapshot automático em `snapshots/v3_pre_apply.json` (incluindo plano de energia original) e botão **Restaurar Padrão (v3.0.0)** para reverter chaves de registro, arquivos `.ini`/`.cfg`, plano de energia e limpar resquícios legados da v2.5.0.
- **Detecção Dinâmica de Hardware:** Topologia completa de CPU (núcleos físicos/lógicos, SMT, detecção híbrida P-Cores/E-Cores), arquitetura e VRAM da GPU (NVIDIA Pascal/Turing/Ampere/Ada/Blackwell, AMD RDNA, Intel Arc) e tipo de disco (`NVMe` / `SSD` / `HDD`).
- **Módulo League of Legends Refatorado:** Detecção multi-origem em cascata (metadados YAML/JSON da Riot, registro Uninstall, `RiotClientInstalls.json` e varredura de drives), diferenciação entre `LeagueClientUx.exe` e `Game\League of Legends.exe`, prioridade exclusiva no executável da partida, preservação total do **Riot Vanguard (`vgc` / `vgk.sys`)** e otimização de `Config\game.cfg`.
- **Counter-Strike 2 (Source 2):** Plano *Ultimate Performance* com `CPMINCORES=100` e `PROCTHROTTLEMIN=100` em AC/Desktop, `NtSetTimerResolution` nativo via FFI (`ntdll.dll`) sem overhead de PowerShell e compatibilidade estrita com VAC / FACEIT / Gamers Club.

### EN-US
- **Transactional Rollback (`v3.0.0`):** Automatic pre-apply snapshot in `snapshots/v3_pre_apply.json` (including active power plan GUID) plus **Restore Defaults (v3.0.0)** to revert registry keys, `.ini`/`.cfg` files, power scheme and clean up legacy v2.5.0 remnants.
- **Dynamic Hardware Detection:** Full CPU topology (physical/logical cores, SMT, hybrid P/E-Core detection), GPU architecture & VRAM, and storage type (`NVMe` / `SSD` / `HDD`).
- **League of Legends Overhaul:** Multi-source cascade detection (Riot YAML/JSON metadata, Uninstall registry, `RiotClientInstalls.json`, drive scan), strict separation of `LeagueClientUx.exe` vs `Game\League of Legends.exe`, exclusive match-binary priority, strict **Riot Vanguard (`vgc` / `vgk.sys`)** preservation, and `Config\game.cfg` optimization.
- **Counter-Strike 2 (Source 2):** *Ultimate Performance* with `CPMINCORES=100` and `PROCTHROTTLEMIN=100` on AC/Desktop, native `ntdll!NtSetTimerResolution` FFI (0.5ms) without PowerShell overhead, and full VAC / FACEIT / Gamers Club compatibility.
