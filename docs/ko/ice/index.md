---
description: "ICE 개요: 설치 없이 브라우저에서 사용하는 헥스 뷰어·디지털 포렌식 도구. 디스크 이미지(dd·E01), 삭제된 파일, EXIF, PE, YARA 검사와 보고서"
---

# ICE

브라우저에서 바로 사용하는 디지털 포렌식 도구입니다. 설치와 가입이 필요 없고, 파일은 서버로 업로드되지 않습니다.

<Flow :steps="[
  ['파일 열기', '모든 파일, dd·E01 이미지'],
  ['브라우저에서 분석', '업로드 없음'],
  ['북마크', '파일·바이트 범위, 해시'],
  ['보고서', 'HTML(PDF), CSV'],
]" />

<Shot src="/images/ko/screen.webp" alt="E01 이미지 안의 실행 파일을 연 ICE 화면" />

## 분석 대상

| 대상 | 기능 | 문서 |
| --- | --- | --- |
| 모든 파일 | 헥스·텍스트 보기, 검색, 데이터 검사, 해시, YARA | [헥스·텍스트](./guide/hex) |
| 디스크 이미지 (dd, E01) | 파일시스템 탐색, 삭제된 파일, 전체 검색, 타임라인, 내보내기 | [디스크 이미지](./guide/disk) |
| 사진 (JPEG, HEIC, TIFF, WebP, AVIF) | EXIF, GPS, 썸네일 | [이미지 분석](./guide/image) |
| PNG | IHDR, 텍스트 청크(AI 프롬프트 포함) | [PNG 텍스트 청크](./guide/png) |
| Windows 실행 파일 (EXE, DLL, SYS) | 헤더, 섹션, 임포트·익스포트, 서명 | [실행 파일](./guide/pe) |

형식은 확장자가 아니라 **시그니처**로 판별합니다.

## 신뢰도

디스크 이미지는 The Sleuth Kit과 libewf로, YARA 규칙은 공식 엔진 YARA-X로 처리합니다. 결과는 공개된 정답 이미지와 다른 도구로 대조했습니다. → [엔진과 신뢰도](./guide/accuracy)

::: warning 교차 검증
ICE는 공인 인증을 받은 도구가 아닙니다. 중요한 결과는 다른 도구로도 확인하세요.
:::

## 링크

| | |
| --- | --- |
| 사이트 | https://www.ice-forensic.com |
| 소스 | [ParkJeongKyun/ICE](https://github.com/ParkJeongKyun/ICE) (MIT) |
| 릴리즈 노트 | [GitHub Releases](https://github.com/ParkJeongKyun/ICE/releases) · [이전 기록](./release) |
| 문의 | [Issues](https://github.com/ParkJeongKyun/ICE/issues) · [Discussions](https://github.com/ParkJeongKyun/ICE/discussions) |
