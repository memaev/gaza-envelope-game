# מפת הנגב המערבי – Gaza Envelope matching game

A Hebrew (RTL) matching game: a schematic map of the Gaza envelope with unlabeled "?" pins and a shelf of
place cards for 11 memorial sites, monuments and lookouts. Content and photos come from the document
"נקודות ציון עוטף עזה – עץ השדה". Drag (or tap) a card onto the right pin. A correct match flips the card and shows the place's story;
a wrong one shows an animated red dialog with a hint. Built mobile-first with React, TypeScript and Vite.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview    # serve the built site
```

Live at https://memaev.github.io/gaza-envelope-game/. Every push to `main` builds and deploys it
(`.github/workflows/deploy.yml`).

## Layout

| Screen | Layout |
| --- | --- |
| Desktop (> 860px) | Side panel with rules and legend, map, card shelf along the bottom |
| Phone, portrait (≤ 860px) | Map on top, card shelf as a bottom sheet (peek / mid / full) |
| Phone, landscape (height ≤ 500px) | Map on one side, card shelf as a scrolling column beside it |

On touch, a card is picked up after a short hold (230ms), so the gallery still scrolls normally; the dragged
card floats 64px above the finger so the pin stays visible. Tap a card, then a pin, works everywhere too.

## Files

| File | What it is |
| --- | --- |
| `src/data.ts` | The 11 places: name, short label, type, lat/lon, pin nudge, label side, hint, story paragraphs, images |
| `src/assets/places/` | One photo per place (two for מצפה שחף), resized to 800px JPEG |
| `src/game.ts` | Game state and reducer, pin projection, type colours |
| `src/useCardDrag.ts` | Pointer drag with touch hold-to-pick-up |
| `src/App.tsx` | Wires state, drag, timers and components |
| `src/analytics.ts` | Firebase Analytics (project `otefazamapgame`); off in `npm run dev` |
| `src/components/` | Intro (opening screen: what the game is about and the rules), Header (with the logo), Panel, GameMap, Tray (bottom sheet), WrongDialog, StoryOverlay |
| `src/index.css` | All styles, including the phone portrait/landscape layouts |
| `src/assets/landscape.jpg` | The landscape strip (tree, fields, watchtower) along the bottom of the card shelf |
| `src/assets/map.svg` | The schematic map, inlined at runtime |
| `tools/mapsvg.py` | Generates the map: `python3 tools/mapsvg.py > src/assets/map.svg` |

## Common changes

- **Add or edit a place:** edit `src/data.ts`. Pin position comes from `lat`/`lon` (real coordinates). `nudge` shifts a pin by a few % of the map only where it would overlap a neighbour on a phone (Re'im/forest, Mahmoud/Bibas, Steel Division/Africa). `lpos` (`r`, `l`, `t`, `b`, `bl`) is which side its label appears on; `label` is the short name for the map, card and hint line.
- **Palette:** olive / parchment / sand, set in `:root` and the "colour layer" section of `src/index.css`. Map colours live in `tools/mapsvg.py` (regenerate the SVG after changing them).
- **Type colours:** CSS variables `--site`, `--monument`, `--lookout`, `--forest` in `src/index.css`; types map to classes in `TYPE_CLASS` in `src/game.ts`.
- **Analytics events:** besides the automatic `page_view`: `game_start` (`source`: intro / restart), `wrong_attempt` (`card`, `pin`), `game_complete` (`mistakes`, `duration_sec`, `places`), `game_restart` before finishing (`found`, `mistakes`). Fired from `src/App.tsx` through `track()`.
- **Map frame:** 34.23–34.61°E, 31.128–31.54°N (`LON0`/`LAT1`/spans in both `tools/mapsvg.py` and `src/game.ts`; keep them in sync). The 560x710 aspect ratio (`0.789`) is baked into the CSS.

The map is schematic, not to scale; locations are approximate. Animations respect `prefers-reduced-motion`.
