import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';
import { gaHeadScript } from './theme/analytics';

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

/**
 * 왼쪽 목차 하나로 전체를 (개인 위키처럼): 시작 · 프로젝트 (개요 → 가이드 → 참고) · 도구 · 메모
 * 프로젝트 묶음은 접을 수 있고, 지금 보는 문서가 든 묶음만 펼침
 */
const koSidebar = () => [
  { text: '처음으로', link: '/ko/' },
  {
    text: 'ICE',
    collapsed: false,
    items: [
      { text: '개요', link: '/ko/ice/' },
      { text: '시작하기', link: '/ko/ice/start' },
      {
        text: '사용법',
        link: '/ko/ice/guide',
        collapsed: true,
        items: [
          { text: '화면 구성', link: '/ko/ice/guide/screen' },
          { text: '헥스·텍스트 뷰어', link: '/ko/ice/guide/hex' },
          { text: '검색', link: '/ko/ice/guide/search' },
          { text: '데이터 검사', link: '/ko/ice/guide/inspector' },
          { text: '디스크 이미지', link: '/ko/ice/guide/disk' },
          { text: 'ZIP', link: '/ko/ice/guide/zip' },
          { text: '이미지 전체 검색', link: '/ko/ice/guide/disk-search' },
          { text: '삭제된 파일', link: '/ko/ice/guide/deleted' },
          { text: '이미지 분석', link: '/ko/ice/guide/image' },
          { text: 'PNG 텍스트 청크', link: '/ko/ice/guide/png' },
          { text: '실행 파일 (PE)', link: '/ko/ice/guide/pe' },
          { text: 'YARA 규칙', link: '/ko/ice/guide/yara' },
          { text: '해시·변환·도구', link: '/ko/ice/guide/tools' },
          { text: '메모·북마크와 보고서', link: '/ko/ice/guide/bookmarks' },
          { text: '엔진과 신뢰도', link: '/ko/ice/guide/accuracy' },
          { text: '설정', link: '/ko/ice/guide/settings' },
          { text: '모바일', link: '/ko/ice/guide/mobile' },
          { text: 'AI 에이전트 연결', link: '/ko/ice/guide/ai' },
        ],
      },
      { text: '자주 묻는 질문', link: '/ko/ice/faq' },
      { text: '개인정보·보안', link: '/ko/ice/privacy' },
      { text: '이전 릴리즈 노트', link: '/ko/ice/release' },
    ],
  },
  {
    text: 'ICE BOARD',
    collapsed: false,
    items: [
      { text: '개요', link: '/ko/board' },
      { text: '시작하기', link: '/ko/board/start' },
      { text: '온라인 대전', link: '/ko/board/online' },
      { text: '게임 규칙', link: '/ko/board/rules' },
      {
        text: '야구',
        link: '/ko/board/baseball',
        collapsed: true,
        items: [
          { text: '투구 원리', link: '/ko/board/pitching' },
          { text: '타격 원리', link: '/ko/board/batting' },
        ],
      },
      { text: '자주 묻는 질문', link: '/ko/board/faq' },
    ],
  },
  {
    text: '클립보드 매니저',
    collapsed: false,
    items: [
      { text: '개요', link: '/ko/clipboard/' },
      { text: '설치·삭제', link: '/ko/clipboard/install' },
      { text: '쓰는 법', link: '/ko/clipboard/usage' },
      { text: '개인정보·보안', link: '/ko/clipboard/privacy' },
      { text: '자주 묻는 질문', link: '/ko/clipboard/faq' },
    ],
  },
  {
    text: '링크노트',
    collapsed: false,
    items: [
      { text: '열기', link: '/ko/linknote' },
      { text: '쓰는 법', link: '/ko/linknote/guide' },
    ],
  },
  {
    text: '메모',
    collapsed: false,
    items: [{ text: '메모 목록', link: '/ko/notes/' }, ...notes()],
  },
];
const enSidebar = [
  { text: 'Start', items: [{ text: 'Home', link: '/en/' }] },
  {
    text: 'ICE',
    collapsed: false,
    items: [
      { text: 'Overview', link: '/en/ice/' },
      { text: 'Guide', link: '/en/ice/guide' },
      { text: 'Earlier release notes', link: '/en/ice/release' },
    ],
  },
  {
    text: 'ICE BOARD',
    collapsed: false,
    items: [
      { text: 'Overview', link: '/en/board' },
      { text: 'Game rules', link: '/en/board/rules' },
    ],
  },
  {
    text: 'Clipboard Manager',
    collapsed: false,
    items: [{ text: 'Overview', link: '/en/clipboard/' }],
  },
  { text: 'Tools', items: [{ text: 'LinkNote', link: '/en/linknote' }] },
];

const GITHUB = 'https://github.com/ParkJeongKyun';
const SITE = 'https://docs.ice-forensic.com';
// 하단 저작권 표시: ICE · ICE BOARD와 같은 꼴, 처음 공개한 해 (2026)부터 빌드한 해까지 (같으면 한 해만)
const YEAR = new Date().getFullYear();
const COPYRIGHT = `© ${YEAR > 2026 ? `2026-${YEAR}` : 2026} Park Jeong Kyun`;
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
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    // 방문 통계 (배포 주소에서만): theme/analytics.ts
    ['script', {}, gaHeadScript],
  ],
  sitemap: {
    hostname: SITE,
    // 첫 주소 (/)는 언어별 주소로 넘기기만 하므로 뺌
    transformItems: (items) => items.filter((i) => i.url !== ''),
  },
  markdown: {
    anchor: { slugify },
    // ':)' 같은 글자를 그림 이모지로 바꾸지 않음 (문서에 이모지를 쓰지 않음)
    emoji: { shortcuts: {} },
  },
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
            text: '프로젝트',
            items: [
              { text: 'ICE', link: '/ko/ice/' },
              { text: 'ICE BOARD', link: '/ko/board' },
              { text: '클립보드 매니저', link: '/ko/clipboard/' },
            ],
          },
          { text: '링크노트', link: '/ko/linknote' },
          { text: '메모', link: '/ko/notes/' },
        ],
        sidebar: { '/ko/': koSidebar() },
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
          copyright: COPYRIGHT,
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
            text: 'Projects',
            items: [
              { text: 'ICE', link: '/en/ice/' },
              { text: 'ICE BOARD', link: '/en/board' },
              { text: 'Clipboard Manager', link: '/en/clipboard/' },
            ],
          },
          { text: 'LinkNote', link: '/en/linknote' },
        ],
        sidebar: { '/en/': enSidebar },
        outline: { level: [2, 3] },
        footer: {
          message:
            '<a href="https://www.ice-forensic.com/en/privacy">Privacy Policy</a>',
          copyright: COPYRIGHT,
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
