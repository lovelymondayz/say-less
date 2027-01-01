# DESIGN.md: Say Less

Inherits the fleet design system (`/root/hermes/meta/DESIGN.md`). This file records the project's identity and overrides.

## Identity (2026-12-31)

- **Subject:** one sentence, said with song titles. The backend searches Spotify for songs whose titles match the sentence or its phrases.
- **Signature:** the user's own sentence, set large (`src/components/Sentence.tsx`). It is typed at that size, stays in place while the search runs, and becomes the heading of the playlist. Each part is underlined and numbered with the song that stands for it, and links to that song.
- **Mark:** the decrescendo sign from sheet music, "play this more softly" (`src/components/Mark.tsx`, `public/favicon.svg`). `favicon.png` and `logo.png` are rendered from the SVG. Spotify's green and logo are not used as our own brand.
- **Type:** Young Serif for the sentence, song titles and captions (`font-display`), Inter variable for the rest. Both self-hosted in `public/fonts` (OFL), no request to Google Fonts.
- **Voice:** short and a little dry. Say what the search does. Do not promise saving to Spotify before there is a sign-in that returns to the app; there is none now.
- **Sibling:** spotify-playlist (VibeCheck) is light, navy and built on a cassette card. Say Less is dark, serif and has no card around its result. Keep them apart.

## Dark token set (opt-in)

The project had a dark theme before the rebrand and keeps it: the sentence is the only bright thing on the page. The set replaces the fleet's light one in `frontend/tailwind.config.js`. There is no light variant and no other colour exists in the config.

| Token | Value |
|---|---|
| `bg` | `#1C1815` |
| `surface` | `#27211D` |
| `surface-alt` | `#332B26` |
| `border` | `#453B34` |
| `border-strong` | `#8A7C6E` |
| `text` | `#F6F0E6` |
| `text-muted` | `#BDB2A3` |
| `primary` | `#F2C14E` |
| `primary-hover` | `#F6D076` |
| `primary-active` | `#DDAA33` |
| `on-primary` | `#1C1815`, text on the primary |
| `success`, `danger` | `#9CCB8C`, `#F29A8B` |

Type sizes for the sentence from `md` up: `sentence-lg` 4rem, `sentence` 3rem, `sentence-sm` 2.5rem. `sentenceSize()` picks one by length. Phones use `4xl`, `3xl` and `2xl`.

Main buttons are pills. Buttons inside a song row use `md`, choices `lg`, panels `xl`.

## Contrast (computed)

| Pair | on bg | on surface | on surface-alt |
|---|---|---|---|
| text | 15.56:1 | 14.02:1 | 12.23:1 |
| text-muted | 8.45:1 | 7.61:1 | 6.64:1 |
| primary | 10.51:1 | 9.47:1 | 8.26:1 |
| danger | 8.20:1 | 7.39:1 | 6.45:1 |
| border-strong (field line, large placeholder) | 4.36:1 | 3.93:1 | 3.43:1 |

on-primary on primary: 10.51:1, on hover 11.93:1, on active 8.29:1.

## Motion

One entrance: the song list, once per search (480ms, 8px), and the same for toasts. A small spinner while searching. No typewriter, no staged reveal, no minimum waiting time. Reduced motion turns movement off. CSS only, framer-motion was removed.
