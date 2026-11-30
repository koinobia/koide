/* 후원 안내 화면(더보기 › 후원 안내)의 본문. 디다코 노트와 코이데 노트가 이 한 파일을 같이 쓴다(2026-11-30).
 * 글과 모양을 여기 한 곳에만 둔다. 앱은 자기 위 막대·"‹ 더보기"·제목만 그리고 본문은 FamilySupport.html(앱 이름)을 붙인다.
 * 색·여백·둥글기는 공용 이름표(var(--surface), var(--line), var(--accent), var(--r-lg), var(--sp-4) 등)만 쓴다.
 * 앱 안에는 금액·요금표·결제 단추·후원을 권하는 알림을 두지 않는다. 후원 방법은 웹사이트에서만 안내한다(ux-common.md 85번).
 * 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. 앱 폴더의 복사본은 직접 고치지 않는다. */
(function () {
  var URL = 'https://koinobia.com/support/';
  var CSS = ''
    + '.fsup .fs-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg,16px);padding:var(--sp-4,16px);display:flex;flex-direction:column;gap:.7em;margin:0 0 var(--sp-3,12px)}'
    + '.fsup .fs-label{margin:0;font-size:.8em;font-weight:600;color:var(--ink-2)}'
    + '.fsup .fs-text{margin:0;line-height:1.7;word-break:keep-all}'
    + '.fsup .fs-keep{list-style:none;margin:0;padding:0}'
    + '.fsup .fs-keep li{display:grid;grid-template-columns:minmax(6em,36%) 1fr;gap:.7em;padding:.7em 0;border-top:1px solid var(--line);font-size:.92em;line-height:1.65;word-break:keep-all}'
    + '.fsup .fs-keep li:first-child{border-top:0;padding-top:0}'
    + '.fsup .fs-keep li.fs-one{display:block}'
    + '.fsup .fs-keep b{color:var(--accent)}'
    + '.fsup .fs-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:0 20px;border:0;border-radius:var(--r-md,12px);background:var(--accent);color:var(--on-accent);font-weight:600;font-size:1rem;text-decoration:none;white-space:nowrap}';
  var USES = ['서버 운영과 기록 보호', '앱을 고치고 새로 만드는 일', '교재와 말씀 자료를 만들고 검토하는 일', '도메인과 사이트 운영'];
  var KEEPS = [
    ['마음이 원할 때만', '후원은 언제든 시작하고 멈출 수 있어요. 앱 안에서 후원을 권하는 알림은 보내지 않아요.'],
    ['모두에게 같은 앱', '후원하든 하지 않든 같은 기능을 써요. 후원자만 쓰는 기능이나 등급은 없어요.'],
    ['가장 큰 도움은 기도예요', '이 일을 위해, 그리고 이 앱을 쓰는 공동체를 위해 기도해 주세요.']
  ];
  function inject() {
    if (document.getElementById('fsup-css')) return;
    var s = document.createElement('style'); s.id = 'fsup-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  window.FamilySupport = {
    url: URL,
    /* 아이폰 앱(native/) 안인가(앱이 만든 통로가 있을 때). 앱 안에서는 후원 안내 줄을 보이지 않는다(2026-11-30):
       애플은 앱에서 결제·후원을 앱 밖으로 안내하는 것을 막는다(심사 3.1.1). 웹(사파리·홈 화면 앱)에서는 그대로 보인다.
       앱 안 결제(IAP) 후원은 출시 뒤에 따로 정한다. */
    hidden: function () { var m = window.webkit && window.webkit.messageHandlers; return !!(m && (m.familyAuth || m.familyNotify)); },
    /* app: 앱 이름("디다코" 또는 "코이데"). 반환: 본문 카드들의 HTML 글자 */
    html: function (app) {
      inject();
      var uses = USES.map(function (t) { return '<li class="fs-one"><b>' + t + '</b></li>'; }).join('');
      var keeps = KEEPS.map(function (k) { return '<li><b>' + k[0] + '</b><span>' + k[1] + '</span></li>'; }).join('');
      return '<div class="fsup">'
        + '<section class="card fs-card"><p class="fs-label">함께 이어 가는 작은 일</p>'
        + '<p class="fs-text">' + app + '는 코이노비아가 만드는 앱이에요. 누구나 부담 없이 쓰도록 광고 없이, 모두에게 같은 기능으로 만들고 있어요.</p>'
        + '<p class="fs-text">그래도 서버를 돌리고, 소중한 기록을 안전하게 지키고, 앱을 고치고 새로 만드는 일에는 손과 비용이 들어요. 후원은 이 일을 오래 이어 가는 힘이에요.</p></section>'
        + '<section class="card fs-card"><p class="fs-label">후원금은 이렇게 쓰여요</p><ul class="fs-keep">' + uses + '</ul></section>'
        + '<section class="card fs-card"><p class="fs-label">우리가 지키는 것</p><ul class="fs-keep">' + keeps + '</ul></section>'
        + '<section class="card fs-card"><p class="fs-label">자세한 안내</p><p class="fs-text">후원 방법과 후원금 사용 내역은 코이노비아 웹사이트에서 볼 수 있어요.</p>'
        + '<a class="btn fs-btn" href="' + URL + '" target="_blank" rel="noopener">웹사이트에서 보기</a></section>'
        + '</div>';
    }
  };
})();
