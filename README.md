# ICE Docs

균의 문서 모음: 만든 것들 (ICE, ICE BOARD, 클립보드 매니저)의 가이드와 메모. https://docs.ice-forensic.com/

- [ICE](https://github.com/ParkJeongKyun/ICE): 브라우저에서 쓰는 헥스 뷰어·파일 분석 도구 (https://www.ice-forensic.com)
- [ICE BOARD](https://github.com/ParkJeongKyun/ICE-BOARD): 얼음 테마 도트 보드게임 (https://board.ice-forensic.com)
- [Clipboard Manager](https://github.com/ParkJeongKyun/clipboard-manager): 윈도우 Win+V처럼 쓰는 맥용 클립보드 기록 앱

## 구성

[VitePress](https://vitepress.dev)로 만든 정적 사이트. 언어가 항상 주소 앞에 옴 (ICE와 같음): 한국어 `docs/ko/` → `/ko/`, 영어 `docs/en/` → `/en/`. 첫 주소 `/`는 브라우저 언어로 넘김 (`docs/index.md`).

- `ice/guide.md`, `ice/release.md`: ICE 사용법, 이전 릴리즈 노트 (GitHub 위키에서 옮겨 옴, 최신 릴리즈 노트는 ICE의 GitHub Releases)
- `board.md`, `board/`: ICE BOARD 소개, 야구 투구·타격 메커니즘 (한국어만, 그림은 `board/img/`). 게임 규칙을 바꾸면 여기 수치·그림도 함께 맞춤
- `clipboard/`: 클립보드 매니저 가이드 (원본은 [clipboard-manager](https://github.com/ParkJeongKyun/clipboard-manager) README, 그림은 `public/images/clipboard/`)
- `ko/notes/`: 메모 (한국어만, 사이트에 그대로 공개됨). 새 파일을 만들면 왼쪽 목록에 저절로 들어감 (파일 이름 순, 제목은 첫 `# ` 줄)
- `public/images/`: 그림 (`ko/`, `en/`)
- 설정: `docs/.vitepress/config.mts` (메뉴, 검색, 제목 → 주소 조각은 GitHub와 같게), 디자인: `docs/.vitepress/theme/ice.css` (ICE와 같은 색·글꼴, 처음엔 어두운 화면)

## 개발

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # docs/.vitepress/dist, 깨진 링크가 있으면 실패
npm run preview
```

## 배포

`main`에 푸시하면 빌드만 확인 ([test.yml](.github/workflows/test.yml)). 날짜 태그 (`v2026.12.02`, ICE와 같음)를 푸시하면 GitHub Actions ([deploy.yml](.github/workflows/deploy.yml))가 빌드 뒤 GitHub Pages에 올림 → https://docs.ice-forensic.com/
(사용자 지정 도메인은 저장소 Settings → Pages, DNS는 `docs` CNAME → `parkjeongkyun.github.io`)

```bash
git commit -am "docs: ..." && git push
git tag v2026.12.02 && git push origin v2026.12.02   # 같은 날 다시 올리면 git tag -f, git push -f origin <태그>
```

## 라이선스

[MIT](LICENSE)
