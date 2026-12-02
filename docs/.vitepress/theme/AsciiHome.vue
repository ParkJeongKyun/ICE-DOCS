<script setup lang="ts">
/**
 * 첫 화면: ICE 개발자 소개 페이지처럼 반 블록 문자 (▀▄█)로 그린 아스키 로고 + 실제로 입력되는 터미널 (HomeTerminal)
 * - 블록 문자는 기기마다 대체 글꼴로 그려져 폭이 어긋나므로 글자 대신 SVG 사각형으로 그림 (ICE와 같은 방식)
 * - 아이콘은 ICE 로고 그대로, 오른쪽은 'DOCS' (Arial을 같은 굵기로 변환), 그 위에 우리 집 강아지 (PixelDog)
 * - ICE처럼: 들어오면 한 번 얼었다 녹고, 마우스를 올리면 도트로 얼어붙어 고드름에서 물방울, 누르면 와르르 부서짐 (iceFreeze)
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData } from 'vitepress';
import PixelDog from './PixelDog.vue';
import HomeTerminal from './HomeTerminal.vue';
import { attachIceFreeze, type IceCell } from './iceFreeze';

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

/** 아스키 아트의 채워진 반 칸 → 얼음 효과의 칸 (dx, dy: 칸 단위 위치) */
const asciiCells = (
  text: string,
  type: IceCell['type'],
  dx = 0,
  dy = 0
): IceCell[] =>
  text
    .split('\n')
    .flatMap((line, row) =>
      [...line].flatMap((ch, col) =>
        ([0, 1] as const)
          .filter((half) => HALVES[ch]?.[half])
          .map((half) => ({ x: col + dx, y: row * 2 + half + dy, type }))
      )
    );

const ICON_LINES = 16;
const ICON_COLS = 27;
const GAP = 3;
const WM_LINES = 12;
const WM_COLS = Math.max(...WORDMARK.split('\n').map((l) => l.length));
const WM_X = (ICON_COLS + GAP) * CW;
const WM_Y = ((ICON_LINES - WM_LINES) / 2) * CH;
const VIEW_W = WM_X + WM_COLS * CW;
const VIEW_H = ICON_LINES * CH;
// 강아지 (꼬리 한 칸 포함 17칸 × 9줄): 오른쪽 끝을 로고 끝에, 발이 'S' 윗면에 닿게
const DOG_COLS = 17;
const DOG_ROWS = 9;
const DOG_X = VIEW_W - DOG_COLS * CW;
const DOG_Y = WM_Y + PH - DOG_ROWS * PH;

const STAR = starArt(ICON);
const icon = asciiPath(ICON);
const star = asciiPath(STAR);
const word = asciiPath(WORDMARK);
// 얼어붙는 칸: 아이콘 바탕, 별, 글자 (강아지는 제외)
const CELLS = [
  ...asciiCells(ICON, 1),
  ...asciiCells(STAR, 2),
  ...asciiCells(WORDMARK, 3, WM_X / CW, WM_Y / PH),
];

const { lang } = useData();
const ko = computed(() => lang.value.startsWith('ko'));
const intro = computed(() =>
  ko.value
    ? '균이 만든 것들의 가이드와 메모를 모아 둔 곳이에요.'
    : 'Guides for the things Kyun makes, all in one place.'
);

const frost = ref<HTMLCanvasElement | null>(null);
let detach = () => {};
onMounted(() => {
  if (!frost.value) return;
  detach = attachIceFreeze(frost.value, {
    host: (c) => c.parentElement,
    layout(c) {
      const svg = c.parentElement?.querySelector('svg');
      if (!svg) return null;
      const boxRect = c.parentElement!.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      // SVG 좌표 → 화면 px, 고드름과 물방울이 그려질 여유
      const k = svgRect.width / VIEW_W;
      const uy = PH * k;
      const pad = 10 * uy;
      return {
        left: svgRect.left - boxRect.left - pad,
        top: svgRect.top - boxRect.top - pad,
        width: svgRect.width + pad * 2,
        height: svgRect.height + pad * 2,
        cells: CELLS,
        ux: CW * k,
        uy,
        ox: pad,
        // viewBox가 강아지 자리만큼 위 (DOG_Y)에서 시작
        oy: pad - DOG_Y * k,
      };
    },
    // 강아지를 누를 때는 얼음을 부수지 않음
    ignorePress: (t) => !!t.closest('.dog'),
    intro: true,
  });
});
onBeforeUnmount(() => detach());
</script>

<template>
  <div class="ascii-home">
    <!-- 제목은 그림 (로고)으로 보이므로 화면에는 숨기고 검색엔진·화면 읽기용으로만 -->
    <h1 class="visually-hidden">ICE Docs</h1>
    <div class="logo-box">
      <svg
        class="logo"
        :viewBox="`0 ${DOG_Y} ${VIEW_W} ${VIEW_H - DOG_Y}`"
        role="img"
        aria-label="ICE DOCS"
      >
        <path class="icon" :d="icon" />
        <path class="star" :d="star" />
        <path
          class="word"
          :d="word"
          :transform="`translate(${WM_X} ${WM_Y})`"
        />
        <PixelDog :x="DOG_X" :y="DOG_Y" :cw="CW" :ph="PH" />
      </svg>
      <canvas ref="frost" class="frost" aria-hidden="true" />
    </div>

    <p class="intro">{{ intro }}</p>

    <HomeTerminal />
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
/* 로고와 얼음 효과 캔버스를 겹치는 상자 (탭·길게 누르기 표시 끔) */
.logo-box {
  position: relative;
  width: min(640px, 100%);
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  cursor: pointer;
}
.frost {
  position: absolute;
  pointer-events: none;
  z-index: 1;
}
.logo {
  display: block;
  width: 100%;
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
.intro {
  margin: 28px 0 24px;
  color: var(--vp-c-text-2);
  font-size: 15px;
  font-family: var(--vp-font-family-base);
}
@media (max-width: 640px) {
  .ascii-home {
    padding-top: 32px;
  }
}
</style>
