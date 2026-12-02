---
description: "맥용 클립보드 기록 앱 (윈도우 Win+V처럼): 설치, 단축키, 개인정보·보안, 삭제"
---

# 📋 클립보드 매니저

윈도우의 `Win + V`처럼 쓰는 맥용 클립보드 기록 앱. 무료·오픈소스이고, 한국어 화면과 한글 입력을 지원함.
`⌃⌘V`를 누르고 전에 복사한 것을 키보드로 고르면, 쓰던 앱에 바로 붙여 넣어짐.

- 소스·릴리즈: [ParkJeongKyun/clipboard-manager](https://github.com/ParkJeongKyun/clipboard-manager)
- macOS 15 이상 (Apple Silicon, Intel)

<img class="only-light" src="/images/clipboard/quick-picker-light.png" alt="빠른 선택 창: 검색, 고정한 항목, 최근 클립보드 기록" width="480">
<img class="only-dark" src="/images/clipboard/quick-picker-dark.png" alt="빠른 선택 창: 검색, 고정한 항목, 최근 클립보드 기록" width="480">

## 설치

**한 줄 설치 (추천)**: 최신 릴리즈를 `응용 프로그램`에 설치하고 실행함 (Gatekeeper 경고 없음). 다시 실행하면 업데이트.

```sh
curl -fsSL https://raw.githubusercontent.com/ParkJeongKyun/clipboard-manager/main/install.sh | bash
```

**DMG**: [Releases](https://github.com/ParkJeongKyun/clipboard-manager/releases/latest)에서 `ClipboardManager.dmg`를 받아 열고 앱을 두 번 클릭하면 `응용 프로그램`에 스스로 설치됨.

- 공증 (notarize)을 받지 않은 앱이라 처음 한 번은 실행이 막힘: **완료**를 누른 뒤 **시스템 설정 → 개인정보 보호 및 보안**에서 **그래도 열기**
- 자동 붙여 넣기에는 **손쉬운 사용** 권한이 필요함. 업데이트하면 macOS가 다른 앱으로 보므로 권한을 다시 켜야 함

처음 실행하면 설정 창이 열림. 단축키는 `⌃⌘V`.

## 기능

- **빠른 선택 (`⌃⌘V`)**: 마우스 포인터 (또는 글자 커서, 설정에서) 근처에 작은 창이 뜨고, 지금 앱의 초점을 뺏지 않음
- **입력해서 검색**, 화살표로 이동, `↩`로 붙여 넣기
- **고정한 항목**은 맨 위에 있고 지워지지 않음
- **같은 내용은 합침**: 같은 글을 다시 복사하면 맨 위로
- **그림** (스크린숏, 복사한 그림): 최근 25개, 하나에 4MB까지. 고정하지 않은 그림은 메모리에만 두고 앱을 끄면 사라짐 (고정하면 보관)
- **비밀번호 안전**: 비밀번호 관리자가 숨김·임시로 표시한 항목은 기록하지 않음
- **기록 암호화**: AES-GCM, 키는 키체인에
- **기록 창**: 둘러보기, 검색, 전체 내용 미리 보기
- 설정: 언어 (English / 한국어), 빠른 선택 창 위치 (글자 커서 / 마우스 포인터 / 화면 가운데), 로그인 때 실행
- **업데이트**: 하루에 한 번 GitHub Releases를 확인하고 그 자리에서 업데이트 (내려받기 → 체크섬 → 서명·버전 확인 → 교체 → 다시 실행), 자동 설치는 선택

## 단축키

| 어디서 | 키 | 하는 일 |
| --- | --- | --- |
| 어디서나 | `⌃⌘V` | 빠른 선택 열기 / 닫기 |
| 빠른 선택 | `↑` `↓` / `PageUp` `PageDown` | 선택 이동 |
| | `↩` | 고른 항목 붙여 넣기 |
| | `⌘↩` | 복사만 (붙여 넣지 않음) |
| | `⌘1` – `⌘9` | N번째 항목 붙여 넣기 |
| | `⌘P` | 고정 / 고정 풀기 |
| | `⌘⌫` | 삭제 |
| | `esc` | 검색 지우기, 한 번 더 누르면 닫기 |
| 기록 창 | 두 번 클릭 / `↩` | 복사 |
| | `⌫` | 삭제 |

자동 붙여 넣기는 **손쉬운 사용** 권한 (시스템 설정 → 개인정보 보호 및 보안 → 손쉬운 사용)이 필요함. 권한이 없어도 클립보드에 복사는 됨.

## 개인정보·보안

클립보드 앱은 복사한 모든 것을 보므로, 하는 일과 하지 않는 일을 그대로 적음.

| 쓰는 것 | 까닭 |
| --- | --- |
| 클립보드 (글, 그림) | 클립보드 변경 번호를 살펴 새 글·그림을 기록 (macOS에서 따로 권한이 필요 없음) |
| 손쉬운 사용 권한 | 자동 붙여 넣기의 `⌘V`를 보낼 때, 그리고 '글자 커서에서 열기'면 커서의 *위치*를 읽을 때만. 다른 앱의 글은 읽지 않음 |
| 전역 단축키 `⌃⌘V` | `RegisterEventHotKey`로 그 단축키 하나만 받음. **키보드 감시 없음** (이벤트 탭·전역 키 감시 없음) |
| 네트워크 | 업데이트 확인·내려받기로 `api.github.com` / `github.com`만. 설정에서 끌 수 있음. 분석·원격 수집 없음 |

- 기록은 내 맥의 `~/Library/Application Support/ClipboardManager`에만, AES-GCM으로 암호화해 저장. 키는 키체인에 두고 동기화하지 않음 (`ThisDeviceOnly`)
- 앱이 기밀·임시로 표시한 글 ([nspasteboard.org](http://nspasteboard.org) 형식, 비밀번호 관리자에서 복사한 비밀번호 등)은 기록하지 않음
- 기본으로 비밀번호 관리자 앱 (키체인 접근, 암호, 1Password, Bitwarden, KeePassXC, Enpass)에서는 기록하지 않음. **설정 → 개인정보**에서 끄거나 **무시할 앱**을 더할 수 있음
- 1MB 넘는 글, 4MB 넘는 그림은 기록하지 않음
- **기록 보관 기간**으로 고정하지 않은 항목을 하루·일주일·한 달 뒤 자동 삭제. 메뉴 막대에서 기록을 잠시 멈출 수 있고, 그림 기록은 설정에서 끌 수 있음

업데이트는 이 레포의 GitHub Releases에서 HTTPS로만 받고, 바꾸기 전에 SHA-256 체크섬·코드 서명·번들 ID·릴리즈 태그와 버전이 맞는지 확인함.
ad-hoc 서명이고 공증을 받지 않아 이 확인은 파일이 그대로인지를 보장할 뿐 누가 만들었는지는 보장하지 않으므로, 이 레포의 릴리즈만 설치할 것.
취약점은 [SECURITY.md](https://github.com/ParkJeongKyun/clipboard-manager/blob/main/SECURITY.md)대로 제보.

## 삭제

`응용 프로그램`에서 앱만 지우면 기록·설정·키체인 키가 남음. 모두 지우려면 (앱, 암호화한 기록, 설정, 키체인 키, 캐시, 손쉬운 사용 항목):

```sh
curl -fsSL https://raw.githubusercontent.com/ParkJeongKyun/clipboard-manager/main/uninstall.sh | bash
```

개발·릴리즈 방법은 [레포 README](https://github.com/ParkJeongKyun/clipboard-manager#development).
