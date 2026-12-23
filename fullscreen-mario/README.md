# Naveen Portfolio: Goa 1-1 (8-Bit Playable Experience)

A customized, fully playable 8-bit portfolio experience built on the open-source FullScreenMario engine created by Josh Goldberg.

## Credits & License
- Original Engine Architecture: FullScreenMario by Josh Goldberg (MIT License)
- Customizations & Theme Pack: Designed and engineered for Naveen Kumar Pandey (Goa 1-1 Theme)
- Visuals & Audio: 100% custom Indian NES theme pack (Raag Bhoopali WebAudio synthesizer, Goa coastal pixel backgrounds, custom sprites). Zero Nintendo audio, art, or character assets.

## How to Play
- Open `mario.html` directly or through `index.html`.
- Run locally or deploy statically to any static host (Netlify, Vercel, Firebase Hosting, GitHub Pages).

### Controls
- Run Left: Left Arrow or 'A'
- Run Right: Right Arrow or 'D'
- Jump: Space or Up Arrow or 'W'
- Duck / Crouch: Down Arrow or 'S'
- Pause: 'P' or 'Escape'
- Mute Sound: 'M' or click MUTE button
- Toggle Sunset: Click SUNSET button
- Recruiter Dossier: Click RECRUITER DOSSIER button at any time
- Mobile: On-screen virtual D-pad and Action buttons

## Architecture
- `theme/india/palette.json`: Warm Indian NES 16-color palette
- `theme/india/theme-map.json`: Single mapping file between engine entities and Indian theme names
- `theme/india/backgrounds.json`: Parallax background definitions (Day & Sunset modes)
- `theme/india/strings.json`: Localized strings and toasts
- `theme/india/sfx.js`: WebAudio chip-tune synthesizer (Raag Bhoopali BGM and Indian percussion SFX)
- `theme/india/sprites.js`: Pixel-art sprite definitions and compiler
- `theme/india/theme-loader.js`: Master coordinator for maps, backgrounds, modals and HUD
- `content.json`: Single source of truth for resume data
