import DefaultTheme from 'vitepress/theme';
import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import './ice.css';
import AsciiHome from './AsciiHome.vue';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 첫 화면 (아스키 아트 + 문서 목록)
    app.component('AsciiHome', AsciiHome);
    // 링크노트 편집기는 쓰는 페이지에서만 내려받음 (<ClientOnly> 안에서 브라우저에서만)
    app.component(
      'LinkNote',
      defineAsyncComponent(() => import('./linknote/LinkNote.vue'))
    );
  },
} satisfies Theme;
