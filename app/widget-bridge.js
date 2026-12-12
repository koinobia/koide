/* 아이폰 앱(native/koide) 안에서만 일하는 작은 다리.
   노트에서 고른 색 테마·화면 모드와 "오늘 기도할 개수·기도한 개수"(숫자 둘)를 앱에 알려 주면, 앱이 홈 화면 위젯에 전해서 위젯이 노트와 같은 색으로 개수를 보여 준다(2026-12-12).
   사파리·홈 화면 앱(웹)에는 앱이 만든 통로(window.webkit.messageHandlers.koideWidget)가 없어서 아무 일도 하지 않는다.
   보내는 것은 색 테마 이름, 화면 모드 이름, 날짜, 개수 둘, 지금 걷는 순례길의 이름표와 구간 숫자 둘뿐이다(순례길 위젯, 2026-12-12). 기도제목 글·사람 이름·응답·감사·로그인 정보는 보내지 않는다(잠금 화면은 남이 볼 수 있다. AGENTS.md 데이터와 비밀값).
   노트가 window.KoideWidgetState()를 만들어 두면 그 값을 쓴다. 데모·연습·장면 화면에서는 null이라 아무것도 보내지 않는다. */
(function () {
  var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.koideWidget;
  if (!h) return;
  var ACCENTS = ['green', 'amber', 'blue', 'rose', 'ink', 'paper'], last = '';
  function num(n, max) { n = Math.floor(Number(n)); return n >= 0 ? Math.min(n, max || 3) : 0; }
  var ROADS = ['abraham', 'joseph', 'wild', 'land', 'david', 'elijah', 'jonah', 'home', 'jesus', 'paul', 'advent', 'lent', 'easter'];
  function sync() {
    try {
      var st = typeof window.KoideWidgetState === 'function' ? window.KoideWidgetState() : null;
      if (!st) return;   // 노트가 아직 준비되지 않았거나 데모·연습 화면이다
      var p = JSON.parse(localStorage.getItem('koide-pref') || '{}');
      var accent = ACCENTS.indexOf(p.accent) >= 0 ? p.accent : 'green', mode = p.mode === 'light' || p.mode === 'dark' ? p.mode : 'auto';
      var day = /^\d{4}-\d{2}-\d{2}$/.test(String(st.day)) ? String(st.day) : '', total = num(st.total), done = Math.min(num(st.done), total);
      var pgId = ROADS.indexOf(st.pgId) >= 0 ? st.pgId : '', pgN = pgId ? num(st.pgN, 60) : 0, pgK = Math.min(num(st.pgK, 60), pgN);
      var key = [accent, mode, day, total, done, pgId, pgK, pgN].join('/');
      if (key === last) return;
      last = key;
      h.postMessage({ accent: accent, mode: mode, day: day, total: total, done: done, pgId: pgId, pgK: pgK, pgN: pgN });
    } catch (e) { /* 보내지 못해도 노트는 그대로 쓴다 */ }
  }
  window.KoideWidget = { sync: sync };
  // 앱을 다시 열거나 닫을 때도 한 번 보낸다(다른 기기에서 받은 기록이 들어왔을 수 있다). 바뀐 것이 없으면 아무것도 보내지 않는다
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', sync);
})();
