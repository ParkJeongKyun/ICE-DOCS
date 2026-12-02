---
description: "맥 메뉴 막대에서 쓰는 클립보드 기록 앱. 윈도우의 Win + V처럼 전에 복사한 글과 그림을 골라 붙여 넣어요."
---

# 클립보드 매니저

윈도우의 `Win + V`처럼 쓰는 맥용 클립보드 기록 앱이에요. 무료 오픈소스고, 한국어 화면과 한글 입력을 지원해요.
`⌃⌘V`를 누르고 전에 복사한 것을 키보드로 고르면, 쓰던 앱에 바로 붙여 넣어져요.

<img class="only-light" src="/images/clipboard/quick-picker-light.png" alt="빠른 선택창: 검색, 고정한 항목, 최근 클립보드 기록" width="480">
<img class="only-dark" src="/images/clipboard/quick-picker-dark.png" alt="빠른 선택창: 검색, 고정한 항목, 최근 클립보드 기록" width="480">

| | |
| --- | --- |
| 소스·릴리즈 | [ParkJeongKyun/clipboard-manager](https://github.com/ParkJeongKyun/clipboard-manager) |
| 지원 | macOS 15 이상 (Apple Silicon, Intel) |
| 라이선스 | MIT |

## 이런 분께 맞아요

- 윈도우에서 넘어와 `Win + V`가 아쉬운 분
- 조금 전에 복사한 글을 다시 찾으려고 창을 오가는 일이 잦은 분
- 클립보드 앱은 쓰고 싶은데 계정, 클라우드 동기화, 사용 통계 전송은 싫은 분

## 다른 앱과 다른 점

- 쓰는 법이 윈도우 클립보드 기록과 같아요. 포인터 근처에 작은 창이 뜨고, 고정한 항목이 맨 위에 있고, `↩`로 붙여 넣어요.
- 창이 떠도 쓰던 앱의 초점을 뺏지 않아요. 그래서 붙여 넣은 내용이 원래 입력하던 자리에 들어가요.
- 계정, 분석, 클라우드가 없어요. 기록은 내 맥에만 암호화해서 저장하고, 비밀번호 관리 앱에서 복사한 것은 기록하지 않아요.
- Swift/SwiftUI로 만든 몇 MB짜리 앱이에요 (Electron 아님). 한글 입력기와 QWERTY가 아닌 자판 배열도 챙겼어요.

한국어 macOS에서는 앱 이름이 **클립보드 매니저(ICE)** 로 보여요.

## 더 읽기

- [설치와 삭제](./install)
- [쓰는 법과 단축키](./usage)
- [개인정보·보안](./privacy)
- [자주 묻는 질문](./faq)

개발과 릴리즈 방법은 [레포 README](https://github.com/ParkJeongKyun/clipboard-manager#development)에 있어요.
