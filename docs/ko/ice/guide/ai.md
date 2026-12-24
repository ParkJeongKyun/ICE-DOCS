---
description: "ICE AI 에이전트 연결 (WebMCP, 실험 기능): Claude Code와 Chrome DevTools MCP로 ICE의 분석 도구 쓰기, 필요한 것, 도구 목록, 에이전트에 전달되는 데이터"
---

# AI 에이전트 연결 (실험 기능)

Claude Code 같은 AI 에이전트가 ICE에 열어 둔 파일을 ICE의 분석 엔진으로 직접 분석하게 할 수 있어요. ICE가 브라우저에 분석 도구를 등록해 두면, 에이전트가 그 도구를 불러 헥스를 읽고, 검색하고, EXIF·PE 결과를 받아 가요. 이 방식을 [WebMCP](https://developer.chrome.com/docs/ai/webmcp)라고 해요.

::: warning 실험 기능
Chrome의 WebMCP 실험 기능 위에서 돌아가요. Chrome 사양이 바뀌면 같이 바뀌거나 멈출 수 있어요.
:::

## 필요한 것

- Chrome 149 이상
- [Claude Code](https://claude.com/claude-code)
- `npx`를 쓸 수 있는 Node.js (Chrome DevTools MCP를 실행하는 데 필요)

www.ice-forensic.com 에서는 사이트가 WebMCP를 켜 두기 때문에 Chrome 플래그를 따로 켤 필요가 없어요.

## 연결하는 법

1. 터미널에서 한 번만 Chrome DevTools MCP를 등록해요. `-s user`라서 어느 폴더에서 Claude Code를 켜도 쓸 수 있어요.

   ```bash
   claude mcp add -s user chrome-devtools -- npx chrome-devtools-mcp@latest --categoryExperimentalWebmcp
   ```

2. Claude Code를 다시 시작해요.
3. 분석할 파일이 있는 폴더에서 Claude Code를 켜고 이렇게 요청해요.

   ```text
   https://www.ice-forensic.com 열고 photo.jpg 올려서 촬영 기기와 위치 알려줘
   ```

에이전트가 Chrome을 띄워 ICE를 열고, 파일을 올린 다음 ICE의 도구로 분석해요. 파일을 올리는 것도 에이전트가 해요.

::: tip
에이전트가 올릴 파일은 Claude Code를 실행한 폴더 안에 있어야 해요.
:::

요청 예시를 몇 개 더 적어 둘게요.

```text
sample.exe 열어서 PE 정보 보고 의심스러운 점 정리해 줘
disk.E01 열어서 지워진 파일 목록 보여 주고, 그중 JPG가 있으면 열어서 EXIF 확인해 줘
이 PNG에 AI 프롬프트가 남아 있는지 봐 줘
```

PE 분석 결과를 쓰려면 ICE [설정](./settings)에서 **PE 분석 (EXE/DLL)**을 먼저 켜 둬야 해요. 에이전트가 연 Chrome은 평소 쓰는 Chrome과 설정이 따로일 수 있으니, 그 창에서 켜 주세요.

## ICE가 등록하는 도구

| 도구 | 하는 일 |
| --- | --- |
| `ice_list_files` | 열린 파일 목록, 크기, 내용으로 알아본 실제 형식, 어떤 분석 결과가 있는지 |
| `ice_read_hex` | 헥스 보기. 한 번에 4096바이트까지 |
| `ice_search` | 파일 전체에서 텍스트(UTF-8, UTF-16, CP949 등)·헥스(와일드카드 `?`) 검색. 1,000개까지 |
| `ice_get_metadata` | EXIF 태그와 GPS, PNG 텍스트 청크, PE 요약, 디스크 이미지의 파티션과 E01 취득 정보 |
| `ice_get_pe` | PE 헤더, 섹션, 임포트, 서명 등 세부 구조 |
| `ice_strings` | ASCII, UTF-16LE 문자열과 그 위치 추출. 한 번에 16MB 범위까지 |
| `ice_hash` | 파일 전체의 MD5, SHA-1, SHA-256, SHA-512 |
| `ice_show_offset` | ICE 화면의 헥스 뷰어를 그 위치로 옮기고 범위를 표시 |
| `ice_disk_add` | 열린 디스크 이미지(dd, E01)를 탐색기에 추가 |
| `ice_disk_list` | 이미지·파티션 목록, 폴더 내용 (지워진 파일 포함). 한 번에 2,000개까지 |
| `ice_disk_search` | 이미지 전체에서 이름으로 찾기, 확장자와 내용이 다른 파일, 모든 파일 시각의 타임라인. 한 번에 500줄까지 |
| `ice_disk_artifacts` | 이미지 전체의 휴지통 기록, 바로가기(.lnk), 실행 기록(Prefetch), 점프 목록, 레지스트리 요약. 한 번에 500줄까지 |
| `ice_disk_open` | 이미지 안의 파일을 새 탭으로 열기. 그다음 다른 도구로 분석 |

`ice_show_offset`, `ice_disk_add`, `ice_disk_open`은 ICE 화면만 바꿔요(표시 위치 이동, 탐색기 추가, 탭 열기). 나머지는 모두 읽기만 해요. 어떤 도구도 파일을 바꾸지 않아요.

`ice_show_offset`으로 에이전트가 "여기를 보세요" 하고 헥스 뷰어를 그 위치로 옮겨 줄 수 있어요. 그래서 에이전트의 설명을 화면에서 바로 확인할 수 있어요.

## 에이전트에 전달되는 데이터

- 분석은 여전히 내 브라우저 안에서 돌아요. 원본 파일 전체를 에이전트에 자동으로 보내지 않아요.
- 에이전트가 도구로 요청한 결과만 에이전트에 전달돼요. 헥스 데이터, 메타데이터, 추출한 문자열, 해시, 열린 파일 이름, 디스크 이미지 안의 파일·폴더 목록(이름, 경로, 크기, 시각), E01 취득 정보(사건 번호, 조사관 등)가 여기 들어가요.
- 전달된 결과는 에이전트를 거쳐 그 AI 서비스 제공자(Claude Code라면 Anthropic)에도 가요. 그 뒤로는 그 서비스의 개인정보 처리방침을 따라요.
- 에이전트를 연결하지 않으면 이 도구들은 아무것도 하지 않아요.

민감한 사건 자료라면 AI 서비스로 보내도 되는지 먼저 확인하세요. 자세한 건 [개인정보·보안](../privacy)과 [개인정보 처리방침](https://www.ice-forensic.com/ko/privacy)을 보세요.

## 관련 문서

- [검색](./search)
- [디스크 이미지 탐색기](./disk)
- [설정](./settings)
