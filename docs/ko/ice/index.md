---
description: "ICE 개요: 설치 없이 브라우저에서 쓰는 헥스 뷰어·디지털 포렌식 도구. EXIF, 디스크 이미지(dd·E01), 삭제된 파일, 야라 검사와 보고서"
---

# ICE

ICE는 브라우저에서 바로 쓰는 헥스 뷰어이자 파일 분석 도구예요. 설치할 것도, 가입할 것도 없어요.
파일은 서버로 올라가지 않고 내 브라우저 안에서만 분석돼요.

| | |
| --- | --- |
| 사이트 | https://www.ice-forensic.com |
| 소스 | [ParkJeongKyun/ICE](https://github.com/ParkJeongKyun/ICE) (MIT) |
| 릴리즈 노트 | [GitHub Releases](https://github.com/ParkJeongKyun/ICE/releases) · [이전 기록](./release) |
| 질문·제안 | [Discussions](https://github.com/ParkJeongKyun/ICE/discussions) · 버그는 [Issues](https://github.com/ParkJeongKyun/ICE/issues) |

## 누가 쓰면 좋은가

- 파일 안의 바이트를 직접 들여다봐야 하는 개발자, 보안·포렌식 공부하는 사람
- 사진에 위치나 기기 정보가 남아 있는지 올리기 전에 확인하고 싶은 사람
- AI로 만든 PNG에 프롬프트가 남아 있는지 궁금한 사람
- 프로그램을 깔 수 없는 PC에서 디스크 이미지나 실행 파일을 살펴봐야 하는 사람
- 디스크 이미지에서 지워진 파일이나 특정한 내용이 든 파일을 찾아야 하는 사람

## 무엇을 열고 분석하나

어떤 파일이든 열 수 있어요. 모든 파일은 헥스 뷰어로 보이고, 검색·해시·데이터 검사를 쓸 수 있어요.
형식은 확장자가 아니라 파일 내용(시그니처)으로 알아보기 때문에, 확장자를 바꾼 파일도 실제 형식이 드러나요.

형식에 따라 이런 분석이 더 붙어요.

| 파일 | 더 보이는 것 |
| --- | --- |
| 사진 (JPEG, HEIC, TIFF, WebP, AVIF 등) | 썸네일, EXIF 태그와 그 위치, GPS 지도와 주소 |
| PNG | IHDR 정보, 텍스트 청크 (AI 이미지 프롬프트 포함) |
| Windows 실행 파일 (EXE, DLL, SYS) | 헤더, 섹션, 임포트·익스포트, 디지털 서명, 버전 정보, 엔트로피, ImpHash (설정에서 켜야 함) |
| 디스크 이미지 (dd, E01) | 파티션, 폴더, 지워진 파일 (NTFS, FAT, exFAT, ext, HFS+, APFS 등), 이미지 전체 찾기, 타임라인, 안의 파일을 꺼내 분석하거나 ZIP으로 내보내기 |

찾은 것은 [메모·북마크](./guide/bookmarks)에 모아 보고서로 내보낼 수 있어요.

::: warning 중요한 결과는 다른 도구로도 확인하세요
ICE는 공인된 기관의 인증을 받은 도구가 아니에요. 어떻게 시험했고 무엇을 못 하는지는 [정확도와 한계](./guide/accuracy)에 있어요.
:::

Claude Code 같은 AI 에이전트가 ICE에 열어 둔 파일을 분석하게 하는 실험 기능도 있어요. ([AI 에이전트 연결](./guide/ai))

## 어디서부터 읽으면 되나

- 처음이라면 [시작하기](./start)에서 파일을 열고 사진 하나를 분석해 보는 흐름을 따라가면 돼요.
- 기능별 설명은 [사용법](./guide)에 나눠 두었어요.
- 막히는 게 있으면 [자주 묻는 질문](./faq), 데이터가 어디로 가는지는 [개인정보·보안](./privacy)을 보세요.
