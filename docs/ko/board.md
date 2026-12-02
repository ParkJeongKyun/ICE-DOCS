---
description: "ICE BOARD: 친구와 1대1로 하는 얼음 테마 도트 보드게임 소개와 야구 메커니즘 문서"
---

# ICE BOARD

얼음 테마 도트 보드게임. 야구·체스·오목·오셀로·장기·원카드·배틀십을 친구와 1대1로, 테트리스는 혼자.
방 번호만 보내면 바로 대결하고, 설치는 필요 없음.

- 사이트: https://board.ice-forensic.com/
- 소스: [ParkJeongKyun/ICE-BOARD](https://github.com/ParkJeongKyun/ICE-BOARD)
- 게임 규칙: 게임 안의 [규칙] 화면

## 야구 메커니즘

- [투구](./board/pitching): 공 놓는 곳 (투구 폼), 구종 13가지의 궤적·구속·휨, 구종 고르기, 제구와 구속 (타이밍 막대)
- [타격](./board/batting): 당겨치기·밀어치기·번트, 맞힘과 세기, 타구 속도·발사각·방향, 결과 (병살·희생플라이 포함), 번트, 날아가는 공과 손맛, 균형 (시뮬레이션)

그림은 개발 서버에서 게임의 그리기 함수 (ICE-BOARD `src/ui/baseball3d.ts`)로 직접 그려 `docs/ko/board/img/`에 둠.
