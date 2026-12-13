// 계정 탈퇴(더보기 › 계정 탈퇴)의 서버 부르기와 문구. 화면 그리기는 index.html이 하고, 글은 모두 이 파일 한 곳에 둔다(2026-11-19).
//  서버 함수는 supabase/029(account_delete_check·account_delete)와 033(요약의 will.churchMode)이다. 노트 화면(note.html)도 같은 파일을 쓴다.
//  rpc는 KoideSb.rpc 모양(rpc(이름, 인자) → 값, 실패하면 {code, message}를 던진다)을 넘겨 받는다.
window.KoideAcctDel = (() => {
  // 탈퇴가 끝나면 index.html이 localStorage에 이 이름의 표시({uid, h} 글자. 계정을 모르면 '1')를 남긴다. 노트 화면(note.html)이 다음에 열릴 때 이 기기에 남은 그 계정의 노트만 지운다.
  const wipeHint = 'koide-wipe-note';
  // 지워지기 전 요약. 막힘이 있으면 {ok:false, blockers:[{code,msg}]}, 없으면 {ok:true, will, lines}
  async function check(rpc) {
    const r = await rpc('account_delete_check');
    if (!r || r.ok === false) return { ok: false, blockers: (r && r.blockers) || [] };
    return { ok: true, will: r.will || {}, lines: lines(r.will || {}) };
  }
  // 지워지는 것 목록(글만. 화면에서 esc를 거친다). 서버가 알려 준 칸만 쓴다: churchMode가 없는 옛 서버(029만)여도 돈다
  function lines(will) {
    const w = will || {}, out = [];
    if (w.noteVault) out.push('서버에 맡긴 코이데 노트 보관함');
    if (w.communities > 0) out.push('코이데 공동체 ' + w.communities + '곳에서 나가요' + (w.leaderOf > 0 ? ' (그중 ' + w.leaderOf + '곳은 모임장이에요)' : ''));
    if (w.church) {
      const m = w.churchMode;
      if (m === 'erase') out.push(w.church + ' 가정 기록(우리 가정의 기도제목 포함)');
      else if (m === 'name') out.push(w.church + ' 가정에서 내 이름만 빠져요(가정 기도제목은 남아요)');
      else if (m === 'request') out.push(w.church + ' 가정 연결 요청이 취소돼요');
      else if (!('churchMode' in w)) out.push(w.church + ' 교회의 가정 기록(배우자 계정이 있으면 내 이름만 빠져요)');
      else out.push(w.church + ' 교회 소속');
    }
    if (w.apply === '대기') out.push('교회 신청서가 취소되고 적어 주신 내용이 지워져요');
    else if (w.apply === '만듦') out.push('신청한 교회는 이미 만들어졌어요. 탈퇴하면 그 교회의 첫 관리자가 비어요. 먼저 앱에서 첫 관리자로 시작하세요');
    if (w.didako) out.push('디다코 기록도 함께 지워져요');
    if (window.FamilyNativeAuth && window.FamilyNativeAuth.appleAccount && window.FamilyNativeAuth.appleAccount()) out.push('Apple 로그인 연결이 끊겨요(탈퇴 직전에 Apple 확인 창이 한 번 더 열려요)');
    out.push('이 휴대폰에 저장된 이 계정의 코이데 노트');
    return out;
  }
  // 막힘 이유(서버 글) 아래에 보여 줄 할 일. 코드는 029 account_blockers의 code 값
  function todo(code) {
    return {
      church_admin: '다른 교회 관리자에게 관리자에서 빼 달라고 부탁해 주세요.',
      last_admin: '교회 전체 › 교회 관리자 초대로 한 분을 더 세운 뒤 해 주세요.',
      app_admin: '코이데 운영자(koinobia.admin@gmail.com)에게 알려 주세요.'
    }[code] || '';
  }
  // 떠나는 이유(고르지 않아도 된다, 2026-12-13). 서버는 이유를 계정과 잇지 않고 "앱 + 달 + 이유" 칸의 숫자만 1 올린다(코이데 supabase/060 account_delete_why).
  //  운영자 사이트에서 합계로만 본다(1~4명은 가린다). 화면 그리기는 index.html이 하고 글은 이 목록 한 곳에 둔다. 코드 값은 서버 허용 목록과 같아야 한다
  const WHY = [['', '고르지 않을게요'], ['rarely', '잘 쓰지 않게 됐어요'], ['hard', '쓰기 어려웠어요'], ['other', '다른 방법을 쓰기로 했어요'],
    ['privacy', '개인정보가 걱정돼요'], ['moved', '교회나 모임이 바뀌었어요'], ['restart', '새 계정으로 다시 시작해요'], ['etc', '그 밖의 이유']];
  const whyLabel = '떠나시는 이유';
  const whyTip = '고르지 않아도 돼요. 고른 이유는 계정과 이어지지 않고 앱마다 합계로만 남아서, 누가 어떤 이유로 떠났는지는 운영자도 알 수 없어요.';
  const whyOptions = cur => WHY.map(([v, t]) => `<option value="${v}"${v === (cur || '') ? ' selected' : ''}>${t}</option>`).join('');
  // 서버에 060이 아직 없을 때(함수 없음)만 예전 탈퇴로 돌아간다. 서버가 'bad: 글'로 막은 것(확인 글·막힘)은 그대로 알린다
  const noWhyFn = e => !!e && e.code === 'bad' && /받지 못했어요|준비하지 않았어요/.test(String(e.message || ''));
  // 탈퇴. 확인 글은 서버도 검사한다
  //  아이폰 앱에서 Apple로 로그인한 계정이면(앱스토어 심사 5.1.1(v)), 계정이 지워진 뒤 Apple 쪽 로그인 허락도 끊는다(2026-12-12).
  //  끊으려면 Apple이 준 "허락 코드"가 필요해서 지우기 직전에 Apple 확인 창(Face ID)을 한 번 더 연다. 서버에 Apple 열쇠가 아직 없거나 통신이 안 돼도 탈퇴는 그대로 끝난다
  //  why: 고른 이유 코드(WHY의 값, 없으면 '')
  const run = async (rpc, text, why) => {
    const NA = window.FamilyNativeAuth;
    let code = '';
    if (NA && NA.appleAccount && NA.appleAccount()) {
      const r = await NA.appleCode();
      if (r.error === 'cancel') throw { message: 'Apple 확인을 마치지 않았어요. 탈퇴하려면 Apple 확인 창에서 확인해 주세요.' };   // cancelled가 아니어야 화면이 풀려서 다시 누를 수 있다
      code = r.code || '';   // 'fail'이면 코드 없이 그대로 탈퇴한다
    }
    let res;
    try { res = await rpc('account_delete_why', { p_confirm: text, p_app: 'koide', p_reason: why || null }); }
    catch (e) { if (!noWhyFn(e)) throw e; res = await rpc('account_delete', { p_confirm: text }); }
    if (code) { try { await NA.appleRevoke(code, 'koide'); } catch (_) { /* 연결 끊기를 못 해도 탈퇴는 끝났다 */ } }
    return res;
  };
  return { check, lines, todo, run, wipeHint, whyLabel, whyTip, whyOptions };
})();
