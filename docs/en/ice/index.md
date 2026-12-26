---
description: "ICE: a hex viewer and digital forensics tool that runs in your browser with nothing to install. EXIF, disk images (dd, E01), deleted files, YARA, reports and privacy"
---

# ICE

A free digital forensics tool that runs in your browser. Nothing to install, and files are never uploaded.

| | |
| --- | --- |
| Website | https://www.ice-forensic.com |
| Source | [ParkJeongKyun/ICE](https://github.com/ParkJeongKyun/ICE) (MIT) |
| Release notes | [GitHub Releases](https://github.com/ParkJeongKyun/ICE/releases) · [earlier history](./release) |
| Questions & ideas | [Discussions](https://github.com/ParkJeongKyun/ICE/discussions) · bugs go to [Issues](https://github.com/ParkJeongKyun/ICE/issues) |

<Flow :steps="[
  ['Open', 'any file, dd or E01 image'],
  ['Analyze', 'inside your browser'],
  ['Bookmark', 'files and byte ranges, with hashes'],
  ['Report', 'HTML (PDF), CSV'],
]" />

<Shot src="/images/en/screen.webp" alt="An executable inside an E01 image, opened in ICE" />

## Features

| Target | What you get |
| --- | --- |
| Any file | Hex and text view, search, data inspector, hashes, YARA |
| Disk images (dd, E01) | Filesystem browsing, deleted files, whole-image search, timeline, export |
| Photos (JPEG, HEIC, TIFF, WebP, AVIF) | EXIF, GPS, thumbnail |
| PNG | IHDR, text chunks (including AI prompts) |
| Windows executables (EXE, DLL, SYS) | Headers, sections, imports and exports, signatures |

Formats are detected from the signature, not the extension.

## Reliability

Disk images are read by The Sleuth Kit and libewf, and YARA rules run on the official YARA-X engine. Results were checked against images with published answers and against other tools. See [Accuracy and Limits](./guide#accuracy-and-limits).

::: warning Confirm with a second tool
ICE is not certified by any authority. Confirm important results with another tool.
:::

See the [guide](./guide) for details.

## Privacy

All analysis runs in your browser (WebAssembly) and files are never uploaded.
When you click **Show Map** on a photo, only its coordinates are sent to OpenStreetMap. Nothing is sent unless you click it (or turn on automatic maps in Settings).
See the [Privacy Policy](https://www.ice-forensic.com/en/privacy).
