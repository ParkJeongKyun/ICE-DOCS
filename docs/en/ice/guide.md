---
description: "How to use ICE: opening files, hex viewer, EXIF and maps, PNG text chunks, PE analysis, disk image explorer (dd, E01), search, data inspector, hashes, notes and reports, and AI agent tools"
---

# How to Use

ICE is a hex viewer and file analysis tool that runs in your browser with nothing to install.
Your files are never uploaded. They are analyzed only inside your browser.

- Website: https://www.ice-forensic.com
- Screenshots in this guide are from December 2026.

## Contents

1. [Open Files](#1-open-files)
2. [Screen Layout](#2-screen-layout)
3. [Hex Viewer](#3-hex-viewer)
4. [Image Analysis (EXIF, Map)](#4-image-analysis-exif-map)
5. [PNG Text Chunks](#5-png-text-chunks)
6. [Executable Analysis (PE)](#6-executable-analysis-pe)
7. [Disk Image Explorer (dd, E01)](#7-disk-image-explorer-dd-e01)
8. [Search](#8-search)
9. [Data Inspector](#9-data-inspector)
10. [Hash and Data Converter](#10-hash-and-data-converter)
11. [Settings](#11-settings)
12. [Mobile](#12-mobile)
13. [Connect an AI Agent (Experimental)](#13-connect-an-ai-agent-experimental)
14. [Other Tools](#14-other-tools)

---

## 1. Open Files

![Start screen](/images/en/home.png)

- Click **Open** in the top menu, or drag a file onto the page. Analysis starts right away.
- Open several files at once (up to 20). Each gets its own tab. Right-click a tab (or click `⋯` at the end of the tabs) for **Close Others**, **Close to the Right** and **Close All**; closed files stay in the Explorer.
- Any file can be opened. Images, Windows executables (PE) and disk images also get extra analysis.

## 2. Screen Layout

![A photo opened in ICE](/images/en/photo.png)

| Area | Contents |
| --- | --- |
| Left **Info** | File info, thumbnail, map, EXIF, PE and other analysis results |
| Center **Hex Viewer** | File contents (offset, hex bytes, decoded text) |
| Right **Tools** | Three tabs: **Search** (with YARA rules and the Data Inspector), **Convert** (hashes and the Data Converter) and **Notes** (with bookmarks) |
| Bottom status bar | Selection length, offset, range, encoding, case notes |

What to check in **File Info**

- **MIME Type**: the real format detected from the file content (signature), not from the extension.
- **Appropriate Extension**: the extension that matches the content. If it differs from the file name, the extension may have been faked.
- **Used Analysis Engines**: which analysis engines were used for this file.
- **Analysis**: what the analysis found (Done, Nothing found, Not an analyzed type, Turned off in settings, and so on). "Could not be parsed" means there is data but it is damaged, not that there is none. A notice appears only when a slow analysis finds something.

## 3. Hex Viewer

- Click a byte to select it, or drag to select a range.
- Right-click to copy the offset, a hex string or ASCII text. Up to 256 KB is copied at once, and ICE tells you if only the first part was copied.
- Type a position in the offset box at the top right and press Enter to jump there. Click the `0x` on its left to switch between hexadecimal, decimal, octal and binary; a number you already typed is converted, so it still points to the same place. The column numbers above the bytes use the same base (hexadecimal when binary is chosen).
- Only the visible rows are drawn, so even multi-GB files scroll without lag.

## 4. Image Analysis (EXIF, Map)

When you open a photo, you see its thumbnail, a map of where it was taken and its EXIF data (see [Screen Layout](#2-screen-layout)).

- **Map**: if the photo has GPS coordinates, click **Show Map** to see the location and address.
  - Only then are the coordinates (nothing else) sent to OpenStreetMap to draw the map and look up the address. To show maps without clicking, turn on **Show maps automatically** in [Settings](#11-settings).
  - If the coordinates are filled with zeros (0, 0), ICE says so instead of showing a map. A device or app may have cleared the location, or it was never recorded.
  - If the GPS values are empty or invalid, ICE says the location is unknown. If north/south or east/west is missing, it assumes north and east and tells you.
- **Exif Info / IFD Info**: byte order, EXIF start and end offsets, and the IFD structure.

<img src="/images/en/exif-tags.png" alt="EXIF tags" width="500">

- **Exif Tags**: every tag, such as make, model, date taken, exposure and GPS. Tags ICE does not know are listed as `Unknown_0x…`. EXIF is read from JPEG, HEIC, TIFF, PNG, WebP and AVIF.
  - `>` next to a tag name: jumps the hex viewer to the value field of that tag entry (8 bytes after the entry starts).
  - `>` or `»` to the right of a value: jumps to where the value is actually stored (`»` means the value is stored separately elsewhere).
- Items with `>` next to the name (such as Exif Start Offset) also jump to that position.

## 5. PNG Text Chunks

<img src="/images/en/png.png" alt="PNG text chunks" width="500">

- When you open a PNG, ICE shows the IHDR info (size, color type and so on) and the list of **text chunks**.
- AI image generators often store the prompt and settings in a text chunk such as `parameters`.
- Click `>` next to a chunk to jump to it in the hex viewer.

## 6. Executable Analysis (PE)

Executables you open directly show their analysis above the hex viewer. **Analysis**, **Split** and **Hex** at the right end of the tab bar choose what to show; with **Hex**, the analysis moves to the left panel. For files opened from a disk image, the analysis is in the left panel so the file list stays in view. Click **This file** above the list to see it in the center.

![PE analysis](/images/en/pe.png)

ICE analyzes the structure of Windows executables (EXE, DLL, SYS).

1. Turn on [Settings](#11-settings) → Analysis Engines (WASM) → **PE Analysis (EXE/DLL)**. (Off by default)
2. Open an executable.

- Basics: architecture, entropy, compile time, entry point, import hash (ImpHash), Authentihash
- Headers (DOS, file, optional), sections, imports/exports, digital signatures, version info, TLS and more
- High entropy may mean the file is packed or encrypted.

## 7. Disk Image Explorer (dd, E01)

![Disk image explorer](/images/en/disk.png)

Browse the partitions, folders and files inside a disk image, much like FTK Imager, and analyze any file in it.
The image is never uploaded. Only the parts you open are read, inside your browser, so even images of tens of GB open quickly.

| Item | Supported |
| --- | --- |
| Image formats | raw (dd, img, …), E01 (including split E01) |
| Partitions | MBR (including extended partitions), GPT, volumes without a partition table |
| Filesystems | NTFS, FAT12/16/32, exFAT, ext2/3/4, HFS+, APFS (each volume on its own line), UFS1/2, and CDs (ISO 9660 with Joliet or Rock Ridge). XFS and LVM are recognized but cannot be browsed; BitLocker, LUKS and FileVault are shown as encrypted volumes |

**Opening**

- Open a disk image and it is added to the **Explorer** on the left automatically.
- If you turn this off in [Settings](#11-settings), use the **Browse Files Inside** button above the hex viewer. Disk images found inside another image are opened with the same button.
- Other files you open, such as photos, are listed below the images. If you close every tab, the folders of an image left in the Explorer stay on screen. Click one to go to its tab, or click its `X` to remove it.
- The `X` on an image (**Remove from Explorer**) asks first, then removes it and also closes its tab and the tabs of files opened from it. The original file on your computer is not deleted. The `X` on a tab closes only that tab: the file stays in the Explorer, and clicking it there opens it again.
- **Split E01**: select E01, E02… together in **Open**, or drop them at once, and they open as one image. Opening them one after another also works. If some parts are missing, click **Add Remaining Files** in the Explorer and select them.
- Remove an image with the `X` on its row.

**Layout**

Opening an image shows its files in the center. The menu above the list switches between **Files**, **Search**, **Content**, **Timeline** and **YARA**. The buttons at the right end of the tab bar choose **List** (only the list), **Split** (list above, hex viewer below) or **Hex**. An image starts as a list, and files opened from it start split so you can step through them.

**Browsing**

- Click a folder or partition to see its contents in the **File List**. Sort by size, modified/created/accessed time or MFT/inode number by clicking a column header.
- Click a file (double-click or Enter in the File List) to open it in a new tab with the hex viewer, EXIF, PE analysis, search and hashes. The download button saves the file.
- A tab opened from an image shows its path, `image › partition › folder › file`, above the hex viewer. Click it to jump to that place in the Explorer.
- **File Info** shows the path in the image, the created/accessed times and the MFT/inode number. On Linux and Mac filesystems it shows the **permissions and owner** (`-rwxr-xr-x 1000:1000`), where a symbolic link points, and on ext when a file was deleted. ext3 and ext4 erase the location of deleted files, so most of them have **no content**. Mac resource forks and extended attributes are listed as `file:rsrc` and `file:name` (except `com.apple.provenance`, which macOS adds to nearly every file). For NTFS it also shows when the MFT record last changed and the four times stored in `$FILE_NAME`. If the created time is earlier than the one in `$FILE_NAME`, a **Time Check** note appears: the time may have been changed, but this is normal for most Windows and program files, and extracting or copying can cause it too. For an E01 image tab, it shows the case number, examiner, acquisition time and the MD5 recorded at acquisition.
- **Integrity Check** (E01): click **Recalculate and Compare** in File Info to hash the whole disk again and compare it with the MD5/SHA1 recorded at acquisition. It compares against the hash stored in the E01 itself, so also check it against the hash in your acquisition report. If the image is damaged, the result says that the damaged parts were counted as zeros. If the original disk had sectors that could not be read, ICE shows how many.
- The search box above the Explorer finds names in folders that have already been loaded.
- **Search Whole Image · Timeline** (the magnifier button above the Explorer) reads every folder once, then searches the whole image. Type part of a name, a pattern such as `*.docx`, or a path such as `/Users/kim/`, and filter by files, folders, deleted or encrypted items.
- **Content** in the same panel searches what is written on the disk, including deleted and empty space (for E01, the decompressed disk). Each result shows which file it belongs to, or that it is in free space, in the space left after a file, in the file record (MFT) or outside partitions. If damage or an unread folder keeps ICE from confirming the file, it says so. Click a row to see the bytes around it, or double-click to open the file at that place. Files compressed by NTFS and fragmented files are read separately, to find matches that a straight read of the disk would miss. If something could not be read, a yellow note says so. Encrypted content and content compressed by the file itself (ZIP, docx) cannot be found. A 15 GB E01 took about 3 minutes.
- Choose **Extension mismatch** as the kind to find files whose content is a different format than their name says, such as a photo renamed to `.txt`. ICE reads the start of every file, so this takes about a minute for 100,000 files. A mismatch is a lead, not proof: some programs and websites create such files. Files without an extension, or with a generic one such as `.dat` or `.tmp`, are not compared.
- **Timeline** in the same panel lists every file time in order. Narrow it with **From** and **To**, click **Time** to reverse it, and turn on **$FILE_NAME times too** to include those (marked `$FN`). Times without a time zone (FAT) are ordered as if in the displayed time zone. Files without a time and alternate data streams are not listed; the panel shows how many.
- **Save as CSV** saves all results. If some folders or partitions could not be read (damaged, encrypted or unsupported), or the image has more than 2 million items, a yellow note appears and the file name ends in `-incomplete`: a file missing from the results may still be in the image.
- **Export as ZIP** (the box button in the File List and in Search) saves many files at once. Click, Ctrl/⌘-click, Shift-click or Space selects items (Esc clears); with nothing selected, the whole folder or all results are exported. The ZIP includes `manifest.csv` (original path, size, MD5, SHA-256, state and times of every file, and why a file could not be included), `SHA256SUMS` (check with `sha256sum -c SHA256SUMS`) and `export-info.txt`. Files that cannot be read in full (a truncated image, or a damaged part of an E01) are left out and listed with the reason. Characters Windows cannot use become `_` in the ZIP. Chrome and Edge write straight to the file you choose; other browsers can export up to 2GB at a time from an E01 image.
- Drag the bottom edge of the Explorer or the File List to change its height. Your browser remembers it.
- Keyboard: ↑↓ to move, Enter to open, ← → to collapse/expand, Backspace in the File List for the parent folder

**Deleted files**

- Deleted entries are shown with a strikethrough, and the File List shows how many are deleted.
- FAT: deleted entries are found and their long names are restored where possible (the first letter may appear as `_`).
- exFAT: names are kept intact, and fragmented files are followed when their cluster chain is still there.
- NTFS: records still in the MFT are found. Files whose original folder is unknown are gathered under `$OrphanFiles`.
- FAT and exFAT after a quick format: open the top folder of the partition and click **Find Deleted Folders**. ICE reads the free space and puts the folders it finds under `$OrphanFiles`, with their original structure. Folders that were in the top folder lose their name and appear as `folder_number`; files directly in the top folder cannot be found. Recovered files are shown without a mark only when their content matches their file type; the others are marked **content uncertain**. If the disk used a different cluster size before, names are right but contents may belong to another file, so open and check them.
- NTFS: hidden streams of deleted files are listed too, such as `setup.exe:Zone.Identifier`, which may record where the file was downloaded from.
- If another file now uses a deleted file's space, it is marked **overwritten** and the content shown may not be the original.

**Good to know**

- Compressed files (NTFS compression and CompactOS, used since Windows 10) are decompressed for you. Files inside E01 images and compressed files can be opened up to 1 GB each.
- E01 images can be up to about 2 TB.
- Files encrypted with EFS have a lock icon, and their content is shown still encrypted. A lock on a folder means new files in it will be encrypted.
- A time in the year 1601 may mean the timestamps were wiped, as some cleaning tools do.
- FAT (and exFAT entries without a recorded offset) store times without a time zone, so they are shown as recorded. NTFS times are shown in your browser's time zone or UTC ([Settings](#11-settings)) with the UTC offset, such as `+09:00`.
- A drive that was (quick-)formatted has an empty filesystem, so the Explorer shows it empty. On FAT and exFAT, use **Find Deleted Folders** above the File List to look for files from before the format.

### Accuracy and Limits

ICE is not certified by any authority, and these tests were run by its own developer (December 2026). If a result matters in an investigation or in court, confirm it with a second tool and note the tool name and version.

- **Engine**: disk images are read by [The Sleuth Kit](https://www.sleuthkit.org/) 4.15.0 (partitions, all filesystems, deleted files; a few defects are [patched](https://github.com/ParkJeongKyun/ICE/blob/main/engine/disk/tsk.patch)), [libewf](https://github.com/libyal/libewf-legacy) 20140817 (E01) and [wimlib](https://wimlib.net/) 1.14.5 (CompactOS compression), compiled for the browser. The marks such as **overwritten** are ICE's own. The [build script](https://github.com/ParkJeongKyun/ICE/tree/main/engine/disk) is public.
- ICE only reads the image. Nothing is written to it or uploaded.
- **Published answers**: on the NIST Hacking Case, the image MD5 and the number of deleted files matched. The DFTT images 1, 6, 7, 9 and 10 (partitions, deleted file recovery, hidden files, two filesystems in one place) matched.
- **Other tools**: about 290,000 files and folders on Windows XP, 7 and 10 images were compared with ICE's previous engine, which had been checked against The Sleuth Kit and the raw disk bytes. Every live entry had the same name, size and times. The contents of about 11,000 files in the Hacking Case matched the original The Sleuth Kit program.
- **Independent check**: about 91,000 files on the Windows XP and 7 images were also hashed with [dissect](https://github.com/fox-it/dissect), which shares no code with The Sleuth Kit. All live files matched except 212 NTFS-compressed ones, and for those 7-Zip gave the same content as ICE.
- **Linux, Mac, BSD and CDs**: about 100,000 files and folders on Raspberry Pi OS and Debian (ext4) images had the same contents, times, permissions, owners and links as the Linux kernel shows. FreeBSD (UFS2), two installer CDs, and ext, HFS+ and APFS images made on Linux and macOS matched too. On 65 NIST deleted-file images (ext, HFS+, FAT, exFAT), every live file was correct, and every deleted ext file mixed with other data was marked. 3 files on FAT and 10 on exFAT were not marked: when a fragmented file is deleted there, the record of its later fragments is erased, so nothing shows that they had overwritten another file.
- **Not yet checked on real data**: real Mac disks and APFS with snapshots, a disk image containing CompactOS files, a full Windows 11 image with the new engine, Windows 11 newer than 22H2, NTFS clusters over 64 KB.
- **Known limits**: APFS snapshots, and deleted files on HFS+ and APFS, are not shown. ICE does not interpret Windows records such as the registry, shortcuts and Prefetch; export those files and use a dedicated tool. It does not look for deleted partitions or for files from before a format on NTFS. When a file is deleted from FAT, its fragment positions are lost, so ICE reads it as one contiguous run and marks files larger than one cluster **position assumed**. If it was fragmented, the content is wrong. If another deleted file used the same space, the file is marked **content uncertain**. Files kept only online (such as OneDrive) are marked **no content** and cannot be opened. A time of exactly 1970-01-01 00:00:00 UTC looks blank. All times assume the computer's clock was right.
- A yellow note under an image or partition means its partition table is damaged, the image is cut off, or traces of another filesystem share the same place. Read it before relying on the files shown.

The test code is in [tests/accuracy](https://github.com/ParkJeongKyun/ICE/tree/main/tests/accuracy).

## 8. Search

1. Choose a type under **Search** on the right, type the search and press Enter. Ctrl/⌘+F in the hex viewer jumps to the search box.
   - **Text** looks for the text in UTF-8, UTF-16LE, CP949 (Korean) and CP1252 at once, and each result shows which one matched. English letters match in any case; click `Aa` to match case.
   - **Hex** takes bytes such as `FF D8 FF`, with `?` for unknown digits: `4D ?? 5A`, `5?`. Write each byte as two digits.
2. Results are listed with the text around them. Click one to go there, or press Enter for the next and Shift+Enter for the previous.

- ICE finds 1,000 matches at a time. **Find more** continues from there. Overlapping matches are counted once.
- Compressed or encrypted content cannot be searched. In the tab of an E01 file, the search looks at the compressed file itself, so use **Content** in the Explorer's search panel to search the disk inside it.

## 9. Data Inspector

<img src="/images/en/inspector.png" alt="Data Inspector" width="500">

Shows the bytes at the selected position interpreted in many formats.

- Integers (UInt8 to Int64), floats (Float32/64), binary, Base64, text (ASCII, UTF-8, UTF-16)
- Time (FILETIME, OLETIME, DOS date/time, time_t) and GUID
- Switch between **Little Endian / Big Endian**.
- You can treat a value as an offset and jump to it (useful for following pointers or lengths).
  - `»`: move forward from the current position by that value (relative offset)
  - `>`: go to that value counted from the start of the file (absolute offset)

## 10. Hash and Data Converter

<img src="/images/en/tools.png" alt="Calculate Hash and Data Converter" width="500">

- **Calculate Hash**: click SHA256, SHA512, MD5 or SHA1 to hash the whole file. Click it again while it is running to cancel. Use the button next to the result to copy it.
- **Data Converter**: encode or decode Base64 and hex. **Swap** exchanges the input and output.

### YARA Rules

ICE runs the official [YARA-X](https://github.com/VirusTotal/yara-x) engine (1.25.0) in your browser. Rules and files are never sent anywhere.

- **YARA Rules** in the **Search** tab on the right: open one or more `.yar` files, or click **Write a rule**, edit the example and click **Apply**. Then click **Scan this file**. Typed rules are gone when you close the page, so use **Save to file** to keep them. Each match shows the rule, its description and where it matched. Click an offset to go there.
- **YARA** in the Explorer's search panel scans the files inside a disk image. Choose them with a name or path such as `*.exe`, or leave it empty for all files, including deleted ones. The CSV also lists files that could not be scanned, with the reason.
- A match means the rule's conditions are met. It is not proof of malware, and no match does not mean a file is safe.
- Many rules are slow: about 31 MB per second with 50 rules and 1.3 MB per second with 5,000 on real Windows files. Files over 256 MB are not scanned.
- If one rule in a file is invalid, the whole file is left out and ICE shows the line and the reason. `include` is not supported, so open all the files together.

### Notes, Bookmarks and Reports

**Case notes**: click **Note** in the status bar at the bottom to open a floating window. You can use it before opening any file, and while looking at the hex viewer. Notes and bookmarks belong to one case, not to a file, so they stay when you close files. Enter the **Case Name** and **Examiner** at the top of the window or of the **Notes** tab.

- Drag the title bar to move it and the edges to resize it. Your browser remembers the place. On phones it sticks to the top of the screen.
- **Insert Time** adds the current time from your computer's clock. **Insert Location** adds the open file's name (or its path in the disk image) and the selected bytes.
- **Save (JSON)** or Ctrl/⌘+S saves notes and bookmarks to a file. **Kept in browser** means it is in this browser but not in a file yet. A yellow dot means it is not saved anywhere. If notes are already there when you load a file, the loaded notes are added below them.
- The notes go at the top of the HTML report (not in the CSV). Esc closes the window without losing your text.

**Bookmarks**: the **Notes** tab on the right collects files and byte ranges.


- **Bookmark File** adds the open file, and **Bookmark Selection** adds the bytes selected in the hex viewer. MD5 and SHA-256 are calculated right away (for files over 256 MB, click **Calculate Hashes**). If the content differs from when you bookmarked it, ICE warns you and marks the bookmark and the report. The same file or range is added only once, and removing a bookmark that has a note asks first.
- **Report (HTML)** can be printed or saved as PDF. It includes the disk image details, integrity check result, and each item's location, times, MFT/inode number, permissions and owner (Linux and Mac), status, hashes and notes. **Table (CSV)** exports the same list for spreadsheets.
- Notes and bookmarks are kept in this browser and never sent anywhere. The files you open are not. If you come back after a crash, a notice at the top lets you **Continue** or **Delete** the earlier work. Continuing switches to that work and keeps what you had open in the list, so cases are never mixed. You can edit notes and export reports before reopening the file; to jump to a bookmark, open the same file or disk image. On shared computers, turn off **Keep notes and bookmarks in this browser** in Settings; this also deletes what was kept. Clearing browser data removes them too, so use **Save (JSON)** for anything you want to keep.

## 11. Settings

![Settings](/images/en/settings.png)

Click the gear icon in the top menu. Settings are saved in your browser and kept the next time you visit.

| Item | Description |
| --- | --- |
| Language, Theme | 한국어/English; Light, Dark or System |
| Notifications | Turn off messages such as "analysis complete" (errors and warnings are always shown) |
| Analysis Engines (WASM) | Turn all analysis, image analysis (EXIF, text chunks, automatic maps) and PE analysis on or off. The trash icon deletes an engine's cache and downloads it again |
| Browse disk images as soon as they are opened | Show the partitions and folders of a disk image in the Explorer when you open it (on by default) |
| Keep notes and bookmarks | Keep them in this browser so you can continue after a crash (on by default). Turning it off deletes what was kept |
| UI | Bytes per line, number base for offsets, encoding, date format, time zone (local or UTC) |
| Panels | Hide the left/right panels or individual sections |

With all analysis turned off, ICE works as a lightweight hex viewer.

## 12. Mobile

<img src="/images/en/mobile.png" alt="Mobile screen" width="360">

- On mobile, the **Info / Tools** tabs are below the hex viewer.
- All features work the same as on desktop.

## 13. Connect an AI Agent (Experimental)

AI agents such as Claude Code can analyze the files you opened in ICE. ([WebMCP](https://developer.chrome.com/docs/ai/webmcp))

You need Chrome 149 or later and [Claude Code](https://claude.com/claude-code).

1. Connect once from a terminal.

   ```bash
   claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
   ```

2. Start Claude Code in the folder that has your file, then ask something like:

   ```text
   Open https://www.ice-forensic.com, upload photo.jpg and tell me which camera took it and where
   ```

| Tool | What it does |
| --- | --- |
| `ice_list_files` | Open files and their real formats |
| `ice_read_hex` | Hex dump (up to 4096 bytes) |
| `ice_search` | Text/hex search |
| `ice_get_metadata` | EXIF, GPS, PNG text, PE summary |
| `ice_get_pe` | PE headers, sections, imports, signatures and more |
| `ice_strings` | ASCII / UTF-16LE strings |
| `ice_hash` | MD5, SHA-1, SHA-256, SHA-512 |
| `ice_show_offset` | Moves the hex viewer to a position |
| `ice_disk_add` | Adds an open disk image (dd, E01) to the Explorer |
| `ice_disk_list` | Lists images and partitions, or a folder (including deleted files) |
| `ice_disk_search` | Searches the whole image by name or extension mismatch, or builds a timeline of all file times |
| `ice_disk_open` | Opens a file inside an image as a new tab (to analyze with the other tools) |

- Except for moving the view, adding an image to the Explorer and opening a file from an image as a tab, everything is read-only, and no tool ever modifies your files.
- Only the analysis results the agent asks for are sent to the agent (and its AI service). See the [Privacy Policy](https://www.ice-forensic.com/en/privacy) for details.
- Files the agent uploads must be inside the folder where you started Claude Code.
- This is an experimental Chrome feature, so it may change or stop working.

## 14. Other Tools

Found under **Tools** in the top menu.

- **Show My IP**: shows your public IP and its location (looked up with ipinfo.io only when you click).
- **LinkNote**: share a short note as a single link. The content lives inside the link (URL), so nothing is stored on a server. Don't write sensitive information.

---

If something doesn't work or you need a feature, let me know in the [issues](https://github.com/ParkJeongKyun/ICE/issues).
