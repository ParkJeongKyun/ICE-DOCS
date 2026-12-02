<script lang="ts">
// 컴포넌트 밖 (모듈) 범위: 이전 명령은 이 탭을 연 동안 남음 (다른 문서에 다녀와 첫 화면이 다시 그려져도 ↑로 다시)
const history: string[] = [];
</script>

<script setup lang="ts">
/**
 * 첫 화면 터미널: 실제로 입력되는 작은 셸 (맥 터미널 모양, 신호등 단추)
 * - ls [폴더] · cd/open <폴더|문서> · search <말> · 1~5 (검색 결과 열기) · clear · help 등
 * - 명령이 아닌 말을 치면 그 말로 검색 (사이트 검색과 같은 색인: VitePress 로컬 검색)
 * - ↑↓ 이전 명령, Tab 자동 완성, Ctrl+L 지우기, 한글 조합 중 Enter는 무시
 * - 커서는 맥 터미널처럼 깜빡이는 네모 (진짜 입력 칸은 투명하게 겹쳐 두고, 글자와 커서는 따로 그림)
 * - 폴더·문서 목록은 왼쪽 목차 (config.mts의 sidebar)에서 만듦: 목차를 고치면 여기도 따라감
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData, useRouter, withBase } from 'vitepress';

type Line =
  | { t: 'cmd'; text: string }
  | { t: 'out' | 'err' | 'dim'; text: string }
  | { t: 'link'; name: string; desc: string; href: string }
  | { t: 'pair'; name: string; desc: string };

type SidebarItem = { text?: string; link?: string; items?: SidebarItem[] };

const { lang, theme, isDark } = useData();
const router = useRouter();
const ko = computed(() => lang.value.startsWith('ko'));
const base = computed(() => (ko.value ? '/ko/' : '/en/'));
const L = (k: string, e: string) => (ko.value ? k : e);

/** 맨 위 폴더 (ls): 이름, 설명, 목차의 묶음 이름 (그 안 문서 목록용) */
const DIRS = computed(() =>
  [
    {
      name: 'ice/',
      desc: L(
        '설치 없이 브라우저에서 쓰는 헥스 뷰어·디지털 포렌식 도구',
        'Hex viewer and digital forensics tool in your browser'
      ),
      href: 'ice/',
      group: 'ICE',
    },
    {
      name: 'board/',
      desc: L(
        '친구와 1대1로 하는 도트 보드게임 (야구·체스·오목 …)',
        'Pixel board games, one-on-one with a friend'
      ),
      href: 'board',
      group: 'ICE BOARD',
    },
    {
      name: 'clipboard/',
      desc: L(
        '맥에서 윈도우 Win+V처럼 쓰는 클립보드 기록',
        "Clipboard history for the Mac, like Windows' Win+V"
      ),
      href: 'clipboard/',
      group: L('클립보드 매니저', 'Clipboard Manager'),
    },
    {
      name: 'linknote',
      desc: L(
        '메모를 주소에 담아 보내는 메모장',
        'A notepad that keeps the note in its URL'
      ),
      href: 'linknote',
      group: L('링크노트', ''),
    },
    ...(ko.value
      ? [
          {
            name: 'notes/',
            desc: '만들면서 남기는 메모',
            href: 'notes/',
            group: '메모',
          },
        ]
      : []),
  ].map((d) => ({ ...d, href: base.value + d.href }))
);

/** 목차 묶음 → 그 안의 문서들 (이름은 주소 끝 부분: 'disk', 'guide/disk') */
const pagesOf = (group: string) => {
  const sb =
    (theme.value.sidebar as Record<string, SidebarItem[]>)?.[base.value] ?? [];
  const g = sb.find((s) => s.text === group);
  const out: { name: string; desc: string; href: string }[] = [];
  const walk = (items: SidebarItem[] = []) => {
    for (const it of items) {
      if (it.link) {
        const rel = it.link.replace(base.value, '').replace(/\/$/, '');
        const dir = DIRS.value
          .find((d) => d.group === group)!
          .name.replace(/\/$/, '');
        const name =
          rel === dir || rel === ''
            ? '.'
            : rel.replace(new RegExp(`^${dir}/`), '');
        out.push({ name, desc: it.text ?? '', href: it.link });
      }
      walk(it.items);
    }
  };
  if (g) {
    if (g.link) out.push({ name: '.', desc: g.text ?? '', href: g.link });
    walk(g.items);
  }
  return out;
};

const lines = ref<Line[]>([]);
const input = ref('');
let histAt = history.length;
let lastResults: string[] = [];
const box = ref<HTMLElement | null>(null);
const field = ref<HTMLInputElement | null>(null);
// 커서 위치 (입력 칸의 selectionStart)와 포커스: 네모 커서를 그 자리에 그림
const caret = ref(0);
const focused = ref(false);
const before = computed(() => input.value.slice(0, caret.value));
const under = computed(() => input.value[caret.value] ?? ' ');
const after = computed(() => input.value.slice(caret.value + 1));
const syncCaret = () => {
  if (field.value && document.activeElement === field.value)
    caret.value = field.value.selectionStart ?? input.value.length;
};
// 한글 조합 중에도 글자가 바로 보이도록 v-model 대신 input 이벤트로 받음
const onInput = (e: Event) => {
  input.value = (e.target as HTMLInputElement).value;
  syncCaret();
};
// 코드로 입력 내용을 바꾸면 (↑↓, Tab) 커서는 끝으로
const setInput = (v: string) => {
  input.value = v;
  caret.value = v.length;
  nextTick(() => field.value?.setSelectionRange(v.length, v.length));
};

const print = (...ls: Line[]) => {
  lines.value.push(...ls);
  nextTick(() => box.value && (box.value.scrollTop = box.value.scrollHeight));
};
const go = (href: string) => router.go(withBase(href));

/** 'ice', 'ice/guide/disk', 'board/rules', 'linknote' 같은 경로 → 문서 주소 */
const resolve = (arg: string) => {
  const clean = arg
    .replace(/^\.?\/+/, '')
    .replace(/^~\/?/, '')
    .replace(/\/$/, '');
  if (!clean || clean === '~') return base.value;
  const [top, ...rest] = clean.split('/');
  const dir = DIRS.value.find((d) => d.name.replace(/\/$/, '') === top);
  if (!dir) return null;
  if (!rest.length) return dir.href;
  const name = rest.join('/');
  const page = pagesOf(dir.group).find(
    (p) => p.name === name || p.name.endsWith('/' + name)
  );
  return page?.href ?? null;
};

/** 사이트 검색과 같은 색인 (언어별), 처음 검색할 때 한 번 불러옴 */
let index: Promise<{
  search(q: string): { id: string; title: string; titles: string[] }[];
}> | null = null;
const loadIndex = () =>
  (index ??= (async () => {
    const [{ default: MiniSearch }, { default: data }] = await Promise.all([
      import('minisearch'),
      // @ts-expect-error VitePress가 만들어 주는 가상 모듈 (로컬 검색 색인)
      import('@localSearchIndex'),
    ]);
    const json = (await data[ko.value ? 'ko' : 'en']?.())?.default;
    return MiniSearch.loadJSON(json, {
      fields: ['title', 'titles', 'text'],
      storeFields: ['title', 'titles'],
      searchOptions: {
        fuzzy: 0.2,
        prefix: true,
        boost: { title: 4, text: 2, titles: 1 },
      },
    });
  })());

const search = async (q: string) => {
  if (!q.trim())
    return print({
      t: 'err',
      text: L('검색할 말을 적어 주세요: search 디스크', 'Usage: search disk'),
    });
  print({ t: 'dim', text: L('찾는 중…', 'Searching…') });
  try {
    const hits = (await loadIndex()).search(q).slice(0, 5);
    lines.value.pop();
    if (!hits.length)
      return print({
        t: 'out',
        text: L(`'${q}'에 맞는 문서가 없어요.`, `No results for '${q}'.`),
      });
    lastResults = hits.map((h) => h.id);
    print(
      ...hits.map((h, i): Line => ({
        t: 'link',
        name: `${i + 1}`,
        desc: [...h.titles, h.title].filter(Boolean).join(' › '),
        href: h.id,
      })),
      {
        t: 'dim',
        text: L('번호를 치거나 눌러서 열기', 'Type or click a number to open'),
      }
    );
  } catch {
    lines.value.pop();
    print({
      t: 'err',
      text: L(
        '검색 색인을 불러오지 못했어요.',
        'Could not load the search index.'
      ),
    });
  }
};

const HELP = computed(() => [
  ['ls [폴더]', L('목록 보기 (ls ice)', 'list (ls ice)')],
  [
    'cd <경로>',
    L('문서로 이동 (cd ice/guide/disk)', 'open a page (cd ice/guide)'),
  ],
  [
    'search <말>',
    L('문서 검색 (그냥 말만 쳐도 돼요)', 'search docs (or just type words)'),
  ],
  ['1 ~ 5', L('검색 결과 열기', 'open a search result')],
  ['board', L('ICE BOARD 게임 열기', 'play ICE BOARD')],
  ['theme', L('밝게·어둡게 바꾸기', 'toggle light/dark')],
  ['lang', L('English로', '한국어로')],
  ['clear', L('화면 지우기 (Ctrl+L)', 'clear (Ctrl+L)')],
]);
const COMMANDS = [
  'ls',
  'cd',
  'open',
  'cat',
  'search',
  'find',
  'help',
  'clear',
  'board',
  'theme',
  'lang',
  'whoami',
  'pwd',
  'history',
  'exit',
];

const run = async (raw: string) => {
  const text = raw.trim();
  print({ t: 'cmd', text });
  if (!text) return;
  history.push(text);
  histAt = history.length;
  const [cmd, ...args] = text.split(/\s+/);
  const arg = args.join(' ');
  switch (cmd.toLowerCase()) {
    case 'help':
    case '?':
    case '도움말':
      return print(
        // 칸을 글자 수로 맞추면 한글 (두 칸 너비)이 섞인 줄이 어긋나서 표처럼 그림
        ...HELP.value.map(([c, d]) => ({
          t: 'pair' as const,
          name: c,
          desc: d,
        }))
      );
    case 'ls': {
      if (!arg || arg === '~' || arg === '.' || arg === '/')
        return print(
          ...DIRS.value.map((d) => ({
            t: 'link' as const,
            name: d.name,
            desc: d.desc,
            href: d.href,
          }))
        );
      const dir = DIRS.value.find(
        (d) => d.name.replace(/\/$/, '') === arg.replace(/\/$/, '')
      );
      if (!dir)
        return print({
          t: 'err',
          text: L(`ls: '${arg}' 폴더가 없어요`, `ls: no such folder '${arg}'`),
        });
      const pages = pagesOf(dir.group).filter((p) => p.name !== '.');
      if (!pages.length)
        return print({
          t: 'link',
          name: dir.name,
          desc: dir.desc,
          href: dir.href,
        });
      return print(
        ...pages.map((p) => ({
          t: 'link' as const,
          name: p.name,
          desc: p.desc,
          href: p.href,
        }))
      );
    }
    case 'cd':
    case 'open':
    case 'cat': {
      const href = resolve(arg);
      if (!href) {
        print({
          t: 'err',
          text: L(
            `${cmd}: '${arg}' 문서가 없어요. 대신 검색해 볼게요`,
            `${cmd}: no page '${arg}', searching instead`
          ),
        });
        return search(arg);
      }
      return go(href);
    }
    case 'search':
    case 'find':
    case 'grep':
    case '검색':
      return search(arg);
    case 'clear':
      lines.value = [];
      return;
    case 'board':
      window.location.assign('https://board.ice-forensic.com/');
      return;
    case 'theme':
      isDark.value =
        arg === 'dark' ? true : arg === 'light' ? false : !isDark.value;
      return print({
        t: 'out',
        text: isDark.value ? L('어둡게', 'dark') : L('밝게', 'light'),
      });
    case 'lang':
      return go(ko.value ? '/en/' : '/ko/');
    case 'whoami':
      return print({
        t: 'out',
        text: L('kyun (균) · 만든 사람', 'kyun · the author'),
      });
    case 'pwd':
      return print({ t: 'out', text: base.value });
    case 'history':
      return print(
        ...history.map((h, i) => ({
          t: 'out' as const,
          text: `${String(i + 1).padStart(3)}  ${h}`,
        }))
      );
    case 'exit':
      return print({
        t: 'out',
        text: L(
          '나갈 곳은 없어요. 위의 목록에서 골라 보세요.',
          "There's nowhere to exit to."
        ),
      });
    case 'sudo':
      return print({
        t: 'err',
        text: L('권한이 없어요.', 'Permission denied.'),
      });
  }
  // 검색 결과 번호
  if (/^\d+$/.test(cmd) && lastResults[Number(cmd) - 1])
    return go(lastResults[Number(cmd) - 1]);
  // 경로처럼 생겼으면 바로 이동 (ice, ice/guide/disk)
  const href = resolve(text);
  if (href) return go(href);
  // 그 밖의 말은 검색
  return search(text);
};

const onKey = (e: KeyboardEvent) => {
  // 한글 조합 중 Enter·화살표는 입력기가 먼저 씀
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    const v = input.value;
    setInput('');
    run(v);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (histAt > 0) setInput(history[--histAt] ?? '');
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    histAt = Math.min(history.length, histAt + 1);
    setInput(history[histAt] ?? '');
  } else if (e.key === 'l' && e.ctrlKey) {
    e.preventDefault();
    lines.value = [];
  } else if (e.key === 'Tab') {
    e.preventDefault();
    complete();
  }
};

/** Tab: 명령 이름, 또는 cd/ls/open 뒤의 경로를 이어 채움 */
const complete = () => {
  const v = input.value;
  const parts = v.split(/\s+/);
  if (parts.length === 1) {
    const hits = COMMANDS.filter((c) => c.startsWith(parts[0]));
    if (hits.length === 1) setInput(hits[0] + ' ');
    else if (hits.length > 1)
      print({ t: 'cmd', text: v }, { t: 'dim', text: hits.join('  ') });
    return;
  }
  const word = parts[parts.length - 1];
  const [top, ...rest] = word.split('/');
  const candidates = !rest.length
    ? DIRS.value.map((d) => d.name)
    : (() => {
        const dir = DIRS.value.find((d) => d.name.replace(/\/$/, '') === top);
        return dir
          ? pagesOf(dir.group)
              .filter((p) => p.name !== '.')
              .map((p) => `${top}/${p.name}`)
          : [];
      })();
  const hits = candidates.filter((c) => c.startsWith(word));
  if (hits.length === 1) setInput([...parts.slice(0, -1), hits[0]].join(' '));
  else if (hits.length > 1) {
    // 여럿이면 공통 앞부분까지 채우고 (실제 터미널처럼), 더 채울 게 없으면 후보를 보여 줌
    const common = hits.reduce((a, b) => {
      let n = 0;
      while (n < a.length && a[n] === b[n]) n++;
      return a.slice(0, n);
    });
    if (common.length > word.length)
      setInput([...parts.slice(0, -1), common].join(' '));
    else print({ t: 'cmd', text: v }, { t: 'dim', text: hits.join('  ') });
  }
};

// 처음 안내는 스크롤하지 않음 (좁은 화면에서 위쪽 'ls'가 잘리지 않게)
onMounted(() => {
  lines.value.push(
    { t: 'cmd', text: 'ls' },
    ...DIRS.value.map((d) => ({
      t: 'link' as const,
      name: d.name,
      desc: d.desc,
      href: d.href,
    })),
    {
      t: 'dim',
      text: L(
        'help 를 치면 쓸 수 있는 명령이 나와요. 그냥 말을 치면 검색해요.',
        "Type 'help' for commands, or just type words to search."
      ),
    }
  );
  document.addEventListener('selectionchange', syncCaret);
});
onBeforeUnmount(() =>
  document.removeEventListener('selectionchange', syncCaret)
);

// 터미널 아무 데나 누르면 입력 칸으로 (글자를 고르는 중이면 그대로)
const focusField = () => {
  if (window.getSelection()?.toString()) return;
  field.value?.focus({ preventScroll: true });
};
</script>

<template>
  <div class="term" @click="focusField">
    <div class="bar">
      <i class="red" /><i class="yellow" /><i class="green" />
      <span class="title">kyun — -zsh — 80×24</span>
    </div>
    <div ref="box" class="body" role="log" aria-live="polite">
      <template v-for="(l, i) in lines" :key="i">
        <p v-if="l.t === 'cmd'" class="cmd">
          <span class="ps"
            ><b class="user">kyun@docs</b>:<b class="path">~</b>$</span
          >{{ l.text }}
        </p>
        <a
          v-else-if="l.t === 'link'"
          class="row"
          :href="withBase(l.href)"
          @click.prevent.stop="go(l.href)"
        >
          <span class="name">{{ l.name }}</span>
          <span class="desc">{{ l.desc }}</span>
        </a>
        <div v-else-if="l.t === 'pair'" class="row pair">
          <span>{{ l.name }}</span>
          <span>{{ l.desc }}</span>
        </div>
        <p v-else :class="l.t">{{ l.text }}</p>
      </template>
      <label class="cmd prompt">
        <span class="ps"
          ><b class="user">kyun@docs</b>:<b class="path">~</b>$</span
        ><span class="typed" aria-hidden="true"
          >{{ before
          }}<span class="cursor" :class="{ idle: !focused }">{{ under }}</span
          >{{ after }}</span
        >
        <input
          ref="field"
          :value="input"
          class="field"
          type="text"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          :aria-label="L('명령 입력 (help)', 'Command (help)')"
          @input="onInput"
          @keydown="onKey"
          @focus="((focused = true), syncCaret())"
          @blur="focused = false"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.term {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  background: var(--term-bg);
  color: var(--term-fg);
  /* 맥 터미널 기본 글꼴 (SF Mono), 없으면 Menlo 등 */
  font-family:
    ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  cursor: text;
  --term-bg: #ffffff;
  --term-bar: #ececec;
  --term-fg: #1d1d1f;
  --term-dim: #8a8a8e;
  --term-user: #1a9e3f;
  --term-path: #2f6fd6;
  --term-cursor: rgba(29, 29, 31, 0.55);
}
.dark .term {
  --term-bg: #1e1e1e;
  --term-bar: #2b2b2b;
  --term-fg: #e8e8e8;
  --term-dim: #8e8e93;
  --term-user: #4fd06b;
  --term-path: #6aa8ff;
  --term-cursor: rgba(232, 232, 232, 0.6);
}
.bar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 28px;
  background: var(--term-bar);
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--term-dim);
  font-family: var(--vp-font-family-base);
  font-size: 12px;
}
/* 맥 터미널 신호등 단추 */
.bar i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.25);
}
.red {
  background: #ff5f57;
}
.yellow {
  background: #febc2e;
}
.green {
  background: #28c840;
}
/* 제목은 맥 창처럼 가운데 */
.title {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.body {
  /* 출력이 늘어도 크기는 그대로, 안에서 스크롤 */
  height: 340px;
  overflow-y: auto;
  padding: 8px 10px 12px;
  line-height: 1.55;
}
.body p {
  margin: 0;
}
.cmd,
.out {
  white-space: pre-wrap;
  word-break: break-all;
}
.err {
  color: var(--vp-c-danger-1);
}
.dim {
  color: var(--term-dim);
}
/* 프롬프트: kyun@docs:~$ */
.ps {
  margin-right: 1ch;
}
.ps b {
  font-weight: 700;
}
.user {
  color: var(--term-user);
}
.path {
  color: var(--term-path);
}
.row {
  display: grid;
  grid-template-columns: 12ch 1fr;
  gap: 2ch;
  padding: 0 4px;
  margin: 0 -4px;
  border-radius: 3px;
  text-decoration: none;
  color: var(--term-fg);
}
.pair {
  grid-template-columns: 14ch 1fr;
}
a.row:hover {
  background: var(--vp-c-default-soft);
}
.row .name {
  color: var(--term-path);
  font-weight: 700;
}
a.row:hover .name {
  text-decoration: underline;
}
.prompt {
  position: relative;
  display: block;
}
/* 깜빡이는 네모 커서, 창 밖을 누르면 맥처럼 테두리만 */
.cursor {
  background: var(--term-cursor);
  animation: term-blink 1.06s steps(1) infinite;
}
.cursor.idle {
  background: none;
  outline: 1px solid var(--term-cursor);
  outline-offset: -1px;
  animation: none;
}
@keyframes term-blink {
  50% {
    background: none;
  }
}
/* 진짜 입력 칸은 줄 위에 투명하게 (글자·커서는 위에서 그림) */
.field {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  padding: 0;
}
@media (prefers-reduced-motion: reduce) {
  .cursor {
    animation: none;
  }
}
@media (max-width: 640px) {
  .term {
    font-size: 12px;
  }
  /* 설명이 다음 줄로 내려가니 처음 'ls'부터 입력 줄까지 다 보이게 */
  .body {
    height: 380px;
  }
  .row {
    grid-template-columns: 1fr;
    gap: 0;
    padding-bottom: 6px;
  }
  .pair {
    grid-template-columns: 12ch 1fr;
    gap: 1ch;
    padding-bottom: 0;
  }
  /* 휴대폰은 16px 밑이면 입력할 때 화면이 확대됨 */
  .field {
    font-size: 16px;
  }
}
</style>
