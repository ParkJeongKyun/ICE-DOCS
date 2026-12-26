---
description: "ICE AI 에이전트 연결 (WebMCP, 실험 기능): Claude Code와 Chrome DevTools MCP로 ICE의 분석 도구 사용, 도구 목록, 전송되는 데이터"
---

# AI 에이전트 연결 (실험 기능)

Claude Code 같은 AI 에이전트가 ICE의 분석 엔진으로 파일을 분석합니다. Chrome의 [WebMCP](https://developer.chrome.com/docs/ai/webmcp)를 사용합니다.

<Flow :steps="[
  ['요청', 'Claude Code'],
  ['Chrome', 'Chrome DevTools MCP'],
  ['ICE 도구', '브라우저 안에서 분석'],
  ['결과', '요청한 것만 전달'],
]" />

## 준비

Chrome 149 이상, [Claude Code](https://claude.com/claude-code), Node.js(`npx`)가 필요합니다.

1. 터미널에서 한 번만 등록하고 Claude Code를 다시 시작합니다.

   ```bash
   claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
   ```

2. 분석할 파일이 있는 폴더에서 Claude Code를 실행하고 요청합니다.

   ```text
   https://www.ice-forensic.com 열고 photo.jpg 올려서 촬영 기기와 위치 알려줘
   disk.E01 열어서 삭제된 파일 목록을 보여 주고, JPG가 있으면 EXIF 확인해 줘
   ```

에이전트가 올릴 파일은 Claude Code를 실행한 폴더 안에 있어야 합니다.

## 도구

| 도구 | 기능 |
| --- | --- |
| `ice_list_files` | 열린 파일의 이름, 크기, 실제 형식 |
| `ice_read_hex` | 헥스 (한 번에 4,096바이트) |
| `ice_search` | 텍스트·헥스 검색 (1,000개까지) |
| `ice_get_metadata` | EXIF, GPS, PNG 텍스트, PE 요약, 파티션, E01 획득 정보 |
| `ice_get_pe` | PE 헤더, 섹션, 임포트, 서명 |
| `ice_strings` | ASCII·UTF-16LE 문자열 (한 번에 16MB 범위) |
| `ice_hash` | MD5, SHA-1, SHA-256, SHA-512 |
| `ice_disk_list` | 이미지, 파티션, 폴더 목록 (삭제된 파일 포함) |
| `ice_disk_search` | 파일 이름 검색, 확장자와 내용이 다른 파일, 타임라인 |
| `ice_disk_add` | 디스크 이미지를 탐색기에 추가 |
| `ice_disk_open` | 이미지 안의 파일을 새 탭으로 열기 |
| `ice_show_offset` | 헥스 뷰어를 해당 위치로 이동 |

마지막 세 가지는 화면만 변경합니다. 어떤 도구도 파일을 변경하지 않습니다.

## 에이전트에 전달되는 데이터

에이전트가 요청한 결과만 전달됩니다. 헥스, 메타데이터, 문자열, 해시, 파일 이름과 경로, E01 획득 정보(사건 번호, 조사관 등)가 포함될 수 있으며, 이후에는 해당 AI 서비스의 개인정보 처리방침이 적용됩니다.

::: warning
민감한 사건 자료는 AI 서비스로 전송해도 되는지 먼저 확인하세요.
:::
