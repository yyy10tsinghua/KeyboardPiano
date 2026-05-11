# KeyMuse Studio

<p align="right">
	Language: <a href="#english">English</a> | <a href="#chinese">中文</a>
</p>

![KeyMuse Studio UI](docs/keymuse-studio-ui.png)

<a id="english"></a>
<details open>
<summary><strong>English</strong></summary>

KeyMuse Studio is a desktop app for playing piano with your computer keyboard. It supports two core modes:

- Guided mode: select a built-in song or import a MIDI file, then any key triggers the next melody note or chord.
- Pro mode: each keyboard key maps to a fixed piano pitch, supports multi-key chords, and allows custom pitch mapping for each key.

## Features

- 10 built-in songs, including single-note melodies and chord passages.
- Import `.mid` / `.midi` files.
- Validates the Standard MIDI File header, tracks, ticks-per-beat resolution, usable note count, percussion channel, event scale, and chord density during import.
- Tone.js PolySynth playback with simultaneous polyphony.
- Full main keyboard mapping: number row, letters, common punctuation, Backspace, Tab, Caps, Enter, Shift, and Space. Numpad is not included.
- Custom key mappings are saved locally and visualized in the UI with a complete main keyboard layout.
- Desktop version enables background play by default, so keys can still trigger sound while typing or coding in other apps. It can be turned off in the UI.
- Electron + electron-builder desktop packaging configuration.

Background play uses system-level key events. It only passes physical key codes to the app for sound playback and does not save typed content. The feature is enabled by default in the desktop app.
Because background play depends on a Windows global keyboard listener service, some security software may warn about potential risk when the app is compressed or distributed. For official releases, code signing is recommended, with release notes explaining why this permission is needed.

## Development

```bash
npm install
npm run dev
```

## Web Build

```bash
npm run build
npm run preview
```

## Desktop Run and Distribution

Development preview with the desktop shell:

```bash
npm run desktop
```

Create Windows installer and portable builds:

```bash
npm run dist:win
```

Build output is written to `release/`. The currently verified no-install distribution directory is:

- `release/win-unpacked/`: run `KeyMuse Studio.exe` inside this folder.

If you want to distribute it as a zip, allow the global keyboard listener service file in your security software first, then compress `release/win-unpacked/` into a zip file. Current Windows security components may block `WinKeyServer.exe`; it is the local keyboard listener service required by background play.

The `dist:win` configuration also includes these electron-builder targets, which are generated when the full build completes:

- `KeyMuse Studio-Setup-1.0.0-x64.exe`: Windows installer.
- `KeyMuse Studio-Portable-1.0.0-x64.exe`: single-file portable build.

If Electron or electron-builder helper binaries download slowly from GitHub, set mirror sources in PowerShell first:

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
npm run dist:win
```

For cross-platform packaging, run:

```bash
npm run dist
```

## MIDI Import Tips

- Prefer MIDI files with a clear main melody track.
- Large orchestral or densely arranged MIDI files can be imported, but guided playback may contain many events and feel long in practice.
- MIDI channel 10 is usually percussion and is ignored during import.

</details>

<a id="chinese"></a>
<details>
<summary><strong>中文</strong></summary>

KeyMuse Studio 是一款键盘演奏桌面应用。它支持两种核心玩法：

- 跟弹模式：选择内置曲目或导入 MIDI 文件后，任意按键都会触发下一步旋律或和弦。
- 专业模式：每个键盘按键映射到固定钢琴音阶，支持多键同时按下形成和弦，也可自定义每个键位的音高。

## 功能

- 10 首内置曲目，包含单音旋律和和弦片段。
- 支持 `.mid` / `.midi` 文件导入。
- 导入时校验 Standard MIDI File 头、轨道、节拍分辨率、有效音符数量、打击乐通道、事件规模和和弦密度。
- Tone.js PolySynth 发声，支持多音同时播放。
- 支持主键盘区全键位映射：数字行、字母、常用标点、Backspace、Tab、Caps、Enter、Shift 和 Space，不包含数字小键盘。
- 自定义键位映射保存在本地，并在界面中以完整主键盘布局可视化。
- 桌面版默认开启后台演奏，切到其他软件打字或编程时也能触发对应声音，也可在界面中手动关闭。
- Electron + electron-builder 桌面打包配置。

后台演奏使用系统级按键事件，只传递物理按键代号给应用用于发声，不保存输入内容。该功能在桌面版启动时默认开启。
由于后台演奏依赖 Windows 全局键盘监听服务，部分安全软件可能会在压缩或分发时提示潜在风险；正式发布建议进行代码签名，并在发布说明中解释该权限用途。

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

产物会输出到 `release/`。当前已验证的免安装分发目录是：

- `release/win-unpacked/`：运行其中的 `KeyMuse Studio.exe`。

如需压缩分发，可在安全软件允许全局键盘监听服务文件后，将 `release/win-unpacked/` 压缩成 zip。当前 Windows 安全组件可能会拦截其中的 `WinKeyServer.exe`，这是后台演奏功能所需的本地键盘监听服务。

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

</details>