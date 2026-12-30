# Melody Ink

[Open the editor](https://kxc1006.github.io/melody-ink/) · [All tutorials](https://kxc1006.github.io/melody-ink/?lang=en&guide=menu) · [Alternate editor](https://melody-ink-h7r4.sleekoriole33.chatgpt.site/?lang=en) · [Play the drum pads](https://kxc1006.github.io/melody-ink/?play=drums&lang=en) · [Download latest source](https://github.com/kxc1006/melody-ink/archive/refs/heads/main.zip) · [Releases](https://github.com/kxc1006/melody-ink/releases) · [Read in Chinese](#chinese)

Melody Ink is a browser-based sketchbook for melodies. Hum a phrase to yourself, slide up or down until you hear each note, then tap the rhythm. Add a bass line and drums, rehearse with a metronome and follow the score as it plays.

The main editor opens in English on your first visit. Use the language button in the top bar to switch to Simplified Chinese, then choose **EN** to switch back. Your browser remembers the choice for this site. Switching keeps your current work and undo history intact.

Melody Ink runs locally without an account, a microphone or a build step.

![The pitch editor with a blank electric piano part and the project toolbar](docs/editor-en.png)

**What happens when two taps round to the same beat?** The [timing engine](quantize.js) tries a finer grid around those taps. When you edit just a selection, it keeps the next unselected note in place so a correction won't shift the rest of the phrase. [Timing tests](tests/quantize-test.cjs) · [Pulse tests](tests/pulse-test.cjs)

## Start with a blank page

Your first visit opens an empty electric piano part. Tap **Test sound** to hear a single note without adding it to the score. Choose **Open demo** to explore a two-part example. On narrow screens, open **···** at the top for projects, display settings, versions and export.

Choose **Tutorial** at the top to open [all seven lessons](https://kxc1006.github.io/melody-ink/?lang=en&guide=menu). Follow the highlighted controls in a temporary project. No setup is required.

- [Your first melody](https://kxc1006.github.io/melody-ink/?lang=en&guide=melody) walks you through pitch, rhythm, playback and the score.
- [Drum pads & snare](https://kxc1006.github.io/melody-ink/?lang=en&guide=drums) starts with four clicks. Record a kick and snare, then edit a hit on the grid.
- In Ideas, [continue a phrase](https://kxc1006.github.io/melody-ink/?lang=en&guide=ideas), [vary keys and bass together](https://kxc1006.github.io/melody-ink/?lang=en&guide=arrange) or [keep four notes from a random melody](https://kxc1006.github.io/melody-ink/?lang=en&guide=random).
- [Match the metronome and align notes](https://kxc1006.github.io/melody-ink/?lang=en&guide=bpm) in two separate steps, or [shift one note by hand](https://kxc1006.github.io/melody-ink/?lang=en&guide=manual).

Use **All lessons** to switch, **Replay** to try again, or **Exit tutorial** or Escape to return to your project. Practice stays out of saved songs, undo history and versions.

Return to the same site and browser to resume your last saved project. The alternate site stores its own projects. The [blank link](https://kxc1006.github.io/melody-ink/?start=blank&lang=en) leaves saved projects in **Projects** and starts a new draft.

If an iPhone stays quiet, raise media volume, turn off Silent Mode, check the Bluetooth output and tap **Test sound** again. The editor can use synth sounds while melodic samples load. Wait until loading finishes to export the sampled sound.

## Write your first phrase

1. **Pitch** — Find the notes by ear. Drag vertically in the **+** column or the empty space after the last note. Release to add a note. Drag anywhere in an occupied column to change that note. Swipe sideways or use the mouse wheel to scroll.
2. **Rhythm** — Tap once for each note. Hold to sustain it and leave a gap before the next press for a rest. The space bar also works.
3. **Play** — Listen to the parts together. Drag the progress bar or the song overview to jump to a passage. The **0.5×–2×** control changes playback speed only.
4. **Add a part** — In **Parts**, click **+** and choose one of 14 melodic instruments or the sampled **Drum kit**. Tap a name to switch parts, use the slider for volume, or tap the speaker to mute. **…** changes the instrument or its entry time. **All parts** overlays melodic parts in different colors.
5. **Reuse a phrase** — Open **Phrase** to enter the first and last note numbers, or hold Shift and click a second note. Use Ctrl or ⌘ with A, C and V to select all, copy and paste. You can paste a melody into another melodic part.

## Write a drum part

In **Parts**, click **+** and choose **Drum kit**. The **Drum grid** opens with eight rows. Choose **All 14** for more sounds and playing techniques.

- **Build a beat.** Tap a row name to hear it. Each bar has 16 steps, four per beat. Tap a cell to add a hit and tap again to remove it. Place a kick and a closed hi-hat in the same column to hear them together.
- **Add accents.** Hold Shift while clicking a cell or turn on **Accent**. The accent applies to that hit alone. Try the ghost snare for a softer stroke. Use only one hi-hat sound per step, either open, closed or pedal.
- **Extend the pattern.** Tap a step heading to seek. Choose **+ Bar** to start an empty bar or **Duplicate** to repeat the current one and edit the copy. Use the phrase controls to copy selected steps between drum parts.
- **Change tempo.** Use **Change speed** to speed up or slow down the drums with the band. **Keep timing** preserves the original hits and changes the click. When the two differ, **Match drums** sets the metronome to the drum grid tempo.

### Record with the pads

The drum pad link above opens a blank kit at 96 BPM. Tap a pad or press its letter to try it. Recording starts only when you choose **Record**.

1. **Choose the passage.** In an existing song, select the starting bar in **Drum grid**. Open **Pads** and choose **1, 2, 4 or 8 bars**. The drum part extends if needed.
2. **Set the timing.** **Auto-align** is on by default and snaps new hits to the nearest sixteenth note. Turn it off to keep the timing of each strike.
3. **Build the loop.** Press **Record** and wait for four clicks. Play the kick (**H**) on the first pass, then add snare (**G**) and closed hi-hat (**T**) on the next passes. Hold Shift for an accent. **Loop record** is on by default. Turn it off to stop after one pass. Each pad keeps its latest hit per step.
4. **Edit the take.** Press **Stop** or Space to keep the take and return to **Drum grid**. Tap a wrong hit to remove it, then tap the right cell to add it. **Discard** or Escape cancels the take while recording. One **Undo** restores the drum part after recording.

With **Auto-align** off, dots on the left mark early hits and dots on the right mark late hits. Hover over a cell to see the difference in milliseconds. **Align drums** snaps the entire drum part to sixteenth notes. Use **Undo** to recover the original timing. MIDI and WAV exports follow the timing you keep.

## Tempo and timing

After tapping a phrase, select the tempo number at the top right. With at least four note attacks in the active part, Melody Ink looks for a steady pulse. Choose **Use estimate** to try the estimate or **Tap tempo** to tap your own. A free rhythm may have no clear estimate. Listen with **Preview with metronome** and confirm with **Done**.

| What you want to do | Control | What changes |
| --- | --- | --- |
| Fit the click to your playing | **Keep timing** | Moves the beat grid and changes the metronome and notation. All parts keep their original timing in seconds. |
| Speed up or slow down the song | **Change speed** | Keeps the beat positions and changes the duration of every part. |
| Tighten the playing | **Align** | Moves notes only after you choose **Apply changes**. |

For an existing song, **Keep timing** is the default. The tempo range is 40–220 BPM. Both modes let you preview at normal speed before saving. The metronome accents beat one of each four-beat bar. The four visual beats remain available even with the click off. Toggle them under **Display → Beat dots**.

- **Align → Auto** applies to a selection, the current melodic part or all melodic parts, including muted ones. Choose whole beats, half beats, triplets or quarter beats and set the strength from 0% to 100%. With a clear pulse, the suggested alignment can preserve uneven subdivisions. Dense passages may use finer steps. **Align ends** also snaps note ends. Otherwise the editor preserves note lengths where possible and shortens a note if the next attack would overlap.
- **Align → Manual** lets you tap a note in the diagram or enter its number. Move the slider or use **Earlier** and **Later** in 10 ms steps. Neighboring attacks stay in place. Each mode previews its own edits. Apply one before opening the other to combine them.
- **Long phrases** show eight beats at a time in Auto and four in Manual. Drag either row, use the slider or page through the phrase. The preview scrolls automatically during playback. **Before** and **After** share the same starting point. Scrolling changes the audition position and leaves your edit selection intact.

## Try variations

Open **Ideas** to request suggestions. All three tools run locally.

- **Suggestions** offers ways to edit or continue a phrase. Compare the original phrase with an example, then copy or accept it.
- **Random** plays new phrases until you pause. Choose **Keep**, select a passage, then copy it or choose **Append** before closing.
- **Arrange** can keep the rhythm and vary pitches, add syncopation across parts, or try different harmonies. All nonempty melodic parts start selected. Uncheck a part to keep its original line. Compare from the same playhead position, request another take with **Try again**, or copy one part. Accepting the selected parts preserves instruments, entry times, volume and mute settings. One undo restores the previous arrangement. Closing without accepting leaves it untouched.

## Read and export

Open **Score** to follow the current part. Tap the score to seek. Pages turn during playback. Use **Display** to choose which markings to show.

- Guitar and bass tablature shows string, fret and rhythm. Standard tuning is assumed for six-string guitar (22 frets), four-string bass and five-string bass with a low B (20 frets). The top line is the thinnest string. Zero means an open string. Adjust the display octave if needed.
- Piano notation splits a single melodic part between the treble and bass staves. The score uses 4/4 and approximates durations to sixteenth notes, with finer divisions for dense passages. Playback preserves the actual timing.
- With **Drum kit** selected, **Score** shows a drum grid. Each row identifies a sound or stroke. A ring marks an accent.
- Chords are estimated per bar from audible melodic parts. Choose a major or minor key to see Roman numerals. These suggestions do not add accompaniment.

Use **Save score** (the download icon below the score) to save a standalone HTML score for printing. **Export** saves multitrack MIDI or a WAV mix without the metronome. MIDI uses channel 10 for drums and rounds timing to ticks. The WAV mix includes the sampled drum sounds.

## Save your work

Songs and their versions are stored in this browser’s `localStorage` for the current site. They do not sync across sites, devices or browser profiles. Sharing the editor link does not share your music.

**Versions** lets you name, audition, compare and restore snapshots. Each song keeps up to 12 automatic versions plus named versions, subject to storage limits. History starts with v3.2.0. Switching saves the current draft first and restores the notes, tempo, instruments and mix while keeping the song title. Deleting a song also deletes its versions.

**To keep editing on another device**, choose **Projects → Save project**.
Open **Projects → Import a copy** on the other device and select the
`.melody.json` file. The draft includes all parts, timing, tempo and mix.
It never replaces a project or transfers undo history, saved versions or browser
settings. Check the imported copy before clearing site data. Project files are
limited to 2 MiB, 64 parts and 32,768 events. MIDI and WAV are separate exports.

### Why a local grid?

```mermaid
flowchart LR
    A[Absolute beat positions] --> B[Snap boundaries]
    B --> C{Spacing preserved?}
    C -->|No| D[Halve local grid step]
    D --> B
    C -->|Yes| E[Blend by strength]
    E --> F[Rebuild intervals with a fixed end]
```

[Boundary alignment](quantize.js) refines an interval when snapping shrinks it
below 30% or stretches it above 210% of its original length. The boundary after
a selection stays fixed. After 30 unsuccessful passes, the routine returns the
original boundaries. For *n* selected boundaries, this step uses O(n) space and
O(30n) worst-case time. Applying an edit also copies the whole project.

Run `INK_BENCH=1 node tests/quantize-test.cjs` in a POSIX shell. A Windows
run with Node 24.13.1 measured **9.38 ms median, 10.04 ms p95** for 3,072
synthetic events (5 warm-ups, 31 runs, including cloning, excluding rendering).
[Automated checks](https://github.com/kxc1006/melody-ink/actions/workflows/checks.yml)
verify the timing rules without imposing a hardware-dependent speed limit.

## Run locally and test

The [direct Chinese tutorial](https://kxc1006.github.io/melody-ink/zh/) embeds the editor and drum previews in the first response. It loads the full samples for each instrument on demand, with short drum hits and synth voices available while you wait. Add `?guide=0` to skip the tutorial. It shares browser storage with the main editor on the same site. After editing the source, run `node tools/build-zh.cjs` to refresh the page and its generated audio files.

For a separate static host, run `node tools/build-zh.cjs --standalone` from a clean checkout with Node.js 20 or later. Publish **only the contents of `dist/`**. The Chinese editor, its tutorials, fonts, instrument samples and licenses use relative paths. No requests to GitHub are required at runtime. A new origin has its own local project library. Keep the original URL for earlier work.

Download and extract the **entire** source archive. Open `index.html` with the other files in place, or run this command from the project root and open [the local editor](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Use Node.js 20 or later to run all test suites from the project root in a POSIX shell.

```sh
for test in tests/*.cjs; do
  node "$test" || exit 1
done
```

To check the guided practice flow at five screen sizes, open the [tutorial check](http://127.0.0.1:8000/tests/tutorial-check.html) on your local server and click **Check tutorial**. This may play a few notes. Use the [other lesson checks](http://127.0.0.1:8000/tests/lesson-check.html) to test recording, Ideas, timing, lesson switching and project restoration on mobile and desktop layouts.

To check sound output, start the local server, open the [audio check](http://127.0.0.1:8000/tests/v3-audio-check.html) and click **Run audio check**. This plays audio.

| Area | Files |
| --- | --- |
| Editor and interface | `index.html`, `paper.css`, `i18n.js`, `app.js`, `tutorial.js` |
| Tempo, alignment and history | `tempo.js`, `quantize.js`, `versions.js` |
| Multi-part variations | `variation.js` |
| Drum grid, score and samples | `drum-kit.js`, `drum-editor.js`, `drum-bank.js` |
| Pad recording and loop timing | `drum-recorder.js`, `drum-take.js` |
| Playback, samples and export | `music.js`, `voice.js`, `bank.js` |
| Score layout, chord estimates and fingering | `sheet.js`, `notation.js`, `fingering.js` |

## Release archive

| Version | Highlights | Source |
| --- | --- | --- |
| [v3.8.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.8.0) | Larger canvas, replayable melody and drum tutorials, and isolated practice sessions | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.8.0.zip) |
| [v3.7.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.7.0) | Blank first project, three-step guide, mobile sound check, audio recovery and background sample loading | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.7.0.zip) |
| [v3.6.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.6.0) | Live pad recording, loop overdubs, optional timing alignment and grid corrections | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.6.0.zip) |
| [v3.5.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.5.0) | Sampled drum kit with 14 rows, simultaneous hits, accents and drum scores | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.5.0.zip) |
| [v3.4.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.4.0) | English by default, instant language switching and scores in the selected language | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.4.0.zip) |
| [v3.3.1](https://github.com/kxc1006/melody-ink/releases/tag/v3.3.1) | Long-phrase navigation and playback tracking in the alignment preview | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.3.1.zip) |
| [v3.3.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.3.0) | BPM suggestions and independent metronome timing | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.3.0.zip) |
| [v3.2.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.2.0) | Beat alignment, manual timing and local version history | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.2.0.zip) |
| [v3.1.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.1.0) | Whole-song variations with per-part selection | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.1.0.zip) |
| [v3.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.0.0) | Instrument mixer, sampled sounds, scores and metronome | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.0.0.zip) |
| [v2.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v2.0.0) | Multi-part editing, variable playback speed and MIDI export | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v2.0.0.zip) |
| [v1.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v1.0.0) | Pitch sketching and rhythm tapping for a single part | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v1.0.0.zip) |

## License and credits

Code © 2026 kxc1006, distributed under the [MIT License](LICENSE). Instrument samples are adapted from Frank Wen’s FluidR3 GM under the [sample license](FluidR3-LICENSE.txt). Fonts are distributed under the SIL Open Font License 1.1. See [Bebas Neue](fonts/OFL.txt), [DM Mono](fonts/DM-Mono-OFL.txt) and [Noto Serif CJK](fonts/Noto-CJK-OFL.txt).

---

<a id="chinese"></a>

## 简体中文

[打开音迹](https://kxc1006.github.io/melody-ink/?lang=zh) · [全部教程](https://kxc1006.github.io/melody-ink/zh/?guide=menu) · [直接创作](https://kxc1006.github.io/melody-ink/zh/?guide=0) · [试打架子鼓](https://kxc1006.github.io/melody-ink/?play=drums&lang=zh) · [下载最新源码](https://github.com/kxc1006/melody-ink/archive/refs/heads/main.zip) · [历次发布](https://github.com/kxc1006/melody-ink/releases) · [English](#melody-ink)

音迹是一款在浏览器里写旋律的工具。先哼一遍心里的旋律，上下滑动找到每个音，再把节奏敲出来。你可以配上贝斯和架子鼓，开着节拍器合练，也可以边听边看谱。

编辑器主页首次打开默认使用英文。点顶部的「中文」即可切换为简体中文，点「EN」切回英文。浏览器会为当前站点记住语言选择。切换时保留作品、选段、播放位置和撤销记录。

音迹支持离线运行，无需注册、麦克风或编译安装。

![音迹的找音高界面和作品工具栏](docs/editor-zh.png)

**两次敲击对齐到同一拍，怎么办？** [节奏对齐模块](quantize.js)会在这两次敲击附近尝试更细的网格。只调整选区时，选区后的第一个音符保持原位，避免修正一处却把后面整段推走。[节奏测试](tests/quantize-test.cjs) · [脉冲测试](tests/pulse-test.cjs)

### 从空白开始

首次打开是一条空白电钢琴声部。点「试音」听一个音，试音不会写入作品。点「打开示例」可试听两件乐器合奏。手机上的作品、显示、版本和导出等功能收在右上角「···」里。

点顶部「教程」就能[任选七个练习](https://kxc1006.github.io/melody-ink/zh/?guide=menu)。跟着亮起的地方操作，练习会自动准备好乐器和素材。

- [写第一句旋律](https://kxc1006.github.io/melody-ink/zh/?guide=melody)会带你找音高、敲节奏、回放和看谱。
- 练[打击垫与军鼓](https://kxc1006.github.io/melody-ink/zh/?guide=drums)时，先数四拍，录下底鼓和军鼓，再回网格补一拍。
- 在「灵感」里试试[接一句回应](https://kxc1006.github.io/melody-ink/zh/?guide=ideas)、[让电钢琴和贝斯一起变化](https://kxc1006.github.io/melody-ink/zh/?guide=arrange)，或[截取随机旋律的最后四个音](https://kxc1006.github.io/melody-ink/zh/?guide=random)。
- 学[匹配 BPM 和智能对齐](https://kxc1006.github.io/melody-ink/zh/?guide=bpm)，先保持旋律原速调整节拍器，再试听调整起音的效果。也可以[手动微调一个音](https://kxc1006.github.io/melody-ink/zh/?guide=manual)。

随时点「全部教程」换课，完成后点「再看一遍」重练。点「退出教程」或按 Esc 回到原作品。练习不会写入作品、撤销记录或历史版本。

用同一浏览器回到原网址，会恢复上次保存的作品。主站和备用网页的作品各自保存在本机，互不自动同步。[直接新建空白草稿](https://kxc1006.github.io/melody-ink/?start=blank&lang=zh)不会覆盖「作品」中的旧稿。

如果 iPhone 没声音，调高媒体音量、关闭静音、检查蓝牙输出，再点一次「试音」。旋律音色加载时可以先用合成音色记谱，等加载完再导出采样音色的 WAV。

### 写第一句旋律

1. **01 找音高**。在「＋」列或末音右侧的空白处上下拖动，松手加音。已有音符的整列都能用来改音。左右滑动或滚动鼠标滚轮可浏览长旋律。
2. **02 敲节奏**。每个音敲一下，按住多久就响多久。松手后停一会儿再敲，就能留出休止。电脑上也可以用空格键。
3. **播放**。拖动进度条或全曲总览，跳到想听的地方。0.5× 到 2× 的倍速只影响试听。
4. **添加声部**。点乐器栏的「＋」，可选 14 种旋律乐器和一套架子鼓。点乐器名切换声部，拖滑杆调音量，点喇叭静音。「···」可换音色或调整进入时间。点「全部声部」可用不同颜色叠加显示各旋律声部。
5. **复制乐句**。点「选段」输入起止编号，或按住 Shift 点另一个音。Ctrl 或 ⌘ 配合 A、C、V 分别用于全选、复制和粘贴，也能在旋律声部之间复制粘贴。

### 编写鼓点

点乐器栏的「＋」，选择「架子鼓」。鼓点网格默认显示 8 行，点「全部 14 行」可以看到更多鼓件和奏法。

- **排鼓点**。点行名试听。一小节分 16 格，每拍 4 格。点一下格子加鼓点，再点一下取消。在同一列点亮底鼓和闭镲，两者就会同时响。
- **加重音**。按住 Shift 点格子，或开启「重音」，只加重这一下。想要更轻的军鼓声，可以试试「幽灵音」。同一列只能选开镲、闭镲和脚踩镲中的一种。
- **接着写**。点网格上方的步号可以定位。新增小节可从空白开始，也可以复制当前小节，再改几个鼓点。乐句栏可以在鼓轨间复制选中的格子。
- **调整速度**。选「整曲变速」让鼓和其他乐器一起变速。选「保持原速」只改节拍器，原鼓点时间不变。两者不同时，点「匹配鼓组」可以把节拍器调回鼓组速度。

#### 跟着节拍器录鼓

点上方的「试打架子鼓」会打开一条 96 BPM 的空白鼓轨。点鼓垫或按对应字母键即可试打，点「录制」后才会记下鼓点。

1. **选好段落**。在已有作品里，先到「鼓点网格」选起始小节，再打开「打击垫」，选择录制 1、2、4 或 8 小节。鼓轨长度不够时会自动延长。
2. **决定是否对齐**。「自动对齐」默认开启，新敲的鼓点会落在最近的十六分音符上。关闭后会保留每一下的实际敲击时间。
3. **分圈叠录**。点「录制」，听完四拍预备再敲。第一圈先打底鼓（H），接下来几圈加军鼓（G）和闭镲（T）。按住 Shift 可加重音。「循环叠录」默认开启，关掉就只录一遍。同一格里反复敲同一个鼓垫，只保留最后一下。
4. **修改鼓点**。点「停止录制」或按空格键，保留这次录制并回到「鼓点网格」。点一下敲错的鼓点把它删掉，再点正确的格子。录制中点「放弃录制」或按 Esc 可以取消，录完也可以一次「撤销」恢复原鼓轨。

关闭「自动对齐」时，格子左侧的小点表示敲早了，右侧的小点表示敲晚了。鼠标悬停可查看相差多少毫秒。点「全轨对齐」能把整条鼓轨对齐到十六分音符，点「撤销」可恢复原来的节奏。导出 MIDI 和 WAV 时会沿用最终保留的敲击时间。

### 速度与节拍

敲完一段后点 **BPM**。当前声部有至少 4 个起音时，音迹会根据敲击间隔估算速度。点「采用推荐」试一试，也可以「手动打拍」。节奏太自由时可能没有推荐值。点「带节拍器试听」，满意后点「完成」。

| 想做什么 | 选择 | 效果 |
| --- | --- | --- |
| 让节拍器跟着原来的演奏走 | **保持原速** | 改变节拍器、拍线和谱面。所有声部的实际起音、音长和间隔保持不变。 |
| 让整首歌变快或变慢 | **整曲变速** | 保留原来的拍数，所有声部一起变速，实际时长随之变化。 |
| 让音符落得更准 | **对齐节拍** | 试听后点「应用调整」才会移动音符。 |

已有作品默认选择「保持原速」。速度范围为 40–220 BPM，两种模式都能在保存前按实际速度试听。节拍器每四拍强调第一拍。关掉节拍器仍可看四个圆点数拍，在「显示 → 节拍小圆点」里可以隐藏。

- **智能对齐**可处理选段、当前旋律声部或全部旋律声部，包含静音轨。网格可选整拍、半拍、三连音或四分之一拍，力度可调 0% 到 100%。主拍清晰时，推荐方案会尽量保留拍内的长短比例。密集音会自动细分。勾选「对齐音尾」可同时调整结束位置，默认尽量保留原音长，必要时缩短到下一音之前。
- **手动微调**时，直接点图中的音符或输入音符编号。拖动滑杆，或点「提前」「推迟」每次移动 10 毫秒。相邻音的起点保持不变。两种模式各有独立试听稿，需要叠加时先应用一种，再打开另一种。
- **长乐句预览**在智能模式下每屏显示 8 拍，手动模式下每屏显示 4 拍。左右拖动任一行、拖动滑杆或点两侧翻页键即可浏览整段。试听时自动翻页。「听原版」和「听调整后」从同一位置开始。滑动预览可改变试听起点，已选的调整范围保持不变。

### 找灵感

主动点「灵感」后才会在本机分析旋律。

- **修改与续写**会给出修改建议和续写示例。对比试听后可以复制或采纳。
- **随机漫游**会不断播放新乐句，直到你按下暂停。听到喜欢的片段后点「采纳」，选好起止音，关闭前点「复制」或「加到末尾」。
- **全曲改写**可以保留节奏换音高、给多个声部一起加切分，或尝试不同和声。默认选中所有非空旋律声部，取消勾选可保留某轨的原句。可以从同一进度对比试听、点「换一版」或单独复制某轨。点「一键采纳全曲」或「采纳所选声部」后，原有音色、进入时间、音量和静音设置都保留。整次改写可以一次撤销，直接关闭则保留原稿。

### 看谱与导出

点 **03 看谱** 查看当前声部，点谱面可定位，播放时自动翻页。顶部的「显示」可以开关谱面标记。

- 吉他谱、贝斯谱标出弦号、品位和节奏。默认使用标准调弦，六弦吉他按 22 品，四弦和低 B 五弦贝斯按 20 品排指。最上方是最细的弦，0 表示空弦。超出音域时可调整谱面八度。
- 钢琴谱将同一条旋律按音区分到高、低音谱表。谱面采用 4/4 拍，时值近似到十六分音符，密集音可能进一步细分。播放仍保留实际节奏。
- 选中「架子鼓」后点「看谱」，即可查看网格鼓谱。每行对应一种鼓件或奏法，圆圈标出重音。
- 根据未静音的旋律声部逐小节估算和弦。选大调或小调可查看罗马数字级数。和弦仅作参考，不会自动添加伴奏。

点谱面下方的下载图标可保存独立的 HTML 乐谱，在浏览器中打印。点「导出」可保存多轨 MIDI 或混音 WAV，均不含节拍声。MIDI 使用第 10 通道记录架子鼓，时间会有刻度取整误差。WAV 混音保留鼓组采样音色。

### 作品与版本

作品和历史版本保存在当前浏览器、当前站点的 `localStorage` 中。不同网址、设备或浏览器之间不会自动同步。分享编辑器链接不会分享你的作品。

在「版本」中可以给作品命名存档、试听、比较和恢复。自 v3.2.0 起，每首最多保留 12 份自动版本，命名版另存，受本地空间限制。切换前会先保存当前稿，再恢复所选版本的音符、速度、音色和混音，保留当前作品名。删除作品也会删除它的历史版本。

**换设备后继续编辑：** 在「作品」中选「下载当前工程」，在另一台设备选「导入为新作品」，打开 `.melody.json` 文件。工程保留当前稿的所有声部、时值、速度和混音，不会替换同名作品，不包含撤销记录、历史版本或浏览器设置。确认副本能打开再清理浏览器数据。上限为 2 MiB、64 个声部、32,768 个事件。MIDI 和 WAV 仍可单独导出。

### 为什么只在局部细分？

[节奏对齐模块](quantize.js)先计算绝对拍点。若对齐后相邻间隔缩至原来的 30% 以下或拉长至 210% 以上，则局部减半网格步长后重试，选区后第一个音的起点保持固定。最多尝试 30 轮，仍不合适就保留原拍点。对 n 个边界，该步骤需要 O(n) 空间和最坏 O(30n) 时间，应用编辑还要复制整个工程。

在 PowerShell 中先设置 `$env:INK_BENCH='1'`，再执行 `node tests/quantize-test.cjs`。一次 Windows、Node 24.13.1 实测中，3,072 个模拟事件的处理耗时中位数为 9.38 毫秒，p95 为 10.04 毫秒（预热 5 次，测量 31 次，含复制，不含渲染）。[自动检查](https://github.com/kxc1006/melody-ink/actions/workflows/checks.yml)验证行为，不把本机速度当成统一标准。

### 本地运行与测试

[中文互动教程](https://kxc1006.github.io/melody-ink/zh/)把编辑器和短鼓采样打包在同一个网页里，完整采样按乐器加载，等待时可以使用短鼓音和合成音色。点[直接创作](https://kxc1006.github.io/melody-ink/zh/?guide=0)可以跳过教程。这个入口和同站主页共用浏览器里的作品。修改源码后，运行 `node tools/build-zh.cjs` 更新页面和音色分包。

在独立静态站部署时，用 Node.js 20 或更高版本，在干净的项目根目录运行 `node tools/build-zh.cjs --standalone`，仅发布 `dist/` 内的文件。中文编辑器、互动教程、字体、音色和许可文件均使用相对路径，运行时不依赖 GitHub。不同站点的本地作品不会自动同步，请保留原入口以便查看旧作。

下载并**完整解压**源码包，保留目录结构，用浏览器打开 `index.html`。也可以在项目根目录运行以下命令，再打开[本地编辑器](http://127.0.0.1:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

使用 Node.js 20 或更新版本，在项目根目录用兼容 POSIX 的终端运行全部测试。

```sh
for test in tests/*.cjs; do
  node "$test" || exit 1
done
```

启动本地服务器后，打开[教程自检](http://127.0.0.1:8000/tests/tutorial-check.html)，点「Check tutorial」可在五种窗口尺寸下检查中英文练习流程。测试时可能会听到几个音。 [其他课程自检](http://127.0.0.1:8000/tests/lesson-check.html)会在手机和桌面布局下检查录鼓、灵感、对拍、换课与作品恢复。

还可以打开[音频自检](http://127.0.0.1:8000/tests/v3-audio-check.html)，点「开始自检」。测试会播放声音。

| 功能 | 文件 |
| --- | --- |
| 编辑器与界面 | `index.html`、`paper.css`、`i18n.js`、`app.js`、`tutorial.js` |
| 速度、节拍对齐与版本 | `tempo.js`、`quantize.js`、`versions.js` |
| 多声部改写 | `variation.js` |
| 鼓点网格、鼓谱与采样 | `drum-kit.js`、`drum-editor.js`、`drum-bank.js` |
| 打击垫录制与循环 | `drum-recorder.js`、`drum-take.js` |
| 播放、采样与导出 | `music.js`、`voice.js`、`bank.js` |
| 排谱、和弦估算与指法 | `sheet.js`、`notation.js`、`fingering.js` |

### 历史版本

| 版本 | 主要功能 | 源码 |
| --- | --- | --- |
| [v3.8.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.8.0) | 画布优先的布局、可重看的旋律与录鼓互动教程、临时练习保护原作品 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.8.0.zip) |
| [v3.7.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.7.0) | 空白开场、三步教程、手机试音与音频中断恢复、后台加载旋律音色 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.7.0.zip) |
| [v3.6.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.6.0) | 打击垫实时录制、循环叠录、可选自动对齐与网格修正 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.6.0.zip) |
| [v3.5.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.5.0) | 架子鼓采样、14 行网格、同时敲击多件鼓镲、重音与鼓谱 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.5.0.zip) |
| [v3.4.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.4.0) | 默认英文，支持中英文即时切换，乐谱随界面语言导出 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.4.0.zip) |
| [v3.3.1](https://github.com/kxc1006/melody-ink/releases/tag/v3.3.1) | 长乐句滑动预览与试听跟随 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.3.1.zip) |
| [v3.3.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.3.0) | 推荐 BPM 与保持原速 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.3.0.zip) |
| [v3.2.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.2.0) | 节拍对齐、手动微调与本地版本历史 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.2.0.zip) |
| [v3.1.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.1.0) | 全曲改写与分声部采纳 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.1.0.zip) |
| [v3.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v3.0.0) | 声部混音、采样音色、乐谱与节拍器 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v3.0.0.zip) |
| [v2.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v2.0.0) | 多声部编辑、倍速试听与多轨 MIDI 导出 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v2.0.0.zip) |
| [v1.0.0](https://github.com/kxc1006/melody-ink/releases/tag/v1.0.0) | 单声部找音高与敲节奏 | [ZIP](https://github.com/kxc1006/melody-ink/archive/refs/tags/v1.0.0.zip) |

### 许可与鸣谢

应用代码采用 [MIT 许可](LICENSE)，© 2026 kxc1006。乐器单音采样改编自 Frank Wen 的 FluidR3 GM，见[采样许可](FluidR3-LICENSE.txt)。字体分别适用 SIL Open Font License 1.1，见 [Bebas Neue](fonts/OFL.txt)、[DM Mono](fonts/DM-Mono-OFL.txt) 和 [Noto Serif CJK](fonts/Noto-CJK-OFL.txt)。
