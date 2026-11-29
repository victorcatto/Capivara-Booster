Referências extraídas do guia bgamerson-cs2-optimizer (https://github.com/bg9m9r/bgamerson-cs2-optimizer):

## Registro e Sistema (Windows 11/10)

### Planos de energia
- Power plan command: `powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61`
- Windows 11: "Optimizations for windowed games" em Settings → System → Display → Graphics

### Configurações de energia NVIDIA Control Panel
- Global Settings → Shader Cache Size: Disable
- Delete shader cache files:
  * DXCache & GLCache (vazie os conteúdos)
  * NVIDIA Corporation → NV_Cache (se presente, vazie)
  * Disk Cleanup: exclua apenas DirectX Shader Cache
- Shader Cache Size ≥ 100GB ou Infinite (após aplicar e rebootar)
- Limpeza PoE2 específica: exclua conteúdo de `ShaderCacheD3D12` e da pasta de minimapa (apenas arquivos)

### Otimizações por jogo
#### Path of Exile 2
##### In-game settings
- Renderer: DirectX 12 (padrão) ou Vulkan (testar)
- Display Mode: Fullscreen (lower input latency) ou Windowed/Borderless (task switching)
- V-Sync: 60Hz → Adaptive; 144Hz+ → Off
- Dynamic Resolution: ON
- Upscaling:
  * NVIDIA: DLSS; testar Balanced → Performance → Ultra Performance
  * AMD: FSR com mesmo mindset Balanced/Performance/Ultra
  * NIS: funciona em todos os jogos; pode ficar "soft" no UI; aumente Sharpness
* Detail tweaks:
  * Texture Quality = Medium, Texture Filtering = 4x ou 8x
  * Reflections: Low, Shadows: Low, Sun Shadows: Low, Lights: Low, Bloom: Minimal, Water Detail: Low
* Dynamic Culling: ON
* Foreground FPS cap: 2–3 FPS abaixo do refresh (ex.: 144Hz → 142)
* Background FPS: 30
* Triple Buffering: Off = snappier; On = smoother; testar
* Dynamic Culling & Engine Multithreading: ON; Target Framerate: 120
* Disable FPS Graph overlay após setup
- Channels = Low, Disable Reverb, Mute in Background = ON

##### Config file (poe2_production_Config.ini)
- `vsync = Off` (se for usar V-Sync, não mudar)
- `reduce_user_interface_animations = true`
- `dynamic_resolution_fps`:
  * 144Hz: `120–130`
  * 165Hz: `138–150`
  * 240Hz+: cerca de `200`
- Backup antes da edição → setar Read-only para travar valores (opcional)
- After any changes → restore .ini backup se necessário

##### Windows 11 (Windowed Gaming Optimization)
- Settings → System → Display → Graphics → Default graphics settings → Enable “Optimizations for windowed games.”

##### NVIDIA/AMD Prep : Clean Shader Caches
1. NVIDIA Control Panel → Global Settings → Shader Cache Size: Disable → Apply → Reboot
2. Exclua os arquivos:
   * DXCache & GLCache (vazie)
   * NVIDIA Corporation → NV_Cache (se presente, vazie)
3. Shader Cache Size ≥ 100GB ou Infinite (após reboot)
4. Delete PoE2-specific: `ShaderCacheD3D12` e pasta de minimapa (apenas arquivos)

##### NVIDIA Control Panel : Per-App (PoE2)
- Program Settings: Adicionar o jogo e selecionar `PathOfExile_KG` (não o exe x64)
- Monitor Technology: G-SYNC Compatible (varia por GPU)
- Power Management Mode: Prefer Maximum Performance
- PhysX: Processor = sua GPU
- Desktop Size & Position:
  * Low-end: Scaling performed by Display
  * Higher-end: Scaling performed by GPU
- G-SYNC: enable para Windowed e Fullscreen

##### Windows Graphics & Power
- Settings → System → Display → Graphics: Add `PathOfExile_KG.exe` → Options → High Performance → Save
- Hardware-Accelerated GPU Scheduling (HAGS): testar On/Off
- Power Plan: unlock e selecionar Ultimate Performance em Control Panel (comando do pinned comment)

##### Issues & Fixes
- Monitor problems (flickering, scan lines): Revert V-Sync to default; desabilitar G-SYNC Compatible; certificar que vSync config config file correspondem
- Game feels slow after optimization → shader cache deve ser re-enable; se deixar desabilitado, game recompile shaders continuamente → slowdown persistente
- Game freezes → DXGI_ERROR_DEVICE_REMOVED → Windows TDR (GPU briefly "dies" e volta)
- PC specs (exemplo): Win 10, Ryzen 7 5800X3D, 64 GB RAM, RTX 4080, 3× SSD, 2 monitores, 1 capture card, monitor primário LG 27" 1080p 144Hz (preset RTS, response time Very Fast), Driver NVIDIA 581.15

[NOT RECOMMENDED]
- Editar poe2_production_Config.ini sem backup (sempre fazer backup primeiro)
- Escolher o exe x64 em NVIDIA Program Settings (selecionar apenas PathOfExile_KG)
- Excluir as pastas DXCache/GLCache (exclua apenas os arquivos)

## Sistema operacional
- Power plan command: `powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61`
- Windows 11 users → https://support.microsoft.com/en-us/windows/optimizations-for-windowed-games-in-windows-11-3f006843-2c7e-4ed0-9a5e-f9389e535952

Configuração em NVIDIA Control Panel
- Global Settings → Shader Cache Size: Disable
- Delete shader cache files
- Shader Cache Size ≥ 100GB ou Infinite (após reboot)
- Clean PoE2-specific caches

NVIDIA Control Panel : Per-App (PoE2)
- Program Settings: PathOfExile_KG
- Power Management Mode: Prefer Maximum Performance
- PhysX: Processor = sua GPU
- Desktop Size & Position: Scaling performed by GPU
- G-SYNC: enable para Windowed e Fullscreen

Windows Graphics & Power
- Settings → System → Display → Graphics: Add PathOfExile_KG.exe → Options → High Performance → Save
- Hardware-Accelerated GPU Scheduling (HAGS): testar On/Off
- Power Plan: Ultimate Performance

Sistema operacional
- Power plan command: `powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61`
