# Privacy Policy

ArchKit does **not** collect, store, transmit, or share any user data.

## What the extension does

- Runs entirely locally in the browser popup when you click the toolbar icon.
- Reads its own packaged SVG icon files from the extension bundle.
- Writes the selected icon to your clipboard (as a PNG image and SVG source text) only when you click or press Enter/Space on an icon.

## What it does not do

- No accounts, analytics, telemetry, cookies, or crash reporting.
- No network requests to external servers, and no remote code.
- No use of browser storage, browsing history, tabs, or page content.
- No background service worker or content script; the extension is inactive when the popup is closed.

Clipboard contents are written locally at your request and are not sent anywhere by ArchKit. What you subsequently paste them into is governed by that application.

## Permissions

The manifest requests a single permission, `clipboardWrite`, needed to write the rendered PNG and SVG text to the clipboard after the asynchronous rasterization step.

## Contact

Questions about privacy can be sent to `taofeekabdulazeez2020@gmail.com` or filed as an issue in this repository (please omit personal information).
