import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

/**
 * ICE 문서 사이트 (docs.ice-forensic.com)
 * - 언어가 항상 주소 앞에 (ICE와 같음): 한국어 /ko/, 영어 /en/, 첫 주소 (/)는 브라우저 언어로 넘김 (index.md)
 * - 사용법·이전 릴리즈 노트는 GitHub 위키에서 옮겨 옴, 메모 (notes/)는 한국어만
 */

// 제목 → 주소 조각을 GitHub와 같게 ('1. 파일 열기' → '1-파일-열기'): 위키에서 옮긴 목차 링크가 그대로 맞도록
const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

// 메모 사이드바: docs/ko/notes/*.md를 파일 이름 순으로, 제목은 첫 '# ' 줄 (없으면 파일 이름)
const NOTES = new URL('../ko/notes/', import.meta.url);
const notes = () =>
  readdirSync(NOTES)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .sort()
    .map((f) => {
      const title = /^# (.+)$/m.exec(readFileSync(new URL(f, NOTES), 'utf8'));
      return {
        text: title?.[1] ?? f.slice(0, -3),
        link: `/ko/notes/${f.slice(0, -3)}`,
      };
    });

const GITHUB = 'https://github.com/ParkJeongKyun';

export default defineConfig({
  title: 'ICE Docs',
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', href: '/favicon.ico' }]],
  sitemap: {
    hostname: 'https://docs.ice-forensic.com',
    // 첫 주소 (/)는 언어별 주소로 넘기기만 하므로 뺌
    transformItems: (items) => items.filter((i) => i.url !== ''),
  },
  markdown: { anchor: { slugify } },

  locales: {
    ko: {
      label: '한국어',
      link: '/ko/',
      lang: 'ko-KR',
      description: 'ICE 사용법, 릴리즈 노트, ICE BOARD, 메모',
      themeConfig: {
        nav: [
          { text: '사용법', link: '/ko/guide' },
          { text: '릴리즈 노트', link: '/ko/release' },
          { text: 'ICE BOARD', link: '/ko/board' },
          { text: '메모', link: '/ko/notes/' },
          { text: 'ICE', link: 'https://www.ice-forensic.com/ko' },
        ],
        sidebar: {
          '/ko/notes/': [{ text: '메모', link: '/ko/notes/', items: notes() }],
          '/ko/board': [
            {
              text: 'ICE BOARD',
              link: '/ko/board',
              items: [
                { text: '야구 투구', link: '/ko/board/pitching' },
                { text: '야구 타격', link: '/ko/board/batting' },
              ],
            },
          ],
        },
        outline: { level: [2, 3], label: '목차' },
        docFooter: { prev: '이전', next: '다음' },
        lastUpdated: { text: '마지막 수정' },
        darkModeSwitchLabel: '어둡게',
        sidebarMenuLabel: '메뉴',
        returnToTopLabel: '맨 위로',
        langMenuLabel: '언어',
        footer: {
          message:
            '<a href="https://www.ice-forensic.com/ko/privacy">개인정보 처리방침</a>',
          copyright: 'ⓒ 2022-2026 Park Jeong-Kyun',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      description: 'ICE usage guide, release notes and ICE BOARD',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/en/guide' },
          { text: 'Release Notes', link: '/en/release' },
          { text: 'ICE BOARD', link: '/en/board' },
          { text: 'ICE', link: 'https://www.ice-forensic.com/en' },
        ],
        outline: { level: [2, 3] },
        footer: {
          message:
            '<a href="https://www.ice-forensic.com/en/privacy">Privacy Policy</a>',
          copyright: 'ⓒ 2022-2026 Park Jeong-Kyun',
        },
      },
    },
  },

  themeConfig: {
    logo: '/favicon.ico',
    socialLinks: [{ icon: 'github', link: `${GITHUB}/ICE` }],
    search: {
      provider: 'local',
      options: {
        locales: {
          ko: {
            translations: {
              button: { buttonText: '검색', buttonAriaLabel: '검색' },
              modal: {
                noResultsText: '결과 없음',
                resetButtonTitle: '지우기',
                footer: {
                  selectText: '선택',
                  navigateText: '이동',
                  closeText: '닫기',
                },
              },
            },
          },
        },
      },
    },
  },
});
