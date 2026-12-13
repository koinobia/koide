// 관리 화면 앞으로 꺼내기(2026-12-13, ux-common 102번): 두 앱(디다코 교회·코이데 앱)이 같이 쓰는 관리 모드의 아래 메뉴 5칸과 위 막대 [교회 이름 | 관리] 전환.
//  관리 모드에서는 아래 메뉴가 관리용 5칸(할 일 · 부서 · 앱마다 다른 칸 · 분석 · 더보기)으로 바뀐다. 가운데 칸만 앱마다 다르다(코이데 기도, 디다코 교재).
//  교인이면서 관리자인 분(가정에 연결된 관리자)은 위 막대 이름표 자리가 [교회 이름 | 관리] 전환이 되고, 관리만 하는 분은 이름표만 있고 늘 관리 모드다.
//  그리는 짜임(단추·주소)은 앱마다 다르니, 여기서는 칸 목록·그림·전환 단추의 글과 "관리 옆 숫자" 기억만 맡는다. 모양은 family-ui.css(.fa-switch, .fa-sw-*).
(function () {
  // 선 그림(24칸). 회원 메뉴 그림과 같은 굵기로 .ic가 그린다
  const P = {
    todo: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M7.6 9.6l1.7 1.7 2.9-2.9"/><path d="M7.6 15.4l1.7 1.7 2.9-2.9"/><path d="M14.8 10h2M14.8 15.8h2"/>',
    dept: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.6"/>',
    pray: '<path d="M12 3.8v15.7"/><path d="M12 3.8c-1.9 1.9-3 4.6-3 7.6l-3.9 4.2 2.4 4.6H12"/><path d="M12 3.8c1.9 1.9 3 4.6 3 7.6l3.9 4.2-2.4 4.6H12"/>',
    book: '<path d="M5 4h4v16H5zM10 7h4v13h-4z"/><path d="M13.5 6.5l3.8-1 3 13-3.8 1z"/>',
    stats: '<path d="M4 20h16"/><path d="M7.5 16.5v-4.5M12 16.5V7M16.5 16.5v-6.5"/>',
    more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>'
  };
  const icon = k => `<svg class="ic fa-ic" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ''}</svg>`;
  // 관리 모드 아래 메뉴 칸: [키, 이름]. app은 'koide' 또는 'didako'
  const tabs = app => [['todo', '할 일'], ['dept', '부서'], app === 'koide' ? ['pray', '기도'] : ['book', '교재'], ['stats', '분석'], ['more', '더보기']];
  const label = (app, k) => (tabs(app).find(t => t[0] === k) || [k, ''])[1];
  // 관리 옆 숫자: 이 기기에서 마지막으로 본 관리 할 일의 개수(관리 화면을 열어 다시 셀 때마다 고친다). 회원 화면에는 할 일 자료가 없어서 지난번 수를 보인다
  const key = (app, who) => 'family-admin-n:' + app + ':' + (who || '');
  const count = {
    get(app, who) { try { return Number(localStorage.getItem(key(app, who))) || 0; } catch (e) { return 0; } },
    set(app, who, n) { try { if (n > 0) localStorage.setItem(key(app, who), String(n)); else localStorage.removeItem(key(app, who)); } catch (e) { /* 이번만 */ } }
  };
  // 전환의 오른쪽 단추([관리])의 안쪽 글. 숫자는 회원 화면에서만 보인다(관리 화면에서는 할 일 칸에 이미 있다)
  const adminInner = (admin, n) => `관리${!admin && n ? `<i class="fa-sw-n" aria-label="할 일 ${n}개">${n > 99 ? '99+' : n}</i>` : ''}`;
  // 교회 신청서의 "이 계정은 어떻게 쓰실 건가요?"(교회 관리만 / 교인으로도). 서버에 보내지 않고 이 기기에 적어 두었다가 새 교회 첫 할 일에 "내 사랑방에 들어가기"를 더할지 정한다
  const USE = [['admin', '교회 관리만 할게요', '처음부터 관리 화면으로 열려요'], ['member', '저도 교인으로 써요', '내 사랑방에도 들어가 [교회 이름 | 관리] 전환으로 오가요']];
  const use = {
    list: USE,
    get(app) { try { return localStorage.getItem('family-apply-use:' + app) || ''; } catch (e) { return ''; } },
    set(app, v) { try { if (v) localStorage.setItem('family-apply-use:' + app, v); } catch (e) { /* 이번만 */ } },
    // 신청서에 넣는 고르기 칸(모양은 family-ui.css의 .fa-use). cur: 고른 값
    html: cur => `<fieldset class="fa-use"><legend class="f">이 계정은 어떻게 쓰실 건가요?</legend>${USE.map(([v, t, d]) => `<label><input type="radio" name="use" value="${v}" required${cur === v ? ' checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}<p class="hint">어느 쪽이든 나중에 바꿀 수 있어요.</p></fieldset>`
  };
  // 새 교회 첫 할 일: 부서 → 사랑방 → 초대 링크(→ 교인으로도 쓰면 내 사랑방). s: { depts, rooms, people, linked } 숫자. 다 했으면 빈 목록
  const firstSteps = (app, s) => {
    const list = [
      ['dept', '부서 만들기', '청년부, 장년부처럼 부서를 먼저 만들어요', s.depts > 0],
      ['room', '사랑방 만들기', '부서 안에 사랑방을 만들고 리더를 정해요', s.rooms > 0],
      ['invite', '초대 링크 보내기', '사랑방마다 초대 링크나 QR을 나눠요', s.people > 0]
    ].concat(use.get(app) === 'member' ? [['me', '내 사랑방에 들어가기', '내 사랑방 초대 링크로 들어가 연결 신청을 해요', !!s.linked]] : []);
    return list.every(x => x[3]) ? [] : list;
  };
  window.FamilyAdminNav = { tabs, label, icon, count, adminInner, use, firstSteps };
})();
