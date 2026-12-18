# PROJECT DELTA

A browser-based audio visualizer: load a track (and optionally a drum/bass stem), and glyph smoke flows and pulses with the low end. Add and style your own text and image layers, then render the result to video.

Made by ILCION.

This is the **browser version**, which encodes video with your browser's own encoder. A separate **desktop version** (`delta-desktop`) has ffmpeg built in and needs no helper.

## Run it

Open `index.html` in a modern browser (Chrome or Edge recommended). No build step, no server, no dependencies.

## Project structure

```
index.html      page markup (menu, loading screen, toolbar, panels)
css/
  fonts.css     @font-face rules for the bundled font
  style.css     interface + stage styles
js/
  app.js        all application logic
  vendor/       mp4-muxer.js (MIT, see mp4-muxer.LICENSE): writes the MP4 for high quality renders
  sfx-data.js   base64 copy of assets/sfx/*.mp3 (see below)
assets/
  heart.png     Support Me heart
  fonts/        NHG-300/400/500/700/900.woff2
  sfx/          button_mouse_hover, button_press, module_pick,
                module_snap, render_finish (.mp3)
tools/
  delta-helper.mjs    optional: lets the app use your own ffmpeg for sharp H.264 output
  start-helper.bat    starts it on Windows (start-helper.sh on macOS / Linux)
README.md
```

## Features

- **Glyph smoke** driven by the low end of your music or a loaded stem; several flow modes, size, speed and loop controls
- **Layers**: text and image layers, groups (a group colour recolours its text), drag to move, resize handles, show/hide. The top of the LAYERS list is the front of the screen; reorder layers and whole folders with ▲ ▼ or by dragging
- **Multi-select**: pick several layers with Ctrl / Cmd / Shift + click, Shift + drag a box on the stage, or click a folder's ⠿, then move them together on screen or in the stacking order. **+ GROUP** puts the selection in a new folder
- **Undo / redo and clipboard**: up to 100 steps of undo for layers, folders, glyph and colour settings and the background image; cut, copy and paste one or several layers, also into another project opened in the same tab
- **Sharp preview**: the preview is drawn at your screen's pixel resolution (long side up to 3840 px), so glyphs stay crisp when zoomed
- **Glyph thickness**: a THICKNESS slider in Settings makes the glyphs thinner or bolder, in the preview and in renders
- **Sharp, compatible H.264 with ffmpeg (optional)**: video players that handle full colour are rare, and the browser can only make H.264 with colour stored at half resolution, which softens thin saturated text and glyphs. With the helper running, the render dialog's **Output file** can be **H.264 · doubled size** or **H.264 · same size**: the app renders the full colour video as usual, hands it to the ffmpeg on your computer, and you get back an x264 file. *Doubled size* scales the picture to 2× before the colour is halved, so all the colour detail survives (up to a 4K file, for renders up to 1080p); in a test at 16 Mbps it matched the full colour render far more closely than H.264 made by the browser (PSNR 40 dB against 34 dB over the whole frame, 41 against 31 dB on the title text), and *same size* gained a little (35 dB). The conversion shows its progress and speed, and 4K x264 can be slow on a modest CPU. The bitrate fader is the cap for the final file. If the helper isn't reachable, or fails, you get the full colour file instead. See *The ffmpeg helper* below.
- **Themed drag & drop screen**: appears when you drag a project file over the page or press OPEN, and follows the interface theme (colours, accent, text)
- **Aspect ratios**: 16:9, 9:16, 1:1, 4:3, 3:4 or a custom ratio, with zoom / pan / fit
- **Render to MP4** has two modes. **High quality · full colour** draws and encodes the video frame by frame instead of waiting for the song to play, so it never drops frames, but it is not tied to real time either: with software encoding of full colour video (and Smooth & crisp on) it can take longer than the song. **Quick · real time** plays the song once while recording, so it takes as long as the song and plays everywhere (standard colour, H.264). Both need a browser with WebCodecs (recent Chrome / Edge); without it, Quick falls back to the browser's own recorder. High quality renders use *full colour* (4:4:4 VP9 in an MP4), which keeps thin, saturated text and glyphs sharp. These files play in Chrome / Edge / Firefox, VLC and similar players (not Windows Media Player, QuickTime or most video editors) and encode in software. If the browser can't encode full colour, the render falls back to standard colour and says so. Real-time rendering always uses standard colour. The **Sharpness** option (on by default) draws every frame at double size and shrinks it with a high-quality filter, which is what makes the video look as smooth and crisp as the preview (without it, glyph edges come out stair-stepped and big images are downscaled coarsely); it makes the drawing part of the render slower and applies to fast render only. The **Video bitrate** fader (0.5 to 120 Mbps, log scale) sets the bitrate in both render modes, and the render dialog shows the resulting file size. **AUTO** is the default: it follows the resolution and frame rate (about 0.375 bits per pixel per frame, 23 Mbps at 1080p 30 fps), which keeps the fine glyphs free of compression smearing. Moving the fader fixes the value, and AUTO switches back. A line under it shows what streaming sites typically use at that resolution. **Real time** also encodes with the same WebCodecs encoder when the browser has it (software H.264 first, which follows the bitrate exactly), so the fader works there too; only the old browser recorder, used when WebCodecs is missing, ignores the fader and reports the bitrate it actually produced. Some hardware video encoders (seen with Chrome on an NVIDIA RTX card) quietly ignore the requested bitrate and produce a small, blocky file whatever the quality setting. In fast render the first couple of seconds are checked, and if the encoder is clearly under-delivering the render restarts with the software H.264 encoder, which follows the bitrate exactly; the finished message shows the real size and Mbps (and says SOFTWARE ENCODER when that happened). **Resolution** is picked by height (720p, 1080p, 1440p, 2160p or a custom height) and the width follows the aspect ratio; for portrait formats the number is the width, so 1080p in 9:16 is 1080 × 1920. How much faster than real time it is depends on your GPU and CPU; STOP & SAVE keeps what has been rendered so far
- **Projects**: SAVE, SAVE AS and OPEN (toolbar, Settings, main menu, Ctrl+S / Ctrl+Shift+S / Ctrl+O, or drop a file on the page). OPEN and dragging a `.delta` file over the page show a drag & drop screen. In Chrome / Edge, SAVE writes over the current file and SAVE AS asks where to save and under what name; other browsers can only download a copy. A `.delta` file is plain JSON holding layers, folders, colours, glyph settings, images, the background image and any uploaded fonts. The music and reaction stem are stored in the project too, so they load when you open it (projects saved by older versions need the music loaded once and saved again)
- **UI sound effects**: hover, press, pick up / drop a layer, and a chime when a render finishes. They never play during a render, and can be turned off or turned down in Settings
- **Click-free audio**: a 20 ms fade on pause / resume / seek
- **Interface theme**: presets, per-colour pickers, paste or import hex palettes, save your own. The theme only changes the interface, never the artwork
- **Artwork colours** (stage background, glyph colour, background image and its opacity) are separate from the theme

## The ffmpeg helper (optional)

Needs [Node.js](https://nodejs.org) 18+ and [ffmpeg](https://ffmpeg.org) with libx264 (Windows: `winget install Gyan.FFmpeg`; macOS: `brew install ffmpeg`). Double-click `tools/start-helper.bat` (or run `tools/start-helper.sh`) and leave the window open while you render. Then open the render dialog: when it says *ffmpeg found*, the two H.264 choices are available. Chrome may ask whether the page may connect to devices on your network; allow it, since the helper is on your own computer.

- It listens on `127.0.0.1` only and accepts requests only from the app opened as a file, from `localhost`, or from origins you list in `DELTA_ORIGINS`. It runs ffmpeg with fixed arguments (the app only picks from a few safe values), keeps files in a temporary folder and deletes them afterwards.
- ffmpeg is not bundled and nothing is redistributed, so ffmpeg's and x264's own licences (they are GPL in most builds) don't affect this project's licence.
- Without the helper, the same result from a finished full colour render is one command: `ffmpeg -i project-delta.mp4 -vf "scale=iw*2:ih*2:flags=lanczos,scale=out_range=limited:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset medium -crf 14 -c:a aac -b:a 256k -movflags +faststart out.mp4`

## Controls

| Key | Action |
| --- | --- |
| Space | Play / pause |
| + / - | Zoom in / out |
| 0 | Fit to screen |
| Ctrl+Z / Ctrl+Shift+Z or Ctrl+Y | Undo / redo |
| Ctrl+X / Ctrl+C / Ctrl+V | Cut / copy / paste layers |
| Delete | Remove selected layers |
| Ctrl / Shift + click | Select several layers (in the list, Shift picks a range) |
| Shift + drag on the stage | Box select (Edit mode) |
| Ctrl+A | Select all layers (Edit mode) |
| Arrows / Shift + arrows | Nudge the selection (Edit mode) |

Layers under 10% opacity are clicked through on the stage when a more solid layer is at the same spot.
| Ctrl+S / Ctrl+Shift+S / Ctrl+O | Save / save as / open a project |
| Esc | Close panels |

You can also drag an audio file onto the page. File names containing `stem`, `drum`, `kick`, `snare`, `bass` or `react` load as the reaction stem.

## Setup note

The two SUPPORT ME buttons in `index.html` link to the support page (`https://cookiesdn.mystrikingly.com/`). Change the `href` on both to use a different link.

## Sound effects

The mp3 files in `assets/sfx/` are the originals. Browsers block loading local files from a page opened off disk, so `js/sfx-data.js` holds the same sounds as base64. If you swap an mp3, regenerate that file, e.g.:

```
python3 -c "import base64;n={'hover':'button_mouse_hover','press':'button_press','finish':'render_finish','pick':'module_pick','snap':'module_snap'};print('const SFX_DATA={'+','.join(k+\":'\"+base64.b64encode(open('assets/sfx/'+v+'.mp3','rb').read()).decode()+\"'\" for k,v in n.items())+'};')" > js/sfx-data.js
```

## Notes

- Themes and settings are stored in your browser's local storage; **RESET ALL** clears them.
- Quick renders take as long as the track; High quality renders can be faster or slower, depending on your computer and settings.

- **Name the video before it's saved.** The render dialog has a *File name* field at the top (it starts as your project's file name, or `project-delta`). Type what you like: characters a file system can't hold are removed, and `.mp4` is added for you. The name is locked in when you press *Confirm & start*, so changing it mid-render has no effect. Press Enter in the field to start.
