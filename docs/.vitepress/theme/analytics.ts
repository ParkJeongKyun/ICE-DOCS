/**
 * Google Analytics (ICE Docs 전용 속성): 배포 주소 (docs.ice-forensic.com)에서 열렸을 때만 수집
 * - 처음 불러오기는 config.mts의 head 스크립트가 하고, 여기서는 페이지를 옮길 때마다 페이지 조회를 보냄
 *   (VitePress는 새로고침 없이 문서를 바꾸므로 따로 보내야 함, 첫 페이지도 이 훅으로 옴)
 * - 주소는 ? 와 # 뒤를 빼고 보냄: 링크노트는 메모 전체가 주소의 ?data= 에 담겨 있어 그대로 보내면 메모가 통계에 남음
 * - GA의 향상된 측정 중 '브라우저 기록 이벤트에 따른 페이지 변경'은 꺼 둘 것 (켜 두면 같은 페이지가 두 번 잡히고,
 *   링크노트가 메모를 저장하려고 주소를 바꿀 때마다 페이지 조회가 생김)
 */
export const GA_ID = 'G-JNRSEKVJX1';
export const GA_HOST = 'docs.ice-forensic.com';

type Gtag = (...args: unknown[]) => void;

/** 주소 → ? 와 # 를 뺀 전체 주소 (https://docs.ice-forensic.com/ko/linknote) */
const cleanUrl = (href: string) => {
  const u = new URL(href, location.origin);
  return u.origin + u.pathname;
};

/** 페이지를 옮긴 뒤 (첫 페이지 포함): 제목이 바뀐 다음에 보냄 */
export function trackPageView(href: string) {
  if (typeof window === 'undefined' || location.hostname !== GA_HOST) return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (!gtag) return;
  setTimeout(() => {
    const page_location = cleanUrl(href);
    // 이후의 다른 이벤트 (스크롤, 바깥 링크 클릭 등)도 메모가 빠진 주소로
    gtag('set', { page_location });
    gtag('event', 'page_view', { page_location, page_title: document.title });
  });
}

/** <head>에 넣을 스크립트 (config.mts): 배포 주소에서만 gtag를 불러오고, 첫 페이지 조회는 trackPageView가 보냄 */
export const gaHeadScript = `
if (location.hostname === '${GA_HOST}') {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', '${GA_ID}', {
    send_page_view: false,
    page_location: location.origin + location.pathname,
    cookie_flags: 'SameSite=None;Secure',
    allow_ad_personalization_signals: false,
    anonymize_ip: true
  });
}`;
