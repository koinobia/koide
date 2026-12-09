/* 뒤로 가기(아이폰 왼쪽 끝에서 뒤로 쓸기 포함) 규칙. 디다코·코이데가 이 한 파일을 같이 쓴다(2026-12-09, 공용 화면 규칙 93번).
 *  ① 공간(교회·공동체·노트) 사이를 오갈 때는 앞 공간 기록을 남기지 않는다. 그 공간에서 쌓인 화면 기록을 걷어 내고 그 자리를 바꿔치기한다.
 *     그래서 노트 첫 화면에서 뒤로 쓸어도 교회·공동체로 가지 않는다. 링크(<a href>)는 이 파일이 가로채고, 코드로 옮길 때는 FamilyBack.go(주소)를 쓴다.
 *  ② 한 공간 안에서 화면을 바꾸면 기록이 한 칸 쌓이고, 뒤로 쓸면 앞 화면으로 돌아온다. 디다코는 #/주소로, 코이데는 FamilyBack.init()으로 한다.
 *  ③ 공간의 첫 화면에는 쌓인 기록이 없다(홈 화면 앱은 쓸어도 그대로, 사파리 탭은 브라우저가 하던 대로).
 *  ④ 기록 칸은 화면을 바꿀 때만 쌓는다. 페이지를 열자마자 쌓으면 아이폰이 그 칸을 빈 화면으로 찍어 쓸 때 까만 화면이 뜬다.
 * 쓰는 법: <script src="family-back.js" data-spaces="공간 이름들"></script>. 공간 이름은 주소 끝 폴더나 파일 이름이다(디다코 "app community note", 코이데 "app note.html koinonia.html").
 *   주소(#/…) 없이 한 페이지 안에서 화면만 바꾸는 앱(코이데)은 스크립트 끝에서 FamilyBack.init({ key: () => 지금 화면 이름(없으면 null), restore: 이름 => 그 화면으로 })을 부르고,
 *   화면을 그린 다음마다 FamilyBack.track()을 부른다.
 * 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. */
(function () {
  var me = document.currentScript;
  var SPACES = ((me && me.getAttribute('data-spaces')) || '').split(/\s+/).filter(Boolean);
  var H = history, push0 = H.pushState.bind(H), rep0 = H.replaceState.bind(H);
  var depth = 0, len = H.length, cfg = null, last = null, busy = false, leaving = false, bootUntil = 0;

  // 칸마다 "이 페이지를 연 칸에서 몇 번째인지"를 적어 둔다. 공간을 옮길 때 그만큼만 되돌아가려고(더 가면 앞 공간으로 넘어간다)
  function stamp(s, d) { var o = {}; if (s && typeof s === 'object') for (var k in s) o[k] = s[k]; o.fbd = d; return o; }
  function stamped() { var s = H.state; return s && typeof s.fbd === 'number' ? s.fbd : null; }
  H.pushState = function (s, t, u) { depth++; len = H.length + 1; return push0(stamp(s, depth), t, u); };
  H.replaceState = function (s, t, u) { return rep0(stamp(s, depth), t, u); };
  // #주소 링크·location.hash로 새 칸이 생기면 적힌 것이 없다. 칸 수가 늘었을 때만 한 칸 더한다(바꿔치기면 그대로라 세지 않는다. 덜 세는 쪽은 앞 공간을 넘지 않아 안전하다)
  function sync() {
    var d = stamped();
    if (d != null) { depth = d; len = H.length; return; }
    if (H.length > len) depth++;
    len = H.length;
    rep0(stamp(H.state, depth), '');
  }
  depth = stamped() || 0; rep0(stamp(H.state, depth), '');
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  function spaceOf(u) {
    var p = u.pathname.replace(/index\.html$/, '').replace(/\/$/, ''), name = p.split('/').pop();
    return SPACES.indexOf(name) >= 0 ? name + u.search : null;
  }
  function go(url) {
    if (leaving) return;
    leaving = true;
    var done = false;
    function nav() { if (done) return; done = true; window.removeEventListener('popstate', nav); location.replace(url); }
    if (depth > 0) {
      document.documentElement.style.visibility = 'hidden';   // 되돌아가는 동안 앞 화면이 잠깐 비치지 않게
      window.addEventListener('popstate', nav); setTimeout(nav, 450);
      try { H.go(-depth); } catch (e) { nav(); }
    } else nav();
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    var to = spaceOf(u), from = spaceOf(location);
    if (!to || !from || to === from) return;
    e.preventDefault();
    go(u.href);
  }, true);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { leaving = false; document.documentElement.style.visibility = ''; } });

  // 한 페이지 안에서 화면만 바꾸는 앱: 화면 이름이 바뀔 때만 한 칸 쌓고, 뒤로 가면 그 화면으로 돌려 놓는다
  function track() {
    if (!cfg || !cfg.key || busy || leaving) return;
    var k = cfg.key();
    if (k == null || k === last) return;
    var first = last === null;
    last = k;
    if (!first && Date.now() > bootUntil) H.pushState({ fb: k }, ''); else H.replaceState({ fb: k }, '');   // 처음 열린 직후 몇 번 그려지는 동안은 쌓지 않고 이름만 바꾼다
  }
  window.addEventListener('popstate', function (e) {
    if (leaving || !cfg || !cfg.restore) return;
    var st = e.state;
    if (!st || typeof st.fb !== 'string') return;
    last = st.fb;   // 탭 바꾸기는 비동기로 그려질 수 있어서 돌아간 칸의 이름을 그대로 둔다
    busy = true;
    try { cfg.restore(st.fb); } catch (err) { /* 못 돌아가면 지금 화면 그대로 */ }
    busy = false;
  });
  window.FamilyBack = {
    init: function (c) { cfg = c; bootUntil = Date.now() + 2500; last = null; track(); },
    track: track,
    go: go
  };
})();
