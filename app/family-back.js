/* 아이폰 왼쪽 끝에서 뒤로 쓸기(홈 화면 앱의 뒤로 가기)를 "앞 화면"으로 보낸다(2026-12-09).
 * 코이데 노트·교회·공동체 화면은 한 페이지 안에서 화면(탭)만 바꿔서 주소 기록이 없다. 그래서 뒤로 쓸면 앱 안이 아니라 앞 페이지(예: 교회)로 나가 버렸다.
 * 하는 일: 페이지를 열 때 기록을 한 칸 더 쌓아 두고, 뒤로 쓸면 그 칸이 먼저 지워진다. 그때 FamilyBack.init(up)으로 받은 up()이 한 단계 위 화면으로 올려 주면(true) 기록을 다시 한 칸 쌓아 앱 안에 머문다.
 * up()이 false(이미 맨 위 화면)면 그제야 진짜로 앞 페이지로 나간다.
 * 쓰는 법: 각 페이지 스크립트 맨 끝에서 FamilyBack.init(() => { ... 위 화면으로 올렸으면 true, 아니면 false }).
 * 디다코는 화면마다 주소(#/…)가 있어서 이 파일이 필요 없다. */
(function () {
  var up = null, leaving = false, armed = false;
  function arm() { try { history.pushState({ fb: 'top' }, ''); armed = true; } catch (e) { armed = false; } }
  function onPop() {
    if (!up || leaving) return;
    var moved = false;
    try { moved = !!up(); } catch (e) { moved = false; }
    if (moved) { arm(); return; }
    // 맨 위 화면이면 진짜로 나간다. 나갈 곳이 없으면(앱을 막 연 첫 화면) 페이지가 그대로 남으니 기록을 다시 쌓는다
    leaving = true;
    history.back();
    setTimeout(function () { if (document.visibilityState === 'visible') { leaving = false; arm(); } }, 500);
  }
  window.FamilyBack = {
    init: function (fn) {
      up = fn;
      if (armed) return;
      try { history.replaceState({ fb: 'base' }, ''); } catch (e) { /* 기록을 못 고쳐도 열린다 */ }
      arm();
      window.addEventListener('popstate', onPop);
      // 앞으로 가기·뒤로 가기로 이 페이지에 다시 돌아왔을 때도 기록 한 칸을 다시 쌓는다
      window.addEventListener('pageshow', function (e) { if (e.persisted) { leaving = false; if (!history.state || history.state.fb !== 'top') arm(); } });
    }
  };
})();
