/* 화면 머리: 탭 첫 화면의 제목(.fsh-tab, 휴대폰 22px·넓은 화면 26px)과, 넓은 화면의 위쪽 메뉴 글씨(.topnav) 규칙과, 하위 화면의 "‹ 앞 화면" 링크·제목(.fsh-back·.fsh-title)을 모은다.
 * 하위 화면 머리: "‹ 앞 화면" 링크와 화면 제목. 디다코 노트와 코이데 노트가 이 한 파일을 같이 쓴다(2026-11-30).
 * 모양은 디다코 노트의 것이 기준이다(제목 30px 바탕체 굵게, 링크는 테마색 보통 굵기 16px와 꺾쇠 그림).
 * 쓰는 법: FamilySubhead.back('더보기', '#/more')  → 주소로 가는 링크(디다코 방식)
 *          FamilySubhead.back('더보기', 'more')     → 같은 화면 안에서 탭을 바꾸는 단추(코이데 방식, data-a="tab" data-v="more")
 *          FamilySubhead.title('후원 안내', 덧붙일 HTML)  → <h1> 제목. 덧붙일 것은 ⓘ 같은 작은 단추
 * 글자 크기·색·여백을 앱 쪽에서 따로 정하지 않는다. 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. */
(function () {
  var CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var CSS = ''
    + '.fsh-back{align-self:flex-start;min-height:44px;margin-left:-6px;padding:0 6px;background:none;border:0;color:var(--accent);font:500 1rem var(--f-body);display:inline-flex;align-items:center;gap:2px;text-decoration:none;cursor:pointer}'
    + '.fsh-tab{font:700 1.375rem/1.4 var(--f-display);margin:0}'
    + '@media (min-width:1000px){.fsh-tab{font-size:1.625rem}}'
    + '.fsh-title{font:700 1.875rem/1.3 var(--f-display);margin:14px 0 0;color:var(--ink)}'
    + '.fsh-title + .card,.fsh-title + .fsup{margin-top:18px}'
    /* 더보기 두 칸(넓은 화면): 교회·공동체 더보기(.more-grid)와 같은 값이다. 왼쪽·오른쪽 폭이 같은 두 칸, 칸 사이 16px, 전체 폭은 위 막대 안쪽(1004px, 안쪽 여백 포함)이다. 노트의 더보기 두 칸 틀에 fsh-more를 붙여 쓴다(2026-12-01) */
    + '@media (min-width:1000px){html .fsh-more{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px;align-items:start}html .fsh-more > .n-side{position:static;max-height:none;overflow:visible}}'
    /* 위쪽 메뉴(넓은 화면): 교회·공동체 화면이 쓰는 family-ui.css의 .topnav 규칙과 같은 값이다(.92em · 높이 40px · 선택은 600). 노트는 family-ui.css를 안 불러서 여기에 같이 둔다 */
    + '.topnav :is(button,a){display:inline-flex;align-items:center;text-decoration:none;font-family:var(--f-body);font-size:.92em;font-weight:400;background:none;border:0;color:var(--ink-2);padding:.5em .9em;border-radius:var(--r-sm,10px);cursor:pointer;min-height:40px;white-space:nowrap}'
    + '.topnav :is(button,a).on{background:var(--accent-soft);color:var(--accent);font-weight:600}'
    /* 위 막대 톱니와 제목 줄 오른쪽 그림 단추(넓은 화면): 그림의 오른쪽 끝이 내용(카드) 오른쪽 끝과 맞는다. family-ui.css와 같은 값이다(2026-12-24) */
    + '@media (min-width:1000px){.topbar :is(.icon-btn,.ic-btn),.top:has(> * > .fsh-tab) > .icon-btn:last-child,.page-top > div > .ib:last-child:not([style]){margin-right:calc((1.35em - var(--touch,44px))/2)}}'
    /* 단추: family-ui.css의 .btn과 같은 값(높이 44px · 굵기 600 · 둥글기 12px · 옆 여백 1.1em). 큰 단추(.lg, 코이데 .help-go)는 56px · 1.1em · 700. 앱 안 .btn 규칙보다 먼저 이기도록 html을 앞에 붙였다 */
    + 'html .btn{min-height:var(--touch,44px);padding-top:0;padding-bottom:0;padding-left:1.1em;padding-right:1.1em;border-radius:var(--r-md,12px);font-weight:600}'
    + 'html .btn.lg,html .btn.help-go{min-height:56px;font-size:1.1em;font-weight:700;border-radius:var(--r-md,12px)}'
    /* 작은 단추: family-ui.css의 .btn.small과 같은 값(높이 36px · .88em · 둥글기 10px · 옆 여백 .8em). 디다코 노트의 .sm2도 같은 단추다 */
    + 'html .btn.small,html .btn.sm2{min-height:36px;padding-left:.8em;padding-right:.8em;font-size:.88em;border-radius:var(--r-sm,10px)}';
  function inject() {
    if (document.getElementById('fsh-css')) return;
    var s = document.createElement('style'); s.id = 'fsh-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  inject();
  window.FamilySubhead = {
    back: function (label, target) {
      inject();
      if (String(target).charAt(0) === '#') return '<a class="fsh-back" href="' + target + '">' + CHEV + label + '</a>';
      return '<button class="fsh-back" type="button" data-a="tab" data-v="' + target + '">' + CHEV + label + '</button>';
    },
    title: function (text, after) { inject(); return '<h1 class="fsh-title">' + text + (after || '') + '</h1>'; }
  };
})();
