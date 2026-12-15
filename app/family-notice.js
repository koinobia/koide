/* 공지·문의·업데이트 안내(2026-12-13). 디다코 노트·교회·공동체와 코이데 노트·앱(교회·공동체)이 이 한 파일을 같이 쓴다(원본: gbs shared/family-ui, sync.sh로 복사).
 * 하는 일
 *   ① 공지 띠: 운영자 사이트 [공지]에서 쓴 글(지금 보이는 것)을 화면 맨 위에 떠 있는 띠로 하나씩 보여 준다. 닫으면 이 기기에 기억해 다시 띄우지 않는다.
 *   ② 문의 답 띠: 내가 보낸 문의에 운영자가 답하면 "보내 주신 문의에 답이 왔어요" 띠를 띄우고, [보기]를 누르면 공지와 문의 화면이 열린다.
 *   ③ 업데이트 안내(아이폰 앱 안에서만): 앱 버전이 운영자 사이트에서 정한 기준보다 낮으면 띠(권함, 사흘 뒤 다시)나 전체 화면(꼭)을 띄운다.
 *      앱 버전은 아이폰 앱(Swift)이 문서가 열리기 전에 window.FAMILY_NATIVE_VER에 넣어 준다. 버전을 모르면 아무것도 띄우지 않는다.
 *   ④ 공지와 문의 화면(전체 화면): 지금 공지, 문의 보내기(로그인한 사람만, 1000자), 내 문의와 답.
 * 서버: pray-for supabase/057_notice_inquiry_version.sql(notice_active·app_version_check는 로그인 없이, inquiry_*는 로그인한 채로).
 *   세션은 화면이 쓰는 Supabase 기억 자리(코이데 koide-note-sb, 디다코 didako-note-sb)에서 읽기만 한다. 서버 SQL이 아직 없거나 연결이 안 되면 조용히 아무것도 띄우지 않는다.
 * 쓰는 법(화면 파일): family-notice.js를 불러온 뒤
 *   FamilyNotice.init({ app: 'koide'|'didako', place: 'note'|'church'|'community', url, key, toast: 글 => 알림, ver: '앱 판(문의에 적는다, 없으면 아이폰 앱 버전)', demo: true|false })
 *   더보기 줄에는 data-fn-open을 단 단추(또는 링크)를 두면 누름은 이 파일이 받아 공지와 문의 화면을 연다.
 *   데모(?demo)에서는 서버를 부르지 않고 지어낸 공지와 문의를 화면에만 보인다. 띠는 주소에 fn-demo가 있을 때만 띄운다(화면 확인용).
 * 글과 모양은 이 파일 한 곳에서 정한다. 색·여백·둥글기는 공용 이름표만 쓴다. 고칠 때는 원본만 고치고 sync.sh로 복사한다. */
(function () {
  'use strict';
  var STORE = { koide: 'koide-note-sb', didako: 'didako-note-sb' };
  var NAME = { koide: '코이데', didako: '디다코' };
  var TIP = '코이노비아 운영자가 읽고 이 화면에 답해요. 답이 오면 앱을 열 때 알려 드려요. 문의는 13개월 동안 보관해요.';
  var HARD_TIP = '이 버전에서는 바뀐 서버와 맞지 않는 곳이 있어서 더 쓸 수 없어요. 앱스토어에서 업데이트하면 기록은 그대로 이어져요.';
  var MAX = 1000, AGAIN = 30 * 60 * 1000, LATER = 3 * 24 * 60 * 60 * 1000;
  var C = null, notices = [], mine = null, ver = null, queue = [], band = null, ov = null, hard = null;
  var ui = { text: '', sending: false, err: '' }, lastLoad = 0, loading = false, pushed = false;
  var ICON = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var CSS = ''
    // 떠 있는 띠
    + '.fn-band{position:fixed;z-index:2500;top:calc(env(safe-area-inset-top,0px) + var(--sp-2,8px));left:var(--sp-3,12px);right:var(--sp-3,12px);max-width:560px;margin:0 auto;box-sizing:border-box;padding:var(--sp-3,12px) var(--sp-3,12px) var(--sp-3,12px) var(--sp-4,16px);background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg,16px);box-shadow:0 10px 28px var(--shadow);display:grid;grid-template-columns:1fr auto;gap:var(--sp-1,4px) var(--sp-2,8px);font-family:var(--f-body);animation:fn-in .22s ease-out}'
    + '.fn-band.warn{border-color:var(--warn)}'
    + '@keyframes fn-in{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}'
    + '@media (prefers-reduced-motion:reduce){.fn-band{animation:none}}'
    + '.fn-band .fn-tag{grid-column:1;margin:0;font-size:var(--fs-label,.84em);font-weight:600;color:var(--accent);letter-spacing:.02em}'
    + '.fn-band.warn .fn-tag{color:var(--warn)}'
    + '.fn-band .fn-x{grid-column:2;grid-row:1 / span 3;align-self:start;width:var(--touch,44px);height:var(--touch,44px);margin:-10px -6px 0 0;border:0;background:none;color:var(--ink-2);display:grid;place-items:center;cursor:pointer}'
    + '.fn-x svg,.fn-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
    + '.fn-band .fn-t{grid-column:1;margin:0;font-weight:700;line-height:1.45;word-break:keep-all}'
    + '.fn-band .fn-b{grid-column:1;margin:0;font-size:.92em;line-height:1.6;color:var(--ink-2);word-break:keep-all;white-space:pre-line}'
    + '.fn-band .fn-acts{grid-column:1 / span 2;display:flex;justify-content:flex-end;gap:var(--sp-2,8px);margin-top:var(--sp-1,4px)}'
    + '.fn-pill{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 16px;border:1px solid var(--line);border-radius:var(--r-pill,999px);background:var(--page);color:var(--ink);font:inherit;font-size:.92em;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}'
    + '.fn-pill.pri{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}'
    // 전체 화면(공지와 문의, 꼭 업데이트)
    + '.fn-ov{position:fixed;inset:0;z-index:3000;background:var(--page);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;font-family:var(--f-body)}'
    + '.fn-ov .fn-wrap{max-width:var(--w-page,640px);margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + var(--sp-2,8px)) var(--gutter,16px) calc(48px + env(safe-area-inset-bottom,0px))}'
    + '.fn-ov .fn-top{display:flex;align-items:center;min-height:var(--touch,44px)}'
    + '.fn-ov .fn-ic{width:var(--touch,44px);height:var(--touch,44px);margin:0 -10px;border:0;background:none;color:var(--ink);display:grid;place-items:center;cursor:pointer}'
    + '.fn-ov .fn-ic svg{width:26px;height:26px}'
    + '.fn-ov .fn-h{display:flex;align-items:center;gap:var(--sp-1,4px);margin:var(--sp-2,8px) 0 var(--sp-4,16px);font-size:var(--fs-title,1.65em);line-height:1.35;font-weight:800;word-break:keep-all}'
    + '.fn-ov .fn-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg,16px);padding:var(--sp-4,16px);margin:0 0 var(--sp-3,12px);display:flex;flex-direction:column;gap:var(--sp-3,12px)}'
    + '.fn-ov .fn-label{margin:0;font-size:var(--fs-label,.84em);font-weight:600;color:var(--ink-2)}'
    + '.fn-ov .fn-plain{margin:0;line-height:1.65;word-break:keep-all;color:var(--ink-2);font-size:.95em}'
    + '.fn-ov .fn-item{display:flex;flex-direction:column;gap:var(--sp-1,4px);padding-top:var(--sp-3,12px);border-top:1px solid var(--line)}'
    + '.fn-ov .fn-item:first-of-type{padding-top:0;border-top:0}'
    + '.fn-ov .fn-meta{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-2,8px);font-size:var(--fs-hint,.82em);color:var(--ink-2)}'
    + '.fn-ov .fn-chip{display:inline-flex;align-items:center;padding:1px 8px;border-radius:var(--r-pill,999px);background:var(--accent-soft);color:var(--accent);font-weight:600}'
    + '.fn-ov .fn-chip.warn{background:var(--warn-soft);color:var(--warn)}'
    + '.fn-ov .fn-t{margin:0;font-weight:700;line-height:1.5;word-break:keep-all}'
    + '.fn-ov .fn-b{margin:0;line-height:1.7;word-break:keep-all;white-space:pre-line}'
    + '.fn-ov .fn-reply{margin-top:var(--sp-1,4px);padding:var(--sp-3,12px);border-radius:var(--r-md,12px);background:var(--accent-soft)}'
    + '.fn-ov .fn-reply .fn-meta{color:var(--accent);font-weight:600;margin-bottom:var(--sp-1,4px)}'
    + '.fn-ov .fn-wait{margin:0;font-size:var(--fs-hint,.82em);color:var(--ink-2)}'
    + '.fn-ov textarea{width:100%;box-sizing:border-box;min-height:132px;padding:12px;border:1px solid var(--line-strong);border-radius:var(--r-md,12px);background:var(--page);color:var(--ink);font:inherit;line-height:1.6;resize:vertical}'
    + '.fn-ov textarea:focus{outline:2px solid var(--accent);outline-offset:1px}'
    + '.fn-ov .fn-row{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3,12px)}'
    + '.fn-ov .fn-count{font-size:var(--fs-hint,.82em);color:var(--ink-2)}'
    + '.fn-ov .fn-err{margin:0;color:var(--warn);font-size:.92em;word-break:keep-all}'
    + '.fn-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:0 20px;border:0;border-radius:var(--r-md,12px);background:var(--accent);color:var(--on-accent);font:inherit;font-weight:600;font-size:1rem;text-decoration:none;cursor:pointer}'
    + '.fn-btn:disabled{opacity:.45;cursor:default}'
    + '.fn-hard{position:fixed;inset:0;z-index:4000;background:var(--page);color:var(--ink);display:flex;align-items:center;justify-content:center;padding:var(--sp-5,24px);font-family:var(--f-body)}'
    + '.fn-hard .fn-in{max-width:420px;width:100%;display:flex;flex-direction:column;align-items:center;gap:var(--sp-4,16px);text-align:center}'
    + '.fn-hard .fn-app{margin:0;font-size:.8em;font-weight:600;letter-spacing:.14em;color:var(--accent)}'
    + '.fn-hard .fn-h{display:flex;align-items:center;justify-content:center;gap:var(--sp-1,4px);margin:0;font-size:var(--fs-title,1.65em);line-height:1.35;font-weight:800;word-break:keep-all}';

  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 기억하지 못해도 이번에는 그대로 */ } }
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var day = function (v) { var d = new Date(v); return isNaN(d) ? '' : (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
  var tip = function (t, label) { var T = window.DidakoTip || window.KoideTip; return T && T.btn ? T.btn(t, label) : ''; };
  var native = function () { return typeof window.FAMILY_NATIVE_VER === 'string' && window.FAMILY_NATIVE_VER !== ''; };
  var demoBands = function () { return /[?&]fn-demo\b/.test(location.search); };

  function inject() {
    if (document.getElementById('fn-css')) return;
    var s = document.createElement('style'); s.id = 'fn-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  // ── 서버 ──
  function token() {
    var s; try { s = JSON.parse(ls.get(STORE[C.app]) || 'null'); } catch (e) { s = null; }
    if (!s || !s.access_token) return null;
    if (s.expires_at && s.expires_at * 1000 < Date.now() + 30000) return null;   // 곧 끝나는 세션은 쓰지 않는다(화면이 새로 받으면 다음에)
    return s.access_token;
  }
  function rpc(name, args, needLogin) {
    var tk = token();
    if (needLogin && !tk) return Promise.reject({ code: 'login' });
    var h = { apikey: C.key, 'Content-Type': 'application/json' };
    if (tk) h.Authorization = 'Bearer ' + tk;
    return fetch(String(C.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + name, { method: 'POST', headers: h, body: JSON.stringify(args || {}) })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
          if (r.ok) return d;
          var m = String(d && d.message || ''), mm = /^(bad|busy): ([\s\S]*)$/.exec(m);
          if (mm) throw { code: mm[1], message: mm[2] };
          if (r.status === 401 || m === 'login') throw { code: 'login' };
          throw { code: r.status === 404 ? 'sql' : 'net' };
        });
      }, function () { throw { code: 'net' }; });
  }

  // ── 데모(지어낸 글만) ──
  function demoData() {
    var now = Date.now(), d = function (n) { return new Date(now - n * 86400000).toISOString(); };
    notices = [{ id: 'demo-1', tone: 'info', title: '새 기능이 생겼어요', body: '더보기에서 공지와 문의를 볼 수 있어요.' }];
    mine = { unseen: 1, items: [
      { id: 'demo-q1', at: d(2), body: '기도 시간 알림이 가끔 늦게 와요.', reply: '알려 주셔서 고마워요. 폰의 저전력 모드가 켜져 있으면 늦을 수 있어요. 다음 판에서 더 살펴볼게요.', replied_at: d(1), 'new': true },
      { id: 'demo-q2', at: d(0), body: '교회 코드는 어디에서 받나요?', reply: null }
    ] };
    if (demoBands()) ver = { need: 'soft', latest: '1.1', url: 'https://apps.apple.com/' };
  }

  // ── 불러오기 ──
  function load() {
    if (!C || loading) return;
    if (C.demo) { demoData(); lastLoad = Date.now(); if (demoBands()) plan(); return; }
    if (!C.url || !C.key || !window.fetch) return;
    loading = true;
    var jobs = [
      rpc('notice_active', { p_app: C.app }).then(function (d) { notices = Array.isArray(d) ? d : []; }, function () { notices = []; }),
      native() ? rpc('app_version_check', { p_app: C.app, p_platform: 'ios', p_ver: window.FAMILY_NATIVE_VER }).then(function (d) { ver = d || null; }, function () { ver = null; }) : null,
      token() ? rpc('inquiry_mine', { p_app: C.app }, true).then(function (d) { mine = d || null; }, function () { mine = null; }) : null
    ];
    Promise.all(jobs).then(function () { loading = false; lastLoad = Date.now(); plan(); if (ov) paintOv(); });
  }

  // ── 띠 ──
  function seenIds() { var l; try { l = JSON.parse(ls.get(C.app + '-notice-seen') || '[]'); } catch (e) { l = []; } return Array.isArray(l) ? l : []; }
  function markSeen(id) { var l = seenIds().filter(function (x) { return x !== id; }); l.unshift(id); ls.set(C.app + '-notice-seen', JSON.stringify(l.slice(0, 40))); }
  function laterOk(v) { var s; try { s = JSON.parse(ls.get(C.app + '-update-later') || 'null'); } catch (e) { s = null; } return !(s && s.v === v && Date.now() - s.at < LATER); }
  function plan() {
    inject();
    if (ver && ver.need === 'hard') { showHard(); return; }
    var seen = seenIds();
    queue = [];
    notices.forEach(function (n) { if (seen.indexOf(n.id) < 0) queue.push({ kind: 'notice', n: n }); });
    if (mine && Number(mine.unseen) > 0) queue.push({ kind: 'reply' });
    if (ver && ver.need === 'soft' && laterOk(ver.latest || '')) queue.push({ kind: 'update' });
    showNext();
  }
  function showNext() {
    if (band) { band.remove(); band = null; }
    if (ov || hard || !queue.length) return;
    var q = queue[0], h = '', cls = 'fn-band';
    if (q.kind === 'notice') {
      if (q.n.tone === 'warn') cls += ' warn';
      h = '<p class="fn-tag">' + (q.n.tone === 'warn' ? '중요 공지' : '공지') + '</p>'
        + '<button class="fn-x" type="button" data-fn-x aria-label="닫기">' + ICON.x + '</button>'
        + '<p class="fn-t">' + esc(q.n.title) + '</p>' + (q.n.body ? '<p class="fn-b">' + esc(q.n.body) + '</p>' : '');
    } else if (q.kind === 'reply') {
      h = '<p class="fn-tag">문의 답장</p><button class="fn-x" type="button" data-fn-x aria-label="닫기">' + ICON.x + '</button>'
        + '<p class="fn-t">보내 주신 문의에 답이 왔어요</p><div class="fn-acts"><button class="fn-pill pri" type="button" data-fn-open>보기</button></div>';
    } else {
      h = '<p class="fn-tag">업데이트</p><button class="fn-x" type="button" data-fn-x aria-label="닫기">' + ICON.x + '</button>'
        + '<p class="fn-t">새 버전이 나왔어요</p>'
        + (ver.url ? '<div class="fn-acts"><a class="fn-pill pri" href="' + esc(ver.url) + '" target="_blank" rel="noopener" data-fn-x>업데이트</a></div>' : '');
    }
    band = document.createElement('div');
    band.className = cls; band.setAttribute('role', 'status'); band.innerHTML = h;
    document.body.appendChild(band);
  }
  function closeBand() {
    var q = queue.shift();
    if (q && q.kind === 'notice') markSeen(q.n.id);
    if (q && q.kind === 'update') ls.set(C.app + '-update-later', JSON.stringify({ v: ver.latest || '', at: Date.now() }));
    // 답장 띠는 닫아도 기억하지 않는다. 공지와 문의 화면을 열어 답을 보면 서버가 본 것으로 적는다
    showNext();
  }

  // ── 꼭 업데이트(전체 화면, 닫을 수 없다) ──
  function showHard() {
    if (hard) return;
    if (band) { band.remove(); band = null; }
    hard = document.createElement('div');
    hard.className = 'fn-hard'; hard.setAttribute('role', 'dialog'); hard.setAttribute('aria-modal', 'true'); hard.setAttribute('aria-label', '업데이트');
    hard.innerHTML = '<div class="fn-in"><p class="fn-app">' + esc(NAME[C.app] || '') + '</p>'
      + '<h1 class="fn-h">새 버전으로 업데이트해 주세요' + tip(HARD_TIP, '업데이트') + '</h1>'
      + (ver.url ? '<a class="fn-btn" href="' + esc(ver.url) + '" target="_blank" rel="noopener">업데이트</a>' : '') + '</div>';
    document.body.appendChild(hard);
  }

  // ── 공지와 문의 화면 ──
  function noticeHtml() {
    if (!notices.length) return '<p class="fn-plain">지금은 공지가 없어요.</p>';
    return notices.map(function (n) {
      return '<div class="fn-item"><div class="fn-meta"><span class="fn-chip' + (n.tone === 'warn' ? ' warn' : '') + '">' + (n.tone === 'warn' ? '중요' : '공지') + '</span></div>'
        + '<p class="fn-t">' + esc(n.title) + '</p>' + (n.body ? '<p class="fn-b">' + esc(n.body) + '</p>' : '') + '</div>';
    }).join('');
  }
  function mineHtml() {
    var items = (mine && mine.items) || [];
    if (!items.length) return '';
    return '<section class="fn-card"><p class="fn-label">내 문의</p>' + items.map(function (q) {
      return '<div class="fn-item"><div class="fn-meta"><span>' + day(q.at) + '</span>' + (q['new'] ? '<span class="fn-chip">새 답</span>' : '') + '</div>'
        + '<p class="fn-b">' + esc(q.body) + '</p>'
        + (q.reply ? '<div class="fn-reply"><div class="fn-meta">코이노비아 답 ' + day(q.replied_at) + '</div><p class="fn-b">' + esc(q.reply) + '</p></div>'
          : '<p class="fn-wait">' + (q.closed ? '답 없이 마쳤어요' : '답을 기다리고 있어요') + '</p>')
        + '</div>';
    }).join('') + '</section>';
  }
  function formHtml() {
    var can = C.demo || !!token();
    if (!can) return '<section class="fn-card"><p class="fn-label">문의하기</p><p class="fn-plain">로그인하면 문의를 보낼 수 있어요.</p></section>';
    return '<section class="fn-card"><p class="fn-label">문의하기</p>'
      + '<textarea data-fn-text maxlength="' + MAX + '" aria-label="문의 내용" placeholder="궁금한 점이나 도움이 필요한 일을 적어 주세요">' + esc(ui.text) + '</textarea>'
      + '<div class="fn-row"><span class="fn-count"><span data-fn-n>' + ui.text.length + '</span>/' + MAX + '</span></div>'
      + (ui.err ? '<p class="fn-err" role="alert">' + esc(ui.err) + '</p>' : '')
      + '<button class="fn-btn" type="button" data-fn-send' + (ui.text.trim() && !ui.sending ? '' : ' disabled') + '>' + (ui.sending ? '보내는 중…' : '보내기') + '</button></section>';
  }
  function paintOv() {
    if (!ov) return;
    var top = ov.scrollTop;
    ov.innerHTML = '<div class="fn-wrap"><div class="fn-top"><button class="fn-ic" type="button" data-fn-close aria-label="뒤로">' + ICON.back + '</button></div>'
      + '<h1 class="fn-h">공지와 문의' + tip(TIP, '공지와 문의') + '</h1>'
      + '<section class="fn-card"><p class="fn-label">공지</p>' + noticeHtml() + '</section>'
      + formHtml() + mineHtml() + '</div>';
    ov.scrollTop = top;
  }
  function open() {
    if (!C || ov || hard) return;
    inject();
    if (band) { band.remove(); band = null; }
    ov = document.createElement('div');
    ov.className = 'fn-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '공지와 문의');
    document.body.appendChild(ov);
    ov.__prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    // 아이폰 뒤로 쓸기로 닫히게 기록을 한 칸 쌓는다(공용 화면 규칙 93번 ②)
    try { history.pushState({ fnov: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
    paintOv();
    if (!C.demo && Date.now() - lastLoad > 60000) load();
    markReplySeen();
  }
  function markReplySeen() {
    queue = queue.filter(function (q) { return q.kind !== 'reply'; });
    if (!mine || !(Number(mine.unseen) > 0)) return;
    mine.unseen = 0;
    if (C.demo) return;
    rpc('inquiry_seen', { p_app: C.app }, true).then(null, function () { /* 다음에 열 때 다시 */ });
  }
  function close(fromPop) {
    if (!ov) return;
    var o = ov; ov = null;
    document.body.style.overflow = o.__prev || '';
    o.remove();
    if (!fromPop && pushed && history.state && history.state.fnov) { pushed = false; history.back(); }
    pushed = false;
    // 문의 화면에서 본 답은 "새 답" 표시를 거둔다
    if (mine && mine.items) mine.items.forEach(function (q) { q['new'] = false; });
    showNext();
  }
  function send() {
    var t = ui.text.trim();
    if (!t || ui.sending) return;
    if (C.demo) { ui.text = ''; paintOv(); if (C.toast) C.toast('데모라 보내지 않았어요. 고마워요.'); return; }
    ui.sending = true; ui.err = ''; paintOv();
    rpc('inquiry_send', { p_app: C.app, p_body: t, p_ver: String(C.ver || window.FAMILY_NATIVE_VER || '').slice(0, 30), p_place: C.place || '' }, true).then(function (d) {
      ui.sending = false; ui.text = ''; mine = d || mine; paintOv();
      if (C.toast) C.toast('보냈어요. 답이 오면 알려 드릴게요.');
    }, function (e) {
      ui.sending = false;
      ui.err = e && (e.code === 'bad' || e.code === 'busy') && e.message ? e.message
        : e && e.code === 'login' ? '로그인이 끝났어요. 다시 로그인한 뒤 보내 주세요.'
        : e && e.code === 'sql' ? '아직 문의를 받을 준비가 안 됐어요. 잠시 뒤 다시 해 주세요.'
        : '보내지 못했어요. 잠시 뒤 다시 해 주세요.';
      paintOv();
    });
  }

  // ── 누름·입력 ──
  document.addEventListener('click', function (e) {
    var q = function (s) { return e.target && e.target.closest ? e.target.closest(s) : null; };
    if (q('[data-fn-open]')) { e.preventDefault(); if (band && band.contains(e.target)) closeBand(); return open(); }
    if (band && band.contains(e.target) && q('[data-fn-x]')) { if (!q('a[href]')) e.preventDefault(); return closeBand(); }
    if (!ov || !ov.contains(e.target)) return;
    if (q('[data-fn-close]')) return close(false);
    if (q('[data-fn-send]')) return send();
  });
  document.addEventListener('input', function (e) {
    var ta = e.target && e.target.matches && e.target.matches('[data-fn-text]') ? e.target : null;
    if (!ta || !ov) return;
    ui.text = ta.value; ui.err = '';
    var n = ov.querySelector('[data-fn-n]'); if (n) n.textContent = String(ui.text.length);
    var b = ov.querySelector('[data-fn-send]'); if (b) b.disabled = !ui.text.trim() || ui.sending;
  });
  window.addEventListener('popstate', function () { if (ov && !(history.state && history.state.fnov)) close(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) close(false); });
  // 오래 덮어 두었다가 다시 열면 한 번 더 받아 본다
  document.addEventListener('visibilitychange', function () { if (!document.hidden && C && !C.demo && Date.now() - lastLoad > AGAIN) load(); });

  window.FamilyNotice = {
    init: function (o) {
      C = o || {};
      if (!C.app || !STORE[C.app]) { C = null; return; }
      // 화면이 먼저 그려지고 세션이 새로 받아진 뒤에 부른다
      setTimeout(load, C.demo ? 300 : 1500);
    },
    open: open,
    /* 띠 모양(fn-band)을 미리 넣는다: 방울 안내의 새로 생긴 것 띠가 같은 모양을 쓴다(family-tours.js, 2026-12-15) */
    css: inject,
    /* 아직 보지 않은 문의 답 개수(더보기 줄에 점을 찍을 때) */
    unseen: function () { return mine ? Number(mine.unseen) || 0 : 0; }
  };
})();
