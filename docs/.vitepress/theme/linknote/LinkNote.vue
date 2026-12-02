<script setup lang="ts">
/**
 * 링크노트: 주소에 메모를 담는 마크다운 메모장 (ICE에서 옮겨 옴, 서버 저장 없음)
 * - 열 때 ?data= 가 있으면 풀어서 읽기 모드로, 없으면 바로 편집
 * - 편집하면 2초 뒤 압축해 주소를 바꿈 (history.replaceState): 그 주소가 곧 메모
 * - 주소가 8000자를 넘으면 저장하지 않음 (메신저·브라우저가 긴 주소를 자름), 그림 붙여 넣기는 막음
 */
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { useData } from 'vitepress';
import type { Editor } from '@tiptap/vue-3';
import { decodeNote, encodeNote } from './codec';

const MAX_URL_LENGTH = 8000;
const SAVE_DEBOUNCE_MS = 2000;

const TEXT = {
  ko: {
    invalidData: '링크가 잘못됐거나 깨져서 메모를 열 수 없어요.',
    contentTooLong: '메모가 너무 길어서 링크로 보낼 수 없어요.',
    shareSuccess: '보냈어요.',
    shareText: '링크노트 메모예요.',
    copied: '링크를 복사했어요.',
    copyFailed: '링크를 복사하지 못했어요.',
    edit: '편집',
    read: '읽기',
    modeLabel: '보기 방식',
    share: '공유',
    copy: '링크 복사',
    placeholder:
      '여기에 쓰면 돼요. # 제목, - 목록, ``` 코드처럼 마크다운으로 써도 돼요.',
    tooLongError: '더 쓰면 주소가 너무 길어져요. 그림은 붙여 넣을 수 없어요.',
    saveFailed: '저장하지 못했어요. 주소가 너무 길어요.',
    saving: '저장 중',
    saved: '저장됨',
    empty: '새 메모',
    fullscreen: '전체 화면',
    exitFullscreen: '전체 화면 끝내기',
    editorLabel: '마크다운 메모 편집기',
    loading: '메모를 여는 중…',
    length: '주소 길이',
  },
  en: {
    invalidData: 'This link is broken, so the note could not be opened.',
    contentTooLong: 'The note is too long to send as a link.',
    shareSuccess: 'Shared.',
    shareText: 'A LinkNote note.',
    copied: 'Link copied.',
    copyFailed: 'Could not copy the link.',
    edit: 'Edit',
    read: 'Read',
    modeLabel: 'Mode',
    share: 'Share',
    copy: 'Copy link',
    placeholder:
      'Start typing. Markdown works too: # heading, - list, ``` code.',
    tooLongError: 'The URL would get too long. Images cannot be pasted.',
    saveFailed: 'Could not save: the URL is too long.',
    saving: 'Saving',
    saved: 'Saved',
    empty: 'New note',
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    editorLabel: 'Markdown note editor',
    loading: 'Opening the note…',
    length: 'URL length',
  },
};

const { lang } = useData();
const t = () => (lang.value.startsWith('ko') ? TEXT.ko : TEXT.en);

const editor = shallowRef<Editor | null>(null);
// EditorContent는 브라우저에서만 불러옴 (서버 렌더링 때 편집기 코드를 건드리지 않게)
const EditorContent = shallowRef<unknown>(null);
const readOnly = ref(true);
const saving = ref(false);
const fullscreen = ref(false);
const lastModified = ref('');
const urlLength = ref(0);
const toast = ref<string | null>(null);
// 휴대폰처럼 공유 창이 있는 기기면 공유 창, 아니면 링크 복사 (데스크톱 Chrome에도 공유 창이 있지만 복사가 더 흔하게 쓰임)
const nativeShare = ref(false);
const nearLimit = () => urlLength.value > MAX_URL_LENGTH * 0.9;
const area = ref<HTMLElement | null>(null);

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let statusTimer: ReturnType<typeof setTimeout> | undefined;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let lastSaved = '';

const showToast = (msg: string, ms = 3000) => {
  toast.value = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), ms);
};

const pad = (n: number) => String(n).padStart(2, '0');
const formatTime = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** 메모를 주소에 담음 (바뀌었을 때만) */
const save = (markdown: string) => {
  if (markdown === lastSaved) {
    saving.value = false;
    return;
  }
  try {
    const { data, lastModified: lm } = encodeNote(markdown);
    const url = `${location.origin}${location.pathname}?data=${data}`;
    if (url.length > MAX_URL_LENGTH) {
      showToast(t().tooLongError);
      saving.value = false;
      return;
    }
    lastSaved = markdown;
    // VitePress 라우터가 쓰는 history.state는 그대로 둠
    history.replaceState(history.state, '', url);
    urlLength.value = url.length;
    lastModified.value = lm;
    statusTimer = setTimeout(() => (saving.value = false), 1000);
  } catch {
    showToast(t().saveFailed);
    saving.value = false;
  }
};

const share = () => {
  const url = location.href;
  if (url.length > MAX_URL_LENGTH) return showToast(t().contentTooLong);
  const copy = () =>
    navigator.clipboard
      .writeText(url)
      .then(() => showToast(t().copied))
      .catch(() => showToast(t().copyFailed));
  if (nativeShare.value)
    navigator
      .share({ title: 'ICE LinkNote', text: t().shareText, url })
      .then(() => showToast(t().shareSuccess))
      .catch((e: Error) => {
        if (e.name !== 'AbortError') copy();
      });
  else copy();
};

/** 그림 (파일·data:image)은 주소에 담기엔 너무 커서 붙여 넣기·끌어 놓기를 막음 */
const hasImage = (dt: DataTransfer | null) => {
  if (!dt) return false;
  if (
    Array.from(dt.items ?? []).some(
      (i) => i.kind === 'file' && i.type.startsWith('image/')
    )
  )
    return true;
  if (Array.from(dt.files ?? []).some((f) => f.type.startsWith('image/')))
    return true;
  return (dt.getData('text/plain') + dt.getData('text/html')).includes(
    'data:image/'
  );
};
const blockImage = (e: ClipboardEvent | DragEvent) => {
  const dt = 'clipboardData' in e ? e.clipboardData : e.dataTransfer;
  if (!hasImage(dt)) return;
  e.preventDefault();
  e.stopPropagation();
  showToast(t().tooLongError);
};

const beforeUnload = (e: BeforeUnloadEvent) => {
  if (saving.value) e.preventDefault();
};

onMounted(async () => {
  // 편집기를 불러오는 동안에도 읽기·편집 표시가 맞도록 주소만 보고 먼저 정함
  readOnly.value = new URLSearchParams(location.search).has('data');
  const [
    { Editor, EditorContent: Content },
    { default: StarterKit },
    { default: Placeholder },
    { Markdown },
  ] = await Promise.all([
    import('@tiptap/vue-3'),
    import('@tiptap/starter-kit'),
    import('@tiptap/extension-placeholder'),
    import('tiptap-markdown'),
  ]);
  EditorContent.value = Content;
  const e = new Editor({
    extensions: [
      StarterKit,
      Markdown.configure({ transformCopiedText: true }),
      Placeholder.configure({ placeholder: t().placeholder }),
    ],
    content: '',
    editable: false,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-label': t().editorLabel,
        spellcheck: 'false',
        autocorrect: 'off',
        autocapitalize: 'off',
      },
    },
    onUpdate: ({ editor: ed }) => {
      if (readOnly.value) return;
      clearTimeout(saveTimer);
      clearTimeout(statusTimer);
      saving.value = true;
      saveTimer = setTimeout(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        save((ed.storage as any).markdown.getMarkdown() as string);
      }, SAVE_DEBOUNCE_MS);
    },
  });
  editor.value = e;

  nativeShare.value =
    !!navigator.share && matchMedia('(pointer: coarse)').matches;
  urlLength.value = location.href.length;
  const data = new URLSearchParams(location.search).get('data');
  if (data) {
    try {
      const note = decodeNote(data);
      lastSaved = note.content;
      lastModified.value = note.lastModified;
      if (note.content) e.commands.setContent(note.content);
      readOnly.value = note.content !== '';
    } catch {
      showToast(t().invalidData);
      readOnly.value = false;
    }
  } else readOnly.value = false;

  area.value?.addEventListener('paste', blockImage, { capture: true });
  area.value?.addEventListener('drop', blockImage, { capture: true });
  addEventListener('beforeunload', beforeUnload);
});

watch(
  [readOnly, editor],
  () => {
    // 편집 가능 여부만 바꿀 땐 '내용이 바뀜'을 알리지 않음 (저장 표시가 켜지지 않게)
    editor.value?.setEditable(!readOnly.value, false);
  },
  { flush: 'post' }
);

/** 편집·읽기 전환: 편집으로 바꿀 때만 글 끝에 커서 (처음 열 때는 초점을 주지 않음, 휴대폰 키보드가 저절로 뜨지 않게) */
const toggleMode = () => {
  readOnly.value = !readOnly.value;
  // 편집 가능으로 바뀐 뒤 (watch가 setEditable한 다음)에 커서
  if (!readOnly.value) nextTick(() => editor.value?.commands.focus('end'));
};

// 전체화면이면 Esc로 나감
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && fullscreen.value) fullscreen.value = false;
};
onMounted(() => addEventListener('keydown', onKey));

onBeforeUnmount(() => {
  clearTimeout(saveTimer);
  clearTimeout(statusTimer);
  clearTimeout(toastTimer);
  removeEventListener('beforeunload', beforeUnload);
  removeEventListener('keydown', onKey);
  area.value?.removeEventListener('paste', blockImage, { capture: true });
  area.value?.removeEventListener('drop', blockImage, { capture: true });
  editor.value?.destroy();
});
</script>

<template>
  <div class="linknote" :class="{ full: fullscreen }">
    <div class="bar">
      <div class="seg" role="group" :aria-label="t().modeLabel">
        <button
          type="button"
          :class="{ on: readOnly }"
          :aria-pressed="readOnly"
          @click="readOnly || toggleMode()"
        >
          {{ t().read }}
        </button>
        <button
          type="button"
          :class="{ on: !readOnly }"
          :aria-pressed="!readOnly"
          @click="readOnly && toggleMode()"
        >
          {{ t().edit }}
        </button>
      </div>
      <span class="spacer" />
      <button type="button" class="primary" @click="share">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        {{ nativeShare ? t().share : t().copy }}
      </button>
      <button
        type="button"
        class="icon"
        :title="fullscreen ? t().exitFullscreen : t().fullscreen"
        :aria-label="fullscreen ? t().exitFullscreen : t().fullscreen"
        @click="fullscreen = !fullscreen"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            v-if="fullscreen"
            d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"
          />
          <path
            v-else
            d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
          />
        </svg>
      </button>
    </div>

    <!-- 메모 글은 문서 본문과 같은 모양 (vp-doc) -->
    <div ref="area" class="paper vp-doc" :class="{ readonly: readOnly }">
      <component
        :is="EditorContent"
        v-if="editor && EditorContent"
        :editor="editor"
      />
      <p v-else class="loading">{{ t().loading }}</p>
    </div>

    <div class="status" :class="{ warn: nearLimit() }">
      <span v-if="saving && !readOnly" class="saving">{{ t().saving }}…</span>
      <span v-else-if="lastModified"
        >{{ t().saved }} · {{ formatTime(lastModified) }}</span
      >
      <span v-else>{{ t().empty }}</span>
      <span class="spacer" />
      <span class="meter" :title="t().length">
        <span class="gauge"
          ><i
            :style="{
              width: `${Math.min(100, (urlLength / MAX_URL_LENGTH) * 100)}%`,
            }"
        /></span>
        {{ urlLength.toLocaleString() }} / {{ MAX_URL_LENGTH.toLocaleString() }}
      </span>
    </div>

    <div
      class="toast"
      :class="{ show: toast }"
      role="status"
      aria-live="polite"
    >
      {{ toast }}
    </div>
  </div>
</template>

<style scoped>
.linknote {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  min-height: 60vh;
  overflow: hidden;
}
.linknote.full {
  position: fixed;
  inset: 0;
  z-index: 200;
  border: none;
  border-radius: 0;
}
.bar,
.status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--vp-c-bg-soft);
  user-select: none;
}
.bar {
  border-bottom: 1px solid var(--vp-c-divider);
}
.spacer {
  flex: 1;
}
/* 읽기 | 편집: 지금 어느 쪽인지 바로 보이게 */
.seg {
  display: inline-flex;
  padding: 2px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
.seg button {
  padding: 3px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  transition:
    color 0.15s,
    background-color 0.15s;
}
.seg button:hover {
  color: var(--vp-c-text-1);
}
.seg button.on {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-brand-1);
}
.primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
  transition: background-color 0.15s;
}
.primary:hover {
  background: var(--vp-button-brand-hover-bg);
}
.primary svg,
.icon svg {
  width: 15px;
  height: 15px;
}
.icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  transition:
    color 0.15s,
    background-color 0.15s;
}
.icon:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-default-soft);
}
.paper {
  flex: 1;
  overflow-y: auto;
  padding: 8px 28px 40px;
}
.full .paper {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
}
.loading {
  color: var(--vp-c-text-3);
}
.paper :deep(.ProseMirror) {
  outline: none;
  min-height: 40vh;
  word-break: break-word;
}
/* 문서의 제목 간격·구분선은 메모에는 너무 커서 줄임 */
.paper :deep(.ProseMirror h1) {
  margin: 24px 0 12px;
  font-size: 28px;
}
.paper :deep(.ProseMirror h2) {
  margin: 24px 0 12px;
  padding-top: 0;
  border-top: none;
}
.paper :deep(.ProseMirror h3) {
  margin: 20px 0 8px;
}
.paper :deep(.ProseMirror > :first-child) {
  margin-top: 16px;
}
.paper :deep(.ProseMirror pre) {
  padding: 16px 20px;
  border-radius: 8px;
  background: var(--vp-code-block-bg);
  overflow-x: auto;
}
.paper :deep(.ProseMirror pre code) {
  padding: 0;
  background: none;
  color: var(--vp-code-block-color);
}
.paper :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  color: var(--vp-c-text-3);
  pointer-events: none;
  height: 0;
}
/* 목록 안 문단은 문서 문단 간격 없이 (편집기가 목록 글을 <p>로 감쌈) */
.paper :deep(.ProseMirror li > p) {
  margin: 0;
}
/* 아래 상태 줄: 저장 상태와 주소 길이 (한도의 90%를 넘으면 빨갛게) */
.status {
  border-top: 1px solid var(--vp-c-divider);
  padding: 6px 12px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.saving {
  color: var(--vp-c-brand-1);
  animation: pulse 1.5s infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
.meter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.gauge {
  width: 64px;
  height: 4px;
  border-radius: 2px;
  background: var(--vp-c-default-soft);
  overflow: hidden;
}
.gauge i {
  display: block;
  height: 100%;
  background: var(--vp-c-brand-1);
  transition: width 0.3s;
}
.warn .meter {
  color: var(--vp-c-danger-1);
}
.warn .gauge i {
  background: var(--vp-c-danger-1);
}
@media (max-width: 640px) {
  .paper {
    padding: 4px 16px 32px;
  }
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%) translateY(20px);
  padding: 10px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 14px;
  box-shadow: var(--vp-shadow-3);
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 300;
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
@media (prefers-reduced-motion: reduce) {
  .saving {
    animation: none;
  }
}
</style>
