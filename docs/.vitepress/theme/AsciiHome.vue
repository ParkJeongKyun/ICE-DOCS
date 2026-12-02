<script setup lang="ts">
/**
 * 첫 화면: ICE 개발자 소개 페이지의 로고처럼 반 블록 문자 (▀▄█)로 그린 아스키 아트 + 터미널처럼 문서 목록 (ls)
 * - 블록 문자는 기기마다 대체 글꼴로 그려져 폭이 어긋나므로 글자 대신 SVG 사각형으로 그림 (ICE와 같은 방식)
 * - 아이콘은 ICE 로고 그대로, 오른쪽은 'DOCS' (Arial을 같은 굵기로 변환), 그 위에 우리 집 강아지
 */
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

const ICON = `  ▄█████████████████████▄
 █████████████████████████
████████████▀▀▀████████████
████████████   ████████████
██████▀  ▀██   ██▀  ▀██████
███████▄   ▀   ▀   ▄███████
█████████         █████████
████▀                 ▀████
████▄                 ▄████
█████████         █████████
███████▀   ▄   ▄   ▀███████
██████▄  ▄██   ██▄  ▄██████
████████████   ████████████
████████████▄▄▄████████████
 █████████████████████████
  ▀█████████████████████▀`;
const WORDMARK = `██████████▄▄       ▄▄███████▄        ▄████████▄      ▄████████▄
███▀▀▀▀▀▀████     ▄███▀▀▀▀▀███▄     ▄███▀▀▀▀████    ███▀▀▀▀▀███▄
███       ▀███   ▄███       ███▄   ▄██▀      ▀███   ██▀      ███
███        ███   ███         ███   ███        ▀▀▀   ███      ▀▀▀
███         ██▄ ▄███         ███▄ ████              ████▄▄
███         ███ ███           ███ ███                ▀███████▄
███         ███ ███           ███ ███▄                  ▀▀█████▄
███        ▄██▀ ███▄         ███▀ ▀███         ▄            ▀███
███        ███   ███         ███   ███        ███▀ ███        ███
███       ███▀   ▀███       ███▀   ▀███      ▄███  ███▄      ▄██▀
███▄▄▄▄█████▀     ▀████▄▄▄████▀     ▀███▄▄▄▄████    ████▄▄▄▄███▀
██████████▀▀        ▀███████▀        ▀▀███████▀      ▀████████▀`;
const DOG = [
  '..o..o..........',
  '..oo.oo.........',
  '..owoooo........',
  '.wwkoooo........',
  'wwwwwoowwoooowwo',
  'kwwwwwwwwwoowwww',
  '.wwwwwwwwwwwwwww',
  '...wwwwwwwwwwwww',
  '...ww.ww...ww.ww',
];

// 한 글자 칸 (고정폭 글꼴처럼 폭:높이 = 0.6:1), 반 블록 한 칸은 높이의 절반
const CW = 60;
const CH = 100;
const PH = CH / 2;
// 줄 경계에 가는 틈이 생기지 않게 조금 겹쳐 그림
const OVER = 2;
const HALVES: Record<string, [boolean, boolean]> = {
  '█': [true, true],
  '▀': [true, false],
  '▄': [false, true],
};

/** 아스키 아트 → SVG path (같은 줄에서 이어지는 칸은 사각형 하나로) */
function asciiPath(text: string) {
  let d = '';
  text.split('\n').forEach((line, row) => {
    ([0, 1] as const).forEach((half) => {
      const y = row * CH + half * PH;
      let start = -1;
      for (let col = 0; col <= line.length; col++) {
        const on = HALVES[line[col]]?.[half] ?? false;
        if (on && start < 0) start = col;
        if (!on && start >= 0) {
          const w = (col - start) * CW;
          d += `M${start * CW} ${y}h${w}v${PH + OVER}h${-w}z`;
          start = -1;
        }
      }
    });
  });
  return d;
}

/** 아이콘 둥근 사각형 안쪽 빈칸 (별) → 반 블록 문자 */
function starArt(icon: string) {
  return icon
    .split('\n')
    .map((line) => {
      const chars = [...line];
      const [top, bottom] = ([0, 1] as const).map((half) => {
        const on = chars.map((ch) => HALVES[ch]?.[half] ?? false);
        const a = on.indexOf(true);
        const b = on.lastIndexOf(true);
        return (col: number) => col > a && col < b && !on[col];
      });
      return chars
        .map((_, col) => {
          const t = top(col);
          const b = bottom(col);
          return t && b ? '█' : t ? '▀' : b ? '▄' : ' ';
        })
        .join('');
    })
    .join('\n');
}

/** 강아지 도트 ('o' 갈색 · 'w' 흰 털 · 'k' 눈·코) → 색마다 path (로고 반 칸과 같은 크기) */
function dogPath(ch: string) {
  let d = '';
  DOG.forEach((line, row) => {
    let start = -1;
    for (let col = 0; col <= line.length; col++) {
      const on = line[col] === ch;
      if (on && start < 0) start = col;
      if (!on && start >= 0) {
        const w = (col - start) * CW;
        d += `M${start * CW} ${row * PH}h${w}v${PH + OVER}h${-w}z`;
        start = -1;
      }
    }
  });
  return d;
}

const ICON_LINES = 16;
const ICON_COLS = 27;
const GAP = 3;
const WM_LINES = 12;
const WM_COLS = Math.max(...WORDMARK.split('\n').map((l) => l.length));
const WM_X = (ICON_COLS + GAP) * CW;
const WM_Y = ((ICON_LINES - WM_LINES) / 2) * CH;
const VIEW_W = WM_X + WM_COLS * CW;
const VIEW_H = ICON_LINES * CH;
// 강아지: 'S' 위 오른쪽 끝에 발이 닿게
const DOG_COLS = DOG[0].length;
const DOG_X = VIEW_W - DOG_COLS * CW;
const DOG_Y = WM_Y + PH - DOG.length * PH;

const icon = asciiPath(ICON);
const star = asciiPath(starArt(ICON));
const word = asciiPath(WORDMARK);
const dog = { o: dogPath('o'), w: dogPath('w'), k: dogPath('k') };

const { lang } = useData();
const ko = computed(() => lang.value.startsWith('ko'));

/** ls 결과: 이름 (폴더는 /), 설명, 주소 */
const items = computed(() =>
  ko.value
    ? [
        [
          'ice/',
          '설치 없이 브라우저에서 쓰는 헥스 뷰어·디지털 포렌식 도구',
          '/ko/ice/',
        ],
        [
          'board/',
          '친구와 1대1로 하는 도트 보드게임 (야구·체스·오목 …)',
          '/ko/board',
        ],
        [
          'clipboard/',
          '맥에서 윈도우 Win+V처럼 쓰는 클립보드 기록',
          '/ko/clipboard/',
        ],
        ['linknote', '메모를 주소에 담아 보내는 메모장', '/ko/linknote'],
        ['notes/', '만들면서 남기는 메모', '/ko/notes/'],
      ]
    : [
        [
          'ice/',
          'Hex viewer and digital forensics tool in your browser',
          '/en/ice/',
        ],
        ['board/', 'Pixel board games, one-on-one with a friend', '/en/board'],
        [
          'clipboard/',
          "Clipboard history for the Mac, like Windows' Win+V",
          '/en/clipboard/',
        ],
        [
          'linknote',
          'A notepad that keeps the note in its URL',
          '/en/linknote',
        ],
      ]
);
const intro = computed(() =>
  ko.value
    ? '균이 만든 것들의 가이드와 메모를 모아 둔 곳이에요.'
    : 'Guides for the things Kyun makes, all in one place.'
);
</script>

<template>
  <div class="ascii-home">
    <!-- 제목은 그림 (로고)으로 보이므로 화면에는 숨기고 검색엔진·화면 읽기용으로만 -->
    <h1 class="visually-hidden">ICE Docs</h1>
    <svg
      class="logo"
      :viewBox="`0 ${DOG_Y} ${VIEW_W} ${VIEW_H - DOG_Y}`"
      role="img"
      aria-label="ICE DOCS"
    >
      <path class="icon" :d="icon" />
      <path class="star" :d="star" />
      <path class="word" :d="word" :transform="`translate(${WM_X} ${WM_Y})`" />
      <g class="dog" :transform="`translate(${DOG_X} ${DOG_Y})`">
        <path class="o" :d="dog.o" />
        <path class="w" :d="dog.w" />
        <path class="k" :d="dog.k" />
      </g>
    </svg>

    <p class="intro">{{ intro }}</p>

    <div class="term" role="navigation" :aria-label="ko ? '문서 목록' : 'Docs'">
      <div class="bar"><i /><i /><i /><span>kyun@docs: ~</span></div>
      <div class="body">
        <p class="cmd"><span class="ps">$</span> ls</p>
        <a
          v-for="[name, desc, link] in items"
          :key="name"
          class="row"
          :href="withBase(link)"
        >
          <span class="name">{{ name }}</span>
          <span class="desc">{{ desc }}</span>
        </a>
        <p class="cmd"><span class="ps">$</span> <span class="cursor" /></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.ascii-home {
  max-width: 880px;
  margin: 0 auto;
  padding: 56px 24px 80px;
}
.logo {
  display: block;
  width: min(640px, 100%);
  height: auto;
  overflow: visible;
}
.logo path {
  shape-rendering: crispEdges;
}
.icon {
  fill: #00b0f0;
}
.star {
  fill: #ffffff;
}
.word {
  fill: var(--vp-c-text-1);
}
.dog .o {
  fill: #5c3b2a;
}
.dog .w {
  fill: #fffaf3;
}
.dog .k {
  fill: #0d0907;
}
html:not(.dark) .dog .w {
  fill: #eadfd2;
}
.intro {
  margin: 28px 0 24px;
  color: var(--vp-c-text-2);
  font-size: 15px;
}
.term {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  background: var(--vp-c-bg-alt);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
}
.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}
.bar span {
  margin-left: 6px;
}
.body {
  padding: 14px 16px 16px;
  line-height: 1.9;
}
.cmd {
  margin: 0;
  color: var(--vp-c-text-1);
}
.ps {
  color: var(--vp-c-brand-1);
}
.row {
  display: grid;
  grid-template-columns: 12ch 1fr;
  gap: 12px;
  padding: 0 6px;
  margin: 0 -6px;
  border-radius: 4px;
  text-decoration: none;
  color: var(--vp-c-text-2);
}
.row:hover {
  background: var(--vp-c-default-soft);
}
.row .name {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
/* 설명은 본문 글꼴 (고정폭 글꼴의 한글은 자간이 벌어져 보임) */
.row .desc,
.intro {
  font-family: var(--vp-font-family-base);
}
.row:hover .name {
  text-decoration: underline;
}
.cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.1em;
  vertical-align: -0.2em;
  background: var(--vp-c-brand-1);
  animation: blink 1.1s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cursor {
    animation: none;
  }
}
@media (max-width: 640px) {
  .ascii-home {
    padding-top: 32px;
  }
  .row {
    grid-template-columns: 1fr;
    gap: 0;
    padding-bottom: 6px;
  }
  .term {
    font-size: 13px;
  }
}
</style>
