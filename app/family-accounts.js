/* 계정 빠르게 바꾸기(2026-12-12). 디다코 노트·교회·공동체와 코이데 노트·공동체가 이 한 파일을 같이 쓴다(원본: gbs shared/family-ui, sync.sh로 복사).
 * 하는 일: 이 기기에서 로그인한 적 있는 계정(5개까지)을 기억해 두고, 누르면 다시 로그인하지 않고 그 계정으로 바꾼다(Claude 앱의 계정 바꾸기처럼).
 *   - Supabase는 한 번에 한 세션만 쓴다(기억 자리 하나: 코이데 koide-note-sb, 디다코 didako-note-sb). 그래서 쉬는 계정의 세션은 이 파일이 따로 보관하고(${app}-accounts),
 *     바꿀 때 지금 세션을 보관함에 넣고 고른 계정의 세션을 서버에서 새로 받은(refresh) 뒤 기억 자리에 넣고 화면을 다시 연다. 지금 쓰는 계정의 세션은 보관함에 두지 않는다(supabase-js가 갱신하는 것과 어긋나지 않게).
 *   - 노트 기록과 동기화 비밀번호는 원래 계정마다 자리가 따로다(코이데: koide-note-v1:계정, 디다코: didako-note-owner와 stash). 이 파일은 그 자리를 건드리지 않고,
 *     "누가 로그인했나"를 가리키는 열쇠(KEEP: 노트 해시·교회 표시·마지막에 쓴 곳)만 계정마다 바꿔 끼우고, 앞 계정의 사본(DROP: 목록 사본·이어 갈 일)은 지운다. 새 로그인과 같은 상태가 된다.
 *   - 로그아웃은 지금처럼 각 화면이 한다(이 기기의 세션만 끊는다, scope local). 로그아웃한 계정은 세션 사본이 없어서 다음에 열 때 목록에서 저절로 빠진다.
 *   - 코이데와 디다코는 주소가 달라 목록도 따로다. 데모(?demo)에서는 지어낸 계정 둘을 보여 주고 바꾸지는 않는다.
 * 쓰는 법(화면 파일): family-accounts.js를 불러온 뒤
 *   FamilyAccounts.init({ app: 'koide'|'didako', url, key, logos: {kakao,google,apple}, toast: 글 => 알림, card: 'card', label: 'label', lcard: '로그인 화면 카드 이름(없으면 card)', login: '로그인 화면 주소', demo: true|false })
 *   FamilyAccounts.card()       → "계정과 동기화" 맨 위 카드 html(이 기기의 계정 + 다른 계정 더하기)
 *   FamilyAccounts.loginCard()  → 로그인 화면의 "이 기기의 계정으로 계속하기" 카드 html(바꿔 들어갈 계정이 없으면 빈 글)
 *   FamilyAccounts.q(provider, 기본값) → 로그인 창에 덧붙일 queryParams. 다른 계정이 기억돼 있으면 구글은 계정 고르기, 카카오는 로그인 창을 새로 띄운다
 *   단추는 data-fa="go|add|edit|del"을 달고, 누름은 이 파일이 받는다(화면 쪽에서 따로 잇지 않는다). 글과 모양은 이 파일 한 곳에서 정한다. */
(function () {
  'use strict';
  var MAX = 5;
  // 앱마다: 세션 기억 자리, 노트가 "누가 로그인했나"로 읽는 해시 자리, 계정마다 바꿔 끼울 열쇠(KEEP), 바꿀 때 지울 앞 계정의 사본(DROP)
  var APPS = {
    koide: {
      store: 'koide-note-sb', sbh: 'koide-note-sbh',
      keep: ['koide-note-sbh', 'koide-token', 'koide-uid', 'koide-door', 'koide-op', 'koide-note-sync', 'koide-note-sync-at', 'koide-space', 'koide-last-space', 'koide-last-circle', 'koide-church-name'],
      drop: ['koide-note-me', 'koide-cache', 'koide-circle-list', 'koide-share', 'koide-note-resume', 'koide-note-link', 'koide-after-login', 'koide-koinonia-resume', 'koide-hub-token']
    },
    didako: {
      store: 'didako-note-sb', sbh: 'didako-note-sbh',
      keep: ['didako-note-sbh', 'didako-cm-sbh', 'didako-last-admin', 'didako-last-place', 'didako-last-circle', 'didako-start-depts'],
      drop: ['didako-note-resume', 'didako-note-link', 'didako-note-sb-go', 'didako-note-circles', 'didako-join', 'didako-cm-join', 'didako-token', 'didako-uid', 'didako-hub-token']
    }
  };
  var PROV = { kakao: '카카오', google: '구글', apple: 'Apple' };
  var TIP = '교회 관리자 계정처럼 다른 계정도 더해 두면, 누를 때 로그인 없이 바로 전환돼요. 계정마다 기록과 비밀번호는 따로예요. 목록에서 삭제해도 그 계정의 기록은 지워지지 않고, 다시 쓰려면 로그인하면 돼요. 이 기기에는 ' + MAX + '개까지 둘 수 있어요.';
  var C = null, A = null, editing = false, busy = '';
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 기억하지 못해도 화면은 그대로 */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* 없는 것으로 본다 */ } }
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LIST = function () { return C.app + '-accounts'; };
  var PING = function () { return C.app + '-acct-at'; };      // 다른 탭에 "계정이 바뀌었어요"를 알리는 열쇠(값은 시각)
  var PEND = function () { return C.app + '-acct-pending'; };  // 바꾸는 중인 계정(다시 열린 뒤 잘 바뀌었는지 본다)

  // ── 보관함: [{ uid, name, email, prov, at, s: 세션 사본(쉬는 계정만), k: KEEP 열쇠 값(쉬는 계정만) }] ──
  function read() { var l; try { l = JSON.parse(ls.get(LIST()) || '[]'); } catch (e) { l = []; } return Array.isArray(l) ? l.filter(function (a) { return a && typeof a.uid === 'string'; }) : []; }
  function write(l) { try { localStorage.setItem(LIST(), JSON.stringify(l)); } catch (e) { /* 저장 공간이 모자라면 이번 바꾸기는 하지 않는다 */ throw { code: 'full' }; } }
  function current() { var s; try { s = JSON.parse(ls.get(A.store) || 'null'); } catch (e) { s = null; } return s && s.user && s.user.id ? s : null; }
  function metaOf(u) {
    var m = u.user_metadata || {}, am = u.app_metadata || {};
    return { name: String(m.full_name || m.name || m.nickname || m.user_name || m.preferred_username || '').slice(0, 40), email: String(u.email || m.email || ''), prov: String(am.provider || (am.providers && am.providers[0]) || '') };
  }
  // 지금 기억 자리의 계정을 목록에 적고(쉬는 사본은 버린다), 세션 사본이 없는 쉬는 계정(로그아웃·만료)은 뺀다
  function tidy() {
    var cur = current(), l = read(), changed = false;
    if (cur) {
      var m = metaOf(cur.user), a = l.filter(function (x) { return x.uid === cur.user.id; })[0];
      if (!a) { a = { uid: cur.user.id }; l.unshift(a); changed = true; }
      if (a.s || a.k || a.name !== m.name || a.email !== m.email || a.prov !== m.prov) { delete a.s; delete a.k; a.name = m.name; a.email = m.email; a.prov = m.prov; changed = true; }
    }
    var kept = l.filter(function (x) { return (cur && x.uid === cur.user.id) || (x.s && x.s.refresh_token); });
    if (kept.length !== l.length) changed = true;
    if (kept.length > MAX) { kept = kept.slice(0, MAX); changed = true; }
    if (changed) { try { write(kept); } catch (e) { /* 다음에 다시 */ } }
    return { cur: cur, list: kept };
  }

  // ── 보여 주는 이름: 계정 이름(없으면 "카카오 계정") + 가린 이메일(앞 두 글자) ──
  function maskMail(e) { var i = e.indexOf('@'); if (i < 1) return ''; return e.slice(0, Math.min(2, i)) + '***' + e.slice(i); }
  function title(a) { return a.name || ((PROV[a.prov] || '로그인') + ' 계정'); }
  function logo(a) { return '<span class="fa-logo fa-' + esc(a.prov) + '" aria-hidden="true">' + ((C.logos && C.logos[a.prov]) || '') + '</span>'; }
  function row(a, end, act) {
    var sub = maskMail(a.email) || (PROV[a.prov] ? PROV[a.prov] + '로 로그인' : '');
    var inner = logo(a) + '<span class="fa-txt"><b>' + esc(title(a)) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + end;
    return act ? '<button type="button" class="fa-row" data-fa="' + act + '" data-uid="' + esc(a.uid) + '"' + (busy ? ' disabled' : '') + '>' + inner + '</button>' : '<div class="fa-row">' + inner + '</div>';
  }
  var DEMO_LIST = [
    { uid: 'demo-1', name: '김도윤', email: 'doyoon@example.com', prov: 'kakao' },
    { uid: 'demo-2', name: '예시교회 관리자', email: 'admin@example.com', prov: 'google', s: {} }
  ];
  function state() { return C.demo ? { cur: { user: { id: 'demo-1' } }, list: DEMO_LIST } : tidy(); }

  function cardInner() {
    var st = state(), cur = st.cur, l = st.list;
    if (!cur) return '';
    var rows = l.map(function (a) {
      if (a.uid === cur.user.id) return row(a, '<span class="fa-now">지금 쓰는 중</span>');
      if (editing) return row(a, '<span class="fa-del">삭제</span>', 'del');
      return row(a, '<span class="fa-go">' + (busy === a.uid ? '전환하는 중…' : '전환 ›') + '</span>', 'go');
    }).join('');
    var others = l.length > 1;
    var add = editing ? '' : '<button type="button" class="fa-row fa-add" data-fa="add"' + (busy ? ' disabled' : '') + '><span class="fa-plus" aria-hidden="true">+</span><span class="fa-txt"><b>다른 계정 더하기</b></span></button>';
    // 설명은 화면에 늘어놓지 않고 제목 옆 ⓘ(툴팁)에 둔다(두 앱 info-tip.js)
    var T = window.DidakoTip || window.KoideTip, tip = T && T.btn ? T.btn(TIP, '이 기기의 계정') : '';
    var head = '<div class="fa-head"><p class="' + C.label + '">이 기기의 계정' + tip + '</p>' + (others ? '<button type="button" class="fa-edit" data-fa="edit">' + (editing ? '완료' : '수정') + '</button>' : '') + '</div>';
    return head + '<div class="fa-list">' + rows + add + '</div>';
  }
  function loginInner() {
    var st = state(), l = st.list.filter(function (a) { return !st.cur || a.uid !== st.cur.user.id; });
    if (C.demo || st.cur || !l.length) return '';
    return '<p class="' + C.label + '">이 기기의 계정으로 계속하기</p><div class="fa-list">'
      + l.map(function (a) { return row(a, '<span class="fa-go">' + (busy === a.uid ? '여는 중…' : '계속 ›') + '</span>', 'go'); }).join('') + '</div>';
  }
  // 운영자 사이트 [기능]에서 끈 때는 두 카드를 그리지 않는다(family-flags.js, 2026-12-13). 지금 로그인한 계정은 그대로 쓴다
  var flagOff = function () { return !!(window.FamilyFlags && window.FamilyFlags.off('accounts')); };
  function card() { inject(); var h = C && !flagOff() ? cardInner() : ''; return h ? '<section class="' + C.card + ' fa-box" data-fa-box="card">' + h + '</section>' : ''; }
  function loginCard() { inject(); var h = C && !flagOff() ? loginInner() : ''; return h ? '<section class="' + (C.lcard || C.card) + ' fa-box" data-fa-box="login">' + h + '</section>' : ''; }
  function repaint() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-fa-box]'), function (el) {
      var h = flagOff() ? '' : el.getAttribute('data-fa-box') === 'login' ? loginInner() : cardInner();
      if (h) el.innerHTML = h; else el.remove();
    });
  }
  function say(m) { try { if (C.toast) C.toast(m); } catch (e) { /* 알림을 못 띄워도 계속 */ } }

  // ── 서버에서 고른 계정의 세션을 새로 받는다(남아 있던 refresh 열쇠로). 실패: net(인터넷) · gone(로그인이 끝남) ──
  async function refresh(rt) {
    var r;
    try {
      r = await fetch(String(C.url).replace(/\/+$/, '') + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.key }, body: JSON.stringify({ refresh_token: rt }) });
    } catch (e) { throw { code: 'net' }; }
    var b = null; try { b = await r.json(); } catch (e) { b = null; }
    if (r.ok && b && b.access_token && b.refresh_token && b.user) {
      var now = Math.round(Date.now() / 1000);
      return { access_token: b.access_token, token_type: b.token_type || 'bearer', expires_in: b.expires_in, expires_at: b.expires_at || (now + (b.expires_in || 3600)), refresh_token: b.refresh_token, user: b.user };
    }
    if (r.status >= 400 && r.status < 500) throw { code: 'gone' };
    throw { code: 'net' };
  }
  async function hashOf(id) {
    var d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(id)));
    return Array.prototype.map.call(new Uint8Array(d), function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 16);
  }
  // 지금 계정을 쉬게 한다: 세션 사본과 KEEP 값을 목록에 넣고, 기억 자리·KEEP·DROP을 비운다(이 기기의 로그아웃과 같은 상태, 서버 세션은 그대로)
  function rest(l) {
    var cur = current();
    if (cur) {
      var a = l.filter(function (x) { return x.uid === cur.user.id; })[0];
      if (!a) { var m = metaOf(cur.user); a = { uid: cur.user.id, name: m.name, email: m.email, prov: m.prov }; l.unshift(a); }
      a.s = cur; a.k = {}; A.keep.forEach(function (k) { var v = ls.get(k); if (v != null) a.k[k] = v; }); a.at = Date.now();
    }
    write(l);
    ls.del(A.store); ls.del(A.store + '-code-verifier');
    A.keep.concat(A.drop).forEach(ls.del);
    try { if (window.KoideWidget && window.KoideWidget.clear) window.KoideWidget.clear(); } catch (e) { /* 위젯이 없는 화면 */ }
  }
  function ping() { ls.set(PING(), String(Date.now())); }
  function reopen() { location.replace(location.pathname); }

  async function go(uid) {
    if (busy) return;
    if (C.demo) return say('데모에서는 계정을 전환하지 않아요.');
    var l = read(), a = l.filter(function (x) { return x.uid === uid; })[0];
    if (!a || !a.s || !a.s.refresh_token) { tidy(); repaint(); return say('그 계정은 다시 로그인해 주세요.'); }
    busy = uid; repaint();
    var ns;
    try { ns = await refresh(a.s.refresh_token); }
    catch (e) {
      busy = '';
      if (e && e.code === 'gone') { write(read().filter(function (x) { return x.uid !== uid; })); repaint(); return say('그 계정은 로그인이 끝났어요. 다시 로그인해 주세요.'); }
      repaint(); return say('인터넷 연결을 확인해 주세요.');
    }
    if (!ns.user || ns.user.id !== uid) { busy = ''; repaint(); return say('계정을 전환하지 못했어요. 다시 해 주세요.'); }
    var h = '';
    try { h = await hashOf(uid); } catch (e) { busy = ''; repaint(); return say('이 브라우저에서는 계정을 전환할 수 없어요.'); }
    try {
      l = read(); a = l.filter(function (x) { return x.uid === uid; })[0];
      var keep = (a && a.k) || {};
      a.s = ns;   // 다시 열려 이 계정이 자리에 들어간 것을 확인할 때까지 새 사본을 남겨 둔다(그 사이 실패하면 한 번 더 누를 수 있게)
      rest(l);
      localStorage.setItem(A.store, JSON.stringify(ns));
      Object.keys(keep).forEach(function (k) { if (A.keep.indexOf(k) >= 0) ls.set(k, keep[k]); });
      ls.set(A.sbh, h);
      ls.set(PEND(), JSON.stringify({ uid: uid, name: title(a) }));
    } catch (e) { busy = ''; repaint(); return say('이 기기의 저장 공간이 모자라 계정을 전환하지 못했어요.'); }
    ping(); reopen();
  }
  function add() {
    if (busy) return;
    if (C.demo) return say('데모에서는 계정을 더하지 않아요.');
    var l = read();
    if (l.length >= MAX) return say('이 기기에는 계정을 ' + MAX + '개까지 둘 수 있어요.');
    try { rest(l); } catch (e) { return say('이 기기의 저장 공간이 모자라 계정을 더하지 못했어요.'); }
    ls.del(PEND()); ping();
    location.replace(C.login || location.pathname);
  }
  // 목록에서 삭제: 그 계정의 세션을 서버에서도 끝낸다(있으면). 기록은 지우지 않는다
  async function del(uid) {
    if (C.demo) return say('데모에서는 삭제하지 않아요.');
    var l = read(), a = l.filter(function (x) { return x.uid === uid; })[0];
    write(l.filter(function (x) { return x.uid !== uid; }));
    if (read().length < 2) editing = false;
    repaint();
    if (a && a.s && a.s.refresh_token) {
      try {
        var ns = await refresh(a.s.refresh_token);
        await fetch(String(C.url).replace(/\/+$/, '') + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: C.key, Authorization: 'Bearer ' + ns.access_token } });
      } catch (e) { /* 이 기기에서 빼는 것으로 충분하다 */ }
    }
  }
  // 로그인 창에 덧붙일 값: 다른 계정이 기억돼 있으면(더하는 중) 지난번 계정으로 저절로 들어가지 않게 한다
  function q(provider, base) {
    var o = {}, k; for (k in (base || {})) o[k] = base[k];
    if (C && !C.demo && read().length) { if (provider === 'google') o.prompt = 'select_account'; if (provider === 'kakao') o.prompt = 'login'; }
    return o;
  }

  var CSS = ''
    + '.fa-box .fa-head{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-2,8px)}'
    + '.fa-box .fa-head > p{margin-bottom:0}'
    + '.fa-edit{background:none;border:0;color:var(--accent);font:600 var(--fs-label,.84em) var(--f-body);padding:0 var(--sp-1,4px);min-height:32px;cursor:pointer}'
    + '.fa-list{display:flex;flex-direction:column;margin-top:var(--sp-1,4px)}'
    + '.fa-row{display:flex;align-items:center;gap:10px;width:100%;min-height:var(--touch,44px);padding:10px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:default}'
    + '.fa-list > .fa-row:first-child{border-top:0}'
    + 'button.fa-row{cursor:pointer}button.fa-row:disabled{opacity:.6;cursor:default}'
    + '.fa-txt{flex:1;min-width:0;display:flex;flex-direction:column}'
    + '.fa-txt b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.fa-txt small{font-size:var(--fs-hint,.82em);color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}'
    + '.fa-logo{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);color:var(--ink)}'
    + '.fa-logo svg{width:16px;height:16px}'
    + '.fa-logo.fa-kakao{background:#FEE500;border-color:#FEE500;color:rgba(0,0,0,.85)}'
    + '.fa-now{flex:none;font-size:var(--fs-label,.84em);font-weight:600;color:var(--accent);background:var(--accent-soft);border-radius:var(--r-pill,999px);padding:3px 9px;white-space:nowrap}'
    + '.fa-go,.fa-del{flex:none;font-size:.9em;font-weight:600;color:var(--accent);white-space:nowrap}'
    + '.fa-del{color:var(--warn,#9A5A14)}'
    + '.fa-add .fa-txt b{color:var(--accent)}'
    + '.fa-plus{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:50%;border:1.5px dashed var(--accent-mid,var(--accent));color:var(--accent);font-size:18px;line-height:1}';
  function inject() {
    if (document.getElementById('fa-css')) return;
    var s = document.createElement('style'); s.id = 'fa-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
  }

  // "누가 로그인했나" 표시가 실제 로그인(세션)과 어긋났으면 세션을 따른다(2026-12-12).
  //  교회·공동체 화면에서 다른 계정으로 로그인하면 세션만 바뀌고 노트 해시(*-note-sbh)나 코이데 교회 표시(koide-uid)는 앞 계정 그대로 남을 수 있었다.
  //  그러면 노트가 앞 계정의 기록을 열고 동기화가 "다른 계정으로 로그인돼 있어요"로 멈췄다. 표시가 있을 때만 고치고(없으면 아직 노트에 들어오지 않은 것), 고쳤으면 화면을 한 번 다시 연다.
  //  로그인에서 돌아오는 중(?code·error)에는 그 화면이 직접 정하니 건드리지 않는다.
  async function fixWho() {
    if (/[?&#](code|error|error_code)=/.test(location.search + location.hash)) return;
    var cur = current(); if (!cur) return;
    var id = String(cur.user.id), changed = false;
    if (C.app === 'koide' && ls.get('koide-token') === 'sb' && ls.get('koide-uid') && ls.get('koide-uid') !== id) { ls.set('koide-uid', id); changed = true; }
    var old = ls.get(A.sbh);
    if (old) {
      var h = ''; try { h = await hashOf(id); } catch (e) { h = ''; }
      if (h && h !== old) { ls.set(A.sbh, h); changed = true; }
    }
    if (!changed) return;
    (C.app === 'koide' ? ['koide-note-me', 'koide-cache', 'koide-circle-list'] : ['didako-note-circles']).forEach(ls.del);   // 앞 계정의 목록 사본만 지운다(초대·이어 갈 일은 둔다)
    var g = C.app + '-acct-fixed';
    try { if (sessionStorage.getItem(g) === id) return; sessionStorage.setItem(g, id); } catch (e) { return; }   // 같은 계정으로 두 번 다시 열지 않는다
    location.reload();
  }

  function init(cfg) {
    C = cfg || {}; A = APPS[C.app]; if (!A) { C = null; return; }
    C.card = C.card || 'card'; C.label = C.label || 'label';
    if (C.demo) return;
    // 바꾼 뒤 다시 열렸을 때: 고른 계정이 자리에 들어왔으면 알리고, 아니면(그 사이 앞 계정이 다시 써 넣는 등) 다시 하라고 한다
    var p = null; try { p = JSON.parse(ls.get(PEND()) || 'null'); } catch (e) { p = null; }
    if (p && p.uid) {
      ls.del(PEND());
      var cur = current();
      setTimeout(function () { say(cur && cur.user.id === p.uid ? (p.name || '그') + ' 계정으로 전환했어요.' : '계정을 전환하지 못했어요. 다시 해 주세요.'); }, 700);
    }
    tidy();
    fixWho();
    // 다른 탭(노트와 공동체를 따로 연 경우)에서 계정을 바꾸면 이 탭도 다시 연다. 앞 계정의 세션을 이 탭이 다시 써 넣지 않게
    window.addEventListener('storage', function (e) { if (e.key === PING() && e.newValue) location.reload(); else if (e.key === A.store && e.newValue) fixWho(); });   // 다른 탭에서 다른 계정으로 로그인한 때도 표시를 맞춘다
  }
  // 누름은 여기서 받는다(화면의 data-a·data-act 처리보다 먼저)
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-fa]');
    if (!b || !C) return;
    e.preventDefault(); e.stopPropagation();
    var k = b.getAttribute('data-fa'), uid = b.getAttribute('data-uid') || '';
    if (k === 'go') go(uid);
    else if (k === 'add') add();
    else if (k === 'edit') { editing = !editing; repaint(); }
    else if (k === 'del') del(uid);
  }, true);

  window.FamilyAccounts = { init: init, card: card, loginCard: loginCard, q: q, repaint: repaint, max: MAX };
})();
