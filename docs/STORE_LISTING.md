# Chrome Web Store listing checklist

Assets and copy to prepare when publishing ArchKit. Screenshots must show the **real** popup — capture them from a loaded unpacked build rather than generating mock images.

## Required images

| Asset | Size | Format | Notes |
| --- | --- | --- | --- |
| Screenshot 1 | 1280×800 or 640×400 | PNG or JPEG | Popup showing the icon grid, labels, and search |
| Screenshot 2 (recommended) | 1280×800 or 640×400 | PNG or JPEG | Search filtered + a chosen color palette |
| Small promo tile | 440×280 | PNG or JPEG | ArchKit name + brand mark, legible at small size |
| Marquee promo tile | 1400×560 | PNG or JPEG | Optional but recommended for featured placement |

Store listing copy can reuse the description in `manifest.json` and the feature list in `README.md`.

## Listing details

- **Category:** Developer Tools (or Productivity)
- **Privacy policy:** link to `PRIVACY.md` (raw GitHub URL or hosted page) — no user data is collected
- **Permissions justification for `clipboardWrite`:** copies the selected icon (PNG + SVG source) to the clipboard after async image rasterization
- **Version:** keep in sync with `manifest.json`, `CHANGELOG.md`, and the release tag (`v1.0`)
- **Package:** download the zip attached to the GitHub Release produced by `.github/workflows/package-extension.yml`, or zip the manifest, `popup/`, `images/`, `icons/`, `LICENSE`, and `ASSETS_LICENSE.md` manually

## Before submitting

- [ ] [ASSETS_LICENSE.md](../ASSETS_LICENSE.md) is fully filled in with verified third-party asset licenses and attribution
- [ ] `node scripts/check-icons.mjs` passes
- [ ] Copy behavior, recoloring, dark mode, and keyboard navigation verified in Chrome
- [ ] No `.github/`, `.gitignore`, `icon.png` source, or docs beyond the included license/readme files leaked into the zip
