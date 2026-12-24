---
description: "ICE: a hex viewer and digital forensics tool that runs in your browser with nothing to install. EXIF, disk images (dd, E01), deleted files, Windows artifacts, reports and privacy"
---

# ICE

A free, web-based hex viewer and digital forensics tool. Open a file in your browser and ICE detects its type and shows the analysis.
Your files are never uploaded. They are analyzed only inside your browser.

| | |
| --- | --- |
| Website | https://www.ice-forensic.com |
| Source | [ParkJeongKyun/ICE](https://github.com/ParkJeongKyun/ICE) (MIT) |
| Release notes | [GitHub Releases](https://github.com/ParkJeongKyun/ICE/releases) · [earlier history](./release) |
| Questions & ideas | [Discussions](https://github.com/ParkJeongKyun/ICE/discussions) · bugs go to [Issues](https://github.com/ParkJeongKyun/ICE/issues) |

## Features

- **Hex viewer**: browse files of any size, select bytes, jump to offsets, search hex or text, and inspect values as integers, floats, times and more
- **True file type detection**: checks the file signature (magic bytes), not the extension, to show the real format and catch faked extensions
- **Image metadata**: EXIF tags with their exact offsets, GPS location on a map, thumbnails and PNG text chunks (including AI image prompts)
- **Windows executables (PE)**: headers, sections, imports/exports, digital signatures, version info, entropy and import hash
- **Disk image explorer**: browse partitions, folders and deleted files inside dd/E01 disk images (FAT, exFAT, NTFS), search the whole image, build a timeline, and open or export the files inside
- **Windows artifacts**: Recycle Bin, shortcuts, programs run (Prefetch), jump lists and the registry
- **Notes and reports**: case notes, bookmarks with hashes, HTML and CSV reports
- **Hashes & converters**: MD5, SHA-1, SHA-256, SHA-512, plus Base64/Hex conversion
- **AI agent tools (experimental)**: let AI agents such as Claude Code analyze the files you opened in ICE via WebMCP

## Quick start

1. Drag and drop a file onto https://www.ice-forensic.com, or click **Open**
2. ICE detects the file type and shows the results
3. Use search, the data inspector and offset jumps to dig into the bytes

See the [guide](./guide) for details.

ICE is not certified by any authority. Confirm important results with a second tool, and see [Accuracy and Limits](./guide#accuracy-and-limits).

## Privacy

All analysis runs in your browser (WebAssembly) and files are never uploaded.
When you click **Show Map** on a photo, only its coordinates are sent to OpenStreetMap. Nothing is sent unless you click it (or turn on automatic maps in Settings).
See the [Privacy Policy](https://www.ice-forensic.com/en/privacy).
