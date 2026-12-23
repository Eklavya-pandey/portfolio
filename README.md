# Naveen Portfolio

Portfolio of Naveen Kumar Pandey, Senior Product Designer. One set of work, five themes.

| Theme | Folder | Link |
|---|---|---|
| Futuristic | `src/themes/editorial` | `/?theme=editorial` |
| Windows 98 | `src/themes/windows98` | `/?theme=windows98` |
| Design File | `src/themes/designfile` | `/?theme=designfile` |
| Super Naveen (landing theme) | `src/themes/gaming` + `fullscreen-mario` | `/?theme=gaming` |
| 3D Scroll | `src/themes/scroll3d` | `/?theme=scroll3d` |

## Run it

```bash
npm install
npm run dev
```

`npm run build` puts the finished site in `dist/`.

## Where things are

- `src/data` – projects, case studies and profile text shared by the themes
- `src/data/workStatus.js` – set `WORK_COMING_SOON` to `false` to show the Work section again in every theme
- `src/themes/editorial/editorialData.js` – experience, skills and certifications
- `public/assets` – images, music and the resume (`Naveen_Pandey_CV.pdf`)
- `public/media` – drop songs or videos here for the Windows 98 Media Player
- `fullscreen-mario/Theme/india` – everything made for the Super Naveen game

The game is built on the FullScreenMario engine; see `fullscreen-mario/LICENSE.txt`.
