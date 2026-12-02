/**
 * 링크노트 주소 형식 (ICE 링크노트와 같음): 주소의 ?data= 에 메모 전체를 압축해 담음, 서버에 아무것도 남기지 않음
 * { c: 내용 (마크다운), lm: 마지막 수정 시각 (ISO) } → JSON → deflate (pako) → base64 → encodeURIComponent
 * 형식이 바뀌면 이미 공유된 링크가 열리지 않으므로 바꾸지 말 것 (tests/linknote.test.ts)
 */
import { deflate, inflate } from 'pako';
import { fromByteArray, toByteArray } from 'base64-js';

export type Note = { content: string; lastModified: string };

/** 메모 → ?data= 값 */
export function encodeNote(
  content: string,
  now = new Date()
): { data: string; lastModified: string } {
  const lastModified = now.toISOString();
  const json = JSON.stringify({ c: content, lm: lastModified });
  return {
    data: encodeURIComponent(
      fromByteArray(deflate(new TextEncoder().encode(json)))
    ),
    lastModified,
  };
}

/** ?data= 값 → 메모 (깨진 값이면 예외) */
export function decodeNote(data: string): Note {
  const bytes = toByteArray(decodeURIComponent(data));
  const parsed = JSON.parse(new TextDecoder().decode(inflate(bytes))) as {
    c?: string;
    lm?: string;
  };
  return { content: parsed.c ?? '', lastModified: parsed.lm ?? '' };
}
