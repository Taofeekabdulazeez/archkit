# Asset licenses and attribution

> **Status: incomplete — fill this in before making the repository public.**

The [MIT License](LICENSE) covers this project's **source code only** (`manifest.json`, `popup/`, `scripts/`, and documentation). It does **not** grant rights over the icon artwork in `images/`, `icon.png`, or `icons/`. Those assets come from third-party and mixed sources and must be documented and cleared separately.

This file records the origin and license of every third-party asset so that users, contributors, and redistributors know what they may do with them.

## Asset inventory

For each row below, replace the placeholders with verified information. If one license covers an entire group, one row is enough; if icons come from different sets, split the row by file or add rows.

| Asset group | Files | Source (URL) | Author / copyright holder | License (name + URL) | Attribution required | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Software icons | `images/software/*.svg` (32 files) | `[TODO: source URL or set name]` | `[TODO: author / holder]` | `[TODO: SPDX ID + license URL]` | `[TODO: yes/no, exact required credit]` | `[TODO: any modifications made]` |
| Hardware icons | `images/hardware/*.svg` (30 files) | `[TODO: source URL or set name]` | `[TODO: author / holder]` | `[TODO: SPDX ID + license URL]` | `[TODO: yes/no, exact required credit]` | `[TODO: any modifications made]` |
| Extension source icon | `icon.png` (1254×1254) | `[TODO: source URL or "original work"]` | `[TODO: author / holder]` | `[TODO: SPDX ID + license URL]` | `[TODO: yes/no, exact required credit]` | Downscaled into `icons/icon-{16,32,48,128}.png` |
| Toolbar icons | `icons/icon-*.png` | Derived from `icon.png` | Same as `icon.png` | Same as `icon.png` | Same as `icon.png` | Generated with LANCZOS resize; see README |

If a group contains icons from multiple sources, add one row per source and list the exact filenames it covers.

## Required attribution

When a license requires attribution (for example CC BY, CC BY-SA, or an icon-set license), reproduce the required credit **verbatim** below, including author name, source link, license link, and a note that the icons were modified if applicable.

```text
[TODO: paste exact attribution text for each credited source here]
```

## Compatibility checklist

Before publishing or distributing the extension, confirm all of the following:

- [ ] Every file in `images/` and `icon.png` is accounted for in the table above.
- [ ] Each source's license permits redistribution in a Chrome extension and in a public GitHub repository, including commercial use if you intend to allow it.
- [ ] Any share-alike obligations (e.g. CC BY-SA) are understood and satisfied — note that a share-alike asset cannot simply be relicensed under MIT.
- [ ] Required attribution is included verbatim above **and** in the extension's store listing / About page if the license requires display in the product.
- [ ] Any asset whose license is unknown, "all rights reserved", or restricted to personal use has been **replaced or removed** — do not ship it.
- [ ] The note in [README.md](README.md#license) matches what this file establishes.

## Contributing assets

Anyone submitting an icon or image must state its origin and license in the pull request and confirm they have the right to release it. Contributed icons should either be original work released under the repository's MIT license or a compatible, properly attributed third-party asset. Update this file in the same PR.
