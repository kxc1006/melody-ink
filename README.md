# 音迹 · Melody Ink

把脑海里哼得出的旋律记下来。先用手指或鼠标滑动试听，找到每个音，再按自己的节奏把它们敲出来。无需识谱，也无需打开麦克风。

Melody Ink is a browser-based melody sketchbook. Slide to find pitches by ear, tap to set the rhythm, then export MIDI or WAV. No microphone or account required.

## 写下第一段旋律

1. 打开示例《初晴》试听，或点「新建」从空白开始。
2. 在「01 找音高」里按住画布空白处，上下滑动试听，松手把音符加到末尾。想改音高，直接上下拖动已有圆点。
3. 切到「02 敲节奏」，按顺序为每个音敲一次。按住的时间决定音长，松手后等一等再敲下一个音，就能留出停顿。
4. 循环播放检查旋律。可以调整速度、整段移调，或切换电钢琴、贝斯和长笛音色。贝斯会低一个八度。
5. 点「导出」。选 MIDI（`.mid`）可在编曲软件里继续编辑音符，选 WAV（`.wav`）可保留当前合成音色。

刚开始可以用五声音阶，减少需要比较的音。找不到想要的音时，试试「自然音」或「全部半音」。

## 本地运行

无需安装依赖或构建。在项目根目录用 Python 3 启动静态服务器。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

用支持 Web Audio 的浏览器打开 [本地应用](http://127.0.0.1:8000/)。生成 WAV 还需要浏览器支持 `OfflineAudioContext`。

## 保存与版本限制

- v1.0.0 每首作品只有一条单声部旋律，最多 96 个音，每页显示 12 个音。
- 作品自动保存在当前浏览器的 `localStorage` 中。换设备、浏览器、访问地址或端口后，作品不会自动跟随。
- 清除站点数据会删除本地作品。请提前导出重要旋律。本版暂不支持将 MIDI 或 WAV 导回作品库。

## 文件结构

| 文件 | 用途 |
| --- | --- |
| `index.html`、`paper.css`、`mark.svg` | 页面、样式与图标 |
| `app.js` | 音高画布、节奏输入、撤销与重做、本地作品库 |
| `music.js` | 播放调度、MIDI 编码与 WAV 渲染 |
| `voice.js` | 用 Web Audio 实时合成三种乐器音色 |
| `fonts/` | 本地界面字体与各自的许可证 |

## Quick start

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the project root and open [Melody Ink](http://127.0.0.1:8000/). Choose **新建** to start a melody. In **01**, slide on empty space and release to append a note, or drag a dot to retune it. In **02**, tap once per note and hold for longer sounds. Choose **导出** to export. Projects stay in this browser on this origin.

## 许可与字体

应用代码采用 [MIT 许可证](LICENSE)，Copyright © 2026 kxc1006。界面字体各自遵循 SIL Open Font License 1.1。

- [Bebas Neue Regular](fonts/OFL.txt)
- [DM Mono Regular](fonts/DM-Mono-OFL.txt)
- [Noto Serif CJK SC Bold](fonts/Noto-CJK-OFL.txt)（`Song.woff`）
