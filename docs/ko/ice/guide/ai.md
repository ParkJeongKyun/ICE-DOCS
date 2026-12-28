---
description: "ICE AI 에이전트 연결 (WebMCP, 실험 기능): Claude Code와 Chrome DevTools MCP로 ICE의 분석 도구 사용, 도구 목록, 전송되는 데이터"
---

# AI 에이전트 연결 (실험 기능)

Claude Code 같은 AI 에이전트가 ICE의 분석 엔진으로 파일을 분석해요. Chrome의 [WebMCP](https://developer.chrome.com/docs/ai/webmcp)를 사용해요.

<Flow :steps="[
  ['요청', 'Claude Code'],
  ['Chrome', 'Chrome DevTools MCP'],
  ['ICE 도구', '브라우저 안에서 분석'],
  ['결과', '요청한 것만 전달'],
]" />

## 준비

Chrome 149 이상, [Claude Code](https://claude.com/claude-code), Node.js(`npx`)가 필요해요.

1. 터미널에서 한 번만 등록하고 Claude Code를 다시 시작해요.

   ```bash
   claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
   ```

2. 분석할 파일이 있는 폴더에서 Claude Code를 실행하고 요청해요.

   ```text
   https://www.ice-forensic.com 열고 photo.jpg 올려서 촬영 기기와 위치 알려줘
   disk.E01 열어서 삭제된 파일 목록을 보여 주고, JPG가 있으면 EXIF 확인해 줘
   disk.E01에서 10.0.0.5가 나오는 곳을 모두 찾고, 중요한 것은 북마크해 줘
   ```

에이전트가 올릴 파일은 Claude Code를 실행한 폴더 안에 있어야 해요.

## 도구

| 도구 | 기능 |
| --- | --- |
| `ice_list_files` | 열린 파일의 이름, 크기, 실제 형식 |
| `ice_read_hex` | 파일이나 디스크의 헥스 (한 번에 4,096바이트) |
| `ice_search` | 텍스트·헥스 검색 (1,000개까지) |
| `ice_get_metadata` | EXIF, GPS, PNG 텍스트, PE 요약, 파티션, E01 획득 정보 |
| `ice_get_pe` | PE 헤더, 섹션, 임포트, 서명 |
| `ice_strings` | ASCII·UTF-16LE 문자열 (한 번에 16MB 범위) |
| `ice_hash` | MD5, SHA-1, SHA-256, SHA-512 |
| `ice_disk_list` | 이미지, 파티션, 폴더 목록 (삭제된 파일 포함) |
| `ice_disk_search` | 파일 이름 검색, 확장자와 내용이 다른 파일, 타임라인 |
| `ice_disk_content` | [디스크 전체의 내용 검색](./disk-search#내용-검색) (삭제된 파일, 비할당 영역 포함) |
| `ice_yara` | 이미지 안의 파일이나 열린 파일을 [YARA](./yara)로 검사 |
| `ice_disk_verify` | [E01 무결성 검증](./disk#무결성-검증) |
| `ice_disk_find_lost` | 포맷된 FAT·exFAT의 [삭제된 폴더 검색](./deleted) |
| `ice_bookmark_list` | 북마크 목록 |
| `ice_bookmark_add` | 파일이나 범위를 메모와 함께 북마크 |
| `ice_disk_add` | 디스크 이미지를 탐색기에 추가 |
| `ice_disk_open` | 이미지 안의 파일을 새 탭으로 열기 |
| `ice_show_offset` | 헥스 뷰어를 해당 위치로 이동 |

- 어떤 도구도 파일을 변경하지 않아요. 이미지 추가, 파일 열기, 내용 검색, YARA 규칙, 북마크는 ICE 화면에 그대로 나타나고, 화면에 있던 검색·검사 결과는 새 결과로 바뀌어요.
- 디스크 전체를 읽는 작업은 25초마다 진행률을 알리고 이어져요. ICE 화면에서 취소할 수 있어요.
- AI가 추가한 북마크의 메모는 `[AI]`로 시작해요. 보고서에 넣기 전에 직접 확인하세요.
- BitLocker 볼륨은 ICE 화면에서 직접 잠금을 해제하세요. 암호와 복구 키를 AI에 전달하지 않도록, 잠금을 해제하는 도구는 없어요.

## 에이전트에 전달되는 데이터

에이전트가 요청한 결과만 전달돼요. 헥스, 메타데이터, 문자열, 검색 결과와 그 주변 내용, 해시, 파일 이름과 경로, 북마크, E01 획득 정보(사건 번호, 조사관 등)가 포함될 수 있고, 이후에는 해당 AI 서비스의 개인정보 처리방침이 적용돼요.

::: warning
민감한 사건 자료는 AI 서비스로 전송해도 되는지 먼저 확인하세요.
:::
