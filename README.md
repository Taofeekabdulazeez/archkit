# ArchKit

ArchKit is a Chrome extension that helps developers quickly find and reuse software architecture and hardware icons for system design diagrams. The popup lets you browse a curated icon library, search by name, recolor icons, and copy them directly to the clipboard for use in documentation, slides, and design tools.

## Features

- Browse categorized icon sets for software and hardware architecture components
- Search icons by label in real time
- Recolor icons with a built-in palette or custom color picker
- Copy selected SVG icons to the clipboard with one click
- Lightweight, popup-based UI designed for quick access while working

## Project structure

- [manifest.json](manifest.json) — Chrome extension manifest for Manifest V3
- [popup/popup.html](popup/popup.html) — popup UI structure
- [popup/popup.css](popup/popup.css) — popup styling and layout
- [popup/popup.js](popup/popup.js) — icon data, search/filter logic, recoloring, and clipboard behavior
- [images/](images/) — SVG icon assets grouped by category
  - [images/software](images/software)
  - [images/hardware](images/hardware)
- [background.js](background.js) — reserved for future extension background logic
- [scripts/content.js](scripts/content.js) — reserved for future content-script behavior

## Installation

1. Open Google Chrome or Microsoft Edge.
2. Navigate to chrome://extensions (or edge://extensions).
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the project folder containing [manifest.json](manifest.json).
6. The ArchKit extension icon should appear in your browser toolbar.

## Usage

1. Click the ArchKit extension icon in the browser toolbar.
2. Use the search box to find an icon by name.
3. Choose a color from the palette or use the color picker.
4. Click any icon to copy it to the clipboard.
5. Paste the icon into your preferred design or documentation tool.

## Customization

### Adding new icons

- Place new SVG files in the appropriate folder under [images/software](images/software) or [images/hardware](images/hardware).
- Add the new icon metadata to the icon list in [popup/popup.js](popup/popup.js).
- Each icon entry needs a label and a relative path to the SVG file.

### Updating the UI

- Adjust the popup layout in [popup/popup.html](popup/popup.html)
- Style the interface in [popup/popup.css](popup/popup.css)
- Extend behavior in [popup/popup.js](popup/popup.js)

## Notes

- The extension currently uses a popup-driven workflow and does not rely on a background service worker.
- The files [background.js](background.js) and [scripts/content.js](scripts/content.js) are present but currently empty, and can be used later for additional extension functionality.

## Development tips

- Keep icon file names descriptive and consistent.
- Prefer SVG assets because they scale well and work nicely with the recoloring flow.
- When adding many icons, group them by category and keep the labels concise and searchable.

## License

This project is provided as-is for personal and educational use. If you plan to redistribute or commercialize it, review the licensing of the included icon assets before doing so.
