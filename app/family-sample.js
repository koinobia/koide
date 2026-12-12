/* 처음 쓰는 사람에게 보여 주는 예시 기록(2026-12-12). 디다코 노트와 코이데 노트가 이 한 파일을 같이 쓴다.
 * 예시는 화면에만 그린다. 노트 기록(N, D)에 넣지 않으니 저장·동기화·포도나무·순례길·배지·검색·내보내기에 섞이지 않는다.
 * 보이는 때: 그 칸에 내 기록이 하나도 없고, 이 기기에서 [예시 숨기기]를 누른 적이 없을 때. 내 기록을 처음 남기면 저절로 사라진다.
 * 예시 글(질문·기도제목)은 앱마다 다르니 앱 파일에 두고, 여기에는 "예시" 표, 안내 줄, 숨김 기억, 공통 글만 둔다.
 * 쓰는 법: FamilySample.on('didako-note')      → 보여도 되면 true(숨김 기억 열쇠는 '<앱>-sample-off')
 *          FamilySample.hide('didako-note')    → 숨김을 기억한다
 *          FamilySample.tag()                  → <span class="fsm-tag">예시</span>
 *          FamilySample.bar(글, '숨기기 단추 속성') → 안내 줄과 [예시 숨기기] 단추(예: 'data-act="eg-hide"', 코이데는 'data-a="eg-hide"')
 * 글자 크기·색·여백을 앱 쪽에서 따로 정하지 않는다. 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. */
(function () {
  var CSS = ''
    /* 예시 표: 테마색 연한 바탕의 작은 알약(공용 .fb-kind와 같은 결) */
    + '.fsm-tag{display:inline-block;flex:none;font:600 .72rem/1.6 var(--f-body);color:var(--accent-deep,var(--accent));background:var(--accent-soft);border-radius:var(--r-pill,999px);padding:0 .6em;white-space:nowrap;vertical-align:middle}'
    /* 안내 줄: 왼쪽 작은 회색 글, 오른쪽 글 단추(또는 링크) */
    + '.fsm-bar{display:flex;align-items:center;gap:var(--sp-2,8px);margin:var(--sp-3,14px) 2px 0;font:400 .8125rem/1.5 var(--f-body);color:var(--ink-2)}'
    + '.fsm-bar > span{flex:1;min-width:0;word-break:keep-all}'
    + '.fsm-bar > :is(button,a){flex:none;display:inline-flex;align-items:center;min-height:var(--touch,44px);margin:-12px 0;padding:0 2px;background:none;border:0;color:var(--accent);font:500 .8125rem var(--f-body);white-space:nowrap;text-decoration:none;cursor:pointer}'
    /* 예시 카드 안의 머리 줄(표를 오른쪽 끝에) */
    + '.fsm-head{display:flex;align-items:center;gap:var(--sp-2,8px)}'
    + '.fsm-head > .fsm-tag{margin-left:auto}';
  function inject() {
    if (document.getElementById('fsm-css')) return;
    var s = document.createElement('style'); s.id = 'fsm-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  inject();
  var key = function (app) { return app + '-sample-off'; };
  var T = {
    tag: '예시',
    hide: '예시 숨기기',
    hidden: '예시를 숨겼어요'
  };
  window.FamilySample = {
    T: T,
    on: function (app) { try { return !localStorage.getItem(key(app)); } catch (e) { return true; } },
    hide: function (app) { try { localStorage.setItem(key(app), '1'); } catch (e) { /* 이번 화면에서만 숨긴다 */ } },
    key: key,
    tag: function () { inject(); return '<span class="fsm-tag">' + T.tag + '</span>'; },
    bar: function (text, attr) { inject(); return '<div class="fsm-bar"><span>' + text + '</span><button type="button" ' + attr + '>' + T.hide + '</button></div>'; }
  };
})();
