---
description: "ICE BOARD: pixel board games on ice, one-on-one with a friend. How to play, online play and known limits"
---

# ICE BOARD

Pixel (2.5D) one-on-one games on ice: gomoku, othello, chess, janggi, one card, battleship and baseball (pitcher vs batter), plus solo Home Run Derby and tetris.
Send a room number and play right away, with no install or sign-up. There is no game server; the site is static files only, plus a small relay that only forwards messages when you pick [Via server].

| | |
| --- | --- |
| Website | https://board.ice-forensic.com/ |
| Source | [ParkJeongKyun/ICE-BOARD](https://github.com/ParkJeongKyun/ICE-BOARD) (MIT) |
| Docs | [Game rules](./board/rules) · baseball design notes in Korean ([pitching](/ko/board/pitching), [batting](/ko/board/batting)) |

## How to play

- **Vs computer**: pick a level (easy, normal, hard) and your side. Undo takes back your last move and the computer's reply (baseball has no undo: every pitch counts)
- **Two players, one screen**: take turns on one device (not for one card, battleship and baseball, which hide cards, ships or pitches)
- **Online**: a 6-character room number (link or QR) connects the two browsers, directly (P2P) or through a relay server (Via server). Undo and new game are requests the other player accepts or declines; switch games in the same room, resign, chat, and the first player alternates each game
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

- **Connection type**: pick one at the top of the room screen (always starts on P2P). Both players must use the same type; the room link and QR carry it (`#room=CODE` for P2P, `#relay=CODE` for Via server), so opening them picks it automatically. When typing a code by hand, pick the host's type, or you get "Room not found. Check the room code and the connection type (P2P / server)."
  - **P2P** (default): game data travels directly between browsers (WebRTC). Only the first connection details go through the public PeerJS server (0.peerjs.com), and public STUN servers (Google, Cloudflare) help find addresses. Fastest, but can fail on some networks
  - **Via server**: game messages go through a small relay server (Cloudflare Workers) over WebSocket. Works wherever websites work, a bit slower. The relay only forwards messages and never stores them, and your opponent does not see your IP address
- **Can't connect?** In P2P, [Can't connect? Connect via server] at the bottom of the room screen switches to Via server (your opponent must switch too)
- **Same Wi-Fi** (P2P only): browsers hide local addresses, so a connection sometimes fails. [Turn on same Wi-Fi mode] in the room asks for microphone permission once (nothing is heard or recorded) and then connects (only one player needs to, and it is remembered)
- **If the PeerJS server can't be reached**, use [Via server]
- **Connection badge**: the actual path (Same Wi-Fi, Direct, Relayed, or Server) and round-trip time (ms)
- Privacy: [ICE Privacy Policy, Section 7](https://www.ice-forensic.com/en/privacy)

## Known limits

- In P2P, networks that block direct connections (company or school networks, some public Wi-Fi and mobile data) or routers that isolate devices on the same Wi-Fi (guest Wi-Fi, AP isolation) may prevent a connection. Same Wi-Fi mode usually fixes the latter; otherwise use [Via server]
- Short drops (switching apps, Wi-Fi to LTE) reconnect automatically within 3 minutes with either connection type; longer ones use [Reconnect]
- P2P has no relay (TURN) server, so two players both behind symmetric NAT (like mobile data) may not connect directly; use [Via server] instead
- The host is trusted, so in one card and battleship a determined player could see the other's cards or ships (meant for friends)
- The only time limit is the baseball pitch clock (2 minutes)
