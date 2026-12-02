---
description: "Earlier ICE release notes (v2022.06.23 to v2026.03.18). Latest notes are on GitHub Releases"
---

# Release Notes

> Release notes for v2026.03.29 and later are on [GitHub Releases](https://github.com/ParkJeongKyun/ICE/releases).
> This page keeps the earlier history (v2022.06.23 to v2026.03.18).

## Upcoming Features

Features in preparation.

I will ship them as quickly and reliably as I can.

- **Analysis Session Management**
  - Save, export and import analysis results
- **Custom User Settings**
  - Detailed workspace settings per user
- **Search Improvements**
  - Faster, more precise search logic
- **More Analysis Formats**
  - More file types such as ELF and APK, after images and executables (PE)
- **Data Editor**
  - Edit hex data and metadata directly
- **Authentication & Extension Tools**
  - User authentication and additional tools for in-depth analysis

## Release Notes

The update history so far.

## 2026

### v2026.03.18

- Published interview with Forensic Focus
  - I was grateful to be interviewed.
- Added Data Converter (Beta): Base64, Hex

### v2026.03.03

- Added GitHub Sponsors
  - Sponsorships go toward coffee and running the site. Thank you.
- Updated Privacy Policy

### v2026.03.01

- Go WASM improvements and UI/UX updates
- Updated Privacy Policy

### v2026.02.15

- Added PNG IHDR and text chunk parsing
- Increased thumbnail resolution
- Updated Privacy Policy

### v2026.02.13

- Added drag-and-drop file support
- Added hash calculation
- Speed and UI/UX improvements (refactored Go and frontend code)
- Bug fixes

### v2026.02.01

- Migrated to Next.js
- UI/UX improvements and bug fixes

### v2026.01.23

- Changed Go EXIF library and improved analysis
- Added English language support
- UI/UX improvements

### v2026.01.12

- Changed map API (KakaoMap → Leaflet/OpenStreetMap)
  - Location info worldwide
- Improved search and offset jump
- UI/UX improvements

### v2026.01.04

- Added Data Inspector
- UI/UX improvements
- Added notifications

## 2025

### v2025.12.30

- Improved search speed
- UI/UX improvements
- Bug fixes

### v2025.11.20

- Optimized Hex Viewer for large files (removed file size limit)
- Improved file loading speed and added encoding options
- Internal library updates and optimizations
- Added LinkNote page
- UI/UX improvements

### v2025.06.30

- Changed design theme

### v2025.06.22

- Switched from virtualized list to canvas-based rendering (much faster rendering)
- Optimized UI/UX for mobile

### v2025.06.15

- Fixed Hex Viewer selection area bug
- Optimized WebAssembly performance
- Applied a 1GB read limit for files over 1GB
- Added copy and text encoding options to Hex Viewer

## 2024

### v2024.06.19

- Replaced virtualized list library

### v2024.06.14

- Applied additional mobile UI and improved scrollbar design
- Changed and optimized list virtualization library

### v2024.06.05

- Added Home (Main) screen
- Updated Markdown documentation

### v2024.06.02

- Added Hex Viewer search types (ASCII/Hex)
- Show selected cell info at the bottom left
- Added About page

### v2024.05.29

- Improved Hex Viewer design
- Added offset search and cell selection

### v2024.05.27

- Added layout adjustment and improved Markdown viewer

### v2024.05.24

- Third site redesign (whole design changed to a web app style)
- First release of the Hex Viewer

## 2023

### v2023.07.10

- Integrated Google Analytics
- Second site redesign
- Changed WebAssembly language (C++ → Go)
- Removed EXIF modification feature to prevent bugs

### v2023.02.27

- Introduced TypeScript and upgraded all frontend resources

### v2023.01.30

- First site redesign

## 2022

### v2022.12.24

- Replaced the backend API server with WebAssembly (C++), moving to a serverless architecture

### v2022.11.15

- Shut down backend API servers (Python, Nginx, GCP)

### v2022.08.01

- Changed backend framework (Flask → FastAPI)

### v2022.07.07

- Added EXIF modification feature
- Integrated KakaoMap API

### v2022.06.23 - Site First Release

- First deployment of ice-forensic.com

> My third personal web project. I planned and released it right after finishing military service.
> The full story is in the [Forensic Focus interview](https://www.forensicfocus.com/interviews/jeongkyun-park-information-security-student-and-independent-developer-korea-cyber-university/).
