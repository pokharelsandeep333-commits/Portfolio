# Afterglow directions, December 29

Three previews for the second theme, made to pick from before a full build. They are static pages: raw WebGL, no packages, content read from `src/data`.

Serve the repo root and open one:

    python3 -m http.server 4501
    http://localhost:4501/.scratch/afterglow-directions/a/

- `a` Studio light. Black studio, one warm lamp that follows the cursor and relights the portrait. Each job gets its own lighting. Projects are 3D objects under the same lamp.
- `b` Engraved. The portrait drawn in banknote lines, which rise into the Himalaya, settle into the prairie, then draw each project.
- `c` Ribbed glass. Bottle green. The portrait sits behind ribbed glass that clears at the cursor. Projects are eight sheets of glass, one open at a time.

Shared pieces are in `shared/`: the objects as distance fields, light maps split out of `public/hero-portrait.webp`, and the depth map from PR 50.
Not done here: other sections, pause button, chat, reduced power modes, tests.
