---
description: "ICE 개요: 설치 없이 브라우저에서 쓰는 헥스 뷰어·디지털 포렌식 도구. 무엇을 열고 분석할 수 있는지, 바로가기"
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
- 프로그램을 깔 수 없는 PC에서 디스크 이미지나 실행 파일을 잠깐 살펴봐야 하는 사람

## 무엇을 열고 분석하나

어떤 파일이든 열 수 있어요. 모든 파일은 헥스 뷰어로 보이고, 검색·해시·데이터 검사를 쓸 수 있어요.
형식은 확장자가 아니라 파일 내용(시그니처)으로 알아보기 때문에, 확장자를 바꾼 파일도 실제 형식이 드러나요.

형식에 따라 이런 분석이 더 붙어요.

| 파일 | 더 보이는 것 |
| --- | --- |
| 사진 (JPEG, HEIC, TIFF 등) | 썸네일, EXIF 태그와 그 위치, GPS 지도와 주소 |
| PNG | IHDR 정보, 텍스트 청크 (AI 이미지 프롬프트 포함) |
| Windows 실행 파일 (EXE, DLL, SYS) | 헤더, 섹션, 임포트·익스포트, 디지털 서명, 버전 정보, 엔트로피, ImpHash (설정에서 켜야 함) |
| 디스크 이미지 (dd, E01) | 파티션, 폴더, 지워진 파일 (FAT, exFAT, NTFS), 안의 파일을 꺼내 바로 분석 |

Claude Code 같은 AI 에이전트가 ICE에 열어 둔 파일을 분석하게 하는 실험 기능도 있어요. ([AI 에이전트 연결](./guide/ai))

## 어디서부터 읽으면 되나

- 처음이라면 [시작하기](./start)에서 파일을 열고 사진 하나를 분석해 보는 흐름을 따라가면 돼요.
- 기능별 설명은 [사용법](./guide)에 나눠 두었어요.
- 막히는 게 있으면 [자주 묻는 질문](./faq), 데이터가 어디로 가는지는 [개인정보·보안](./privacy)을 보세요.
