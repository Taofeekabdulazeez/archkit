# Changelog

All notable changes to ArchKit are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow the `manifest.json` version.

## [1.0] - 2026-11-08

### Added
- Curated library of 62 stroke-only SVG icons: 32 Software and 30 Hardware, captioned in a 4-column grid.
- Real-time search over labels, derived acronyms, and `ICON_ALIASES`, plus `/regex/` queries over labels.
- Recoloring via preset palette, custom color picker, or **Original** hue.
- Copy to clipboard as both a 256 px transparent PNG and SVG source text.
- Light/dark theme following `prefers-color-scheme`, plus `prefers-reduced-motion` support.
- Keyboard-driven navigation: auto-focused search, arrow keys across sections, Home/End, Enter/Space to copy, Escape to clear or close.
- `scripts/check-icons.mjs` to keep the hand-written icon registry in sync with assets on disk and validate alias keys.
- MIT `LICENSE` for project code.

### Notes
- Extension icons at 16/32/48/128 px generated from `icon.png`.
- Icon asset provenance and licensing are tracked separately in [ASSETS_LICENSE.md](ASSETS_LICENSE.md).
