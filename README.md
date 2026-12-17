# FUN · JX3 Arcade

[Play now](https://fun.jx3.ir/) · [نبرد تیم‌ها](https://fun.jx3.ir/#teams) · [Двойные шары](https://fun.jx3.ir/#balls)

Play three browser games in Persian, English or Russian. Try 17 simulation modes or take on the 50-rule password puzzle.

[![FUN game picker with illustrated Team Battle and Ball Splitter cards](docs/menu.png)](https://fun.jx3.ir/)

## Pick a game

| Game | First round | Modes |
| --- | --- | --- |
| [Password Panic](https://fun.jx3.ir/#password) | Invent a fictional password and keep every earlier rule satisfied as the demands pile up. | 50 cumulative rules with live feedback |
| [Team Battle](https://fun.jx3.ir/#teams) | Give 2–8 teams names and photos. Pick a mode and press Start. The last surviving team wins. | String Battle, Shootout, Bomb Rush, Time Bomb, Laser Sweep, Mayhem |
| [Ball Splitter](https://fun.jx3.ir/#balls) | Try Planetary Gear with a target of 128. Switch to Endless to see how far your device goes. | Classic, Twin Arms, Triple Rotor, Planetary Gear, Black Hole, Spinning Gravity, Pendulum, Pinball, Portals, Color Rain, Laser Cut |

**Team Battle** starts with one string in String Battle or 10 HP in combat modes. A bullet costs 2 HP, a direct bomb hit costs 5 and splash damage costs 1. A heart restores 2 HP and a shield absorbs one hit.

**Mayhem** runs at normal speed for a 40-second scoring round. Knockouts award stars and teams respawn with 1.8 seconds of protection. Drops accelerate at 20 seconds. The elimination final resets health, awards shields to the leaders with at least one star, and disables respawns.

**Endless** tracks frame times. Sustained slowdown below roughly 20 FPS breaks the ring. There is no fixed ball count. Background load, device speed and the selected mode affect your result. Choose a finite target on devices with limited memory.

[Password Panic](password.js) checks your fictional entry locally. The game clears the text when you leave the puzzle. Never use an actual password.

## Record a round

Pick **9:16** for Reels and Shorts or **1:1** for a square clip. Use **720p** for lighter capture or **1080p** for more detail. Select **Record game**, play, then **Stop recording**. Wait for processing, preview the result and select **Save MP4**. Save before starting another recording of the same game or reloading. Each game keeps only its latest clip in memory.

[The recorder](record.js) captures the square arena and game audio locally. It never requests microphone or desktop access. Turn sound on before playing to include effects. Password Panic renders the fictional text, progress and current rule in the clip. Downloads are MP4 with H.264 video and AAC audio. The browser must support canvas capture and compatible encoding. Recording targets 30 fps. Heavy simulations and limited hardware can reduce the actual rate. Keep the tab active through export.

The [export module](tools/export.js) uses Mediabunny and its AAC encoder (1.66.8). It runs locally after recording and copies compatible H.264 video without encoding it twice. See [licenses and FFmpeg build instructions](MEDIA-LICENSES.txt) and [upstream source](https://github.com/Vanilagy/mediabunny/tree/v1.66.8). To rebuild the included export.js in a clean checkout, run the following commands.

```sh
npm install --no-save --no-package-lock mediabunny@1.66.8 @mediabunny/aac-encoder@1.66.8 esbuild@0.28.2
npx esbuild tools/export.js --bundle --minify --format=esm --outfile=export.js
```

## Controls and privacy

- Use the globe to change languages during play. Use the die to pick another mode.
- Press Space to pause or resume when focus is outside a control. Use the circular arrow to reset.
- Open a picker with Enter, navigate with arrow keys, confirm with Enter or cancel with Escape.
- The browser stores language, sound preference and per-mode Endless records locally. Team photos are cropped in the browser and stay in memory until the page is closed or reloaded.

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/Daronely/fun.git
cd fun
python3 -m http.server 3000
```

Open [localhost:3000](http://localhost:3000/). The game uses plain JavaScript, SVG, CSS and Canvas 2D. No build or package installation is required.

## Project layout

- [index.html](index.html) and [style.css](style.css) define the responsive layout.
- [art.js](art.js) and [icon.svg](icon.svg) supply the illustrations and browser icon.
- [game.js](game.js) handles physics, rendering, Persian mode descriptions and game state.
- [locale.js](locale.js) and [ui.js](ui.js) handle translations, preferences and pickers.

For static hosting, upload the HTML, CSS, JavaScript, icon, font and [Vazirmatn font license](OFL.txt) together. Keep asset filenames unchanged. The font license applies to the bundled font.

## فارسی

از [منوی بازی‌ها](https://fun.jx3.ir/) وارد شو. با دکمهٔ کرهٔ زمین زبان رو عوض کن و با تاس یک حالت تصادفی بگیر. برای تست چرخ‌دنده، هدف رو روی ۱۲۸ توپ بذار. رکورد بی‌نهایت هر حالت روی همون دستگاه ذخیره می‌شه.

## Русский

Откройте [меню игр](https://fun.jx3.ir/). Нажмите на глобус, чтобы выбрать язык, или на кубик для случайного режима. Попробуйте «Шестерёнку» с целью в 128 шаров. Рекорды бесконечного режима сохраняются на устройстве.
