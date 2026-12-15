# PROJECT DELTA

A browser-based audio visualizer: load a track (and optionally a drum/bass stem), and glyph smoke flows and pulses with the low end. Add and style your own text and image layers, then render the result to video.

**Made by ilcion** · [Support me ♥](https://cookiesdn.mystrikingly.com/)
<img width="1919" height="1079" alt="image" src="https://github.com/user-attachments/assets/82752d15-95af-432c-b639-b9fb18cb6afd" />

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
  sfx-data.js   base64 copy of assets/sfx/*.mp3 (see below)
assets/
  heart.png     Support Me heart
  fonts/        NHG-300/400/500/700/900.woff2
  sfx/          button_mouse_hover, button_press, module_pick,
                module_snap, render_finish (.mp3)
README.md
```

## Features

- **Glyph smoke** driven by the low end of your music or a loaded stem; several flow modes, size, speed and loop controls
- **Layers**: text and image layers, groups (a group colour recolours its text), drag to move, resize handles, show/hide, reorder
- **Aspect ratios**: 16:9, 9:16, 1:1, 4:3, 3:4 or a custom ratio, with zoom / pan / fit
- **Render to video** (MP4 where supported, otherwise WebM) at chosen resolution and frame rate
- **UI sound effects**: hover, press, pick up / drop a layer, and a chime when a render finishes. They never play during a render, and can be turned off or turned down in Settings
- **Click-free audio**: a 20 ms fade on pause / resume / seek
- **Interface theme**: presets, per-colour pickers, paste or import hex palettes, save your own. The theme only changes the interface, never the artwork
- **Artwork colours** (stage background, glyph colour, background image) are separate from the theme

## Controls

| Key | Action |
| --- | --- |
| Space | Play / pause |
| + / - | Zoom in / out |
| 0 | Fit to screen |
| Delete | Remove selected layer |
| Esc | Close panels |

You can also drag an audio file onto the page. File names containing `stem`, `drum`, `kick`, `snare`, `bass` or `react` load as the reaction stem.

## Setup note

The two SUPPORT ME buttons in `index.html` use the placeholder link `SUPPORT_URL`. Replace it with your real support link.

## Sound effects

The mp3 files in `assets/sfx/` are the originals. Browsers block loading local files from a page opened off disk, so `js/sfx-data.js` holds the same sounds as base64. If you swap an mp3, regenerate that file, e.g.:

```
python3 -c "import base64;n={'hover':'button_mouse_hover','press':'button_press','finish':'render_finish','pick':'module_pick','snap':'module_snap'};print('const SFX_DATA={'+','.join(k+\":'\"+base64.b64encode(open('assets/sfx/'+v+'.mp3','rb').read()).decode()+\"'\" for k,v in n.items())+'};')" > js/sfx-data.js
```

## Notes

- Themes and settings are stored in your browser's local storage; **RESET ALL** clears them.
- Video rendering runs in real time, so a render takes as long as the track.
