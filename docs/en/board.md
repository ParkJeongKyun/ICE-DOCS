---
description: "ICE BOARD: pixel board games on ice, one-on-one with a friend. How to play, online play and known limits"
---

# ICE BOARD

Pixel (2.5D) one-on-one games on ice: gomoku, othello, chess, janggi, one card, battleship and baseball (pitcher vs batter), plus solo Home Run Derby and tetris.
Send a room number and play right away, with no install or sign-up. There is no game server; the site is static files only.

| | |
| --- | --- |
| Website | https://board.ice-forensic.com/ |
| Source | [ParkJeongKyun/ICE-BOARD](https://github.com/ParkJeongKyun/ICE-BOARD) (MIT) |
| Docs | [Game rules](./board/rules) · baseball design notes in Korean ([pitching](/ko/board/pitching), [batting](/ko/board/batting)) |

## How to play

- **Vs computer**: pick a level (easy, normal, hard) and your side. Undo takes back your last move and the computer's reply (baseball has no undo: every pitch counts)
- **Two players, one screen**: take turns on one device (not for one card, battleship and baseball, which hide cards, ships or pitches)
- **Online**: a 6-character room number (link or QR) connects the two browsers directly. Undo and new game are requests the other player accepts or declines; switch games in the same room, resign, chat, and the first player alternates each game
- **Chat**: a panel at the bottom right on wide screens, the [Chat] button on phones
- **Controls**: mouse hover previews and click places, a finger taps once to select and again to place, keyboard arrows + Enter
- **View**: tilted (3D) or top-down for board games, switched with the icon at the top (remembered)
- **Language**: 한국어 or English (device language at first, change it in [Settings])
- **Music**: an original piano piece synthesized in the browser (no audio files), on/off in [Settings]
- **Baseball units**: speed in km/h or mph and distance in m or ft, each picked in [Settings] (speed follows the language until you pick; distance follows the speed unit)
- **Footer links**: Docs (these pages), About the developer, Privacy, and the version
- **Baseball**: one inning, pitcher vs batter. The pitcher picks the pitch (four-seam + two chosen pitches) and location; the batter picks the bat spot, swing timing and pull, opposite field or bunt. A hit ball flies by its exit velocity, launch angle and direction to decide the result (no fielders; double plays, sacrifice flies and bunts follow fixed rules). Under the scoreboard: the current pitcher's pitch count and strikeouts, stacked as KKK
- **Home Run Derby** (solo, or 1v1 online with a friend: you both hit the same pitches at the same time, most homers wins): its own card next to Baseball. You and 7 CPU hitters, MLB 2026 rules; CPU skill follows the level, your best round, longest homer and titles are remembered
- **Tetris** (solo): hold, next 3, best score remembered. Keyboard on PC, fingers on phones (drag to move, tap to rotate, swipe down to drop, swipe up to hold)
- **Saved in this browser**: name, settings and your baseball player (hands, arm slot, pitches; the default for new games), games vs computer and on one screen (reload continues them), online games ([Reconnect] picks up where you left off)

## Online play

- Only the first connection details go through the public PeerJS server (0.peerjs.com); game data travels directly between browsers (WebRTC). Public STUN servers (Google, Cloudflare) help find addresses
- **Same Wi-Fi**: browsers hide local addresses, so a connection sometimes fails. [Turn on same Wi-Fi mode] in the room asks for microphone permission once (nothing is heard or recorded) and then connects (only one player needs to, and it is remembered)
- **If the server can't be reached**, use [Use codes]: exchange an invite code and a reply code once (no server, QR works too)
- **Connection badge**: the actual path (same Wi-Fi or direct over the internet) and round-trip time (ms)
- Privacy: [ICE Privacy Policy, Section 7](https://www.ice-forensic.com/en/privacy)

## Known limits

- Networks that block direct connections (company networks, some public Wi-Fi) or routers that isolate devices on the same Wi-Fi (guest Wi-Fi, AP isolation) may prevent a connection. Same Wi-Fi mode usually fixes the latter; otherwise have one player use mobile data
- Short drops (switching apps, Wi-Fi to LTE) reconnect automatically within 3 minutes; longer ones or code connections use [Reconnect]
- There is no relay (TURN) server, so two players both behind symmetric NAT (like mobile data) may not connect
- The host is trusted, so in one card and battleship a determined player could see the other's cards or ships (meant for friends)
- The only time limit is the baseball pitch clock (2 minutes)
