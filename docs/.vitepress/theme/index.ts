import DefaultTheme from 'vitepress/theme';
import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import './ice.css';
import AsciiHome from './AsciiHome.vue';
import { trackPageView } from './analytics';

export default {
  extends: DefaultTheme,
  enhanceApp({ app, router }) {
    // 방문 통계: 페이지를 옮길 때마다 (첫 페이지 포함, ? 와 # 뒤는 빼고)
    router.onAfterRouteChange = (href) => trackPageView(href);
    // 첫 화면 (아스키 아트 + 문서 목록)
    app.component('AsciiHome', AsciiHome);
    // 링크노트 편집기는 쓰는 페이지에서만 내려받음 (<ClientOnly> 안에서 브라우저에서만)
    app.component(
      'LinkNote',
      defineAsyncComponent(() => import('./linknote/LinkNote.vue'))
    );
  },
} satisfies Theme;
