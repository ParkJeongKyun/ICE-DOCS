<script setup lang="ts">
/**
 * 로고 위 픽셀 강아지 (ICE 개발자 소개 페이지의 강아지와 같음: ICE-frontend AsciiArt.tsx)
 * - 가끔 눈을 깜빡이고 꼬리를 흔듦, 마우스를 올리면 눈을 감고 혀를 내밀며 꼬리를 빠르게 흔듦
 * - 누르면 폴짝 뛰며 하트, 비밀이 있는 듯하게 가끔 머리 위에 '?', 연달아 누를수록 '!' → '!!'
 * - 빠르게 다섯 번 누르면 숨은 게임 ICE BOARD로
 * 'o' 짙은 갈색 털, 'w' 흰 털, 'k' 눈·코, 't' 혀, '.' 빈칸 (한 칸 = 로고의 반 블록 한 칸)
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ x: number; y: number; cw: number; ph: number }>();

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
// 줄 번호별로 바꿔 끼우는 부분: 눈 감은 얼굴, 혀 내민 입, 흰 꼬리 (오른쪽 한 칸: 든 모양·내린 모양)
const EYES_CLOSED: Record<number, string> = { 3: '.wkkoooo........' };
const TONGUE: Record<number, string> = {
  6: '.ttwwwwwwwwwwwww',
  7: '..twwwwwwwwwwwww',
};
const TAILS: Record<number, string>[] = [
  { 3: 'w', 4: 'w' },
  { 4: 'w', 5: 'w' },
];
const HEART = ['##.##', '#####', '.###.', '..#..'];
const HINT_GLYPHS = {
  '?': ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '!!': ['.#.#.', '.#.#.', '.#.#.', '.#.#.', '.#.#.', '.....', '.#.#.'],
};
type Hint = keyof typeof HINT_GLYPHS;
const COLORS = ['o', 'w', 'k', 't'];
// 숨은 게임: 이 시간 안에 이만큼 누르면
const SECRET_CLICKS = 5;
const SECRET_WINDOW = 2500;
const SECRET_URL = 'https://board.ice-forensic.com/';
// 말풍선 글자는 강아지 픽셀의 0.6배, 머리 (4번째 칸) 위에
const HINT_SCALE = 0.6;

/** 픽셀 문자열에서 ch 칸을 같은 줄끼리 이어 하나의 path로 */
const pixelPath = (rows: string[], ch: string) => {
  let d = '';
  rows.forEach((line, row) => {
    let start = -1;
    for (let col = 0; col <= line.length; col++) {
      const on = line[col] === ch;
      if (on && start < 0) start = col;
      if (!on && start >= 0) {
        const w = (col - start) * props.cw;
        d += `M${start * props.cw} ${row * props.ph}h${w}v${props.ph + 2}h${-w}z`;
        start = -1;
      }
    }
  });
  return d;
};

const blink = ref(false);
const tail = ref(0);
const hovered = ref(false);
const jumps = ref(0);
const hearts = ref<number[]>([]);
const peek = ref(false);
const streak = ref(0);
let heartId = 0;
let clicks: number[] = [];
const timers = new Set<ReturnType<typeof setTimeout>>();
const later = (fn: () => void, ms: number) => {
  const t = setTimeout(() => {
    timers.delete(t);
    fn();
  }, ms);
  timers.add(t);
  return t;
};
let tailTimer: ReturnType<typeof setInterval> | undefined;
let streakTimer: ReturnType<typeof setTimeout> | undefined;

const rows = computed(() =>
  DOG.map((line, y) => {
    const row =
      (hovered.value && TONGUE[y]) ||
      ((blink.value || hovered.value) && EYES_CLOSED[y]) ||
      line;
    return row + (TAILS[tail.value][y] ?? '.');
  })
);
const paths = computed(() =>
  COLORS.map((ch) => [ch, pixelPath(rows.value, ch)])
);
const hint = computed<Hint | null>(() =>
  streak.value >= 4
    ? '!!'
    : streak.value >= 2
      ? '!'
      : peek.value || hovered.value
        ? '?'
        : null
);
const hintPath = computed(() =>
  hint.value ? pixelPath(HINT_GLYPHS[hint.value], '#') : ''
);
const heartPath = computed(() => pixelPath(HEART, '#'));
const hintX = computed(() => (4 - (5 * HINT_SCALE) / 2) * props.cw);
const hintY = computed(() => -(7 * HINT_SCALE + 1) * props.ph);

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const setTail = () => {
  clearInterval(tailTimer);
  if (reduced()) return;
  tailTimer = setInterval(
    () => (tail.value = 1 - tail.value),
    hovered.value ? 180 : 1200
  );
};
const scheduleBlink = () =>
  later(
    () => {
      if (!hovered.value) {
        blink.value = true;
        later(() => (blink.value = false), 160);
      }
      scheduleBlink();
    },
    3000 + Math.random() * 3000
  );
const showPeek = (wait: number) =>
  later(() => {
    peek.value = true;
    later(() => {
      peek.value = false;
      showPeek(7000 + Math.random() * 5000);
    }, 2000);
  }, wait);

onMounted(() => {
  if (reduced()) return;
  setTail();
  scheduleBlink();
  // 들어오고 조금 뒤 처음 한 번, 그 뒤로 가끔 '?'
  showPeek(2500);
});
onBeforeUnmount(() => {
  timers.forEach(clearTimeout);
  clearInterval(tailTimer);
  clearTimeout(streakTimer);
});

const enter = () => {
  hovered.value = true;
  setTail();
};
const leave = () => {
  hovered.value = false;
  blink.value = false;
  setTail();
};
const press = () => {
  const now = Date.now();
  clicks = [...clicks.filter((at) => now - at < SECRET_WINDOW), now];
  streak.value = clicks.length;
  clearTimeout(streakTimer);
  streakTimer = setTimeout(() => (streak.value = 0), SECRET_WINDOW);
  if (clicks.length >= SECRET_CLICKS) {
    clicks = [];
    window.location.assign(SECRET_URL);
  }
  jumps.value++;
  const id = ++heartId;
  hearts.value = [...hearts.value, id];
  later(() => (hearts.value = hearts.value.filter((h) => h !== id)), 900);
};
</script>

<template>
  <g
    class="dog"
    :transform="`translate(${x} ${y})`"
    @mouseenter="enter"
    @mouseleave="leave"
    @click.stop="press"
  >
    <!-- 누를 때마다 다시 그려 점프를 처음부터, 머리 위 글자도 강아지와 함께 뜀 -->
    <g :key="jumps" :class="{ jump: jumps > 0 }">
      <path v-for="[ch, d] in paths" :key="ch" :class="ch" :d="d" />
      <g
        v-if="hint"
        :transform="`translate(${hintX} ${hintY}) scale(${HINT_SCALE})`"
      >
        <path :key="hint" class="hint" :d="hintPath" />
      </g>
    </g>
    <g
      v-for="id in hearts"
      :key="id"
      :transform="`translate(${9 * cw} ${-3 * ph})`"
    >
      <path class="heart" :d="heartPath" />
    </g>
  </g>
</template>

<style scoped>
.dog {
  cursor: pointer;
}
.o {
  fill: #5c3b2a;
}
.w {
  fill: #fffaf3;
}
html:not(.dark) .w {
  fill: #eadfd2;
}
.k {
  fill: #0d0907;
}
.t,
.heart {
  fill: #f47a8f;
}
.jump {
  animation: dog-jump 0.45s ease-out;
}
.heart {
  animation: dog-heart 0.9s ease-out forwards;
}
.hint {
  fill: var(--vp-c-brand-1);
  animation:
    dog-hint-pop 0.35s ease-out,
    dog-hint-bob 1.2s ease-in-out 0.35s infinite;
}
@keyframes dog-jump {
  40% {
    transform: translateY(-150px);
  }
}
@keyframes dog-hint-pop {
  from {
    transform: translateY(60px);
    opacity: 0;
  }
}
@keyframes dog-hint-bob {
  50% {
    transform: translateY(-40px);
  }
}
@keyframes dog-heart {
  to {
    transform: translateY(-300px);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .jump,
  .heart,
  .hint {
    animation: none;
  }
}
</style>
