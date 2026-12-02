import { describe, expect, it } from 'vitest';
import {
  decodeNote,
  encodeNote,
} from '../docs/.vitepress/theme/linknote/codec';

/**
 * 링크노트는 내용 전체를 주소 (?data=)에 압축해 공유함
 * 형식이 바뀌면 이미 공유된 링크가 열리지 않으므로 고정된 값으로 확인 (ICE 링크노트 때 만든 값)
 */
// 2026-03-17에 만든 링크의 data 값 (형식을 바꾸지 않는 한 수정하지 말 것)
const SHARED_DATA =
  'eJyrVkpWslKyKbB7M7XjdetUBU9nV4UP86f0KuTll6Ta6BfYKeko5eQClRgZGJnpGhjrGpqHGBhYgZGegYFBlFItABnlFHw%3D';

describe('링크노트 주소 형식', () => {
  it('예전에 공유된 링크도 그대로 열림', () => {
    expect(decodeNote(SHARED_DATA)).toEqual({
      content: '<p>안녕 ICE 🔍 note</p>',
      lastModified: '2026-03-17T00:00:00.000Z',
    });
  });

  it('압축한 값을 풀면 원래 내용 (한글, 이모지, 주소에 쓰이는 글자, 긴 글)', () => {
    const content = `# 메모\n\n${'포렌식 🔍 & "quote" ?=#%+/ \n'.repeat(200)}`;
    const { data, lastModified } = encodeNote(
      content,
      new Date('2026-12-02T00:00:00Z')
    );
    // 주소에 그대로 넣어도 깨지지 않는 글자만
    expect(data).toMatch(/^[A-Za-z0-9%._~-]+$/);
    const url = new URL(
      `https://docs.ice-forensic.com/ko/linknote?data=${data}`
    );
    expect(decodeNote(url.searchParams.get('data')!)).toEqual({
      content,
      lastModified,
    });
  });

  it('깨진 값은 예외', () => {
    expect(() => decodeNote('not-a-valid-link')).toThrow();
  });
});
