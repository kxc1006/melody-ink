# 音迹 · Melody Ink

听着找音，跟着敲节奏，再添上贝斯或吉他。用鼠标或手指就能写多声部旋律，无需识谱或打开麦克风。

Melody Ink is a browser-based melody sketchbook. Find pitches by ear, tap a rhythm, layer instruments, and export a multitrack MIDI file or a WAV mix. No microphone, server-side storage, or build step is required.

## 本地运行

在项目根目录启动静态服务器。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

用支持 Web Audio 的浏览器打开 [音迹](http://127.0.0.1:8000/)。生成 WAV 还需要浏览器支持 OfflineAudioContext。

## 写一首合奏曲

1. 打开示例《初晴》试听，或点「新建」开始空白作品。
2. 在「找音高」画布的末尾上下滑动试听，松手记下。已有音符的整列都可以改音，左右滑动画布或滚动鼠标滚轮浏览长旋律。
3. 切到「敲节奏」，每个音按一次。按住决定音长，松开到下一次按下之间的时间决定停顿。也可以点「编辑」调整。
4. 点乐器名旁的「＋」添加声部。可以复制旋律再修改，也可以先拖动进度，让新声部从指定位置加入。点乐器名切换声部、换音色、调音量或静音。
5. 拖动进度条复听，选择 0.5× 到 2× 调整试听速度。修改 BPM 会同时改变所有声部和导出速度。
6. 导出 WAV 合奏音频或 MIDI 分轨文件。导出时会跳过静音声部，并保留原速。

## v2.0.0

- 支持电钢琴、贝斯、吉他、长笛和弦乐五种合成音色，每个声部独立编辑。
- 支持连续滑动，取消首版的 96 个音符上限。实际容量受浏览器存储空间和设备性能限制。
- 作品自动保存在当前浏览器的 localStorage。同一来源下可读取首版作品，并保留旧数据。换设备或清理站点数据前请先导出。当前无法从 MIDI 或 WAV 恢复可编辑工程。
- [查看单声部首版](https://github.com/kxc1006/melody-ink/tree/fa3131b1cacd549d17d20ba5e6150e0ddba8ee38)

## 文件结构

| 文件 | 用途 |
| --- | --- |
| `index.html`、`paper.css`、`mark.svg` | 页面、样式与图标 |
| `app.js` | 音高与节奏编辑、声部管理、作品库 |
| `music.js` | 多声部调度、MIDI 编码与 WAV 渲染 |
| `voice.js` | Web Audio 实时乐器合成 |
| `fonts/` | 本地字体及其许可证 |

## Quick start

Run `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/). Use **01** to add notes at the end or retune any filled column. Use **02** to tap the rhythm. Select **＋** next to the instrument to layer a new part. Use **导出** for MIDI and WAV. Playback speed is independent of project tempo.

## 许可与字体

应用代码采用 [MIT 许可证](LICENSE)，Copyright © 2026 kxc1006。界面字体各自遵循 SIL Open Font License 1.1。

- [Bebas Neue Regular](fonts/OFL.txt)
- [DM Mono Regular](fonts/DM-Mono-OFL.txt)
- [Noto Serif CJK SC Bold](fonts/Noto-CJK-OFL.txt)（`Song.woff`）
