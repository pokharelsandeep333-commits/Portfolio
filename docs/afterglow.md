# Afterglow, the test card

Afterglow (`?view=afterglow`) is a television test card. The card has seven bars, one for each letter of Sandeep, and eight patches along the bottom, one for each letter of Pokharel. Each section of the page takes the next bar's color. Classic shares its content files, not its page: nothing here loads in Classic.

## Owning files

- `src/afterglow/AfterglowPage.jsx`: the page. `src/App.jsx` loads it on demand.
- `src/afterglow/bars.js`: the seven bars (section, letter, color) and the eight patches.
- `src/afterglow/afterglow.css`: all styles, with the chat, résumé and homelab map colors for this design.
- `src/afterglow/useScrub.js`: scroll progress for every scene. Scenes are plain functions of 0 to 1.
- `src/afterglow/glyphs.js`: the letters of the name at three widths, so they can stretch to any bar without distortion.

| Section | File | What scrolling does |
| --- | --- | --- |
| Card and About | `Opening.jsx`, `NameBars.jsx`, `StudioClocks.jsx` | The bars turn over like slats behind the portrait, then the bio lights up word by word |
| Projects | `Projects.jsx`, `feeds.jsx` | A wall of monitors settles into one program monitor that cuts between projects |
| Homelab | `Homelab.jsx` and the shared `HomelabMap.jsx` | A laptop opens and its services stack up on it |
| Experience | `Guide.jsx` | Program blocks run from each start date to today |
| Skills | `Deck.jsx` | A control deck tips up and its keys light in order |
| Contact | `TwoWay.jsx` | Two screens face each other. The second shows what the visitor types |
| Résumé and footer | `SignOff.jsx` | The page slides in and the bars close the page |

## Rules

- Pins use `position: sticky`, not ScrollTrigger's `pin`, because the page is a CSS container.
- Fixed parts (`Strip.jsx`) sit outside `.afterglow` for the same reason.
- Sizes use `cqw`, so the page follows the space left beside the chat drawer.
- The system "reduce motion" setting is ignored on purpose, as in Classic. The pause button is the control. A paused page shows every scene finished.

## Common changes

- **New project:** add it to `src/data/projects.js`. It shows color bars until it gets a scene in `feeds.jsx`. The wall is laid out for eight.
- **New section color or order:** change `bars.js` and the section's `--field` in the CSS.
- **New homelab service:** it joins the stack through `labGroups` in `src/data/homelab.js`.
