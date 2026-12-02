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
    invalidData: '잘못되었거나 손상된 노트 링크입니다.',
    contentTooLong: '용량 초과: 내용이 너무 길어 공유할 수 없습니다.',
    shareSuccess: '공유 완료',
    shareText: '짧고 간편하게 노트를 공유해 보세요. (중요 정보는 적지 마세요)',
    copied: '링크가 복사되었습니다.',
    copyFailed: '링크 복사 실패',
    editMode: '편집 모드',
    readMode: '읽기 모드',
    share: '공유',
    placeholder: '여기에 내용을 입력하세요...',
    tooLongError:
      '용량 초과: 텍스트가 너무 깁니다. (이미지 등 대용량 데이터는 붙여넣을 수 없습니다)',
    saveFailed: '저장 실패 (URL 길이 제한 초과)',
    saving: '저장 중',
    fullscreen: '전체화면',
    exitFullscreen: '전체화면 종료',
    editorLabel: '마크다운 메모 편집기',
    loading: '노트를 불러오는 중...',
  },
  en: {
    invalidData: 'Invalid or corrupted note link.',
    contentTooLong: 'Content is too large to share!',
    shareSuccess: 'Shared successfully',
    shareText:
      'Check out this quick note. (Do not store sensitive information)',
    copied: 'Link copied!',
    copyFailed: 'Failed to copy link',
    editMode: 'Edit',
    readMode: 'Read-only',
    share: 'Share',
    placeholder: 'Start typing here...',
    tooLongError: 'Content too long. (Images or large data cannot be pasted)',
    saveFailed: 'Save failed (URL length limit exceeded)',
    saving: 'Saving',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    editorLabel: 'Markdown note editor',
    loading: 'Loading note...',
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
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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
  if (navigator.share)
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
    <div class="bar top">
      <span class="status">
        <span v-if="lastModified">{{ formatTime(lastModified) }}</span>
        <span v-if="saving && !readOnly" class="saving" :aria-label="t().saving"
          >{{ t().saving }}…</span
        >
      </span>
      <span class="actions">
        <button
          type="button"
          :class="{ on: !readOnly }"
          :title="readOnly ? t().editMode : t().readMode"
          @click="toggleMode"
        >
          <svg
            v-if="readOnly"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5H7C5.9 5 5 5.9 5 7V19C5 20.1 5.9 21 7 21H9" />
            <path d="M15 5H17C18.1 5 19 5.9 19 7V9" />
            <path
              d="M14.9 20.33L12.72 20.77L13.15 18.59C13.19 18.39 13.29 18.21 13.43 18.07L17.5 14L19.5 12L21.49 13.99L19.49 15.99L15.41 20.06C15.27 20.2 15.1 20.3 14.9 20.33Z"
            />
            <path d="M9 5C9 3.9 9.9 3 11 3H13C14.1 3 15 3.9 15 5V7H9V5Z" />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M23 10h-.1c-.46-2.28-2.48-4-4.9-4-1.33 0-2.53.52-3.43 1.36C13.78 7.13 12.91 7 12 7s-1.78.12-2.57.36C8.53 6.52 7.33 6 6 6c-2.42 0-4.44 1.72-4.9 4H1c-.55 0-1 .45-1 1s.45 1 1 1h.1c.46 2.28 2.48 4 4.9 4 2.76 0 5-2.24 5-5 0-.66-.13-1.29-.36-1.87.43-.08.88-.13 1.36-.13s.94.04 1.36.13c-.23.58-.36 1.21-.36 1.87 0 2.76 2.24 5 5 5 2.42 0 4.44-1.72 4.9-4h.1c.55 0 1-.45 1-1s-.45-1-1-1zM6 14c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3zm12 0c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3z"
            />
          </svg>
          <span class="label">{{
            readOnly ? t().editMode : t().readMode
          }}</span>
        </button>
        <button type="button" :title="t().share" @click="share">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M13.8 5.33C13.8 3.49 15.3 2 17.15 2C19 2 20.5 3.49 20.5 5.33C20.5 7.17 19 8.67 17.15 8.67C16.22 8.67 15.37 8.29 14.77 7.67L10.13 10.83C10.17 11.04 10.2 11.26 10.2 11.49C10.2 11.93 10.11 12.36 9.95 12.75L15.03 16.09C15.61 15.62 16.35 15.33 17.15 15.33C19 15.33 20.5 16.83 20.5 18.67C20.5 20.51 19 22 17.15 22C15.3 22 13.8 20.51 13.8 18.67C13.8 18.18 13.91 17.73 14.09 17.31L9.05 14C8.46 14.51 7.69 14.82 6.85 14.82C5 14.82 3.5 13.33 3.5 11.49C3.5 9.65 5 8.15 6.85 8.15C7.91 8.15 8.86 8.65 9.47 9.42L13.96 6.36C13.86 6.03 13.8 5.69 13.8 5.33Z"
            />
          </svg>
          <span class="label">{{ t().share }}</span>
        </button>
        <button
          type="button"
          :title="fullscreen ? t().exitFullscreen : t().fullscreen"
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
          <span class="label">{{
            fullscreen ? t().exitFullscreen : t().fullscreen
          }}</span>
        </button>
      </span>
    </div>

    <div ref="area" class="paper" :class="{ readonly: readOnly }">
      <component
        :is="EditorContent"
        v-if="editor && EditorContent"
        :editor="editor"
      />
      <p v-else class="loading">{{ t().loading }}</p>
    </div>

    <div class="bar bottom" :class="{ warn: urlLength > MAX_URL_LENGTH * 0.9 }">
      <span>{{
        urlLength
          ? `${urlLength.toLocaleString()} / ${MAX_URL_LENGTH.toLocaleString()} bytes`
          : ''
      }}</span>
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
}
.linknote.full {
  position: fixed;
  inset: 0;
  z-index: 200;
  border: none;
  border-radius: 0;
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  user-select: none;
}
.top {
  border-bottom: 1px solid var(--vp-c-divider);
}
.bottom {
  border-top: 1px solid var(--vp-c-divider);
  justify-content: flex-start;
  min-height: 32px;
  opacity: 0.7;
}
.bottom.warn {
  color: var(--vp-c-danger-1);
  opacity: 1;
}
.status {
  display: flex;
  gap: 6px;
  align-items: center;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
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
.actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
.actions button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  transition: background-color 0.15s;
}
.actions button svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--vp-c-brand-1);
}
.actions button:hover,
.actions button.on {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-brand-1);
}
@media (max-width: 640px) {
  .actions .label {
    display: none;
  }
}
.paper {
  flex: 1;
  overflow-y: auto;
  padding: 24px 24px 48px;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  box-sizing: border-box;
}
.loading {
  color: var(--vp-c-text-3);
}
.paper :deep(.ProseMirror) {
  outline: none;
  min-height: 40vh;
  font-size: 1.05rem;
  line-height: 1.7;
  word-break: break-word;
}
.paper :deep(.ProseMirror h1),
.paper :deep(.ProseMirror h2),
.paper :deep(.ProseMirror h3) {
  color: var(--vp-c-brand-1);
  font-weight: 700;
  margin: 1.2em 0 0.5em;
  line-height: 1.3;
}
.paper :deep(.ProseMirror h1) {
  font-size: 1.8rem;
}
.paper :deep(.ProseMirror h2) {
  font-size: 1.45rem;
}
.paper :deep(.ProseMirror h3) {
  font-size: 1.2rem;
}
.paper :deep(.ProseMirror p) {
  margin: 0.4em 0;
}
.paper :deep(.ProseMirror ul),
.paper :deep(.ProseMirror ol) {
  padding-left: 1.5rem;
  list-style: revert;
}
.paper :deep(.ProseMirror code) {
  background: var(--vp-c-default-soft);
  border-radius: 4px;
  padding: 2px 5px;
  font-size: 0.88em;
  font-family: var(--vp-font-family-mono);
}
.paper :deep(.ProseMirror pre) {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
}
.paper :deep(.ProseMirror pre code) {
  background: none;
  padding: 0;
}
.paper :deep(.ProseMirror blockquote) {
  border-left: 3px solid var(--vp-c-brand-1);
  padding-left: 1rem;
  color: var(--vp-c-text-2);
}
.paper :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  color: var(--vp-c-text-3);
  pointer-events: none;
  height: 0;
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%) translateY(20px);
  padding: 12px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 30px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-brand-1);
  font-size: 0.85rem;
  font-weight: 500;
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
</style>
