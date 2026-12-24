# ArchKit

[![Check icon registry](https://github.com/Taofeekabdulazeez/archkit/actions/workflows/check-icons.yml/badge.svg)](https://github.com/Taofeekabdulazeez/archkit/actions/workflows/check-icons.yml)

ArchKit is a Chrome extension that helps developers quickly find and reuse software architecture and hardware icons for system design diagrams. The popup lets you browse a curated icon library, search by name, recolor icons, and copy them directly to the clipboard for use in documentation, slides, and design tools.

## Features

- Browse categorized icon sets for software and hardware architecture components, each tile captioned with its name
- Search icons by name, acronym or alias in real time, including regex queries
- Follows the browser's light or dark theme
- Fully keyboard-driven: the search box is focused on open and arrow keys walk the grid
- Recolor icons with a built-in palette or custom color picker, or keep each icon's original hue
- Copy an icon to the clipboard as both a PNG and its SVG source
- Lightweight, popup-based UI designed for quick access while working

## Project structure

- [manifest.json](manifest.json) — Chrome extension manifest for Manifest V3
- [popup/popup.html](popup/popup.html) — popup UI structure
- [popup/popup.css](popup/popup.css) — popup styling and layout
- [popup/popup.js](popup/popup.js) — icon registry, search/filter logic, recoloring, and clipboard behavior
- [images/](images/) — SVG icon assets grouped by category
  - [images/software](images/software)
  - [images/hardware](images/hardware)
- [icons/](icons/) — extension icons at 16, 32, 48 and 128 px, generated from `icon.png`
- [scripts/check-icons.mjs](scripts/check-icons.mjs) — verifies the icon registry matches the files on disk

## Installation

1. Open Google Chrome or Microsoft Edge.
2. Navigate to chrome://extensions (or edge://extensions).
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the project folder containing [manifest.json](manifest.json).
6. The ArchKit extension icon should appear in your browser toolbar.

## Usage

1. Click the ArchKit extension icon in the browser toolbar.
2. Start typing immediately - the search box is already focused.
3. Choose a color from the palette or use the color picker, or pick **Original** to restore each icon's designed hue.
4. Click any icon to copy it to the clipboard.
5. Paste the icon into your preferred design or documentation tool.

### Keyboard

| Key | Action |
| --- | --- |
| *(any character)* | Types into the search box, which is focused on open |
| Arrow down | From search, jumps into the grid |
| Arrow keys | Move between icons; down from the last row of Software continues into Hardware |
| Arrow up | From the top row, returns to the search box |
| Home / End | First / last icon |
| Enter or Space | Copies the focused icon |
| Escape | Clears the search, or closes the popup when the box is already empty |

### What lands on the clipboard

Each copy writes two representations at once, and the paste target picks whichever it understands:

- **PNG** (256 px, transparent background) — for Google Slides, Docs, Word, Figma
- **SVG source** as plain text — for draw.io, Excalidraw, code editors, anywhere that accepts markup

Chrome's async clipboard API refuses `image/svg+xml` on write, which is why the SVG travels as text rather than as an image flavor.

### Searching

Plain text matches an icon's **label, its acronym, and its aliases**, case-insensitively. So `db` finds Database, `k8s` finds Kubernetes, `lb` finds Load Balancer, `s3` finds Storage Bucket, and product names like `redis`, `docker`, `lambda` or `nvme` find the component they belong to.

Aliases live in `ICON_ALIASES` in [popup/popup.js](popup/popup.js), keyed by label. Multi-word labels get their acronym for free, so only idiomatic and product names need an entry there. `node scripts/check-icons.mjs` verifies every key names a real label, so renaming an icon cannot silently orphan its aliases.

A query wrapped in slashes is treated as a regular expression and matched against **labels only** — `/^S/` finds every icon whose label starts with S, and `/(cpu|gpu)/i` finds both. Regex deliberately ignores aliases so that anchored patterns stay predictable. An unparseable pattern reports itself in the status line rather than failing silently.

Because plain-text matching is substring-based, a very short query can pull in coincidental hits (`ap` matches Access Point, but also Laptop and Web App). The icon you meant is always in the results.

## Customization

### Adding new icons

1. Place the new SVG in [images/software](images/software) or [images/hardware](images/hardware), named `<Label> icon.svg`.
2. Add a matching entry to `iconSections` in [popup/popup.js](popup/popup.js) — a label and a relative path.
3. Run the sync check:

   ```sh
   node scripts/check-icons.mjs
   ```

Step 2 is required: Manifest V3 cannot enumerate a packaged extension's own files at runtime, so the registry is a hand-written list rather than something derived from the folder. The check script exists because that list can drift — it reports files that are on disk but unregistered (invisible in the popup), entries pointing at missing files, duplicates, and labels that disagree with their filename.

Icons are expected to be stroke-only (`fill="none"` with `stroke="…"` paths) on a 48×48 viewBox. Recoloring rewrites stroke attributes, so a filled icon will not respond to the palette.

### Regenerating the extension icons

The files in [icons/](icons/) are downscaled from the 1254×1254 `icon.png` source:

```sh
python -c "
from PIL import Image
src = Image.open('icon.png').convert('RGBA')
for n in (16, 32, 48, 128):
    src.resize((n, n), Image.LANCZOS).save(f'icons/icon-{n}.png', optimize=True)
"
```

### Updating the UI

- Adjust the popup layout in [popup/popup.html](popup/popup.html)
- Style the interface in [popup/popup.css](popup/popup.css)
- Extend behavior in [popup/popup.js](popup/popup.js)

## Notes

- The popup follows the browser's colour scheme via `prefers-color-scheme`; all colours are CSS custom properties on `:root`, redefined for dark mode.
- The grid's column count lives in CSS as `--grid-columns`, which `popup.js` reads for arrow-key navigation rather than duplicating the number.
- The extension is entirely popup-driven. There is no background service worker and no content script; the manifest declares neither.
- `clipboardWrite` is the only permission requested. It is required because the copy path awaits a fetch and a canvas rasterize, which outlives the transient user activation that the click would otherwise supply.
- All icon sources are fetched once and cached, so searching and recoloring do no further I/O.

## Development tips

- Keep icon file names descriptive and consistent with the `<Label> icon.svg` convention — the sync check depends on it.
- Prefer SVG assets because they scale well and work nicely with the recoloring flow.
- When adding many icons, group them by category and keep the labels concise and searchable.
- Run `node scripts/check-icons.mjs` before committing an icon change.

## Contributing

Contributions are welcome — especially new icons, aliases, and popup polish. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, icon conventions, and the PR checklist, [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community standards, and [CHANGELOG.md](CHANGELOG.md) for release history. Bug reports, feature ideas, and icon requests can be filed using the issue templates in `.github/ISSUE_TEMPLATE/`. Security issues should be reported privately per [SECURITY.md](SECURITY.md).

ArchKit collects no user data; see [PRIVACY.md](PRIVACY.md). Store submission notes are in [docs/STORE_LISTING.md](docs/STORE_LISTING.md).

Every PR that changes icons should pass `node scripts/check-icons.mjs`, which also runs automatically in CI.

## License

Released under the [MIT License](LICENSE).

The MIT license covers this project's code. The icon artwork in [images/](images/), `icon.png`, and [icons/](icons/) comes from third-party and mixed sources and is **not** covered by it — see [ASSETS_LICENSE.md](ASSETS_LICENSE.md) for provenance, attribution, and redistribution terms. Confirm those entries are complete before redistributing or commercializing ArchKit.
