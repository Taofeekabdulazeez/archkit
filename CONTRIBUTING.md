# Contributing to ArchKit

Thanks for helping improve ArchKit. This is a small, dependency-free Manifest V3 Chrome extension, so most contributions are new icons, alias improvements, or popup polish.

## Getting set up

1. Clone the repository.
2. In Chrome or Edge, open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, and choose **Load unpacked** → select the project root.
3. No build step, package install, or background server is needed. Reload the extension from `chrome://extensions` after editing files.
4. Node.js 18+ is needed only to run the registry check script.

## Adding an icon

Icon files alone are not enough: Manifest V3 cannot enumerate a packaged extension's own files at runtime, so every icon must also be registered in `popup/popup.js`.

1. Add the SVG to `images/software/` or `images/hardware/`, named exactly **`<Label> icon.svg`** (e.g. `Load Balancer icon.svg`). The label in the registry must match the filename.
2. Author the SVG as **stroke-only** artwork on a **48×48 viewBox** (`width="48" height="48" viewBox="0 0 48 48" fill="none"`, with `stroke="…"` on paths). Recoloring rewrites `stroke` attributes; filled icons will not respond to the color palette.
3. Add `{ label: "<Label>", src: "../images/<category>/<Label> icon.svg" }` to `iconSections` in `popup/popup.js`, under the right section.
4. Add idiomatic or product-name entries for the label in `ICON_ALIASES` in `popup/popup.js` (e.g. `Kubernetes: ["k8s"]`). Multi-word labels get their acronym automatically, so no alias entry is needed for those.
5. If the icon is a third-party asset, document its source, author, license, and required attribution in [ASSETS_LICENSE.md](ASSETS_LICENSE.md) and say so in your PR.
6. Run the consistency check:

   ```sh
   node scripts/check-icons.mjs
   ```

   It verifies that the registry and files on disk match, label/filename conventions hold, and every `ICON_ALIASES` key names a real label with no duplicates.

## Changing the popup

- Layout and markup live in `popup/popup.html`; styling in `popup/popup.css`; registry, search, recoloring, clipboard, and keyboard behavior in `popup/popup.js`.
- Keep all colors as CSS custom properties on `:root` with dark-mode overrides under `prefers-color-scheme: dark`, and respect `prefers-reduced-motion`.
- `--grid-columns` in CSS is the single source of truth for arrow-key navigation; don't duplicate the column count in JS.
- The extension has no background service worker or content script. `clipboardWrite` is the only permission requested — please keep it that way unless there is a clear need.
- SVG sources are fetched once and cached at startup; avoid re-fetching on search or color changes.

## Regenerating extension icons

`icons/icon-{16,32,48,128}.png` are downscaled from the 1254×1254 `icon.png`:

```sh
python -c "
from PIL import Image
src = Image.open('icon.png').convert('RGBA')
for n in (16, 32, 48, 128):
    src.resize((n, n), Image.LANCZOS).save(f'icons/icon-{n}.png', optimize=True)
"
```

## Before opening a pull request

- [ ] `node scripts/check-icons.mjs` passes.
- [ ] `node --check popup/popup.js` passes.
- [ ] Tested in a real browser: search (plain text, acronym, alias, `/regex/`), recoloring including **Original**, copying (PNG + SVG text), light/dark theme, and keyboard navigation.
- [ ] New or changed assets are documented in [ASSETS_LICENSE.md](ASSETS_LICENSE.md) with a clear license.
- [ ] [README.md](README.md) updated if behavior, features, or icon count changed.
- [ ] PR template checklist completed.

For bugs and ideas, use the issue templates in `.github/ISSUE_TEMPLATE/`.
