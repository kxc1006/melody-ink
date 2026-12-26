# 音迹 · Melody Ink

用手指或鼠标写旋律，分声部排练，直接看谱。界面为简体中文，支持离线运行，无需账号、麦克风或云端模型。

Melody Ink is a local, browser-based composition tool. Sketch pitches, tap rhythms, mix sampled instruments and follow a live score. No build or microphone required.

## 开始使用

直接在现代浏览器中打开 index.html，或在项目根目录启动静态服务器。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [本地编辑器](http://127.0.0.1:8000/)。作品自动保存到当前浏览器的 localStorage。同一站点可载入此前的多声部作品。不同地址、浏览器或设备之间不会同步。清理浏览器数据前请导出 MIDI 和 WAV。当前版本不支持导入还原工程。

## 写歌与排练

1. 点「找音高」，在空白处上下滑动试听，松开加音。已有音符所在的列用来改音。横向滑动或滚动鼠标滚轮可浏览长旋律。
2. 点「敲节奏」，为每个音按一下，按住的时间决定音长。点速度旁的节拍器打拍，第一拍重音。播放会同步节拍，导出不含节拍声。
3. 在乐器栏点「＋」添加声部。按乐器名切换，滑杆调音量，喇叭静音。图层按钮可叠加所有声部。点击「···」可换音色或调整进入时间。
4. 按住 Shift 点另一音选择范围，也可输入音符起止编号。Ctrl 或 ⌘ 加 A、C、V 用于全选、复制和粘贴。旋律可跨声部复制。
5. 点「灵感」才会在本机进行规则分析，试听改写和续写，按需采纳。随机漫游会持续生成新乐句。点「采纳」后选择要保留的范围，试听、复制或加入作品。关闭前请保留需要的部分。
6. 拖动进度条或全曲总览定位，0.5× 至 2× 控制试听速度。速度数字修改所有声部的 BPM。播放途中可以切到「看谱」。
7. 选择吉他、四弦或五弦贝斯或钢琴，点谱面定位，自动翻页。保存的 HTML 乐谱内嵌矢量图，可离线查看和打印。点顶部眼睛图标调整显示内容。

## 读谱范围

- 每次显示一个单旋律声部，钢琴按音区分到高、低音谱表。默认 4/4，起音和时值近似到十六分音符，密集音可能在谱面上展开。原始节奏保留在播放中。
- 吉他采用标准六弦 22 品，贝斯采用标准四弦或低 B 五弦 20 品。按相邻音移动距离分配指法。自动适配时可能在谱面上整体移八度，界面会注明。
- 和弦按未静音声部逐小节估计。证据不足时按参考调性提供可选配和弦，罗马数字级数随参考调性变化。这些建议不改变音频。

## 项目结构与测试

- index.html、paper.css、app.js 负责创作、编辑、灵感和读谱交互。
- music.js 调度播放、节拍器、MIDI 与 WAV。bank.js 和 voice.js 提供 14 种采样音色及合成回退。
- sheet.js、fingering.js、notation.js 负责谱面量化、和声建议、指法和 SVG 排版。

使用 Node.js 20 或更新版本，在根目录运行以下命令。

```sh
node tests/ensemble-tests.cjs
node tests/metronome-tests.cjs
node tests/fingering-tests.cjs
node tests/sheet-test.cjs
```

浏览器打开 [音频自检](http://127.0.0.1:8000/tests/v3-audio-check.html)，点「开始自检」。测试会播放声音。

## 许可

应用代码采用 [MIT 许可](LICENSE)，Copyright © 2026 kxc1006。单音采样改编自 Frank Wen 的 FluidR3 GM，见 [采样许可](FluidR3-LICENSE.txt)。字体独立适用 SIL Open Font License 1.1，见 [Bebas Neue](fonts/OFL.txt)、[DM Mono](fonts/DM-Mono-OFL.txt) 及 [Noto Serif CJK](fonts/Noto-CJK-OFL.txt)。
