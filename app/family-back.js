/* 뒤로 가기(아이폰 왼쪽 끝에서 뒤로 쓸기 포함)가 어디로 가는지 정하는 규칙(2026-12-09, 공용 화면 규칙 93번).
 *  ① 공간(코이데 교회·공동체·노트) 사이를 오갈 때는 앞 공간 기록을 남기지 않는다. 그래서 노트 첫 화면에서 뒤로 쓸어도 교회로 가지 않는다.
 *     링크(<a href>)는 이 파일이 가로채고, 코드로 옮길 때는 FamilyBack.go(주소)를 쓴다. 한 공간에서 쌓은 화면 기록은 모두 걷어 내고 바꿔치기한다.
 *  ② 한 공간 안에서 화면(탭·하위 화면·떠 있는 창)을 바꾸면 주소 기록이 한 칸 쌓인다. 뒤로 쓸면 앞 화면으로 돌아간다(디다코는 #/주소로 같은 일을 한다).
 *  ③ 공간의 첫 화면에는 쌓인 기록이 없다. 홈 화면 앱은 아무 일도 없고, 사파리 탭은 브라우저가 하던 대로 한다.
 * 기록은 화면을 바꿀 때만 쌓는다. 페이지를 열자마자 미리 쌓아 두면 아이폰이 그 칸의 화면 사진을 빈 화면으로 찍어서 쓸 때 까만 화면이 뜬다.
 * 쓰는 법: 페이지 스크립트 맨 끝에서 FamilyBack.init({ key: () => 지금 화면 이름(없으면 null), restore: 이름 => 그 화면으로 돌아가기 })
 *          화면을 그린 다음마다 FamilyBack.track()을 부른다(render를 감싸서 부른다). */
(function () {
  var cfg = null, last = null, idx = 0, busy = false, leaving = false, bootUntil = 0;
  var SPACES = ['note.html', 'index.html', 'koinonia.html'];
  function pageName(p) { var n = p.split('/').pop(); return n === '' ? 'index.html' : n; }
  function put(key, push) {
    var st = { fb: key, i: push ? idx + 1 : idx };
    try { if (push) history.pushState(st, ''); else history.replaceState(st, ''); idx = st.i; } catch (e) { /* 기록을 못 고쳐도 화면은 그대로 둔다 */ }
  }
  function track() {
    if (!cfg || !cfg.key || busy || leaving) return;
    var k = cfg.key();
    if (k == null || k === last) return;
    var first = last === null;
    last = k;
    put(k, !first && Date.now() > bootUntil);   // 처음 열린 직후 몇 번 그려지는 동안은 기록을 쌓지 않고 지금 칸의 이름만 바꾼다
  }
  function onPop(e) {
    if (leaving || !cfg || !cfg.restore) return;
    var st = e.state;
    if (!st || typeof st.fb !== 'string') return;
    idx = typeof st.i === 'number' ? st.i : idx;
    last = st.fb;
    busy = true;
    try { cfg.restore(st.fb); } catch (err) { /* 못 돌아가면 지금 화면 그대로 */ }
    busy = false;   // 탭 바꾸기는 비동기로 그려질 수 있어서, 지금 화면 이름을 다시 읽지 않고 돌아간 칸의 이름을 그대로 둔다
  }
  // 공간을 옮긴다: 이 공간에서 쌓은 기록을 걷어 내고 그 자리를 바꿔치기한다
  function go(url) {
    if (leaving) return;
    leaving = true;
    var done = false;
    function nav() { if (done) return; done = true; window.removeEventListener('popstate', nav); location.replace(url); }
    if (idx > 0) { window.addEventListener('popstate', nav); setTimeout(nav, 450); try { history.go(-idx); } catch (e) { nav(); } }
    else nav();
  }
  // 다른 공간으로 가는 링크는 기록을 남기지 않는다
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (u.origin !== location.origin || SPACES.indexOf(pageName(u.pathname)) < 0) return;
    if (pageName(u.pathname) === pageName(location.pathname) && u.search === location.search) return;
    e.preventDefault();
    go(u.href);
  }, true);
  window.addEventListener('pageshow', function (e) { if (e.persisted) leaving = false; });
  window.FamilyBack = {
    init: function (c) {
      cfg = c; bootUntil = Date.now() + 2500;
      var st = history.state;
      idx = st && typeof st.i === 'number' ? st.i : 0;
      window.addEventListener('popstate', onPop);
      last = null; track();
    },
    track: track,
    go: go
  };
})();
