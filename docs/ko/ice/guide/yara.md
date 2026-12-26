---
description: "ICE YARA 규칙 검사: 공식 YARA-X 엔진으로 열린 파일과 디스크 이미지 안의 파일을 브라우저에서 검사, 일치 위치 확인, CSV 저장"
---

# YARA 규칙

파일의 특징을 규칙으로 정의해 일치하는 파일을 찾습니다. VirusTotal의 공식 엔진 [YARA-X](https://github.com/VirusTotal/yara-x) 1.25.0을 브라우저 안에서 실행하며, 규칙과 파일은 외부로 전송되지 않습니다.

<Flow :steps="[
  ['규칙 준비', '.yar 파일 또는 직접 입력'],
  ['대상 지정', '현재 파일, 이미지 안의 파일'],
  ['검사'],
  ['일치 위치 확인', '누르면 헥스로 이동'],
]" />

<Shot src="/images/ko/yara.webp" alt="디스크 이미지의 파일을 YARA 규칙으로 검사한 결과" />

::: warning 일치 ≠ 악성코드
일치는 규칙의 조건을 만족한다는 의미입니다. 일치하지 않는다고 안전한 파일인 것도 아닙니다.
:::

## 검사 방법

| 대상 | 위치 |
| --- | --- |
| 현재 파일 | 오른쪽 **검색** 탭 → **YARA 규칙** → **이 파일 검사** |
| 이미지 안의 파일 | 디스크 패널의 **YARA** → 대상 입력(`*.exe`, `/Users/`, 비우면 전체) → **검사** |

규칙은 **규칙 파일 열기**로 여러 개를 불러오거나 **직접 입력**합니다.

## 규칙 예시

```yara
rule camera_photo {
  meta:
    description = "JPEG with EXIF"
  strings:
    $jpg = { FF D8 FF }
    $exif = "Exif" ascii wide nocase
  condition:
    $jpg at 0 and $exif
}
```

| 부분 | 의미 |
| --- | --- |
| `{ FF D8 ?? }` | 바이트열. `??`는 임의의 바이트 |
| `ascii wide` | ASCII와 UTF-16 문자열을 함께 검색 |
| `nocase` | 대소문자 구분 안 함 |
| `condition` | 일치로 판단하는 조건 |

직접 입력한 규칙은 페이지를 닫으면 사라집니다. 보관하려면 **파일로 저장**을 누르세요.

## 성능

Windows 파일을 엔진 하나로 검사한 속도입니다. 이미지 안의 파일은 엔진을 최대 4개까지 동시에 실행합니다.

| 규칙 수 | 초당 검사량 |
| --: | --: |
| 50 | 약 31MB |
| 500 | 약 10MB |
| 5,000 | 약 1.3MB |

## 제한

| 항목 | 내용 |
| --- | --- |
| 파일 크기 | 256MB까지 |
| `include` | 지원하지 않음. 필요한 파일을 함께 열기 |
| 규칙 오류 | 오류가 있는 규칙 파일은 전체를 제외하고, 줄 번호와 이유를 표시 |
| 일치 위치 | 화면은 문자열마다 20곳, CSV는 1,000곳까지 |
| 기존 YARA와의 차이 | [YARA-X 문서](https://virustotal.github.io/yara-x/docs/writing_rules/differences-with-yara) 참고 |

검사하지 못한 파일은 개수를 표시하고 이유를 CSV에 기록합니다.
