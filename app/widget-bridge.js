/* 아이폰 앱(native/koide) 안에서만 일하는 작은 다리.
   노트에서 고른 색 테마·화면 모드와 "오늘 기도할 개수·기도한 개수"(숫자 둘), 오늘 기도할 제목 세 줄까지를 앱에 알려 주면, 앱이 홈 화면 위젯에 전해서 위젯이 노트와 같은 색으로 보여 준다(2026-12-12).
   사파리·홈 화면 앱(웹)에는 앱이 만든 통로(window.webkit.messageHandlers.koideWidget)가 없어서 아무 일도 하지 않는다.
   보내는 것은 색 테마 이름, 화면 모드 이름, 날짜, 개수 둘, 지금 걷는 순례길의 이름표와 구간 숫자 둘, 오늘 기도할 제목(누구를 위한 것인지·글 한 줄·기도했는지, 세 개까지)이다.
   제목 글과 이름은 사용자가 2026-12-12에 위젯에서 보고 싶다고 해서 넣었다. 폰 안의 공유 서랍에만 가고 서버로는 가지 않으며, 위젯은 폰이 잠겨 있으면 글을 가린다. 응답·감사·로그인 정보는 보내지 않는다.
   노트가 window.KoideWidgetState()를 만들어 두면 그 값을 쓴다. 데모·연습·장면 화면에서는 null이라 아무것도 보내지 않는다. */
(function () {
  var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.koideWidget;
  if (!h) return;
  var ACCENTS = ['green', 'amber', 'blue', 'rose', 'ink', 'paper'], last = '';
  function num(n, max) { n = Math.floor(Number(n)); return n >= 0 ? Math.min(n, max || 3) : 0; }
  var ROADS = ['abraham', 'joseph', 'wild', 'land', 'david', 'elijah', 'jonah', 'home', 'jesus', 'paul', 'advent', 'lent', 'easter'];
  var cleared = false;
  function sync() {
    if (cleared) return;
    try {
      var st = typeof window.KoideWidgetState === 'function' ? window.KoideWidgetState() : null;
      if (!st) return;   // 노트가 아직 준비되지 않았거나 데모·연습 화면이다
      var p = JSON.parse(localStorage.getItem('koide-pref') || '{}');
      var accent = ACCENTS.indexOf(p.accent) >= 0 ? p.accent : 'green', mode = p.mode === 'light' || p.mode === 'dark' ? p.mode : 'auto';
      var day = /^\d{4}-\d{2}-\d{2}$/.test(String(st.day)) ? String(st.day) : '', total = num(st.total), done = Math.min(num(st.done), total);
      var pgId = ROADS.indexOf(st.pgId) >= 0 ? st.pgId : '', pgN = pgId ? num(st.pgN, 60) : 0, pgK = Math.min(num(st.pgK, 60), pgN);
      // 오늘 기도할 제목: 이름은 20자, 글은 80자까지 자른다(위젯에는 한두 줄만 보인다)
      var items = (Array.isArray(st.items) ? st.items : []).slice(0, 3).map(function (i) {
        return { t: String(i && i.t || '').slice(0, 20), x: String(i && i.x || '').slice(0, 80), d: !!(i && i.d) };
      }).filter(function (i) { return i.x; });
      var key = JSON.stringify([accent, mode, day, total, done, pgId, pgK, pgN, items]);
      if (key === last) return;
      last = key;
      h.postMessage({ accent: accent, mode: mode, day: day, total: total, done: done, pgId: pgId, pgK: pgK, pgN: pgN, items: items });
    } catch (e) { /* 보내지 못해도 노트는 그대로 쓴다 */ }
  }
  // 로그아웃·탈퇴 때: 위젯에 남은 기도제목 글과 숫자를 지운다(색 설정은 그대로). 이 화면을 떠나는 동안(pagehide)에도 다시 보내지 않게 막아 두고, 다시 로그인해 노트가 새로 열리면 sync가 새로 채운다
  function clear() {
    try { cleared = true; last = ''; h.postMessage({ clear: true }); } catch (e) { /* 지우지 못해도 로그아웃은 그대로 한다 */ }
  }
  window.KoideWidget = { sync: sync, clear: clear };
  // 앱을 다시 열거나 닫을 때도 한 번 보낸다(다른 기기에서 받은 기록이 들어왔을 수 있다). 바뀐 것이 없으면 아무것도 보내지 않는다
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', sync);
})();
