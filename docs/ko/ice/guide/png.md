---
description: "ICE PNG 텍스트 청크: IHDR 정보, tEXt·iTXt 텍스트 청크, Stable Diffusion·ComfyUI·NovelAI 프롬프트와 생성 설정 확인"
---

# PNG 텍스트 청크

PNG에는 그림과 별도로 텍스트를 저장하는 청크가 있어요. AI 이미지 생성 도구는 여기에 프롬프트, 모델, 시드 등을 기록해요.

<Strip label="PNG 파일 구조" :parts="[
  { name: '시그니처', note: '89 50 4E 47', kind: 'meta' },
  { name: 'IHDR', note: '크기, 색상', kind: 'meta' },
  { name: 'tEXt / iTXt', note: '프롬프트, 설정', size: 2 },
  { name: 'IDAT', note: '그림 데이터', size: 3, kind: 'free' },
  { name: 'IEND', note: '끝', kind: 'meta' },
]" />

<Shot src="/images/ko/png.webp" alt="AI 프롬프트가 저장된 PNG의 텍스트 청크" />

| 청크 | 내용 |
| --- | --- |
| `IHDR` | 가로·세로 크기, 비트 심도, 컬러 타입 |
| `tEXt`, `iTXt` | 텍스트. 보이지 않는 문자는 `[U+200B]`처럼 표시 |
| `iCCP`, `eXIf` | 색상 프로필, EXIF. 크기만 표시 |
| `IDAT`, `IEND` | 그림 데이터. `<Binary Data>`로 표시 |

| 도구 | 주로 사용하는 키워드 |
| --- | --- |
| Stable Diffusion WebUI | `parameters` |
| ComfyUI | `prompt`, `workflow` |
| NovelAI | `Description`, `Comment` |

청크 이름 옆의 `>`를 누르면 저장된 위치로 이동해요.

::: info 텍스트 청크가 없는 경우
SNS나 메신저를 거친 이미지는 텍스트 청크가 제거되거나 다른 형식으로 변환된 경우가 많아요.
:::
