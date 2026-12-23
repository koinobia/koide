/* 두 앱 사이 이동(2026-12-15). 디다코 노트·교회·공동체와 코이데 노트·앱(교회·공동체)이 이 한 파일을 같이 쓴다(원본: gbs shared/family-ui, sync.sh로 복사).
 * 하는 일
 *   디다코에서 코이데로, 코이데에서 디다코로 넘어간다. 말씀에서 기도로 이어지는 단추("기도하기 → 코이데로 이동")와 더보기의 "함께 쓰는 앱" 줄이 쓴다.
 *   ① 아이폰 앱 안: 앱 주소(koide://, didako://)로 다른 앱을 연다. 그 앱이 깔려 있지 않으면 앱스토어 번호가 있을 때는 앱스토어 페이지를 지금 앱 위에 띄우고,
 *      번호가 아직 없으면(개발자 등록·출시 전) 그 앱의 웹 화면을 사파리로 연다. 이 판단은 Swift(FamilyAppsBridge)가 한다.
 *      옛 판 앱이라 Swift 다리가 없으면 웹 화면을 연다.
 *   ② 웹(브라우저): 그 앱의 웹 화면을 새 창으로 연다.
 * 갈 곳(to)
 *   코이데: 'ask'(노트의 새 기도제목 칸에 text를 채워 연다), 'church'(교회 화면), 'community'(코이데 공동체), 'home'(노트)
 *   디다코: 'keep'(노트의 남기기 칸에 text를 채워 연다, 2026-12-23), 'home'(노트)
 *   받는 쪽 주소: 코이데 note.html?ask=글, index.html, koinonia.html / 디다코 note/#keep=글, note/. 앱 주소는 koide://ask?text=글, koide://church, koide://community, koide://, didako://keep?text=글, didako://
 *   keep의 글은 내가 쓴 감사와 기도라서 주소의 ? 뒤가 아니라 # 뒤에 싣는다(# 뒤는 인터넷으로 보내지 않아 서버에 남지 않는다)
 * 쓰는 법(화면 파일): family-apps.js를 불러온 뒤
 *   FamilyApps.open('koide', 'ask', { text: '질문 글' })
 *   더보기 줄에는 data-fa-open="koide"(갈 곳은 data-fa-to, 없으면 home)를 단 단추를 두면 누름은 이 파일이 받는다.
 *   FamilyApps.name('koide') → '코이데'
 * 앱스토어 번호(STORE)는 두 앱이 앱스토어에 올라가 번호가 생기면 채운다. 그 뒤로는 안 깔린 사람에게 앱스토어 페이지가 뜬다. */
(function () {
  'use strict';
  var APPS = {
    koide: { name: '코이데', scheme: 'koide', web: 'https://koide.koinobia.com/app/' },
    didako: { name: '디다코', scheme: 'didako', web: 'https://didako.koinobia.com/' }
  };
  var STORE = { koide: '', didako: '' };   // 앱스토어 번호(숫자만). 출시 뒤 채운다
  var MAX = 500, KEEP_MAX = 1500;          // 채워 보내는 글의 최대 길이(질문, 남길 글)

  // 갈 곳마다 [앱 주소, 웹 주소]
  function target(app, to, opt) {
    var a = APPS[app]; if (!a) return null;
    var text = String((opt && opt.text) || '').trim().slice(0, to === 'keep' ? KEEP_MAX : MAX);
    if (app === 'koide') {
      if (to === 'ask' && text) return ['koide://ask?text=' + encodeURIComponent(text), a.web + 'note.html?ask=' + encodeURIComponent(text)];
      if (to === 'church') return ['koide://church', a.web];
      if (to === 'community') return ['koide://community', a.web + 'koinonia.html'];
      return ['koide://', a.web + 'note.html'];
    }
    if (to === 'keep' && text) return ['didako://keep?text=' + encodeURIComponent(text), a.web + 'note/#keep=' + encodeURIComponent(text)];
    return ['didako://', a.web + 'note/'];
  }

  function bridge() {
    return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.familyApps || null;
  }

  function open(app, to, opt) {
    var t = target(app, to, opt); if (!t) return false;
    var b = bridge();
    if (b) { b.postMessage({ url: t[0], web: t[1], store: STORE[app] || '' }); return true; }
    // 옛 판 아이폰 앱(다리 없음): 바깥 주소로 가려 하면 Capacitor가 사파리로 넘긴다
    if (window.Capacitor) { location.href = t[1]; return true; }
    window.open(t[1], '_blank', 'noopener');
    return true;
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-fa-open]') : null;
    if (!el) return;
    e.preventDefault();
    open(el.getAttribute('data-fa-open'), el.getAttribute('data-fa-to') || 'home');
  });

  window.FamilyApps = {
    open: open,
    name: function (app) { return APPS[app] ? APPS[app].name : ''; },
    inApp: function () { return !!bridge(); }
  };
})();
