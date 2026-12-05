# My Village

A frontend-first living landscape inspired by ordinary rural Bangladesh.

## Current starter foundation

- Next.js App Router + React + JavaScript
- Tailwind CSS configured and ready
- Full-screen responsive landscape scaffold
- Ground-level perspective with a visible horizon and large open sky
- Field-focused composition, a few scattered houses, pond, road and trees
- Live Bangladesh clock and date (`Asia/Dhaka`)
- Lightweight CSS movement for clouds and foreground grass

The current scene is a temporary CSS-based visual scaffold, not the approved final artwork. It is intentionally easy to replace with aligned transparent artwork layers later.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build check

```bash
npm run build
```

## Main files

- `src/app/page.js` — homepage
- `src/app/globals.css` — scene layout and visual styling
- `src/components/village/VillageScene.jsx` — landscape layers
- `src/components/ui/ClockPanel.jsx` — Bangladesh live clock
- `src/lib/time.js` — Bangladesh timezone formatting
- `public/assets/` — future artwork and audio assets

## Important notes

- No database or backend is included.
- Sunrise/sunset calculations, true solar positioning, Bangla calendar seasons, audio and discovery popups are not implemented yet. They belong to later milestones.
- The scene's colors and shapes are placeholders for composition approval, not final art direction.
