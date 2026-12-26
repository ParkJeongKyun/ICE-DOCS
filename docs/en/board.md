---
description: "ICE BOARD: pixel board games you play one-on-one in the browser. How to play, online play and known limits"
---

# ICE BOARD

Pixel board games you play one-on-one in the browser.
No install, no sign-up. Play the computer, share one screen, or send a friend a 6-character room code.

|         |                                                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Website | https://board.ice-forensic.com/                                                                                              |
| Source  | [ParkJeongKyun/ICE-BOARD](https://github.com/ParkJeongKyun/ICE-BOARD) (MIT)                                                  |
| Docs    | [Game rules](./board/rules) · baseball design notes in Korean ([pitching](/ko/board/pitching), [batting](/ko/board/batting)) |

![Home screen](../ko/board/img/ui-pc-home.png)

## Games

| Game           | In short                                                     |
| -------------- | ------------------------------------------------------------ |
| Baseball       | Pitcher vs batter, one inning. Pick your player and pitches. |
| Home Run Derby | Beat 7 CPU hitters, or go 1v1 online with a friend.          |
| Chess          | Standard chess with castling, en passant and promotion.      |
| Gomoku         | Free-style: five in a row wins, no forbidden moves.          |
| Othello        | Trap and flip discs on an 8×8 board.                         |
| Janggi         | Korean chess. Pick a setup, passing is allowed.              |
| One Card       | 54 cards with jokers and attack cards.                       |
| Battleship     | Hide five ships and take turns firing.                       |
| Tetris         | Solo. Your best score is saved.                              |

## How to play

- **Home**: every game is in one grid. Next to it (above it on phones), a screen cycles through clips of each game being played; hover or touch a game to show its clip. Tap a game to open its screen: an animated clip of real play, then online room on top, then one-screen and vs-computer below a divider. ← or your browser's back button returns to the grid.
- **Vs computer**: pick a level (Easy, Normal, Hard) and your side. Undo takes back your move and the computer's reply.
- **Two players, one device**: take turns on one device. Not for One Card, Battleship or Baseball, which hide cards, ships or pitches; the button doesn't show for them.
- **Online**: create a room and send the code, link or QR. See [Online play](#online-play).
- **Controls**: hover to preview and click to place. On a phone, tap once to preview and again to place. Keyboard: arrows + Enter.
- **View**: board games can be shown tilted (3D) or flat. Switch with the icon at the top.
- **Chat and emotes**: the Chat button and the round face button under the board.
- **Settings**, in three groups: General (language 한국어 / English, online name, report a bug), Sound & vibration (music, sound effects, vibration) and Baseball (pitch tracer, speed unit km/h / mph, distance unit m / ft, timing offset).
- **Saved in this browser**: settings, your baseball player, best scores, and unfinished games. Nothing is sent to a server.

## Baseball

- One inning of pitcher vs batter. Fielding and base running happen on their own.
- Before each game, pick your throwing hand, batting hand, arm slot and pitches.
- There are 24 pitches in five groups: Fastballs, Sliders, Curveballs, Changeups & splitters, and Specialty. Everyone has the four-seam; pick 2 more.
- **Pitching**: pick a pitch and a spot, then press Pitch and press again as the corners close on the aim dot. The closer, the faster and more accurate. Turn on **Max** (4) and a perfectly timed pitch reaches 100 mph, with worse control. Esc cancels a pitch. Breaks match real measured pitches, and a thin sky-blue line traces each pitch (Settings › Baseball › Pitch tracer).
- **Batting**: move the bat to where the ball will cross, then swing as it arrives. The yellow bar is 4 columns wide and centered on your finger or mouse. Left click (Z) hits to the left, right click (X) to the right. Hold B to bunt. On phones, use the on-screen buttons.
- Outs and hits depend on where the ball goes: at a fielder is an out, between fielders is a hit.
- You hear the bat on contact and the catcher's mitt when the ball is caught.
- Baseball has no undo. Every pitch counts.
- **Home Run Derby**: solo against 7 CPU hitters (MLB 2026 rules), or 1v1 online where you both hit the same pitches at the same time.

Full rules: [Game rules](./board/rules#baseball).

## Online play

1. Pick a game and **Create room**. You get a 6-character room code.
2. **Share** the link, or show the **QR code**.
3. Your friend opens the link, scans the QR, or taps **Join room** and types the code.

**Connection type** (picked at the top of the room screen):

|          | P2P (default)                                                                    | Via server                                                                |
| -------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| How      | Browsers connect directly (WebRTC). A public PeerJS server only introduces them. | A small relay on Cloudflare forwards the messages.                        |
| Speed    | Fastest                                                                          | A bit slower                                                              |
| Works on | Most networks. Some company, school and mobile networks block it.                | Almost anywhere                                                           |
| Privacy  | Moves and chat go straight to the other browser.                                 | The relay only forwards, never stores. Your opponent doesn't see your IP. |

- Both players must use the same type. Links carry it (`#room=` for P2P, `#relay=` for Via server), so opening a link sets it for you.
- The room always starts on P2P. If it won't connect, tap **Can't connect? Connect via server** at the bottom. Your friend has to switch too.
- If P2P fails, takes over 10 seconds, or the host waits over 45 seconds, a **Switch to Via server** button appears. The room screen also shows how long you've been waiting.
- Still stuck? Have one player switch to mobile data.

**During a game**:

- Undo, new game and switching games are requests. Your opponent sees a dialog in the middle of the screen and picks **Accept** or **Decline** (Esc declines).
- Resign, chat (up to 120 characters), and eight emotes.
- After a game, **Rematch (swap sides)** starts a new one with the other player going first.
- Short drops reconnect on their own for up to 3 minutes. After that, both players tap **Reconnect** and the host sends a new code; the game picks up where it left off.

Privacy: [ICE Privacy Policy, Section 7](https://www.ice-forensic.com/en/privacy)

## Known limits

- P2P has no TURN relay, so some networks can't connect directly. Use **Via server** or mobile data.
- In One Card and Battleship, a determined player could peek at the other side's cards or ships. It's meant for friends.
- The only time limit is the baseball pitch clock (2 minutes).
- There's no matchmaking or spectating. You play only with people you send a code to.

## Reporting bugs

Open **Settings › General › Report a bug** (or **Report a bug** at the bottom of the home screen). A GitHub issue form opens with your version, browser, screen size and the record of your last game vs the computer already filled in, so the game can be replayed. No personal info is included. A GitHub account is needed.
