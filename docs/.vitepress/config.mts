import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

/**
 * ICE 문서 사이트 (docs.ice-forensic.com)
 * - 언어가 항상 주소 앞에 (ICE와 같음): 한국어 /ko/, 영어 /en/, 첫 주소 (/)는 브라우저 언어로 넘김 (index.md)
 * - 개인 문서 모음: 프로젝트마다 가이드를 따로 (ice/ · board/ · clipboard/), 메모 (notes/)는 한국어만
 * - ICE 사용법·이전 릴리즈 노트는 GitHub 위키에서 옮겨 옴, 디자인 (색·글꼴)은 ICE와 같게 (theme/ice.css)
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
const SITE = 'https://docs.ice-forensic.com';
const DOCS = new URL('../', import.meta.url);

/** 문서 파일 → 주소 ('ko/guide.md' → '/ko/guide', 'ko/index.md' → '/ko/') */
const urlOf = (file: string) =>
  '/' + file.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');

/**
 * 검색엔진·링크 미리 보기용 머리 태그 (페이지마다): 대표 주소 (canonical), 다른 언어 주소 (hreflang, 그 언어 문서가 있을 때만),
 * og 태그 (제목·설명·주소·언어). ICE와 같이 기본 언어 (x-default)는 영어
 */
const seoHead = (file: string, title: string, description: string) => {
  const m = /^(ko|en)\/(.*)$/.exec(file);
  if (!m) return [];
  const [, lang, rest] = m;
  const url = SITE + urlOf(file);
  const head: [string, Record<string, string>][] = [
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'ICE Docs' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: url }],
    [
      'meta',
      { property: 'og:locale', content: lang === 'ko' ? 'ko_KR' : 'en_US' },
    ],
    [
      'meta',
      {
        property: 'og:image',
        content: 'https://www.ice-forensic.com/pullLogo.png',
      },
    ],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ];
  const both = ['ko', 'en'].filter((l) =>
    existsSync(new URL(`${l}/${rest}`, DOCS))
  );
  if (both.length === 2) {
    for (const l of both)
      head.push([
        'link',
        { rel: 'alternate', hreflang: l, href: SITE + urlOf(`${l}/${rest}`) },
      ]);
    head.push([
      'link',
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: SITE + urlOf(`en/${rest}`),
      },
    ]);
  }
  return head;
};

export default defineConfig({
  title: 'ICE Docs',
  description: "Kyun's docs: guides for ICE, ICE BOARD and Clipboard Manager",
  // ICE처럼 처음엔 어두운 화면 (바꾸면 이 브라우저에 기억)
  appearance: 'dark',
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', href: '/favicon.ico' }]],
  sitemap: {
    hostname: SITE,
    // 첫 주소 (/)는 언어별 주소로 넘기기만 하므로 뺌
    transformItems: (items) => items.filter((i) => i.url !== ''),
  },
  markdown: { anchor: { slugify } },
  transformHead: ({ pageData, title, description }) =>
    seoHead(
      pageData.relativePath,
      title,
      pageData.frontmatter.description ?? description
    ),

  locales: {
    ko: {
      label: '한국어',
      link: '/ko/',
      lang: 'ko-KR',
      description:
        '균의 문서 모음: ICE·ICE BOARD·클립보드 매니저 가이드와 메모',
      themeConfig: {
        nav: [
          {
            text: 'ICE',
            items: [
              { text: '사용법', link: '/ko/ice/guide' },
              { text: '릴리즈 노트', link: '/ko/ice/release' },
              { text: 'ICE 열기', link: 'https://www.ice-forensic.com/ko' },
            ],
          },
          {
            text: 'ICE BOARD',
            items: [
              { text: '소개', link: '/ko/board' },
              { text: '야구 투구', link: '/ko/board/pitching' },
              { text: '야구 타격', link: '/ko/board/batting' },
              {
                text: 'ICE BOARD 열기',
                link: 'https://board.ice-forensic.com/',
              },
            ],
          },
          { text: '클립보드 매니저', link: '/ko/clipboard/' },
          { text: '메모', link: '/ko/notes/' },
        ],
        sidebar: {
          '/ko/ice/': [
            {
              text: 'ICE',
              items: [
                { text: '사용법', link: '/ko/ice/guide' },
                { text: '릴리즈 노트', link: '/ko/ice/release' },
              ],
            },
          ],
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
          '/ko/notes/': [{ text: '메모', link: '/ko/notes/', items: notes() }],
        },
        outline: { level: [2, 3], label: '목차' },
        docFooter: { prev: '이전', next: '다음' },
        lastUpdated: { text: '마지막 수정' },
        darkModeSwitchLabel: '어둡게',
        lightModeSwitchTitle: '밝게',
        darkModeSwitchTitle: '어둡게',
        sidebarMenuLabel: '메뉴',
        returnToTopLabel: '맨 위로',
        langMenuLabel: '언어',
        notFound: {
          title: '페이지를 찾을 수 없어요',
          quote: '주소가 바뀌었거나 없는 문서예요.',
          linkText: '처음으로',
          linkLabel: '처음으로',
        },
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
      description:
        "Kyun's docs: guides for ICE, ICE BOARD and Clipboard Manager",
      themeConfig: {
        nav: [
          {
            text: 'ICE',
            items: [
              { text: 'Guide', link: '/en/ice/guide' },
              { text: 'Release Notes', link: '/en/ice/release' },
              { text: 'Open ICE', link: 'https://www.ice-forensic.com/en' },
            ],
          },
          {
            text: 'ICE BOARD',
            items: [
              { text: 'About', link: '/en/board' },
              {
                text: 'Open ICE BOARD',
                link: 'https://board.ice-forensic.com/',
              },
            ],
          },
          { text: 'Clipboard Manager', link: '/en/clipboard/' },
        ],
        sidebar: {
          '/en/ice/': [
            {
              text: 'ICE',
              items: [
                { text: 'Guide', link: '/en/ice/guide' },
                { text: 'Release Notes', link: '/en/ice/release' },
              ],
            },
          ],
        },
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
    logo: '/logo.png',
    socialLinks: [{ icon: 'github', link: GITHUB }],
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
