---
description: "ICE guide: hex and text viewer, search, dd and E01 disk images, deleted files, EXIF, PNG text chunks, PE, YARA, reports, analysis engines and validation results"
---

# Guide

ICE is a digital forensics tool that runs in your browser. Nothing to install, and files are never uploaded.

<Flow :steps="[
  ['Open', 'any file, dd or E01 image'],
  ['Analyze', 'inside your browser'],
  ['Bookmark', 'files and byte ranges, with hashes'],
  ['Report', 'HTML (PDF), CSV'],
]" />

| I want to | Section |
| --- | --- |
| Learn the screen | [Screen](#screen) |
| View bytes and text | [Hex and Text](#hex-and-text) |
| Search inside a file | [Search](#search) |
| Interpret bytes as numbers or times | [Data Inspector](#data-inspector) |
| Browse, verify and export disk images | [Disk Images](#disk-images) |
| Search a whole image, build a timeline | [Search a Whole Image](#search-a-whole-image) |
| Recover deleted files | [Deleted Files](#deleted-files) |
| View photos, EXIF, GPS or AI prompts | [Photos and PNG](#photos-and-png) |
| Inspect EXE and DLL files | [Executables (PE)](#executables-pe) |
| Scan with rules | [YARA Rules](#yara-rules) |
| Hash or convert data | [Hashes and Converter](#hashes-and-converter) |
| Write a report | [Notes, Bookmarks and Reports](#notes-bookmarks-and-reports) |
| Judge how reliable the results are | [Accuracy and Limits](#accuracy-and-limits) |

Screenshots are from December 2026 and January 2027.

## Screen

Click **Open** or drop files onto the page (up to 20 at once). Select all parts of a split E01 together.

<Shot src="/images/en/screen.webp" alt="ICE screen with numbered areas" :pins="[[19, 2], [10, 5.4], [10, 45], [47, 5.4], [46, 42.4], [58, 48.4], [83.5, 5.4], [23, 98], [87, 2]]" />

| No. | Area | Contents |
| :-: | --- | --- |
| 1 | Menu | Open, tools, docs, settings (gear) |
| 2 | Explorer | Open files and the folder tree of disk images. Files stay here after you close their tab |
| 3 | File Info | Format, size, times, analysis status |
| 4 | Disk pane | File list and whole-image search. Shown when an image is open |
| 5 | Tabs | Drag to reorder, middle-click to close, right-click to close several |
| 6 | View | **Hex**, **Text** and format-specific analysis. **Show hex below** splits the pane |
| 7 | Tools | Search and Data Inspector, hashes and converter, notes and bookmarks |
| 8 | Status bar | Selection, encoding, case notes |
| 9 | Offset | Jump to an offset |

File names show hidden direction-changing characters (used to fake an extension) as `[U+202E]`. The format is detected from the **signature**, not the extension. If **Appropriate Extension** differs from the file name, the extension may have been changed. A format with no signature, such as plain text, is shown as `application/octet-stream`.

| Analysis status | Meaning |
| --- | --- |
| **Done** | Information was found |
| **Nothing found** | Analyzed, but there is no EXIF or similar data |
| **Could not be read: damaged or malformed** | This does not mean there is no data |
| **Viewable as text** | Use the Text view |
| **Unsupported format** | Use the Hex and Text views |
| **Not analyzed: larger than 256 MB** | Hex, search and hashes still work |

## Hex and Text

Only the visible part is read, so files of tens of GB open at once.

<Shot src="/images/en/hex.webp" alt="Hex viewer with selected bytes and the Data Inspector" />

| Action | How |
| --- | --- |
| Select a range | Drag, or Shift + click |
| Select by number | Click **Selection** in the status bar |
| Copy offset, hex or ASCII | Right-click (up to 256 KB). Right-clicking outside the selection selects that byte |
| Keyboard | Arrows, Home/End (with Ctrl/⌘: start/end of file), PageUp/PageDown, Ctrl/⌘+A, Ctrl/⌘+C (hex string) |
| Go to an offset | Type it at the top right and press Enter. `0x` switches between base 16, 10, 8 and 2 |

The **Text** view detects UTF-8, UTF-16, CP949 and Windows-1252. Text you select is also selected in the hex view.

<Shot src="/images/en/text.webp" alt="Text view with the same bytes selected in hex" />

PDF and Office documents store their text compressed, so it does not appear here.

## Search

<Shot src="/images/en/search.webp" alt="Search results in a file" />

| Type | Example | Notes |
| --- | --- | --- |
| Text | `Exif` | Searches UTF-8, UTF-16LE, CP949 and CP1252 at once. `Aa` matches case |
| Hex | `FF D8 FF`, `4D ?? 5A`, `5?` | `?` is any digit |

Enter goes to the next result and Shift + Enter to the previous one. Results come 1,000 at a time; **Find more** continues. Compressed or encrypted content is not found.

| Format | Signature |
| --- | --- |
| JPEG | `FF D8 FF` |
| PNG | `89 50 4E 47` |
| ZIP, DOCX, XLSX | `50 4B 03 04` |
| PDF | `25 50 44 46` |

## Data Inspector

Interprets the bytes at the start of the selection.

| Group | Formats |
| --- | --- |
| Integers | UInt8–64, Int8–64, UInt24, Int24, ULEB128, SLEB128 |
| Floats | Float32, Float64 |
| Times | FILETIME (NTFS, registry), DOS date and time (FAT, ZIP), OLETIME, time_t32, time_t64 |
| Text and others | ASCII, UTF-8, UTF-16, Binary, Base64, GUID |

| Button | Goes to |
| --- | --- |
| `»` | Current position + value (relative offset) |
| `>` | Start of file + value (absolute offset) |

## Disk Images

Browse partitions, folders and files as in FTK Imager, and analyze any file directly.

<Shot src="/images/en/disk.webp" alt="Explorer and file list of an E01 image" />

| | Supported | Not supported |
| --- | --- | --- |
| Images | raw (dd, img), E01 (including split) | Ex01, AFF, virtual disks (VMDK, VHDX) |
| Partition tables | MBR, GPT, APM, BSD, volumes without a table | LVM |
| Encrypted volumes | [BitLocker](#bitlocker) unlocking; LUKS and FileVault are identified | LUKS and FileVault decryption |

| Filesystem | Browse | Deleted files | Folders from before a format |
| --- | :-: | :-: | :-: |
| NTFS | ✓ | ✓ | – |
| FAT12/16/32, exFAT | ✓ | ✓ | ✓ |
| ext2/3/4 | ✓ | ✓ (mostly without content) | – |
| UFS1/2 | ✓ | not validated | – |
| HFS+, APFS | ✓ | – | – |
| ISO 9660 (Joliet, Rock Ridge) | ✓ | – | – |

XFS, Btrfs and UDF cannot be browsed. Yellow notes point out problems that affect the results, such as a damaged partition table, a truncated image or sectors that could not be read during acquisition.

### BitLocker

1. Click **Unlock** on the BitLocker partition.
2. Enter the password or the 48-digit recovery key. The key is never saved.

<Shot src="/images/en/bitlocker.webp" alt="Unlock button of a BitLocker partition and the key dialog with the recovery key ID" :pins="[[28.5, 22], [49.5, 69]]" />

Browsing, searching and exporting then work as usual, and the report records how the volume was unlocked.

<Shot src="/images/en/bitlocker-open.webp" alt="Folders and files of the unlocked volume" />

| Volume | Unlock |
| --- | :-: |
| Password, 48-digit recovery key | ✓ |
| BitLocker To Go | ✓ (not with used space only encryption) |
| Protection suspended | ✓ (no key needed) |
| Used space only encryption | ✓ (deleted files are marked **content uncertain**) |
| Acquired while the whole volume was being encrypted or decrypted | – |
| Protected only by an external key (.BEK) or a TPM | – |

<Strip label="Used space only encryption" :parts="[
  { name: 'Live files', note: 'encrypted → correct', size: 4 },
  { name: 'Free space', note: 'not encrypted → deleted files can be wrong or missed by search', size: 4, kind: 'free' },
  { name: 'Live files', note: 'encrypted → correct', size: 2 },
]" />

The hex view of the image tab and the integrity check use the image as stored, still encrypted.

### Integrity check

<Flow :steps="[
  ['Disk data in the E01', 'decompressed'],
  ['MD5 and SHA1', 'whole disk'],
  ['Compare', 'with the acquisition hash'],
  ['Match / Mismatch', 'included in the report'],
]" />

In the tab of the E01 file, click **File Info → Integrity Check → Verify**.

<Shot src="/images/en/verify.webp" alt="Integrity check with a match" :width="420" />

This compares with the hash stored in the E01 itself. Also compare it with the hash in your acquisition report.

### Export

The export button saves the selected items, or the whole folder or result list, as one ZIP.

| In the ZIP | Contents |
| --- | --- |
| `partition-number/path` | The files |
| `manifest.csv` | Original path, size, MD5, SHA-256, times, deleted and encrypted state, and why a file was left out |
| `SHA256SUMS` | Check with `sha256sum -c SHA256SUMS` |
| `export-info.txt` | ICE version, export time, image and case details |

Files inside an E01 or a BitLocker volume and compressed files are limited to 1 GB each. Browsers other than Chrome and Edge can export up to 2 GB at a time from an E01.

### ZIP files

Open a ZIP to browse its folders without extracting. Search, timeline, YARA, export and bookmarks work as they do for disk images. For docx, xlsx, apk and jar files, click **Browse Files Inside** above the tab.

<Shot src="/images/en/zip.webp" alt="Folders in a ZIP, a notice about files missing from its list, and a file whose CRC does not match" />

| Notice | Meaning |
| --- | --- |
| **Check failed** | The CRC, or the name or size in front of the file, differs from the list of the ZIP |
| Traces of files that are not in the list | They may have been hidden or removed only from the list. Look at them in the hex tab |
| Other data before or after the ZIP | For example, a ZIP appended to a program |
| Encoding assumed | The encoding of the names is not recorded; CP949, Shift_JIS or CP437 was chosen |

A ZIP inside another ZIP or image unfolds in place: click the arrow in front of it in the explorer.

<Shot src="/images/en/nested.webp" alt="A ZIP inside a ZIP unfolded in the explorer. The path above the list starts from the outer ZIP" />

Not supported: password-protected files, BZip2 and LZMA, compressed files over 1 GB, and ZIPs cut off at the end.

### Timestamps

| NTFS attribute | Characteristics |
| --- | --- |
| `$STANDARD_INFORMATION` | Shown by Windows Explorer. Easy to change with software |
| `$FILE_NAME` | Mainly updated when a file is created, renamed or moved |

If the created time is earlier than the one in `$FILE_NAME`, **Time Check** shows a note. It may indicate timestomping, but extracting, copying and installing files cause it too. FAT times have no time zone and are shown as recorded.

## Search a Whole Image

| Menu | Searches | Example |
| --- | --- | --- |
| **Search** | Names, paths, kinds | `*.docx`, `/Users/kim/` |
| **Content** | Every byte on the disk, including unallocated space | an email address, `FF D8 FF` |
| **Timeline** | Every file time | activity in a period |
| **YARA** | Files that match a rule | malware traits |

All results can be saved as CSV.

<Shot src="/images/en/content.webp" alt="Content search over a whole disk" />

<Strip label="Where a content match can be" :parts="[
  { name: 'Allocated', note: 'shown as a file path', size: 3, kind: 'used' },
  { name: 'File slack', note: 'rest of the last cluster', size: 2, kind: 'slack' },
  { name: 'Unallocated', note: 'may be deleted content', size: 3, kind: 'free' },
  { name: 'Outside partitions', size: 2, kind: 'meta' },
]" />

Select a result to see the bytes around it below the list; double-click to open the file at that place. A result that is not file content (unallocated space, file slack, inside an MFT record) opens at that offset in the image tab for dd images; for E01, use the preview below the list.

**Extension mismatch** (in **Search**) finds files whose signature differs from their extension, such as a JPEG renamed to `.txt`. It is a lead, not proof: some programs create such files.

<Shot src="/images/en/timeline.webp" alt="Timeline limited to a period" />

::: warning No result does not mean it is not there
Encrypted content and content compressed by a file inside the image (ZIP, Office) are not found. Unfold the [ZIP](#zip-files) to search it. If something could not be read, a yellow note appears and the CSV name ends in `-incomplete`.
:::

## Deleted Files

Records and content stay on the disk until they are overwritten. Deleted items are shown with a strikethrough.

<Strip label="After deletion: the record is marked, the content remains" :parts="[
  { name: 'Directory, MFT', note: 'photo.jpg (deleted)', kind: 'meta' },
  { name: 'Content remains', note: 'unallocated', size: 3, kind: 'free' },
  { name: 'Unallocated', size: 2, kind: 'free' },
]" />

<Strip label="After reuse: overwritten" :parts="[
  { name: 'Directory, MFT', note: 'photo.jpg (deleted)', kind: 'meta' },
  { name: 'Content of a new file', size: 2, kind: 'slack' },
  { name: 'Partly left', size: 1, kind: 'free' },
  { name: 'Unallocated', size: 2, kind: 'free' },
]" />

| Content status | Reason |
| --- | --- |
| none | No problem found. FAT and exFAT have an [exception](#known-limits) |
| **position assumed** | Fragment information is lost, so the file is read as one contiguous run |
| **content uncertain** | Shares space with another deleted file, or the content could not be confirmed to match the name, or the file is on a [partly encrypted BitLocker volume](#bitlocker) |
| **overwritten** | Another file now uses the space |
| **no content** | Only the name and times remain |

<Shot src="/images/en/doubt.webp" alt="File info of a deleted file with the content status content uncertain" />

| | Name | Content location |
| --- | --- | --- |
| NTFS | kept | kept (MFT). Unknown folders go to `$OrphanFiles` |
| exFAT | kept | mostly kept |
| FAT | first letter lost | first cluster only |
| ext2 | often lost | kept |
| ext3/4 | often lost | lost. The deletion time remains |

### Formatted USB drives

A quick format clears only the top folder. On FAT and exFAT, **Find Deleted Folders** reads the unallocated space and adds the folders it finds to `$OrphanFiles`.

<Shot src="/images/en/lost.webp" alt="Folders found on a formatted USB drive" />

| Before the format | Result |
| --- | --- |
| Folders in the top folder | Name lost, shown as `folder_number` |
| Files and folders inside them | Name and structure kept |
| Files in the top folder | Cannot be found |

Only files whose content matches their name are shown without a mark. The rest are marked **content uncertain**.

## Photos and PNG

To look through the photos in an image or ZIP, choose **Pictures** in the file search. Double-click one to open its preview.

<Shot src="/images/en/gallery.webp" alt="Photos shown as thumbnails with a preview of the selected one. A photo that is only partly there is marked end missing" />

Thumbnails are made from the actual picture, not from the one stored in EXIF. Pictures are found by extension; look for renamed ones with **Extension mismatch**. Incomplete photos are shown as far as they go and marked **end missing** or **may be damaged**; not all damage can be detected. No thumbnails are made for photos over 200 MB or 100 million pixels.

EXIF is read from JPEG, HEIC, TIFF, PNG, WebP and AVIF.

<Shot src="/images/en/photo.webp" alt="Exif tags of a photo" />

| View | Contents |
| --- | --- |
| **Preview** | The actual picture. Zoom with `+` `-` or Ctrl/⌘ + wheel, `0` fits, `1` is 100%. The EXIF thumbnail on the left may show the photo before it was edited |
| **Exif Tags** | Every tag. `>` and `»` jump to where the tag or its value is stored. `DateTime` is when the image was last changed; the capture time is `DateTimeOriginal` |
| **Map** | Click **Show Map** to see the place and address. Only then are the coordinates sent to OpenStreetMap |
| **Exif Structure** | Byte order, EXIF start and end, IFDs |

PNG files show their IHDR and **text chunks**. AI image tools store prompts and settings there, for example `parameters` (Stable Diffusion WebUI) or `prompt` and `workflow` (ComfyUI).

<Shot src="/images/en/png.webp" alt="Text chunks of an AI-generated PNG" />

## Executables (PE)

Reads the structure of EXE, DLL and SYS files without running them.

<Shot src="/images/en/pe.webp" alt="Sections of NOTEPAD.EXE inside a disk image" />

| View | Contents |
| --- | --- |
| **Summary** | Machine, compiler, highest section entropy, timestamp, entry point, ImpHash, Authentihash, version info, anomalies |
| **Headers**, **Sections**, **Directories** | PE structure. Entropy over 7 suggests packing or encryption; `.rsrc` can be high in normal programs because of icons and images |
| **Imports** | Imported and exported functions |
| **Security** | ASLR, DEP, CFG, SEH, PDB path, TLS callbacks, digital signatures |

## YARA Rules

Runs the official [YARA-X](https://github.com/VirusTotal/yara-x) 1.25.0 engine in your browser. Rules and files are never sent anywhere.

<Shot src="/images/en/yara.webp" alt="Files in a disk image scanned with a YARA rule" />

| Target | Where |
| --- | --- |
| Open file | **Search** tab on the right → **YARA Rules** → **Scan this file** |
| Files in an image | **YARA** in the disk pane → target (`*.exe`, `/Users/`, empty for all) → **Scan** |

Open `.yar` files or click **Write a rule**. A match means the rule's conditions are met; it is not proof of malware.

| Limit | |
| --- | --- |
| File size | 256 MB |
| `include` | Not supported. Open all the files together |
| Invalid rule | The whole rule file is left out, with the line and reason |
| Speed per engine | about 31 MB/s with 50 rules, 1.3 MB/s with 5,000 |

## Hashes and Converter

In the **Convert** tab: MD5, SHA-1, SHA-256 and SHA-512 of the open file, and Base64 and hex conversion.

<Shot src="/images/en/tools.webp" alt="Hash results and Base64 conversion" :width="420" />

For an E01 this is the hash of the **file itself**. Use the [integrity check](#integrity-check) for the disk data.

## Notes, Bookmarks and Reports

<Shot src="/images/en/notes.webp" alt="Case name, examiner and a bookmark" :width="420" />

| Item | Description |
| --- | --- |
| **Bookmark File**, **Bookmark Selection** | Adds a file or byte range with its MD5 and SHA-256 |
| **Case Notes** | **Note** in the status bar. Inserts the time or the current location |
| **Report (HTML)** | Image details, integrity check, bookmarks with paths, times, status, hashes and notes. Print to save as PDF |
| **Table (CSV)** | The bookmark list |
| **Save (JSON)** | Continue later with **Load** |

Notes and bookmarks are kept only in this browser. Clearing browser data removes them, so save anything you want to keep as JSON. They survive a browser crash. On shared computers, turn this off in [Settings](#settings).

## Settings

<Shot src="/images/en/settings.webp" alt="Settings" />

| Item | Default |
| --- | --- |
| Language, theme | language of the address, Dark |
| Notifications (errors are always shown) | on |
| Show maps automatically | off |
| Show file lists automatically (disk images, ZIP) | on |
| Save notes automatically (turning this off deletes them) | on |
| Bytes per line, number base, encoding | 16, hexadecimal, ANSI |
| Date format, time zone | ISO, local |

## Mobile

Everything works as on desktop. The **Info** and **Tools** tabs are at the bottom; drag the handle to change the height.

<Shot src="/images/en/mobile.webp" alt="ICE on a phone" />

When you pick a photo, some phones remove its location or convert it to JPEG. Choose the original from the Files app.

## Accuracy and Limits

::: warning Confirm with a second tool
ICE is not certified, and these tests were run by its own developer (December 2026). For an investigation or court, confirm results with another tool and record the names and versions of the tools you used.
:::

### Engines

Established open-source engines interpret the data. ICE presents the results and judges how reliable they are.

<Layers :layers="[
  { name: 'Evidence (read-only)', items: [['dd'], ['E01'], ['Files']] },
  { name: 'Analysis engines (WebAssembly)', items: [
    ['libewf', 'E01'],
    ['The Sleuth Kit', 'partitions, filesystems, deleted files'],
    ['wimlib', 'CompactOS'],
    ['Mbed TLS', 'BitLocker'],
    ['YARA-X', 'rules'],
    ['go-exif, saferwall/pe', 'EXIF, PE'],
  ] },
  { name: 'ICE', items: [['Content status'], ['Notes on unread areas'], ['Screen and report']] },
]" />

| Function | Engine | Version |
| --- | --- | --- |
| Partitions, filesystems, deleted files | [The Sleuth Kit](https://www.sleuthkit.org/) (the engine behind Autopsy) | 4.15.0 |
| E01 | [libewf](https://github.com/libyal/libewf-legacy) | 20140817 |
| CompactOS | [wimlib](https://wimlib.net/) | 1.14.5 |
| BitLocker | The Sleuth Kit, [Mbed TLS](https://github.com/Mbed-TLS/mbedtls) (AES, SHA-256) | 4.15.0, 3.6.5 |
| YARA | [YARA-X](https://virustotal.github.io/yara-x/) | 1.25.0 |
| ZIP | [zip.js](https://github.com/gildas-lormeau/zip.js) | 2.31.1 |
| EXIF, PE | [go-exif](https://github.com/dsoprea/go-exif), [saferwall/pe](https://github.com/saferwall/pe) | 3.0.1, 1.6.5 |
| Hashes | [hash-wasm](https://github.com/Daninet/hash-wasm) | 4.12.0 |

The disk engine is built from sources pinned by version and SHA-256, and the [build script](https://github.com/ParkJeongKyun/ICE/tree/main/engine/disk) is public. Defects found in The Sleuth Kit are [patched](https://github.com/ParkJeongKyun/ICE/blob/main/engine/disk/tsk.patch), so ICE may list more items than the original.

### Principles

| Principle | How |
| --- | --- |
| Evidence is not changed | Files are only read, never uploaded |
| Uncertain results are marked | Content status |
| Omissions are reported | Yellow notes, `-incomplete` in CSV names |
| Integrity can be checked | E01 verification, MD5 and SHA-256 for every exported file |
| Reproducible | Pinned engines; public source, build and test code |

### Validation results

| Published answers | Checked | Result |
| --- | --- | --- |
| [NIST Hacking Case](https://cfreds-archive.nist.gov/Hacking_Case.html) | Image MD5, number of deleted files | Same |
| [DFTT](https://dftt.sourceforge.net/) 1, 6, 7, 9, 10 | Partitions, deleted and hidden files | Same, except 3 fragmented files deleted on FAT, which cannot be recovered |
| [NIST deleted file recovery](https://cfreds-archive.nist.gov/dfr-test-images.html), 65 images | Content of live files | Same |
| 〃 | Marks on deleted files with mixed content | All on ext; 3 missed on FAT, 10 on exFAT |

| Compared data | Reference | Size | Result |
| --- | --- | --: | --- |
| Windows XP, 7: content (MD5) | [dissect](https://github.com/fox-it/dissect), which shares no code with The Sleuth Kit | 91,000 files | Same except 212 NTFS-compressed files, where 7-Zip agrees with ICE |
| Windows XP, 7: eight timestamps | dissect | 110,000 items | Same |
| Windows XP, 7, 10: names, sizes, times | ICE's previous engine, checked against raw bytes | 290,000 items | Live files same; 3 deleted items differ in size |
| Hacking Case: content (MD5) | Original The Sleuth Kit | 11,000 files | Same |
| Raspberry Pi OS, Debian 12 (ext4) | Linux kernel | 100,000 items | Same |
| FreeBSD 15.1 (UFS2) | dissect | 28,000 items | Same |
| Alpine and FreeBSD CDs | Linux kernel | 26,000 files | Same |
| 16 ext, HFS+ and APFS test images | Linux, macOS | 11,000 items | Same |
| BitLocker: whole volume (SHA-256) | [cryptsetup](https://gitlab.com/cryptsetup/cryptsetup) test images | 14 volumes | Same |
| BitLocker with used space only encryption | [libbde](https://github.com/libyal/libbde) 20261227 | 1 volume made for testing | Same except sectors that were never used |
| Two E01 images: whole-disk hash | Recorded MD5 | 4.87 GB, 21.5 GB | Same |
| Names, sizes and content (MD5) inside ZIPs | Python `zipfile` | 1.74 million files in 5,120 ZIPs | Same except 8 whose names are shown differently |
| 14 YARA rules | Official YARA-X 1.25.0 | 696 files | All 3,855 matches and 430,000 positions same |

| Formatted disks | Result |
| --- | --- |
| [NIST data leakage](https://cfreds-archive.nist.gov/data_leakage_case/data-leakage-case.html) USB (FAT32), 41 files | 18 correct. 23 have other content because the cluster size changed; all are marked **content uncertain** |
| exFAT formatted by macOS, 423 files | Same cluster size: 416 to 421 recovered correctly. Different size: all marked **content uncertain** |

### Not yet validated

- Real Mac disks, large APFS volumes and APFS snapshots
- exFAT formatted by Windows or a camera
- A full Windows 11 image with the current engine, and Windows 11 24H2 or later
- BitLocker on a real Windows system disk (checked with public test images, a BitLocker To Go image and volumes made for testing)
- File contents of a volume that Windows encrypted with used space only (only its record of encrypted areas was checked, because no key was available)
- A real image containing CompactOS files, 4K-sector disks, NTFS clusters over 64 KB

### Known limits

| Area | Limit |
| --- | --- |
| Windows artifacts | Registry, shortcuts and Prefetch are not interpreted. Export them to a dedicated tool |
| Not supported | XFS, Btrfs, LVM, LUKS and FileVault decryption, [some BitLocker volumes](#bitlocker) |
| APFS, HFS+ | Snapshots and deleted files are not shown |
| Partitions | Deleted partitions are not searched |
| NTFS | Files from before a format are not searched |
| FAT, exFAT | When a fragmented file is deleted, the record of its later fragments is lost. If they had overwritten another deleted file, wrong content can appear **without a mark** |
| Damaged E01 | Files in damaged areas give an error instead of partial content |
| Times | Assume the computer's clock was right. 1970-01-01 00:00:00 UTC is shown blank |

The test code is in [tests/accuracy](https://github.com/ParkJeongKyun/ICE/tree/main/tests/accuracy).

## Connect an AI Agent (Experimental)

AI agents such as Claude Code can analyze the files you opened in ICE through [WebMCP](https://developer.chrome.com/docs/ai/webmcp). You need Chrome 149 or later, [Claude Code](https://claude.com/claude-code) and Node.js.

1. Register once, then restart Claude Code.

   ```bash
   claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
   ```

2. Start Claude Code in the folder that has your file and ask:

   ```text
   Open https://www.ice-forensic.com, upload photo.jpg and tell me which camera took it and where
   ```

| Tool | What it does |
| --- | --- |
| `ice_list_files`, `ice_get_metadata`, `ice_get_pe` | Open files, EXIF, PNG text, PE, E01 details |
| `ice_read_hex`, `ice_search`, `ice_strings`, `ice_hash` | Bytes, search, strings, hashes |
| `ice_disk_list`, `ice_disk_search` | Folders, deleted files, whole-image search, timeline |
| `ice_disk_content`, `ice_yara` | Text or hex anywhere on the disk, YARA rules on files |
| `ice_disk_verify`, `ice_disk_find_lost` | E01 integrity check, folders from before a format (FAT, exFAT) |
| `ice_bookmark_add`, `ice_bookmark_list` | Bookmarks for the report. Notes written by the AI start with `[AI]` |
| `ice_disk_add`, `ice_disk_open`, `ice_show_offset` | Change only the screen: add an image, open a file inside it, move the hex viewer |

<Shot src="/images/en/ai.webp" alt="An IP address searched and bookmarked through the AI agent tools. The notes start with [AI]" />

No tool changes your files. Only the results the agent asks for are sent to it and its AI service ([Privacy Policy](https://www.ice-forensic.com/en/privacy)).

## Other Tools

| Tool | Description |
| --- | --- |
| **Show My IP** | Your public IP and location, looked up with ipinfo.io only when you click |
| [LinkNote](../linknote) | Share a short note as a single link |

Questions and bugs: [Issues](https://github.com/ParkJeongKyun/ICE/issues)
