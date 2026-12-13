/* 꺼 둔 기능 읽기(2026-12-13). 운영자 사이트 [기능]에서 끈 기능을 앱이 열 때 서버(app_features_off, pray-for supabase/059)에서 받아 둔다.
 * 문제가 생긴 기능을 앱 업데이트 없이 끄려고 만들었다. 끌 수 있는 기능(키)은 다섯 개다:
 *   sync 노트 동기화, support 후원 안내(아이폰 앱 안 후원 포함), survey 교회 설문, feedback 의견 보내기, accounts 계정 바꾸기.
 * 공용 부품(family-support.js, family-accounts.js, church-survey.js)은 FamilyFlags.off(키)로 스스로 숨거나 쉰다는 글을 보인다.
 *   앱은 동기화(vaultApi)와 의견 보내기 자리에서 FamilyFlags.off(키)를 보고, 꺼져 있으면 FamilyFlags.msg(키)를 보인다.
 * 받은 목록은 이 기기에 기억해 두고 다음에 열 때 바로 쓴다. 인터넷이 없거나 서버가 답하지 않으면 기억해 둔 목록을 그대로 쓴다.
 * 앱이 다시 보일 때(1분이 지났으면) 한 번 더 받는다. 목록이 바뀌면 window에 'familyflags' 사건을 보낸다.
 * 이 파일이 없거나 서버 설정이 없으면(데모) 모든 기능이 켜진 것으로 본다.
 * 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. 앱 폴더의 복사본은 직접 고치지 않는다. */
(function () {
  var C = window.KOIDE_CONFIG || window.DIDAKO_CONFIG || {};
  var APP = window.KOIDE_CONFIG ? 'koide' : window.DIDAKO_CONFIG ? 'didako' : '';
  var LS = 'family-flags-' + (APP || 'none');
  var MSG = {
    sync: '동기화가 잠시 쉬고 있어요. 기록은 이 기기에 그대로 있어요. 조금 뒤에 다시 이어져요.',
    support: '후원 안내가 잠시 쉬고 있어요. 조금 뒤에 다시 열어 주세요.',
    survey: '교회 설문이 잠시 쉬고 있어요. 조금 뒤에 다시 열어 주세요.',
    feedback: '의견 보내기가 잠시 쉬고 있어요. 조금 뒤에 다시 보내 주세요.',
    accounts: '계정 바꾸기가 잠시 쉬고 있어요. 조금 뒤에 다시 해 주세요.'
  };
  function load() {
    try { var a = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(a) ? a.filter(function (k) { return typeof k === 'string'; }) : []; }
    catch (e) { return []; }
  }
  var offList = load(), last = 0, first = null;
  function fetchNow() {
    if (!APP || !C.SUPABASE_URL || !C.SUPABASE_KEY || !window.fetch) return Promise.resolve();
    last = Date.now();
    return fetch(String(C.SUPABASE_URL).replace(/\/+$/, '') + '/rest/v1/rpc/app_features_off', {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.SUPABASE_KEY }, body: JSON.stringify({ p_app: APP })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.off)) return;   // 서버에 059가 아직 없으면 404: 기억해 둔 목록 그대로
      var n = j.off.filter(function (k) { return typeof k === 'string'; }).sort();
      if (n.join(',') === offList.join(',')) return;
      offList = n;
      try { localStorage.setItem(LS, JSON.stringify(n)); } catch (e) { /* 기억만 못 한다 */ }
      try { window.dispatchEvent(new CustomEvent('familyflags', { detail: { off: n.slice() } })); } catch (e) { /* 옛 브라우저 */ }
    }).catch(function () { /* 인터넷이 없으면 기억해 둔 목록 그대로 */ });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && Date.now() - last > 60000) fetchNow();
  });
  window.FamilyFlags = {
    app: APP,
    /* 이 기능이 꺼져 있나 */
    off: function (k) { return offList.indexOf(k) >= 0; },
    /* 꺼져 있을 때 보일 글 */
    msg: function (k) { return MSG[k] || '이 기능이 잠시 쉬고 있어요. 조금 뒤에 다시 해 주세요.'; },
    list: function () { return offList.slice(); },
    refresh: fetchNow
  };
  first = fetchNow();
  window.FamilyFlags.ready = function (ms) {
    /* 처음 받기를 기다린다(늦으면 ms 뒤에 기억해 둔 목록으로). 링크로 처음 들어온 설문 답하기 쪽처럼 기억해 둔 목록이 없는 곳에서 쓴다 */
    return Promise.race([first, new Promise(function (r) { setTimeout(r, ms || 2500); })]);
  };
})();
