// 신청과 승인 알림(서버 푸시) 공용 도구 (2026-12-03, 2026-12-23 두 앱으로 넓힘). 디다코 교회(app/)·공동체(community/)와 코이데 교회·공동체(app/)가 이 파일 하나를 함께 쓴다(원본: gbs shared/family-ui, sync.sh로 복사).
// 하는 일: 모임장·교회 관리자·리더가 "새 신청이 왔어요" 알림을, 신청한 사람이 "승인되었어요" 알림을 받도록(스위치 하나로 둘 다), 이 기기의 알림 주소를 내 계정과 이어서 서버에 맡기고(켜기) 지운다(끄기).
//   아이폰 앱 안: 앱(Swift DidakoPushBridge)이 폰의 허락을 받고 애플의 기기 토큰을 준다. 웹(PC·안드로이드·홈 화면에 둔 웹앱): 웹 푸시를 쓴다.
// 서버에 가는 것: 알림을 보낼 폰 주소(아이폰 기기 토큰, 또는 웹 알림 주소와 열쇠 둘)와 내 계정 번호(gbs supabase/039·047). 알림 글에는 신청한 분의 이름이 없다.
//   끄면, 로그아웃하면, 다른 계정으로 로그인하면 이 기기의 줄은 지워진다.
// 알림 시각 같은 노트의 알림(family-push.js, 이름 없는 기기 정보)과는 따로다. 이 파일은 계정과 이어지는 신청 알림만 맡는다.
// 쓰는 법(화면 파일):
//   FamilyPushAccount.init({ app: 'didako'(처음 값)|'koide', area: 'community'|'church'(디다코만), sb: 로그인 도구(처음 값 DidakoSb), line: 'gr'(처음 값)|'mrow' 줄 모양, apns: 아이폰 앱 서버 알림이 준비됐는지(애플 등록 뒤 true), url, key, vapid, rpc: (이름, 값) => 서버 함수 부르기(로그인한 채로), session: () => 지금 로그인 세션 })
//   FamilyPushAccount.available() → 이 기기에서 켤 수 있는가(아이폰 앱이거나 웹 푸시가 되는 브라우저)
//   FamilyPushAccount.row(툴팁html, 이름) → 앱 설정의 한 줄 html(스위치). 이름을 비우면 "신청과 승인 알림".
//   FamilyPushAccount.waitRow(이름) → 승인을 기다리는 화면에 두는 카드 한 장(이름을 비우면 "승인되면 알림 받기"). 이 기기에서 켤 수 없으면 빈 글.
//     스위치를 누르면 data-act="pushacct"
//   FamilyPushAccount.toggle() → 켜고 끈다. {ok, msg}로 돌려준다(msg가 있으면 토스트로 알린다)
//   FamilyPushAccount.on() → 지금 켜져 있는가
//   FamilyPushAccount.clear({ app, url, key }) → 노트에서 로그아웃할 때: 줄은 없지만 이 기기에 켜 둔 알림을 지운다
(function () {
  'use strict';
  const NH = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.familyPush;
  const native = !!NH;
  let C = null, KEY = 'didako-push-acct', busy = false, nStatus = 'notDetermined', nSeq = 0, nWait = {}, hintMsg = '';
  // 아이폰 앱(Swift)이 결과를 FamilyNativePush.done으로 돌려준다
  window.FamilyNativePush = { done(r) { const f = r && nWait[r.id]; if (f) { delete nWait[r.id]; f(r); } } };
  const ncall = (op, ms) => new Promise((res, rej) => {
    const id = ++nSeq; nWait[id] = res;
    try { NH.postMessage({ op, id }); } catch (e) { delete nWait[id]; return rej(e); }
    setTimeout(() => { if (nWait[id]) { delete nWait[id]; rej(new Error('timeout')); } }, ms || 20000);
  });

  // 이 기기에 기억하는 것: 켰는지, 어느 계정으로, 어떤 주소로(끌 때 지우려고)
  const load = k => { let s = null; try { s = JSON.parse(localStorage.getItem(k || KEY) || 'null'); } catch (e) { s = null; } return s && typeof s === 'object' && s.on ? s : { on: false }; };
  const save = (s, k) => { try { if (s && s.on) localStorage.setItem(k || KEY, JSON.stringify(s)); else localStorage.removeItem(k || KEY); } catch (e) { /* 저장하지 못해도 이번에는 동작한다 */ } };

  // 웹에서 알림을 받을 수 있는 브라우저인가. iOS 사파리는 홈 화면에 둔 웹앱에서만 된다
  function webOk() {
    if (!C || !C.vapid) return false;
    const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && !standalone) return false;
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }
  // 아이폰 앱은 애플 개발자 등록 뒤 서버 알림이 준비되면(C.apns) 줄을 보인다. 그 전에는 켜도 오지 않아서 숨긴다(2026-12-23)
  const available = () => !!C && (native ? !!C.apns : webOk());
  const appName = () => C && C.app === 'koide' ? '코이데' : '디다코';
  // 코이데는 노트의 알림(family-push.js, 이 기기 기억 family-push-koide)과 웹 알림 구독 하나를 같이 쓴다. 노트 알림이 켜져 있으면 구독은 풀지 않는다
  const noteUses = () => { if (!C || C.app !== 'koide') return false; try { const s = JSON.parse(localStorage.getItem('family-push-koide') || 'null'); return !!(s && s.endpoint); } catch (e) { return true; } };
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  // 로그인 없이 부르는 서버 함수(끄기: 기기 주소 자체가 열쇠라서 로그아웃한 뒤에도 지울 수 있다)
  async function rpcAnon(name, args) {
    const ctl = new AbortController(), stop = setTimeout(() => ctl.abort(), 15000);
    try {
      const res = await fetch(String(C.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + name, {
        method: 'POST', signal: ctl.signal, headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args)
      });
      return res.ok;
    } catch (e) { return false; } finally { clearTimeout(stop); }
  }
  // 이 기기의 줄을 서버에서 지우고 기억도 지운다(서버에 못 닿아도 이 기기에서는 꺼진 것으로 한다)
  async function forget() {
    const s = load(); save({ on: false });
    if (!s.on || !s.token || !C) return;
    await rpcAnon('didako_push_forget', { p_kind: s.kind, p_token: s.token });
    if (s.kind === 'web' && !noteUses()) { try { const r = await navigator.serviceWorker.getRegistration(); const sub = r && await r.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* 구독을 못 풀어도 서버 줄은 지웠다 */ } }
  }

  // 로그아웃: 디다코 웹은 교회와 공동체가 알림 주소를 따로 가지므로 두 줄을 모두 지운다
  async function forgetAll() {
    await forget();
    if (!C || native) return;
    for (const k of ['-church', '-community'].map(x => C.app + '-push-acct' + x)) { const s = load(k); if (s.on && s.token) { save({ on: false }, k); await rpcAnon('didako_push_forget', { p_kind: s.kind, p_token: s.token }); } }
  }

  // 켜기: 폰의 허락 → 알림 주소 받기 → 서버에 내 계정과 이어 맡기기
  async function enableNative() {
    let r;
    try { r = await ncall('register'); } catch (e) { return { ok: false, msg: '알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요.' }; }
    if (!r.ok) {
      nStatus = r.status === 'denied' ? 'denied' : nStatus;
      return { ok: false, msg: r.status === 'denied' ? `폰 설정에서 ${appName()}의 알림을 켜 주세요.` : '알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요.' };
    }
    nStatus = 'granted';
    await C.rpc('didako_push_register', { p_kind: 'apns', p_token: r.token, p_env: r.env, p_app: C.app });
    return { ok: true, state: { kind: 'apns', token: r.token } };
  }
  async function enableWeb() {
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm !== 'granted') return { ok: false, msg: perm === 'denied' ? '브라우저 설정에서 이 사이트의 알림을 허용해 주세요.' : '알림을 켜지 못했어요.' };
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(C.vapid) });
    const j = sub.toJSON(), p = j.keys || {};
    await C.rpc('didako_push_register', { p_kind: 'web', p_token: sub.endpoint, p_p256dh: p.p256dh || b64u(sub.getKey('p256dh')), p_auth: p.auth || b64u(sub.getKey('auth')), p_area: C.area || null, p_app: C.app });
    return { ok: true, state: { kind: 'web', token: sub.endpoint } };
  }
  async function toggle() {
    if (!available() || busy) return { ok: false };
    busy = true; hintMsg = '';
    try {
      if (load().on) { await forget(); return { ok: true, msg: '알림을 껐어요.' }; }
      const se = C.session ? await C.session() : null;
      const uid = se && se.user && se.user.id;
      if (!uid) return { ok: false, msg: '로그인한 뒤에 켤 수 있어요.' };
      const r = native ? await enableNative() : await enableWeb();
      if (!r.ok) { hintMsg = r.msg || ''; return r; }
      save({ on: true, kind: r.state.kind, token: r.state.token, uid });
      return { ok: true, msg: '알림을 켰어요.' };
    } catch (e) {
      const m = e && e.message === 'timeout' ? '알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요.' : (e && e.message && e.code ? e.message : '알림을 켜지 못했어요. 인터넷을 확인해 주세요.');
      hintMsg = m; return { ok: false, msg: m };
    } finally { busy = false; }
  }

  // 화면을 열 때: 켜 둔 기기는 알림 주소를 새로 맡긴다(애플이 토큰을 바꿀 수 있다). 로그아웃했거나 다른 계정이면 지운다
  async function sync() {
    const s = load();
    if (!s.on || !C) return;
    let se = null;
    try { se = C.session ? await C.session() : null; } catch (e) { return; }   // 인터넷이 없을 때는 그대로 둔다
    const uid = se && se.user && se.user.id;
    if (!uid || uid !== s.uid) { await forget(); return; }
    try {
      if (native) {
        const r = await ncall('refresh', 15000);
        if (r.status) nStatus = r.status;
        if (!r.ok) { if (r.status === 'denied') hintMsg = `폰 설정에서 ${appName()}의 알림이 꺼져 있어요.`; return; }
        await C.rpc('didako_push_register', { p_kind: 'apns', p_token: r.token, p_env: r.env, p_app: C.app });
        save(Object.assign({}, s, { token: r.token }));
      } else if (webOk() && Notification.permission === 'granted') {
        const r = await enableWeb();
        if (r.ok) save(Object.assign({}, s, { token: r.state.token }));
      }
    } catch (e) { /* 다음에 열 때 다시 맞춘다 */ }
  }

  function init(cfg) {
    C = cfg || null;
    if (!C) return;
    if (!C.app) C.app = 'didako';
    // 웹은 교회(app/)와 공동체(community/)의 알림 주소가 따로라 기억도 따로 둔다. 아이폰 앱은 기기 주소 하나를 함께 쓴다
    KEY = C.app + '-push-acct' + (!native && C.area ? '-' + C.area : '');
    // 이 화면에서 로그아웃하면 이 기기의 줄도 지운다(로그아웃한 기기에 남의 알림이 가지 않게)
    const sb = C.sb || window.DidakoSb;
    if (sb && sb.signOut && !sb.signOut.__fpa) {
      const org = sb.signOut;
      sb.signOut = async function () { try { await forgetAll(); } catch (e) { /* 지우지 못해도 로그아웃은 한다 */ } return org.apply(this, arguments); };
      sb.signOut.__fpa = true;
    }
    if (native && C.apns) ncall('status', 8000).then(r => { if (r && r.status) nStatus = r.status; }).catch(() => {});
    if (load().on) sync();
  }

  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 앱 설정의 한 줄(이용 통계 보내기와 같은 모양). 켜 둔 기기가 폰 설정에서 막혔거나 켜지 못했을 때만 아래에 작은 글이 붙는다
  function row(tip, name, alone) {
    const nm = name || '신청과 승인 알림', m = C && C.line === 'mrow';
    const on = load().on && !(native && nStatus === 'denied');
    const note = hintMsg || (load().on && native && nStatus === 'denied' ? `폰 설정에서 ${appName()}의 알림이 꺼져 있어요.` : '');
    const sw = `<button type="button" class="switch${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(nm)}" data-act="pushacct"${busy ? ' disabled' : ''}><span></span></button>`;
    if (m) return `<div class="mrow" style="cursor:default${alone ? '' : ';border-top:1px solid var(--line)'}"><span><b>${esc(nm)}</b>${tip || ''}${note ? `<small>${esc(note)}</small>` : ''}</span>${sw}</div>`;
    return `<div class="gr" style="cursor:default"><span class="gt"><b>${esc(nm)}</b>${tip || ''}${note ? `<span class="gd">${esc(note)}</span>` : ''}</span>${sw}</div>`;
  }

  const waitRow = name => !available() ? '' : C.line === 'mrow' ? `<section class="card mrows">${row('', name || '승인되면 알림 받기', true)}</section>` : `<div class="gc">${row('', name || '승인되면 알림 받기', true)}</div>`;

  const clear = async cfg => { if (!C) { C = cfg; KEY = C.app + '-push-acct'; } await forgetAll().catch(() => {}); };

  window.FamilyPushAccount = { init, clear, available, row, waitRow, toggle, sync, on: () => load().on };
})();
