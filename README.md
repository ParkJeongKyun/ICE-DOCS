# ICE Docs

균의 문서 모음: 만든 것들 (ICE, ICE BOARD, 클립보드 매니저)의 가이드와 메모. https://docs.ice-forensic.com/

- [ICE](https://github.com/ParkJeongKyun/ICE): 브라우저에서 쓰는 헥스 뷰어·파일 분석 도구 (https://www.ice-forensic.com)
- [ICE BOARD](https://github.com/ParkJeongKyun/ICE-BOARD): 얼음 테마 도트 보드게임 (https://board.ice-forensic.com)
- [Clipboard Manager](https://github.com/ParkJeongKyun/clipboard-manager): 윈도우 Win+V처럼 쓰는 맥용 클립보드 기록 앱

## 구성

[VitePress](https://vitepress.dev)로 만든 정적 사이트. 언어가 항상 주소 앞에 옴: 한국어 `docs/ko/` → `/ko/`, 영어 `docs/en/` → `/en/`. 첫 주소 `/`는 브라우저 언어로 넘김 (`docs/index.md`).

- 첫 화면 (`ko/index.md`, `en/index.md`): 아스키 아트 로고 + 터미널처럼 문서 목록 (`docs/.vitepress/theme/AsciiHome.vue`)
- 왼쪽 목차 하나에 전체 (개인 위키처럼): `docs/.vitepress/config.mts`의 `koSidebar`·`enSidebar`
- `ko/ice/`: ICE 개요, 시작하기, 사용법 (`guide.md` 목차 + `guide/*.md` 파트별), 자주 묻는 질문, 개인정보·보안, 이전 릴리즈 노트
- `ko/board.md`, `ko/board/`: ICE BOARD 개요, 시작하기, 온라인 대전, 게임 규칙 (게임 안 [규칙] 화면 글 그대로), 야구 하는 법·투구 원리·타격 원리 (그림은 `board/img/`), 자주 묻는 질문
- `ko/clipboard/`: 클립보드 매니저 개요, 설치·삭제, 쓰는 법, 개인정보·보안, 자주 묻는 질문 (화면 글자는 앱의 `ko.lproj` 그대로)
- `ko/linknote.md`, `ko/linknote/guide.md`: 링크노트 (편집기는 `docs/.vitepress/theme/linknote/`, 주소 형식은 `codec.ts`: 바꾸면 이미 공유된 링크가 안 열리므로 `npm test`로 확인)
- `ko/notes/`: 메모 (사이트에 그대로 공개됨). 새 파일을 만들면 왼쪽 목록에 저절로 들어감
- 영어 (`en/`)는 ICE·ICE BOARD·클립보드 매니저 요약과 링크노트만
- 방문 통계: Google Analytics (ICE Docs 전용 속성 `G-JNRSEKVJX1`), 배포 주소에서만, 주소의 ? 와 # 뒤는 빼고 보냄 (링크노트 메모가 통계에 남지 않게): `docs/.vitepress/theme/analytics.ts`
- 디자인: `docs/.vitepress/theme/ice.css` (ICE와 같은 색·글꼴, 처음엔 어두운 화면)

글쓰기: 해요체로 짧고 쉽게, 화면의 단추·메뉴 이름만 굵게, 그림 이모지·느낌표·홍보 문구는 쓰지 않음. 앱의 화면 글자와 동작은 소스에서 확인한 것만 씀.

## 개발

```bash
npm ci
npm run dev       # http://localhost:5173
npm test          # 링크노트 주소 형식 (예전에 공유된 링크가 열리는지)
npm run build     # docs/.vitepress/dist, 깨진 링크가 있으면 실패
npm run preview
```

## 배포

`main`에 푸시하면 빌드만 확인 ([test.yml](.github/workflows/test.yml)). 날짜 태그 (`v2026.12.02`, ICE와 같음)를 푸시하면 GitHub Actions ([deploy.yml](.github/workflows/deploy.yml))가 빌드 뒤 GitHub Pages에 올림 → https://docs.ice-forensic.com/
(사용자 지정 도메인은 저장소 Settings → Pages, DNS는 `docs` CNAME → `parkjeongkyun.github.io`)

```bash
git commit -am "docs: ..."
npm run release   # main 푸시 + 오늘 날짜 태그 (같은 날이면 태그를 옮김), 테스트·빌드 먼저
```

## 라이선스

[MIT](LICENSE)
