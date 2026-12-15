/* 방울 안내 두 가지(2026-12-15, ux-common 105번): 따라 하기에 쓰는 코이노비아 방울(family-guide.js)을 다른 두 곳에 쓴다.
 *   ① 새로 생긴 것: 앱이 새로 바뀐 뒤 처음 열면 맨 위에 공지 띠와 같은 모양의 띠로 한 번 묻는다([나중에] [같이 보기]). [같이 보기]를 눌러야 방울이 두세 걸음으로 짚는다.
 *   ② 관리 둘러보기: 관리 화면을 처음 열면 방울이 관리 아래 메뉴 다섯 칸을 차례로 짚는다. 예전 "처음이세요?" 글 상자를 대신한다.
 * 두 가지 모두 한 번만(이 기기에 기억), 사용법의 "방울 안내"에서 다시 보고, 저절로 보여 주기를 끌 수 있다.
 * 디다코 교회 앱과 코이데 앱(관리 화면이 있는 두 앱)이 같이 쓴다. 원본은 gbs shared/family-ui/에만 두고 sync.sh로 복사한다.
 * 띠 모양은 공지 띠(family-notice.js의 .fn-band)를 그대로 쓰고, 이 파일은 왼쪽 위 작은 방울만 더한다.
 *
 * 쓰는 법(앱)
 *   FamilyTours.off(app) / FamilyTours.setOff(app, 참거짓)          저절로 보여 주기를 껐는지
 *   FamilyTours.seen(app, 종류, 사람) / FamilyTours.markSeen(...)   한 번 본 것 기억(종류: 'admin' 등)
 *   FamilyTours.news({ app, id, title, body, returning, ready, start })
 *       id: 이번 새로 생긴 것 묶음 이름(바뀌면 다시 묻는다). returning(): 예전부터 쓰던 사람인지(처음 쓰는 사람에게는 묻지 않고 본 것으로 적는다)
 *       ready(): 지금 띄워도 되는지(앱 화면이 그려졌고 다른 창이 없을 때). start(): [같이 보기]를 누르면 걸음을 돌린다
 *   FamilyTours.newsSteps(o)  → 이번 새로 생긴 것 걸음(FamilyTours.NEWS_ID가 묶음 이름)
 *   FamilyTours.adminSteps(o) → 관리 둘러보기 걸음(FamilyGuide.run에 넘긴다). o는 아래 함수 설명
 * 두 노트(디다코 노트·코이데 기도 노트)도 쓴다(2026-12-15): 동기화 권하기·위젯 알리기 알림 판(FamilyTours.nudge, ux-common 107번)
 */
window.FamilyTours = (function () {
  'use strict';
  var MARK = 'M683.7 833.0C581.9 825.4 479.3 746.8 423.7 633.8C412.1 610.4 400.7 580.8 402.5 579.2C403.7 578.2 443.4 562.0 444.8 562.0C445.3 562.0 447.0 565.5 448.5 569.8C461.4 606.3 482.8 642.4 509.2 672.1C576.6 747.6 676.9 780.7 741.5 748.8C774.6 732.4 790.1 700.6 783.5 662.4C781.4 650.4 778.0 640.5 771.4 627.5C763.5 611.6 754.4 599.4 738.9 583.9L725.3 570.2L729.1 542.4C731.2 527.0 733.0 514.4 733.0 514.2C733.1 513.4 751.4 525.7 762.7 534.2C829.8 584.3 863.5 655.4 851.0 720.0C842.8 762.4 814.2 798.5 774.0 817.4C747.1 829.9 715.6 835.4 683.7 833.0ZM357.0 826.0C304.6 818.8 263.3 791.8 242.2 751.1C214.8 698.4 223.3 635.7 265.3 579.0C275.0 565.9 299.9 541.4 314.5 530.4C349.0 504.6 390.2 485.2 434.5 474.1C472.1 464.7 502.7 461.4 544.0 462.3C570.0 462.9 583.6 464.2 606.2 468.1C617.0 469.9 619.0 470.6 619.0 472.1C619.0 474.3 613.1 517.2 612.8 517.6C612.6 517.7 609.2 517.2 605.1 516.4C523.2 500.8 434.9 520.6 371.6 568.8C359.1 578.3 340.5 596.7 332.2 607.8C300.9 649.6 293.7 693.7 312.9 726.0C317.4 733.5 327.0 743.8 334.0 748.7C345.4 756.5 361.4 762.8 376.8 765.5C388.2 767.5 413.5 767.5 426.0 765.5C436.0 763.9 456.1 758.8 461.5 756.6L464.7 755.2L486.6 772.2C498.6 781.5 508.9 789.5 509.3 789.9C510.2 790.8 495.8 798.5 481.1 805.0C461.8 813.4 436.7 821.0 416.0 824.6C405.0 826.5 367.2 827.4 357.0 826.0ZM585.7 699.3L567.0 684.8L570.0 681.1C588.6 659.0 602.5 637.9 614.0 614.5C627.1 588.0 634.6 566.1 640.0 539.0C644.3 517.5 645.3 506.7 645.4 484.5C645.4 446.5 639.1 416.4 625.0 387.5C617.3 371.7 610.4 361.6 599.8 350.4C580.8 330.6 560.7 321.0 538.0 321.0C516.0 321.0 495.9 330.2 477.8 348.5C457.0 369.5 443.3 397.6 435.5 435.6C435.1 437.3 430.1 439.7 409.1 448.4C394.8 454.2 382.8 459.0 382.4 459.0C381.5 459.0 382.7 439.8 384.6 424.2C394.7 339.6 439.7 274.8 503.2 253.5C516.8 249.0 529.6 247.0 545.6 247.0C582.0 247.0 615.3 260.9 643.4 288.0C660.4 304.4 671.1 319.1 681.9 340.7C725.9 429.0 712.4 552.9 647.5 656.5C635.6 675.5 622.0 693.7 606.5 711.6L604.5 713.9L585.7 699.3Z';
  var CSS = '.ft-orb{display:inline-grid;place-items:center;vertical-align:-6px;width:24px;height:24px;margin-right:var(--sp-2,8px);border-radius:50%;background:#142230;box-shadow:inset 0 0 0 1px rgb(255 255 255 / .35)}'
    + '.ft-orb svg{width:17px;height:17px;fill:#F4EFE4}'
    // 위젯 알리기의 위젯 모양 그림(아이폰 위젯 '그림 위 유리'를 작게 본뜬 것)과 세 걸음
    + '.ft-wg{display:flex;gap:var(--sp-3,12px);align-items:center}'
    + '.ft-wg-pic{flex:0 0 116px;height:116px;border-radius:24px;background:var(--accent) center/cover;position:relative;overflow:hidden;box-shadow:0 6px 18px rgb(0 0 0 / .18)}'
    + '.ft-wg-glass{position:absolute;left:8px;right:8px;bottom:8px;padding:7px 9px;border-radius:14px;background:rgb(255 255 255 / .6);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:var(--f-display,serif);color:#1d1b18;display:flex;flex-direction:column;gap:2px}'
    + '.ft-wg-glass span{font-size:10px;opacity:.75}.ft-wg-glass b{font-size:11.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all}'
    + '.ft-wg-steps{margin:0;padding:0;list-style:none;display:grid;gap:var(--sp-2,8px);font-size:var(--fs-label,14px);line-height:1.4;word-break:keep-all;flex:1;min-width:0}'
    + '.ft-wg-steps li{display:flex;gap:var(--sp-2,8px);align-items:flex-start}'
    + '.ft-wg-steps b{flex:0 0 20px;height:20px;margin-top:1px;border-radius:50%;background:var(--accent);color:var(--on-accent,#fff);display:grid;place-items:center;font-size:11px}';
  function css() { if (window.FamilyNotice && FamilyNotice.css) FamilyNotice.css(); if (document.getElementById('ft-css')) return; var s = document.createElement('style'); s.id = 'ft-css'; s.textContent = CSS; document.head.appendChild(s); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* 이번만 */ } }
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // 저절로 보여 주기(사용법의 방울 안내 스위치). 꺼도 사용법에서 직접 누르면 보인다
  var offKey = function (app) { return 'family-tours-off:' + app; };
  function off(app) { return get(offKey(app)) === '1'; }
  function setOff(app, v) { put(offKey(app), v ? '1' : ''); }
  // 한 번 본 것: 종류마다, 사람마다(관리 둘러보기는 계정마다 따로)
  var seenKey = function (app, kind, who) { return 'family-tour:' + app + ':' + kind + ':' + (who || ''); };
  function seen(app, kind, who) { return !!get(seenKey(app, kind, who)); }
  function markSeen(app, kind, who) { put(seenKey(app, kind, who), today()); }

  // ── ① 새로 생긴 것 띠 ──
  var band = null;
  function closeBand() { if (band) { band.remove(); band = null; } }
  function showBand(o, done) {
    css(); closeBand();
    var b = document.createElement('div');
    b.className = 'fn-band ft-band'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', '새로 생긴 것');
    b.innerHTML = '<p class="fn-tag"><span class="ft-orb" aria-hidden="true"><svg viewBox="190 190 700 700"><path d="' + MARK + '"/></svg></span>새로 생긴 것</p>'
      + '<button class="fn-x" type="button" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '<p class="fn-t"></p><p class="fn-b"></p>'
      + '<div class="fn-acts"><button class="fn-pill" type="button" data-ft="later">나중에</button><button class="fn-pill pri" type="button" data-ft="go">같이 보기</button></div>';
    b.querySelector('.fn-t').textContent = o.title || '';
    b.querySelector('.fn-b').textContent = o.body || '';
    b.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      closeBand(); done();
      if (t.dataset.ft === 'go' && o.start) o.start();
    });
    document.body.appendChild(b); band = b;
  }
  var NKEY = function (app) { return 'family-news:' + app; };
  function newsDue(app, id) { return get(NKEY(app)) !== id; }
  // 앱을 연 뒤 준비되면 한 번 묻는다. 다른 띠(공지)나 안내가 떠 있으면 기다리고, 이번에 이미 방울 안내가 돌았으면 다음에 연 때로 미룬다
  function news(o) {
    if (!o || !o.app || !o.id || !newsDue(o.app, o.id)) return;
    var tries = 0;
    (function wait() {
      if (!newsDue(o.app, o.id) || band) return;
      var guide = window.FamilyGuide;
      if (guide && guide.ran && guide.ran()) return;   // 이번에 다른 안내를 봤으면 오늘은 묻지 않는다
      var busy = document.querySelector('.fn-band, .fn-ov') || (guide && guide.running()) || !safe(o.ready);
      if (busy) { if (++tries < 40) setTimeout(wait, 1500); return; }
      // 처음 쓰는 사람이거나 저절로 보여 주기를 껐으면 묻지 않고 본 것으로 적는다(사용법에서는 그대로 볼 수 있다)
      if (!safe(o.returning) || off(o.app)) { put(NKEY(o.app), o.id); return; }
      showBand(o, function () { put(NKEY(o.app), o.id); });
    })();
  }
  function safe(f) { try { return typeof f === 'function' ? !!f() : !!f; } catch (e) { return false; } }

  // ── ② 관리 둘러보기 걸음(두 앱 같은 글) ──
  //  o = {
  //    tab(k)  관리 아래 메뉴(휴대폰)나 위쪽 메뉴(PC)의 보이는 칸 단추. k: todo, dept, mid(코이데 pray, 디다코 book), stats, more
  //    at(k)   그 칸이 열렸는지        bar()  보이는 관리 메뉴 막대       sw()  [교회 이름 | 관리] 전환(교인이면서 관리자일 때만 보임)
  //    todo(), first(), dept(), midEl(), stats(), more(), guide()   칸마다 비출 곳(first: 새 교회 첫 할 일 카드가 있으면)
  //    mid: 'book' | 'pray', church: 교회 전체를 맡았는지(아니면 한 부서), group: 소그룹 이름(사랑방 등), lock: 관리자도 못 보는 것
  //  }
  function adminSteps(o) {
    var where = o.church ? '교회' : '부서';
    var isNew = !!(o.first && safe(o.first));
    var mid = o.mid === 'pray'
      ? ['기도로 가 볼게요.', '이번 달 부서 모두가 함께 기도할 제목을 올리는 곳이에요.' + (o.church ? ' 부서를 고르면 그 부서 기도 칸으로 가요.' : '')]
      : ['교재로 가 볼게요.', '부서가 함께 읽는 교재예요. 교재를 누르면 과를 열 날을 정하고, 새 교재도 여기서 만들어요.'];
    var tabStep = function (k, title, text) { return { title: title, mode: 'tap', target: function () { return o.tab(k); }, done: function () { return o.at(k); }, text: text }; };
    var look = function (k, el, text) { return { mode: 'next', target: el, wait: function () { return o.at(k); }, text: text }; };
    return [
      { title: '시작', mode: 'next', target: o.bar, text: where + ' 관리를 맡아 주셔서 고마워요. 관리 메뉴는 다섯 칸이에요. 한 칸씩 같이 둘러볼게요.' },
      { title: '전환', mode: 'next', target: o.sw, skip: function () { return !(o.sw && o.sw()); }, text: '위의 이 단추로 교인 화면과 관리 화면을 오가요. 지금은 관리 쪽이에요.' },
      isNew
        ? { title: '할 일', mode: 'next', target: o.first, text: '새 교회는 이 순서로 시작해요. 부서를 먼저 만들고, 사랑방과 초대 링크로 이어 가요.' }
        : { title: '할 일', mode: 'next', target: o.todo, text: (o.church ? '할 일에는 부서마다 처리할 것이 모여요.' : '할 일에는 이 부서에서 처리할 것이 모여요.') + ' 연결 신청이나 의견이 오면 여기서 챙겨요.' },
      tabStep('dept', '부서', '부서로 가 볼게요.'),
      look('dept', o.dept, o.church ? '부서마다 카드가 있어요. 누르면 그 부서 안에서 ' + (o.group || '사랑방') + '을 만들고 리더를 정해요.' : '이 부서의 ' + (o.group || '사랑방') + '과 리더를 챙기는 곳이에요.'),
      tabStep('mid', o.mid === 'pray' ? '기도' : '교재', mid[0]),
      look('mid', o.midEl, mid[1]),
      tabStep('stats', '분석', '분석으로 가 볼게요.'),
      look('stats', o.stats, where + ' 전체 합계만 보여요. ' + (o.lock || '누가 무엇을 썼는지는') + ' 관리자도 볼 수 없어요.'),
      tabStep('more', '더보기', '마지막으로 더보기예요.'),
      look('more', o.more, '변경 기록과 사용 안내서처럼 관리에 쓰는 것이 여기에 모여 있어요.'),
      { title: '끝', mode: 'next', target: o.guide, nextLabel: '시작하기', text: '이 안내는 사용법에서 언제든 다시 볼 수 있어요. ' + (isNew ? '이제 부서 만들기부터 시작해 볼까요?' : '이제 할 일부터 시작해 볼까요?') }
    ];
  }
  // ── 이번에 새로 생긴 것(2026-12-15 묶음): 아래 메뉴 이름, 공지와 문의. 다음 묶음은 NEWS_ID와 걸음 글을 바꾼다(두 앱 같은 글) ──
  //  o = { bar() 보이는 메뉴 막대, moreTab() 더보기 칸, atMore() 더보기가 열렸는지, notice() 공지와 문의 줄, guide() 사용법 줄 }
  var NEWS_ID = '2026-12-15';
  function newsSteps(o) {
    return [
      { title: '새로 생긴 것 1', mode: 'next', target: o.bar, text: '메뉴 칸에 이름이 생겼어요. 그림만 보고 헷갈리지 않게 했어요.' },
      { title: '새로 생긴 것 2', mode: 'tap', target: o.moreTab, done: o.atMore, text: '두 번째는 더보기 안에 있어요. 가 볼게요.' },
      { mode: 'next', target: o.notice, wait: o.atMore, text: '공지와 문의가 생겼어요. 궁금한 걸 보내면 운영자가 여기로 답해 드려요.' },
      { title: '끝', mode: 'next', target: o.guide, nextLabel: '다 봤어요', text: '새로 생긴 것은 사용법에서 언제든 다시 볼 수 있어요.' }
    ];
  }
  // 칸 안에서 비출 곳 찾기: 선택자 여럿 중 처음으로 보이는 것
  function pick(root, sels) {
    var r = typeof root === 'string' ? document.querySelector(root) : root; if (!r) return null;
    for (var i = 0; i < sels.length; i++) {
      var list = r.querySelectorAll(sels[i]);
      for (var j = 0; j < list.length; j++) { var q = list[j].getBoundingClientRect(); if (q.width > 0 && q.height > 0) return list[j]; }
    }
    return null;
  }
  function visible(sel) { var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) { var q = l[i].getBoundingClientRect(); if (q.width > 0 && q.height > 0) return l[i]; } return null; }

  // ── ③ 알림 판 두 가지(2026-12-15, 두 노트, ux-common 107번): 동기화 권하기·위젯 알리기 ──
  //  방울이 나오면 중요한 일이 되게 아껴 쓴다: 종류마다 이 기기에서 한 번, 앱을 연 동안 다른 방울 안내가 이미 돌았으면 다음에, 저절로 보여 주기를 껐으면 나오지 않는다
  //  FamilyTours.nudge({ app, kind, due(), ready(), steps, onGo() })   due: 때가 됐는지(기록 열 개 등), ready: 지금 띄워도 되는지(화면이 그려졌고 창이 없을 때)
  //  FamilyTours.useDay(app) → 이 앱을 쓴 서로 다른 날 수(셋까지만 센다)     FamilyTours.ios() → 아이폰 앱 안인지(위젯은 아이폰 앱에만 있다)
  var DAYS = function (app) { return 'family-days:' + app; };
  function useDay(app) {
    var l = []; try { l = JSON.parse(get(DAYS(app)) || '[]'); } catch (e) { l = []; }
    if (!Array.isArray(l)) l = [];
    var t = today(); if (l.indexOf(t) < 0 && l.length < 3) { l.push(t); put(DAYS(app), JSON.stringify(l)); }
    return l.length;
  }
  function ios() { try { var C = window.Capacitor; return !!(C && (C.getPlatform ? C.getPlatform() === 'ios' : C.isNativePlatform && C.isNativePlatform())); } catch (e) { return false; } }
  function nudge(o) {
    if (!o || off(o.app) || seen(o.app, o.kind, '') || !safe(o.due)) return false;
    var guide = window.FamilyGuide;
    if (!guide || guide.running() || guide.ran() || band || document.querySelector('.fn-band, .fn-ov') || !safe(o.ready)) return false;
    markSeen(o.app, o.kind, '');
    return guide.run(o.steps, { nudge: true, onDone: function (r) { if (r && !r.skipped && o.onGo) o.onGo(); } });
  }
  // 동기화 권하기: 기록이 열 개 쌓였는데 동기화를 켜지 않았을 때 한 번. [동기화 켜기]는 앱이 계정과 동기화 화면으로 데려간다
  function syncSteps() {
    return [{ title: '기록 지키기', mode: 'next', target: null, laterLabel: '나중에', nextLabel: '동기화 켜기',
      text: '기록이 많이 쌓였어요. 기록을 지키고 싶다면 동기화를 켜 두시는 걸 추천드려요.☺️' }];   // 글은 사용자가 준 그대로(2026-12-15)
  }
  // 위젯 알리기: 아이폰 앱에서 서로 다른 날 사흘 쓴 뒤 한 번. 홈 화면은 앱이 비출 수 없어서 위젯 모양 그림과 세 걸음을 보여 준다
  //  o = { name: '디다코', img: 그림 주소, label: '오늘의 질문', line: 위젯에 보일 한 줄 }
  function widgetSteps(o) {
    var e = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var step = function (n, t) { return '<li><b aria-hidden="true">' + n + '</b><span>' + t + '</span></li>'; };
    var extra = function () {
      css();
      return '<div class="ft-wg"><div class="ft-wg-pic" aria-hidden="true"' + (o.img ? ' style="background-image:url(\'' + e(o.img) + '\')"' : '') + '><div class="ft-wg-glass"><span>' + e(o.label) + '</span><b>' + e(o.line) + '</b></div></div>'
        + '<ol class="ft-wg-steps">' + step(1, '홈 화면 빈 곳을 꾹 눌러요') + step(2, '왼쪽 위 [편집] › [위젯 추가]') + step(3, "'" + e(o.name) + "'를 찾아 크기를 골라요") + '</ol></div>';
    };
    return [
      { title: '홈 화면 위젯', mode: 'next', target: null, laterLabel: '괜찮아요', nextLabel: '놓는 법 보기',
        text: '요즘 꾸준히 오시네요. 홈 화면에 위젯을 놓을 수 있다는 사실, 알고 계셨나요?😊' },   // 글은 사용자가 준 그대로(2026-12-15)
      { mode: 'next', target: null, nextLabel: '알겠어요', extra: extra, text: '홈 화면에서 이렇게 해 보세요.' }
    ];
  }

  return { NEWS_ID: NEWS_ID, newsSteps: newsSteps, nudge: nudge, syncSteps: syncSteps, widgetSteps: widgetSteps, useDay: useDay, ios: ios, off: off, setOff: setOff, seen: seen, markSeen: markSeen, news: news, newsDue: newsDue, closeBand: closeBand, adminSteps: adminSteps, pick: pick, visible: visible };
})();
