/* 약관 동의·개인정보 요청·앱 오류 보내기(2026-12-13). 디다코 노트·교회·공동체와 코이데 노트·공동체가 이 한 파일을 같이 쓴다(원본: gbs shared/family-ui, sync.sh로 복사).
 * 서버 함수는 코이데 pray-for supabase/061_privacy_care.sql이다(두 앱이 한 Supabase를 쓴다).
 * 하는 일 셋:
 *   ① 앱 오류 보내기: 이 파일을 불러온 때부터 화면에서 난 오류(잡히지 않은 오류)를 모아 서버(app_error_put)에 보낸다. 계정은 싣지 않고(공개 열쇠로만 보낸다),
 *      오류 글에서 이메일·긴 숫자·계정 번호 모양·따옴표 안 글·주소의 ?·# 뒤를 지운 뒤 보낸다(서버도 한 번 더 지운다). 한 번 연 화면에서 5건까지, 같은 오류는 한 번만.
 *      데모(?demo)·서버 설정이 빈 저장소(gbs·pray-for)·내 컴퓨터(localhost)에서는 보내지 않는다.
 *   ② 약관 동의: 로그인한 계정이 지금 판(시행일) 약관·처리방침에 동의하지 않았으면 화면 전체를 덮는 동의 창을 띄운다. [동의]하면 서버에 판·앱·시각이 남는다.
 *      [동의하지 않아요]를 고르면 이 기기에서 로그아웃한다. 동의한 판은 이 기기에 12시간 기억해 두고 그동안은 서버에 묻지 않는다.
 *   ③ 개인정보 요청: "계정과 동기화"에 넣는 카드(card())와 요청 창. 열람·정정·삭제·처리 정지·동의 철회·기타를 보내고, 보낸 요청의 상태와 운영자의 답을 본다.
 * 쓰는 법(화면 파일):
 *   <script src="family-care.js" data-app="koide|didako" data-place="note|church|community|app"></script>  ← 오류를 일찍 잡으려고 머리(head)에서 불러온다
 *   FamilyCare.init({ app, card: '카드 이름', label: '작은 제목 이름', toast: 글 => 알림, logout: async () => 이 화면의 로그아웃, demo: true|false })
 *   FamilyCare.card() → "계정과 동기화"에 넣을 카드 html(로그인하지 않았으면 빈 글)
 * 글과 모양은 이 파일 한 곳에서 정한다. 색·여백·둥글기는 공용 이름표만 쓴다. 고칠 때는 원본만 고치고 sync.sh로 복사한다. */
(function () {
  'use strict';
  var me = document.currentScript;
  var APP0 = (me && me.getAttribute('data-app')) || '';
  var PLACE = ((me && me.getAttribute('data-place')) || '').toLowerCase().replace(/[^a-z-]/g, '').slice(0, 20);
  var STORE = { koide: 'koide-note-sb', didako: 'didako-note-sb' };
  var TERMS_URL = 'https://koinobia.com/terms/', PRIVACY_URL = 'https://koinobia.com/privacy/';
  var KINDS = ['열람', '정정', '삭제', '처리 정지', '동의 철회', '기타'];
  var KIND_HINT = {
    '열람': '어떤 정보를 보고 싶으신지 적어 주셔도 돼요(비워 두면 서버에 있는 내 정보를 모두 알려 드려요).',
    '정정': '무엇을 어떻게 고쳐 드릴까요?',
    '삭제': '지우고 싶은 정보를 적어 주세요. 계정 전체를 지우려면 아래의 계정 탈퇴가 더 빨라요.',
    '처리 정지': '어떤 정보를 쓰지 말아 달라고 하시는지 적어 주세요.',
    '동의 철회': '어떤 동의를 거두시는지 적어 주세요.',
    '기타': '무엇을 바라시는지 적어 주세요.'
  };
  var REQ_TIP = '열람은 서버에 있는 내 정보를 알려 드리는 것, 정정은 틀린 정보를 고치는 것, 삭제는 지우는 것, 처리 정지는 내 정보를 쓰지 말아 달라는 것이에요. 받은 날부터 10일 안에 처리하고, 답은 이 카드에 보여요. 잠가 둔 노트 기록은 운영자도 읽을 수 없어서 앱에서 직접 보고 고쳐 주세요.';
  var TERMS_TIP = '동의한 날짜와 약관 판(시행일)은 계정에 기록으로 남아요. 약관이 바뀌면 다시 여쭤요. 탈퇴하면 기록도 함께 지워져요.';
  var C = { app: APP0, card: 'card', label: 'label', demo: false };
  var M = { items: null, loading: false, err: '' };   // 내 요청 목록
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 기억하지 못해도 화면은 그대로 */ } }
  };
  function cfg() {
    var c = (C.app === 'koide' ? window.KOIDE_CONFIG : window.DIDAKO_CONFIG) || {};
    return { url: String(c.SUPABASE_URL || '').replace(/\/+$/, ''), key: String(c.SUPABASE_KEY || '') };
  }
  function isDemo() { return /[?&]demo\b/.test(location.search); }
  function isLocal() { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname); }   // 내 컴퓨터에서 시험할 때는 오류를 보내지 않는다
  function say(m) { try { if (C.toast) C.toast(m); } catch (e) { /* 알림을 못 띄워도 계속 */ } }
  function tip(text, label) { var T = window.DidakoTip || window.KoideTip; return T && T.btn ? T.btn(text, label) : ''; }

  // ─────────── ① 앱 오류 보내기 ───────────
  var sent = 0, seen = {}, queue = [], ver = '';
  function clean(s, max) {
    return String(s == null ? '' : s)
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<메일>')
      .replace(/([?#])[^\s'")]*/g, '$1…')
      .replace(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g, '<번호>')
      .replace(/[0-9]{5,}/g, '<숫자>')
      .replace(/"[^"]{0,200}"|'[^']{0,200}'|“[^”]{0,200}”/g, '<글>')
      .replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function fileOf(f, line, col) {
    if (!f) return '';
    var p = String(f);
    try { p = new URL(p, location.href).pathname; } catch (e) { p = p.replace(/[?#].*$/, ''); }
    p = p.split('/').filter(Boolean).slice(-2).join('/');
    return p + (line ? ':' + line + (col ? ':' + col : '') : '');
  }
  function platform() {
    try { var h = window.webkit && window.webkit.messageHandlers; if (h && (h.familyAuth || h.familyBars || h.familyApple)) return 'ios-app'; } catch (e) { /* 아래 */ }   // 아이폰 앱이 만든 통로(family-native-auth.js와 같은 것)
    try { if (navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) return 'home'; } catch (e) { /* 아래 */ }
    return 'web';
  }
  function device() { var w = window.innerWidth || 0; return w && w < 600 ? 'phone' : w && w < 1024 ? 'tablet' : 'pc'; }
  function browser() {
    var u = navigator.userAgent || '';
    return /KAKAOTALK/i.test(u) ? 'kakao' : /NAVER\(/.test(u) ? 'naver' : /SamsungBrowser/.test(u) ? 'samsung' : /FxiOS|Firefox/.test(u) ? 'firefox'
      : /EdgiOS|Edg\//.test(u) ? 'edge' : /CriOS|Chrome\//.test(u) ? 'chrome' : /Safari\//.test(u) ? 'safari' : /iPhone|iPad/.test(u) ? 'webview' : 'other';
  }
  function findVer() {
    try {
      if (!window.caches) return;
      caches.keys().then(function (ks) {
        var k = ks.filter(function (x) { return x.indexOf(C.app + '-') === 0; }).sort().pop();
        if (k) ver = k.replace(/[^A-Za-z0-9._-]/g, '').slice(0, 30);
      }).catch(function () { /* 판은 비워 둔다 */ });
    } catch (e) { /* 판은 비워 둔다 */ }
  }
  function catchErr(msg, src) {
    if (!C.app || !PLACE || sent >= 5) return;
    var m = clean(msg, 200);
    if (!m || /^Script error\.?$/i.test(m) || /ResizeObserver loop|Failed to fetch|Load failed|NetworkError|AbortError|The operation was aborted|cancelled/i.test(m)) return;
    var k = m + '|' + src;
    if (seen[k]) return;
    seen[k] = 1; sent++;
    queue.push({ app: C.app, place: PLACE, msg: m, src: clean(src, 120), platform: platform(), device: device(), browser: browser() });
    setTimeout(flush, 1500);   // 판 이름을 찾을 틈을 준다
  }
  function flush() {
    var c = cfg();
    if (!c.url || !c.key || isDemo() || isLocal()) { queue = []; return; }
    var q = queue; queue = [];
    q.forEach(function (o) {
      if (ver) o.ver = ver;
      try {
        fetch(c.url + '/rest/v1/rpc/app_error_put', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: 'Bearer ' + c.key }, body: JSON.stringify({ p: o }) })
          .catch(function () { /* 못 보내도 화면은 그대로 */ });
      } catch (e) { /* 못 보내도 화면은 그대로 */ }
    });
  }
  window.addEventListener('error', function (e) {
    if (!e || !(e instanceof ErrorEvent)) return;   // 그림·파일을 못 받은 것은 오류로 세지 않는다
    catchErr(e.message || (e.error && e.error.message) || '', fileOf(e.filename, e.lineno, e.colno));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    if (!(r instanceof Error)) return;   // 앱이 일부러 던진 안내({code, message})는 오류가 아니다
    var at = String(r.stack || '').split('\n').filter(function (l) { return /:\d+:\d+/.test(l); })[0] || '';
    var mm = /([^\s(@]+):(\d+):(\d+)\)?\s*$/.exec(at);
    catchErr((r.name ? r.name + ': ' : '') + (r.message || ''), mm ? fileOf(mm[1], mm[2], mm[3]) : '');
  });
  if (APP0) findVer();

  // ─────────── 서버 부르기(로그인한 계정의 열쇠로) ───────────
  function session() {
    var s = null; try { s = JSON.parse(ls.get(STORE[C.app]) || 'null'); } catch (e) { s = null; }
    return s && s.access_token && s.user && s.user.id ? s : null;
  }
  async function rpc(name, args) {
    var c = cfg(), s = session();
    if (!c.url || !c.key || !s) throw { code: 'login' };
    if (s.expires_at && s.expires_at * 1000 < Date.now() + 20000) throw { code: 'stale' };   // 로그인 도구가 곧 열쇠를 새로 받는다
    var r;
    try {
      r = await fetch(c.url + '/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify(args || {}) });
    } catch (e) { throw { code: 'net', message: '인터넷 연결을 확인해 주세요.' }; }
    var b = null; try { b = await r.json(); } catch (e) { b = null; }
    if (r.ok) return b;
    var msg = String((b && b.message) || '');
    if (r.status === 404 || (b && b.code === 'PGRST202')) throw { code: 'sql' };
    if (r.status === 401 || msg === 'login') throw { code: 'login' };
    var m = /^(bad|busy): ([\s\S]*)$/.exec(msg);
    throw { code: m ? m[1] : 'bad', message: m ? m[2] : '서버가 받지 못했어요. 잠시 뒤 다시 해 주세요.' };
  }

  // ─────────── 덮는 창(약관·요청이 같이 쓴다) ───────────
  var CSS = ''
    + '.fcv:focus{outline:none}.fcv{position:fixed;inset:0;z-index:3600;background:var(--page);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}'
    + '.fcv .fc-wrap{max-width:560px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + var(--sp-4,16px)) var(--sp-4,16px) calc(40px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:var(--sp-3,12px)}'
    + '.fcv .fc-hd{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2,8px);min-height:var(--touch,44px)}'
    + '.fcv h2{margin:0;font-size:1.2em;line-height:1.4;word-break:keep-all;display:flex;align-items:center;gap:4px}'
    + '.fcv p{margin:0;line-height:1.7;word-break:keep-all}'
    + '.fcv .fc-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg,16px);padding:var(--sp-4,16px);display:flex;flex-direction:column;gap:.6em}'
    + '.fcv .fc-small{font-size:var(--fs-hint,.86em);color:var(--ink-2)}'
    + '.fcv .fc-link{display:flex;align-items:center;justify-content:space-between;min-height:var(--touch,44px);border-top:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600}'
    + '.fcv .fc-link:first-child{border-top:0}'
    + '.fcv .fc-link span{color:var(--accent)}'
    + '.fc-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:0 20px;border:0;border-radius:var(--r-md,12px);background:var(--accent);color:var(--on-accent);font:inherit;font-weight:600;font-size:1rem;cursor:pointer}'
    + '.fc-btn:disabled{opacity:.6;cursor:default}'
    + '.fc-btn.fc-ghost{background:none;color:var(--ink-2);border:1px solid var(--line)}'
    + '.fc-btn.fc-warn{background:var(--warn,#9A5A14);color:#fff}'
    + '.fc-x{background:none;border:0;color:var(--accent);font:inherit;font-weight:600;min-height:var(--touch,44px);padding:0 var(--sp-1,4px);cursor:pointer}'
    + '.fc-kinds{display:flex;flex-wrap:wrap;gap:8px}'
    + '.fc-kind{min-height:var(--touch,44px);padding:0 16px;border:1px solid var(--line);border-radius:var(--r-pill,999px);background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;white-space:nowrap}'
    + '.fc-kind[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent);font-weight:600}'
    + '.fcv textarea{width:100%;box-sizing:border-box;min-height:120px;padding:12px;border:1px solid var(--line);border-radius:var(--r-md,12px);background:var(--surface);color:var(--ink);font:inherit;line-height:1.6;resize:vertical}'
    + '.fc-err{color:var(--warn,#9A5A14);font-size:var(--fs-hint,.86em)}'
    // 계정과 동기화 카드
    + '.fc-box .fc-head{display:flex;align-items:center;gap:4px}'
    + '.fc-box .fc-head > p{margin-bottom:0}'
    + '.fc-list{display:flex;flex-direction:column;margin-top:var(--sp-1,4px)}'
    + '.fc-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:var(--touch,44px);padding:10px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}'
    + '.fc-list > .fc-row:first-child,.fc-list > .fc-req:first-child{border-top:0}'
    + '.fc-row b{font-weight:600;color:var(--accent)}'
    + '.fc-req{display:flex;flex-direction:column;gap:4px;padding:10px 0;border-top:1px solid var(--line)}'
    + '.fc-req .fc-top{display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + '.fc-req b{font-weight:600}'
    + '.fc-req small{font-size:var(--fs-hint,.82em);color:var(--ink-2);word-break:keep-all}'
    + '.fc-req .fc-ans{margin:2px 0 0;padding:8px 10px;border-radius:var(--r-md,12px);background:var(--surface-2);font-size:.92em;line-height:1.65;white-space:pre-wrap;word-break:keep-all}'
    + '.fc-pill{flex:none;font-size:var(--fs-label,.84em);font-weight:600;border-radius:var(--r-pill,999px);padding:3px 9px;white-space:nowrap;color:var(--accent);background:var(--accent-soft)}'
    + '.fc-pill.fc-done{color:var(--ink-2);background:var(--surface-2)}'
    + 'html.fc-lock,html.fc-lock body{overflow:hidden}';
  function inject() {
    if (document.getElementById('fc-css')) return;
    var s = document.createElement('style'); s.id = 'fc-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
  }
  var ov = null, lastFocus = null;
  function openOv(html, label) {
    inject(); closeOv();
    lastFocus = document.activeElement;
    ov = document.createElement('div'); ov.className = 'fcv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', label);
    ov.innerHTML = '<div class="fc-wrap">' + html + '</div>';
    document.body.appendChild(ov);
    document.documentElement.classList.add('fc-lock');
    ov.tabIndex = -1; try { ov.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ }   // 창으로 초점을 옮긴다(단추에 바로 두면 휴대폰에서도 테두리가 보인다)
  }
  function setOv(html) { if (ov) ov.querySelector('.fc-wrap').innerHTML = html; }
  function closeOv() {
    if (ov) { ov.remove(); ov = null; document.documentElement.classList.remove('fc-lock'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* 그대로 */ } }
  }

  // ─────────── ② 약관 동의 ───────────
  var T = { st: null, busy: false, step: 'ask', at: 0, tries: 0 };
  function dateKo(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); return m ? m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일' : ''; }
  function termsHtml(err) {
    var st = T.st || {};
    if (T.step === 'no') {
      return '<h2>동의하지 않으시면</h2><div class="fc-card"><p>로그인한 계정으로는 앱을 쓸 수 없어서 이 기기에서 로그아웃해요. 로그인하지 않고 쓰는 기능은 그대로 쓸 수 있고, 다시 로그인하면 동의를 다시 여쭤요.</p></div>'
        + (err ? '<p class="fc-err" role="alert">' + esc(err) + '</p>' : '')
        + '<button type="button" class="fc-btn fc-warn" data-fc="t-out"' + (T.busy ? ' disabled' : '') + '>로그아웃</button>'
        + '<button type="button" class="fc-btn fc-ghost" data-fc="t-back"' + (T.busy ? ' disabled' : '') + '>돌아가기</button>';
    }
    var lead = st.first ? '로그인한 계정으로 쓰려면 이용약관과 개인정보 처리방침에 동의해 주세요.' : '이용약관과 개인정보 처리방침이 바뀌었어요. 계속 쓰려면 다시 동의해 주세요.';
    return '<h2>이용약관과 개인정보 처리방침' + tip(TERMS_TIP, '약관 동의') + '</h2>'
      + '<p>' + lead + '</p>'
      + (!st.first && st.note ? '<div class="fc-card"><p class="fc-small">바뀐 점</p><p>' + esc(st.note) + '</p></div>' : '')
      + '<div class="fc-card"><a class="fc-link" href="' + TERMS_URL + '" target="_blank" rel="noopener">이용약관 보기<span aria-hidden="true">›</span></a>'
      + '<a class="fc-link" href="' + PRIVACY_URL + '" target="_blank" rel="noopener">개인정보 처리방침 보기<span aria-hidden="true">›</span></a></div>'
      + (st.ver ? '<p class="fc-small">시행일 ' + esc(dateKo(st.ver)) + '</p>' : '')
      + (err ? '<p class="fc-err" role="alert">' + esc(err) + '</p>' : '')
      + '<button type="button" class="fc-btn" data-fc="t-yes"' + (T.busy ? ' disabled' : '') + '>' + (T.busy ? '기록하는 중…' : '동의') + '</button>'
      + '<button type="button" class="fc-btn fc-ghost" data-fc="t-no"' + (T.busy ? ' disabled' : '') + '>동의하지 않아요</button>';
  }
  function termsKey() { return C.app + '-terms'; }
  async function termsCheck(force) {
    if (C.demo || isDemo() || T.busy || (ov && T.st)) return;
    if (/[?&#](code|error|error_code)=/.test(location.search + location.hash)) { setTimeout(termsCheck, 2500); return; }   // 로그인에서 돌아오는 중
    var s = session(); if (!s) return;
    var memo = null; try { memo = JSON.parse(ls.get(termsKey()) || 'null'); } catch (e) { memo = null; }
    if (!force && memo && memo.uid === s.user.id && Date.now() - memo.at < 12 * 3600e3) return;
    T.at = Date.now();
    var r;
    try { r = await rpc('terms_status'); }
    catch (e) { if (e && e.code === 'stale' && T.tries++ < 3) setTimeout(termsCheck, 4000); return; }   // 서버 SQL이 없거나 연결이 안 되면 다음에 다시
    T.tries = 0;
    if (!r || r.agreed || !r.ver) { ls.set(termsKey(), JSON.stringify({ uid: s.user.id, ver: r && r.ver, at: Date.now() })); return; }
    T.st = r; T.step = 'ask';
    openOv(termsHtml(''), '약관 동의');
  }
  async function termsYes() {
    if (T.busy || !T.st) return;
    T.busy = true; setOv(termsHtml(''));
    try {
      await rpc('terms_agree', { p_ver: T.st.ver, p_app: C.app });
      var s = session();
      if (s) ls.set(termsKey(), JSON.stringify({ uid: s.user.id, ver: T.st.ver, at: Date.now() }));
      T.busy = false; T.st = null; closeOv(); say('동의를 기록했어요.');
    } catch (e) {
      T.busy = false;
      if (e && e.code === 'bad' && /바뀌었어요/.test(e.message || '')) { T.st = null; closeOv(); termsCheck(true); return; }
      setOv(termsHtml(e && e.message ? e.message : '기록하지 못했어요. 다시 해 주세요.'));
    }
  }
  async function termsOut() {
    if (T.busy) return;
    T.busy = true; setOv(termsHtml(''));
    try {
      if (C.logout) await C.logout();
      else { var S = window.KoideSb || window.DidakoSb; if (S && S.signOut) await S.signOut(); }
    } catch (e) { /* 이 기기의 세션만 지우면 된다 */ }
    try { localStorage.removeItem(STORE[C.app]); } catch (e) { /* 그대로 */ }
    location.reload();
  }

  // ─────────── ③ 개인정보 요청 ───────────
  var R = { kind: '', busy: false, err: '' };
  var DEMO_REQ = [{ id: 1, at: new Date(Date.now() - 3 * 864e5).toISOString(), kind: '열람', text: '', status: '끝남', answer: '서버에 있는 정보(계정 이메일, 가입한 날, 들어간 공동체 이름)를 정리해 알려 드려요. 잠가 둔 노트는 저희도 읽을 수 없어요.', due_on: '' }];
  function md(v) { var d = new Date(v); return isNaN(d) ? '' : (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function mdDay(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); return m ? Number(m[2]) + '월 ' + Number(m[3]) + '일' : ''; }
  function reqRow(it) {
    var done = it.status === '끝남';
    var pill = '<span class="fc-pill' + (done ? ' fc-done' : '') + '">' + (done ? '완료' : it.status === '처리 중' ? '처리 중' : '접수') + '</span>';
    var sub = done ? md(it.done_at || it.at) + '에 답했어요' : (it.due_on ? mdDay(it.due_on) + '까지 답해 드려요' : '');
    return '<div class="fc-req"><div class="fc-top"><b>' + esc(it.kind) + ' 요청</b>' + pill + '</div>'
      + '<small>' + esc(md(it.at)) + '에 보냄' + (sub ? '. ' + esc(sub) : '') + '</small>'
      + (it.answer ? '<p class="fc-ans">' + esc(it.answer) + '</p>' : '') + '</div>';
  }
  function cardInner() {
    var items = C.demo ? DEMO_REQ : (M.items || []);
    var head = '<div class="fc-head"><p class="' + esc(C.label) + '">개인정보 요청' + tip(REQ_TIP, '개인정보 요청') + '</p></div>';
    return head + '<div class="fc-list"><button type="button" class="fc-row" data-fc="r-open"><span>열람·정정·삭제 요청하기</span><b aria-hidden="true">›</b></button>'
      + items.slice(0, 5).map(reqRow).join('')
      + (M.err ? '<p class="fc-err">' + esc(M.err) + '</p>' : '') + '</div>';
  }
  function card() {
    if (!C.app) return '';
    if (!C.demo && !session()) return '';
    inject();
    if (!C.demo && M.items === null && !M.loading) loadMine();
    return '<section class="' + esc(C.card) + ' fc-box" data-fc-box>' + cardInner() + '</section>';
  }
  function repaint() { Array.prototype.forEach.call(document.querySelectorAll('[data-fc-box]'), function (el) { el.innerHTML = cardInner(); }); }
  async function loadMine() {
    M.loading = true;
    try { var r = await rpc('privacy_request_mine'); M.items = (r && r.items) || []; M.err = ''; }
    catch (e) { M.items = M.items || []; M.err = e && e.code === 'sql' ? '' : (e && e.code === 'net' ? '보낸 요청을 불러오지 못했어요.' : ''); }
    M.loading = false; repaint();
  }
  function reqHtml() {
    return '<div class="fc-hd"><h2>개인정보 요청' + tip(REQ_TIP, '개인정보 요청') + '</h2><button type="button" class="fc-x" data-fc="r-close">닫기</button></div>'
      + '<div class="fc-card"><p class="fc-small">무엇을 요청할까요</p><div class="fc-kinds" role="radiogroup" aria-label="요청 종류">'
      + KINDS.map(function (k) { return '<button type="button" class="fc-kind" role="radio" aria-checked="' + (R.kind === k) + '" aria-pressed="' + (R.kind === k) + '" data-fc="r-kind" data-k="' + esc(k) + '">' + esc(k) + '</button>'; }).join('')
      + '</div></div>'
      + '<textarea maxlength="1000" data-fc-text aria-label="요청 내용" placeholder="' + esc(KIND_HINT[R.kind] || '먼저 요청 종류를 골라 주세요.') + '"></textarea>'
      + '<p class="fc-err" role="alert" data-fc-err' + (R.err ? '' : ' hidden') + '>' + esc(R.err) + '</p>'
      + '<button type="button" class="fc-btn" data-fc="r-send">보내기</button>';
  }
  function reqOpen() { R.kind = ''; R.err = ''; R.busy = false; openOv(reqHtml(), '개인정보 요청'); }
  function reqKind(k) {
    R.kind = k;
    if (!ov) return;
    Array.prototype.forEach.call(ov.querySelectorAll('[data-fc="r-kind"]'), function (b) { var on = b.getAttribute('data-k') === k; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-checked', String(on)); });
    var t = ov.querySelector('[data-fc-text]'); if (t) t.placeholder = KIND_HINT[k] || '';
  }
  function reqErr(m) { var p = ov && ov.querySelector('[data-fc-err]'); if (p) { p.textContent = m || ''; p.hidden = !m; } }
  async function reqSend() {
    if (R.busy || !ov) return;
    var t = ov.querySelector('[data-fc-text]'), text = t ? t.value.trim() : '';
    if (!R.kind) return reqErr('요청 종류를 골라 주세요.');
    if ((R.kind === '정정' || R.kind === '기타') && !text) return reqErr('무엇을 바라시는지 적어 주세요.');
    if (C.demo) { closeOv(); return say('데모에서는 보내지 않아요.'); }
    var b = ov.querySelector('[data-fc="r-send"]');
    R.busy = true; if (b) { b.disabled = true; b.textContent = '보내는 중…'; }
    try {
      var r = await rpc('privacy_request_put', { p_kind: R.kind, p_text: text, p_app: C.app });
      R.busy = false; closeOv();
      say('요청을 보냈어요. ' + (r && r.due_on ? mdDay(r.due_on) + '까지 답해 드려요.' : '10일 안에 답해 드려요.'));
      loadMine();
    } catch (e) {
      R.busy = false; if (b) { b.disabled = false; b.textContent = '보내기'; }
      reqErr(e && e.code === 'sql' ? '아직 요청을 받을 준비가 안 됐어요. koinobia.admin@gmail.com으로 보내 주세요.' : e && e.code === 'login' ? '다시 로그인한 뒤 보내 주세요.' : (e && e.message) || '보내지 못했어요. 다시 해 주세요.');
    }
  }

  // ─────────── 누름과 시작 ───────────
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-fc]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var k = b.getAttribute('data-fc');
    if (k === 't-yes') termsYes();
    else if (k === 't-no') { T.step = 'no'; setOv(termsHtml('')); }
    else if (k === 't-back') { T.step = 'ask'; setOv(termsHtml('')); }
    else if (k === 't-out') termsOut();
    else if (k === 'r-open') reqOpen();
    else if (k === 'r-close') closeOv();
    else if (k === 'r-kind') reqKind(b.getAttribute('data-k'));
    else if (k === 'r-send') reqSend();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !T.st) closeOv(); });   // 약관 창은 Esc로 닫지 않는다

  function init(o) {
    o = o || {};
    if (o.app && STORE[o.app]) C.app = o.app;
    if (!STORE[C.app]) { C.app = ''; return; }
    C.card = o.card || 'card'; C.label = o.label || 'label'; C.toast = o.toast; C.logout = o.logout; C.demo = !!o.demo;
    if (!ver) findVer();
    if (C.demo) return;
    setTimeout(termsCheck, 1200);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - T.at > 6 * 3600e3) termsCheck(); });
    window.addEventListener('storage', function (e) { if (e.key === STORE[C.app] && e.newValue) { M.items = null; setTimeout(termsCheck, 1500); } });   // 다른 탭에서 로그인했을 때
  }

  window.FamilyCare = { init: init, card: card, repaint: repaint, check: termsCheck };
})();
