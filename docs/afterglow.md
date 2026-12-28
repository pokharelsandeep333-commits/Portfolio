# Afterglow in 3D

Afterglow (`?view=afterglow`) is one set of blocks that starts as the hero portrait and rebuilds itself into a figure for every chapter. Classic shares its content files, not its page: nothing here loads in Classic.

## Owning files

- `src/afterglow/AfterglowPage.jsx`: the page. It is lazy-loaded from `src/App.jsx`.
- `src/afterglow/*.jsx`: one component per chapter. Text comes from `src/data/`, except the hero line, chapter headings and speech bubbles.
- `src/afterglow/afterglow.css`: all styles, including the chat and resume colors for this design.
- `src/afterglow/Seat.jsx`: a place on the page for a figure (`data-figure`). It also handles drag and click.
- `src/afterglow/scene/createScene.js`: the Three.js renderer. It loads after the page and only when WebGL 2 exists.
- `src/afterglow/scene/shapes.js`: the figures, built from simple solids. `lab.js` places every homelab service on the laptop.
- `src/afterglow/scene/blocks.js`: the shaders that move, turn and color the blocks.
- `public/portrait-relief.webp`: depth of the portrait (red) and distance to each eyelid (green, blue).

## How it works

- One fixed canvas sits between the colored grounds and the text. Paint order is grounds and first name, canvas, then all text. A section must not create a stacking context (transform, opacity or filter), or its text goes behind the canvas.
- The page leads. Each frame, the scene reads where the seats are and scrubs the blocks from one to the next as `data-chapter` elements scroll in.
- All blocks are one instanced draw call: 8,192 on a laptop, 4,096 on a phone. The resolution steps down when frames take too long.
- The settled face is the original photo, bent over its relief. It is not redrawn.

## Motion

The system "reduce motion" setting is ignored on purpose, as in Classic. The pause button in the top bar is the control: figures then stand still and change in one step per chapter. Without WebGL the page shows the plain portrait and all text.

## Common changes

- **New project:** add it to `src/data/projects.js`. It gets a spare figure and color until it has an entry in `looks` in `src/afterglow/Projects.jsx`.
- **New figure:** add its solids to `figures` in `shapes.js`. Coordinates run from about -0.5 to 0.5. `shapes.test.js` checks that it fits the block count.
- **New homelab service:** give it a spot in `lab.js`.
- **New portrait:** `hero-portrait.webp` and `portrait-relief.webp` must match, or the face bends in the wrong places.
