# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.0 | Yes |

ArchKit is a static, popup-only Manifest V3 extension with no backend service. Security fixes are released as new extension versions in this repository and, if published, on the Chrome Web Store.

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Email the maintainer privately at `taofeekabdulazeez2020@gmail.com` with:

- A description of the issue and its potential impact
- Steps to reproduce (browser/OS version and ArchKit version help)
- Any relevant proof of concept or screenshots

You should receive an acknowledgement within a few days. We'll work with you to confirm the issue, prepare a fix, and agree on disclosure timing before publishing details.

## Scope and notes

- The extension requests only the `clipboardWrite` permission. It has no background service worker, no content script, no remote code, and no external network requests — it only reads its own packaged SVG files and writes PNG/SVG data to the clipboard at the user's request.
- Reports about malicious or improperly licensed assets in `images/` are also welcome; see [ASSETS_LICENSE.md](ASSETS_LICENSE.md).
