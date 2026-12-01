/* 후원 안내 화면(더보기 › 후원 안내)의 본문. 디다코 노트와 코이데 노트가 이 한 파일을 같이 쓴다(2026-11-30).
 * 글과 모양을 여기 한 곳에만 둔다. 앱은 자기 위 막대·"‹ 더보기"·제목만 그리고 본문은 FamilySupport.html(앱 이름)을 붙인다.
 * 색·여백·둥글기는 공용 이름표(var(--surface), var(--line), var(--accent), var(--r-lg), var(--sp-4) 등)만 쓴다.
 * 웹(사파리·홈 화면 앱)에는 금액·요금표·결제 단추·후원을 권하는 알림을 두지 않는다. 후원 방법은 웹사이트에서만 안내한다(ux-common.md 85번).
 * 아이폰 앱(native/) 안에서는 웹사이트 안내 대신 앱 안 후원 "함께하기"(한 번 후원 3단계, 소비형 앱 내 구입)를 보여 준다(2026-12-01).
 *   애플은 앱 안에서 후원을 웹으로 안내하는 것을 막아서(심사 3.1.1), 앱 안에서는 웹사이트 링크 없이 앱 안 구입만 쓴다. 서버는 쓰지 않고 StoreKit(Swift의 DidakoIapBridge)만 쓴다.
 *   앱 안에서 후원을 권하는 알림·팝업은 없다. 후원해도 기능은 같고, 감사 카드는 나에게만 보인다(이 기기에만 기록).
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
    + '.fsup .fs-tiers{display:flex;flex-direction:column;gap:var(--sp-2,8px)}'
    + '.fsup .fs-btn:disabled{opacity:.5}'
    + '.fsup .fs-tier{flex-direction:column;gap:2px;min-height:64px;padding:10px 20px;white-space:normal;text-align:center}'
    + '.fsup .fs-tier b{font-size:1.05rem}'
    + '.fsup .fs-tier span{font-weight:400;font-size:.86em;opacity:.92}'
    + '.fsup .fs-note{margin:0;font-size:.84em;line-height:1.6;color:var(--ink-2);word-break:keep-all}'
    + '.fsup .fs-status{margin:0;min-height:1.4em;font-size:.9em;line-height:1.5;color:var(--ink)}'
    + '.fsup .fs-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:0 20px;border:0;border-radius:var(--r-md,12px);background:var(--accent);color:var(--on-accent);font-weight:600;font-size:1rem;text-decoration:none;white-space:nowrap;cursor:pointer}';
  var USES = ['서버 운영과 기록 보호', '앱을 고치고 새로 만드는 일', '교재와 말씀 자료를 만들고 검토하는 일', '도메인과 사이트 운영'];
  var KEEPS = [
    ['마음이 원할 때만', '후원은 언제든 시작하고 멈출 수 있어요. 앱 안에서 후원을 권하는 알림은 보내지 않아요.'],
    ['모두에게 같은 앱', '후원하든 하지 않든 같은 기능을 써요. 후원자만 쓰는 기능이나 등급은 없어요.'],
    ['가장 큰 도움은 기도예요', '이 일을 위해, 그리고 이 앱을 쓰는 공동체를 위해 기도해 주세요.']
  ];
  var KEEPS_APP = [
    ['마음이 원할 때만', '후원하지 않아도 같은 기능을 써요. 앱 안에서 후원을 권하는 알림은 보내지 않아요.'],
    KEEPS[1],
    KEEPS[2]
  ];
  // 아이폰 앱 안 후원(한 번 후원 3단계). 앱(Swift)이 만든 통로가 있을 때만 일한다. 웹에는 없다
  var IH = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.familyIap;
  var IAP = !!IH;
  var PREFIX = window.FAMILY_IAP_PREFIX || 'didako.support.';
  // 앱스토어 커넥트의 소비형 상품 3개(상품 ID = PREFIX + 숫자)와 같아야 한다. 두 번째 칸은 금액마다 붙는 친근한 한 줄(비블레시아처럼, 2026-12-01)
  var TIERS = [['5000', '차 한 잔 나누는 마음'], ['15000', '따뜻한 밥 한 끼 나누는 마음'], ['30000', '교재 한 권 보태는 마음']];
  var THANKS_KEY = 'family-support-thanks';
  var iSeq = 0, iWait = {}, prices = null, busy = false;   // prices: 상품 ID → 현지 가격 글자(null이면 아직 불러오는 중, {}이면 상품이 없음)
  function icall(op, data, ms) {
    return new Promise(function (res, rej) {
      var id = ++iSeq; iWait[id] = res;
      try { IH.postMessage(Object.assign({ op: op, id: id }, data || {})); } catch (e) { delete iWait[id]; return rej(e); }
      setTimeout(function () { if (iWait[id]) { delete iWait[id]; rej(new Error('timeout')); } }, ms || 15000);
    });
  }
  function thanks() { try { return JSON.parse(localStorage.getItem(THANKS_KEY) || 'null'); } catch (e) { return null; } }
  function markThanks() {
    var d = new Date(), t = thanks() || {};
    try { localStorage.setItem(THANKS_KEY, JSON.stringify({ y: t.y || d.getFullYear(), m: t.m || d.getMonth() + 1 })); } catch (e) { /* 저장 못 해도 후원은 끝났다 */ }
  }
  function thanksHtml() {
    var t = thanks(); if (!t) return '';
    return '<section class="card fs-card fs-thanks"><p class="fs-label">고마워요</p>'
      + '<p class="fs-text">' + t.y + '년 ' + t.m + '월에 함께해 주셨어요. 보내 주신 마음은 서버와 앱을 오래 이어 가는 데 쓰여요.</p>'
      + '<p class="fs-note">이 카드는 나에게만 보여요.</p></section>';
  }
  function setStatus(t) { Array.prototype.forEach.call(document.querySelectorAll('.fsup .fs-status'), function (el) { el.textContent = t || ''; }); }
  // 화면에 떠 있는 후원 화면(들)의 단추 칸과 감사 카드를 지금 상태에 맞춘다
  function refresh() {
    Array.prototype.forEach.call(document.querySelectorAll('.fsup'), function (root) {
      var box = root.querySelector('[data-fs-tiers]');
      if (box) {
        if (prices === null) box.innerHTML = '<p class="fs-note">불러오는 중…</p>';
        else {
          var h = TIERS.map(function (t) { var id = PREFIX + t[0]; return prices[id] ? '<button type="button" class="btn fs-btn fs-tier" data-fs-buy="' + id + '"' + (busy ? ' disabled' : '') + '><b>한 번 ' + prices[id] + '</b><span>' + t[1] + '</span></button>' : ''; }).join('');
          box.innerHTML = h || '<p class="fs-note">지금은 후원을 열 수 없어요. 잠시 뒤 다시 와 주세요.</p>';
        }
      }
      var has = root.querySelector('.fs-thanks');
      if (!has && thanks()) root.insertAdjacentHTML('afterbegin', thanksHtml());
    });
  }
  function loadPrices() {
    return icall('products').then(function (r) {
      var m = {}; (r.items || []).forEach(function (it) { if (it && it.id && it.price) m[it.id] = String(it.price); });
      prices = m;
    }, function () { prices = {}; }).then(refresh);
  }
  function buy(id) {
    if (busy || !IAP) return;
    busy = true; setStatus('결제 창을 여는 중이에요…'); refresh();
    icall('purchase', { productId: id }, 300000).then(function (r) {
      var res = r && r.result;
      if (res === 'ok') { markThanks(); setStatus('고마워요. 마음이 잘 전해졌어요.'); }
      else if (res === 'pending') setStatus('승인을 기다리고 있어요. 승인이 나면 자동으로 이어져요.');
      else if (res === 'cancel') setStatus('');
      else setStatus('결제하지 못했어요. 잠시 뒤 다시 해 주세요.');
    }, function () { setStatus('결제하지 못했어요. 잠시 뒤 다시 해 주세요.'); }).then(function () { busy = false; refresh(); });
  }
  if (IAP) {
    // 앱(Swift)이 결과를 돌려주는 곳. late: 앱이 꺼져 있는 동안 승인된 구입이 뒤늦게 끝났을 때
    window.FamilyNativeIap = {
      done: function (r) { var f = r && iWait[r.id]; if (f) { delete iWait[r.id]; f(r); } },
      late: function () { markThanks(); refresh(); }
    };
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-fs-buy]');
      if (b) buy(b.getAttribute('data-fs-buy'));
    });
  }
  function inject() {
    if (document.getElementById('fsup-css')) return;
    var s = document.createElement('style'); s.id = 'fsup-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  window.FamilySupport = {
    url: URL,
    /* 아이폰 앱(native/) 안에서 웹사이트로 후원을 안내하는 줄은 보이지 않는다(2026-11-30). 애플은 앱에서 결제·후원을 앱 밖으로 안내하는 것을 막는다(심사 3.1.1).
       앱 안 후원 통로(familyIap)가 있는 앱은 같은 줄을 "함께하기"로 보여 주고 앱 안 구입으로 받는다(2026-12-01). 웹(사파리·홈 화면 앱)에서는 그대로 "후원 안내"다. */
    hidden: function () { var m = window.webkit && window.webkit.messageHandlers; return !!(m && (m.familyAuth || m.familyNotify) && !m.familyIap); },
    /* 더보기 줄과 화면 제목에 쓰는 이름 */
    rowName: function () { return IAP ? '함께하기' : '후원 안내'; },
    /* app: 앱 이름("디다코" 또는 "코이데"). 반환: 본문 카드들의 HTML 글자 */
    html: function (app) {
      inject();
      if (IAP) {
        if (prices === null) setTimeout(loadPrices, 0); else setTimeout(refresh, 0);
        var usesA = USES.map(function (t) { return '<li class="fs-one"><b>' + t + '</b></li>'; }).join('');
        var keepsA = KEEPS_APP.map(function (k) { return '<li><b>' + k[0] + '</b><span>' + k[1] + '</span></li>'; }).join('');
        return '<div class="fsup">' + thanksHtml()
          + '<section class="card fs-card"><p class="fs-label">함께 이어 가는 작은 일</p>'
          + '<p class="fs-text">' + app + '는 코이노비아가 만드는 앱이에요. 누구나 부담 없이 쓰도록 광고 없이, 모두에게 같은 기능으로 만들고 있어요.</p>'
          + '<p class="fs-text">그래도 서버를 돌리고, 소중한 기록을 안전하게 지키고, 앱을 고치고 새로 만드는 일에는 손과 비용이 들어요. 마음이 닿으면 한 번 함께해 주세요.</p></section>'
          + '<section class="card fs-card"><p class="fs-label">한 번 함께하기</p><div class="fs-tiers" data-fs-tiers></div>'
          + '<p class="fs-status" role="status" aria-live="polite"></p>'
          + '<p class="fs-note">앱 안 후원은 기부금 영수증을 드릴 수 없어요. 후원해도 같은 기능을 써요.</p></section>'
          + '<section class="card fs-card"><p class="fs-label">후원금은 이렇게 쓰여요</p><ul class="fs-keep">' + usesA + '</ul></section>'
          + '<section class="card fs-card"><p class="fs-label">우리가 지키는 것</p><ul class="fs-keep">' + keepsA + '</ul></section>'
          + '</div>';
      }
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
