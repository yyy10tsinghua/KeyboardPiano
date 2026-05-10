# KeyMuse Studio

KeyMuse Studio 是一款键盘演奏桌面应用。它支持两种核心玩法：

- 跟弹模式：选择内置曲目或导入 MIDI 文件后，任意按键都会触发下一步旋律或和弦。
- 专业模式：每个键盘按键映射到固定钢琴音阶，支持多键同时按下形成和弦，也可自定义每个键位的音高。

## 功能

- 10 首内置曲目，包含单音旋律和和弦片段。
- 支持 `.mid` / `.midi` 文件导入。
- 导入时校验 Standard MIDI File 头、轨道、节拍分辨率、有效音符数量、打击乐通道、事件规模和和弦密度。
- Tone.js PolySynth 发声，支持多音同时播放。
- 自定义键位映射保存在本地。
- Electron + electron-builder 桌面打包配置。

## 开发

```bash
npm install
npm run dev
```

## Web 构建

```bash
npm run build
npm run preview
```

## 桌面运行与分发

开发预览桌面壳：

```bash
npm run desktop
```

生成 Windows 可分发安装包和便携版：

```bash
npm run dist:win
```

产物会输出到 `release/`。当前已验证的免安装分发包是：

- `KeyMuse-Studio-1.0.0-win-x64-unpacked.zip`：解压后运行 `KeyMuse Studio.exe`。

`dist:win` 配置也包含以下 electron-builder 目标，完整运行完成后会生成：

- `KeyMuse Studio-Setup-1.0.0-x64.exe`：Windows 安装包。
- `KeyMuse Studio-Portable-1.0.0-x64.exe`：单文件便携版。

如果 Electron 或 electron-builder 辅助二进制从 GitHub 下载较慢，可以在 PowerShell 中先设置镜像源：

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
npm run dist:win
```

如果需要跨平台打包，可运行：

```bash
npm run dist
```

## MIDI 导入建议

- 优先使用主旋律轨道清晰的 MIDI 文件。
- 大型交响或密集编曲可以导入，但跟弹事件会很多，实际演奏体验可能偏长。
- MIDI 第 10 通道通常是打击乐，导入时会被忽略。