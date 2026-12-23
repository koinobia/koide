/* 후원 안내 화면(더보기 › 후원 안내)의 본문. 아이폰 앱 안에서는 더보기 맨 위 카드(card)와 전체 화면 흐름(open: 소개 → 응원 보내기 / 금액 고르기)으로 바뀐다(2026-12-01 비블레시아 흐름을 본떠 다시 짬). 디다코 노트와 코이데 노트가 이 한 파일을 같이 쓴다(2026-11-30).
 * 글과 모양을 여기 한 곳에만 둔다. 앱은 자기 위 막대·"‹ 더보기"·제목만 그리고 본문은 FamilySupport.html(앱 이름)을 붙인다.
 * 색·여백·둥글기는 공용 이름표(var(--surface), var(--line), var(--accent), var(--r-lg), var(--sp-4) 등)만 쓴다.
 * 웹(사파리·홈 화면 앱)에는 금액·요금표·결제 단추·후원을 권하는 알림을 두지 않는다. 후원 방법은 웹사이트에서만 안내한다(ux-common.md 85번).
 * 아이폰 앱(native/) 안에서는 웹사이트 안내 대신 앱 안 후원 "함께하기"(한 번 후원 3단계, 소비형 앱 내 구입)를 보여 준다(2026-12-01).
 *   애플은 앱 안에서 후원을 웹으로 안내하는 것을 막아서(심사 3.1.1), 앱 안에서는 웹사이트 링크 없이 앱 안 구입만 쓴다. 서버는 쓰지 않고 StoreKit(Swift의 DidakoIapBridge)만 쓴다.
 *   앱 안에서 후원을 권하는 알림·팝업은 없다. 후원해도 기능은 같고, 감사 카드는 나에게만 보인다(이 기기에만 기록).
 * 같은 화면에 "매달 함께하기"(자동 갱신 구독 3단계, 2026-12-01)도 있다. 구독 여부는 앱(StoreKit)이 이 기기에서 확인하고(서버 없음), 구독 중인 분께는 나에게만 보이는 감사 글을 보여 준다.
 *   구독 안내 문구(금액·기간·자동 갱신·해지 방법)와 개인정보·이용 약관 링크, 구매 복원·구독 관리 단추는 애플 심사 3.1.2 때문에 꼭 있어야 한다. 지우지 않는다.
 * 홈페이지 후원 명단(2026-12-15, 사용자): 앱 안 후원이 끝나면 한 번만 "홈페이지 명단에 이름을 올릴까요?"(기본 안 올림)와 닉네임 하나만 묻는다(자유 요청 칸 없음).
 *   올린 이름은 koinobia.com/support/에 금액·횟수 없이 가나다순, 두 묶음(매달 동참 중 / 그 밖)으로 나온다. 서버는 gbs supabase/045(로그인한 계정 하나에 닉네임 한 줄).
 *   나중에 바꾸거나 빼는 길은 소개 화면의 감사 상자 안에 있다. 앱 안에서는 웹사이트 주소나 링크를 보여 주지 않는다(심사 3.1.1).
 * 고칠 때는 원본(gbs/shared/family-ui/)만 고치고 sync.sh로 복사한다. 앱 폴더의 복사본은 직접 고치지 않는다. */
(function () {
  var ME = document.currentScript;   // 노트는 이 스크립트 줄에 data-gift-bg를 달아 앱 분위기 배경을 받는다
  var URL = 'https://koinobia.com/support/';
  var CSS = ''
    + '.fi-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--sp-3,12px);margin:.2em 0 .1em}'
    + '.fi-pick button{display:flex;flex-direction:column;align-items:center;gap:.45em;background:none;border:0;padding:.3em 0;color:var(--ink);font:inherit;font-size:.88em;cursor:pointer}'
    + '.fi-pick img{width:64px;height:64px;border-radius:14.5px;box-shadow:0 1px 3px rgba(0,0,0,.18);outline:2.5px solid transparent;outline-offset:3px}'
    + '.fi-pick .on{font-weight:600;color:var(--accent)}.fi-pick .on img{outline-color:var(--accent)}.fi-pick button:disabled{opacity:.6}'
    + '.fi-pick.tall img{width:64px;height:96px;border-radius:12px;object-fit:cover}'
    + '.fi-pick .fi-off{display:grid;place-items:center;width:64px;height:96px;border-radius:12px;background:var(--page);box-shadow:0 1px 3px rgba(0,0,0,.18);outline:2.5px solid transparent;outline-offset:3px}'
    + '.fi-pick .fi-off img{width:34px;height:34px;border-radius:8px;outline:none;box-shadow:none}.fi-pick .on .fi-off{outline-color:var(--accent)}.fi-pick .on .fi-off img{outline:none}'
    + '.fi-img{position:relative;display:block}.fi-pick .lock img{opacity:.55}'
    + '.fi-lock{position:absolute;right:-6px;bottom:-6px;width:24px;height:24px;border-radius:50%;background:var(--surface);border:1px solid var(--line);display:grid;place-items:center;color:var(--ink-2)}'
    + '.fi-lock svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '.fi-ask{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3,12px);margin-top:.3em}'
    + '.fi-join{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:var(--touch,44px);padding:0 16px;border:1px solid var(--line);border-radius:var(--r-pill,999px);background:var(--page);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}'
    + '.fi-join svg{width:20px;height:20px;fill:var(--accent);stroke:none}'
    + '.fi-tog{flex:none;display:inline-flex;align-items:center;min-width:var(--touch,44px);min-height:var(--touch,44px);justify-content:flex-end;margin:-.6em 0;padding:0;background:none;border:0;color:var(--ink-2);font:inherit;cursor:pointer}'
    // 작은 선물 줄은 display:contents 상자(data-fi-box) 안에 있어서 앱의 :first-child·:first-of-type 규칙에 '첫 줄'로 잡혀 위 구분선과 위 여백이 빠졌다(2026-12-16 사용자). 다른 줄과 같게 되돌린다
    + '[data-fi-box]>.mrow.mrow,[data-fi-box]>.gr.gr{border-top:1px solid var(--line)}[data-fi-box]>.mrow.mrow{padding-top:.8em}'
    + '[data-fg-open]{cursor:pointer}.fi-tog[aria-expanded="true"] .ops-chev{transform:rotate(180deg)}'
    + '.fi-note{margin:0;font-size:.85em;line-height:1.6;color:var(--ink-2);word-break:keep-all}'
    + '.fsup .fs-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg,16px);padding:var(--sp-4,16px);display:flex;flex-direction:column;gap:.7em;margin:0 0 var(--sp-3,12px)}'
    + '.fsup .fs-label{margin:0;font-size:.8em;font-weight:600;color:var(--ink-2)}'
    + '.fsup .fs-text{margin:0;line-height:1.7;word-break:keep-all}'
    + '.fsup .fs-keep{list-style:none;margin:0;padding:0}'
    + '.fsup .fs-keep li{display:grid;grid-template-columns:minmax(6em,36%) 1fr;gap:.7em;padding:.7em 0;border-top:1px solid var(--line);font-size:.92em;line-height:1.65;word-break:keep-all}'
    + '.fsup .fs-keep li:first-child{border-top:0;padding-top:0}'
    + '.fsup .fs-keep li.fs-one{display:block}'
    + '.fsup .fs-keep b{color:var(--accent)}'
    + '.fsup .fs-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;padding:0 20px;border:0;border-radius:var(--r-md,12px);background:var(--accent);color:var(--on-accent);font-weight:600;font-size:1rem;text-decoration:none;white-space:nowrap;cursor:pointer}'
    // 더보기 맨 위 카드(아이폰 앱)
    + '.fs-entry{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3,12px);margin:0 0 var(--sp-4,16px);padding:var(--sp-4,16px);background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg,16px)}'
    + '.fs-entry p{margin:0;line-height:1.6;word-break:keep-all;font-size:.95em}'
    + '.fs-entry button{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:var(--touch,44px);padding:0 16px;border:1px solid var(--line);border-radius:var(--r-pill,999px);background:var(--page);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}'
    + '.fs-entry svg,.fsov .fo-hd svg{width:20px;height:20px;fill:var(--accent);stroke:none}'
    // 전체 화면 흐름
    + '.fsov{position:fixed;inset:0;z-index:3000;background:var(--page);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}'
    + '.fsov .fo-wrap{max-width:640px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + var(--sp-2,8px)) var(--sp-4,16px) calc(120px + env(safe-area-inset-bottom,0px))}'
    + '.fsov .fo-top{display:flex;align-items:center;min-height:var(--touch,44px)}'
    + '.fsov .fo-top.r{justify-content:flex-end}'
    + '.fsov .fo-ic{width:var(--touch,44px);height:var(--touch,44px);margin:0 -10px;border:0;background:none;color:var(--ink);display:grid;place-items:center;cursor:pointer}'
    + '.fsov .fo-ic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
    + '.fsov .fo-app{margin:var(--sp-4,16px) 0 0;text-align:center;font-size:.8em;font-weight:600;letter-spacing:.14em;color:var(--accent)}'
    + '.fsov .fo-title{margin:var(--sp-3,12px) 0 0;font-size:var(--fs-title,1.65em);line-height:1.35;font-weight:800;word-break:keep-all}'
    + '.fsov .fo-title.c{text-align:center}'
    + '.fsov .fo-thanks{margin:var(--sp-5,24px) 0 0;padding:var(--sp-4,16px) var(--sp-4,16px) var(--sp-3,12px);border-radius:var(--r-lg,16px);background:var(--accent-soft);color:var(--ink);line-height:1.75;word-break:keep-all}'
    + '.fsov .fo-thanks b{display:block;margin-bottom:var(--sp-2,8px);font-size:1.05em}'
    + '.fsov .fo-thanks p{margin:0 0 var(--sp-2,8px);font-size:.94em}'
    + '.fsov .fo-card small em{font-style:normal;font-weight:600;color:var(--accent)}'
    // 화면 전환: 앞으로 가면 오른쪽에서, 뒤로 가면 왼쪽에서 미끄러져 들어오고, 처음 열 때는 아래에서 올라온다. 아래 고정 단추는 움직이지 않고 흐려지며 나타난다
    + '@keyframes fo-fwd{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}'
    + '@keyframes fo-back{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}'
    + '@keyframes fo-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}'
    + '@keyframes fo-fade{from{opacity:0}to{opacity:1}}'
    + '.fsov .fo-in-fwd>:not(.fo-bot){animation:fo-fwd .3s cubic-bezier(.2,.8,.2,1)}'
    + '.fsov .fo-in-back>:not(.fo-bot){animation:fo-back .3s cubic-bezier(.2,.8,.2,1)}'
    + '.fsov .fo-in-up>:not(.fo-bot){animation:fo-up .34s cubic-bezier(.2,.8,.2,1)}'
    + '.fsov .fo-in-fwd>.fo-bot,.fsov .fo-in-back>.fo-bot,.fsov .fo-in-up>.fo-bot,.fsov .fo-in-fade .fo-cards,.fsov .fo-in-fade .fo-dots,.fsov .fo-in-fade .fo-partner{animation:fo-fade .3s ease-out}'
    + '.fsov .fo-btn,.fsov .fo-card,.fsov .fo-ic{transition:transform .12s ease,background-color .2s ease,border-color .2s ease}'
    + '.fsov .fo-btn:active:not(:disabled),.fsov .fo-card:active{transform:scale(.98)}'
    + '@media (prefers-reduced-motion:reduce){.fsov *{animation:none!important;transition:none!important}}'
    + '.fsov .fo-sec{margin-top:var(--sp-5,24px) }'
    + '.fsov .fo-sec+.fo-sec{margin-top:36px}'
    + '.fsov .fo-hd{display:flex;align-items:center;gap:10px;margin:0 0 var(--sp-3,12px);font-size:1.2em;font-weight:800}'
    + '.fsov .fo-hd i{flex:none;width:32px;height:32px;border-radius:50%;background:var(--accent-soft);display:grid;place-items:center}'
    + '.fsov .fo-p{margin:0 0 var(--sp-3,12px);line-height:1.85;word-break:keep-all}'
    + '.fsov .fo-uses{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-3,12px);margin:var(--sp-4,16px) 0}'
    + '.fsov .fo-use{display:flex;flex-direction:column;gap:var(--sp-3,12px);min-height:96px;box-sizing:border-box;padding:var(--sp-3,12px) var(--sp-4,16px);border-radius:var(--r-lg,16px);background:var(--surface);border:1px solid var(--line);font-weight:600;line-height:1.4;word-break:keep-all}'
    + '.fsov .fo-use span{display:flex;flex-direction:column;gap:4px}'
    + '.fsov .fo-use small{font-size:.86em;font-weight:600;color:var(--accent);font-variant-numeric:tabular-nums}'
    + '.fsov .fo-sub{margin:var(--sp-4,16px) 0 var(--sp-2,8px);font-weight:700}'
    + '.fsov .fo-ul,.fsup .fo-ul{margin:0 0 var(--sp-3,12px);padding-left:1.2em;line-height:1.85;word-break:keep-all}'
    + '.fsup .fs-sub{margin:var(--sp-2,8px) 0 0;font-weight:700}'
    + '.fsup .fs-keep li.fs-cost{display:flex;justify-content:space-between;gap:.7em}'
    + '.fsup .fs-keep li.fs-cost span{font-variant-numeric:tabular-nums;color:var(--ink-2)}'
    + '.fsov .fo-use svg{width:24px;height:24px;fill:none;stroke:var(--ink-2);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'
    + '.fsov .fo-bot{position:fixed;left:0;right:0;bottom:0;z-index:1;padding:var(--sp-5,24px) var(--sp-4,16px) calc(var(--sp-3,12px) + env(safe-area-inset-bottom,0px));background:linear-gradient(to bottom,transparent,var(--page) 32%)}'
    + '.fsov .fo-bot>div{max-width:608px;margin:0 auto;display:flex;gap:var(--sp-3,12px)}'
    + '.fsov .fo-btn{flex:1;display:flex;align-items:center;justify-content:center;min-height:56px;box-sizing:border-box;padding:0 var(--sp-4,16px);border:1px solid var(--line);border-radius:var(--r-lg,16px);background:var(--surface);color:var(--ink);font:inherit;font-size:1.05em;font-weight:700;cursor:pointer;word-break:keep-all;-webkit-tap-highlight-color:transparent}'
    + '.fsov .fo-btn.p{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}'
    + '.fsov .fo-btn:disabled{background:var(--line);border-color:var(--line);color:var(--ink-2);opacity:.75;cursor:default}'
    + '.fsov .fo-ta{display:block;width:100%;min-height:42vh;margin-top:var(--sp-5,24px);padding:0;border:0;outline:0;resize:none;background:transparent;color:var(--ink);font:inherit;font-size:1.1em;line-height:1.7}'
    + '.fsov .fo-ta::placeholder{color:var(--ink-2);opacity:.6}'
    + '.fsov .fo-send{margin-top:var(--sp-3,12px)}'
    + '.fsov .fo-note{margin:var(--sp-3,12px) 0 0;font-size:.84em;line-height:1.6;color:var(--ink-2);word-break:keep-all}'
    + '.fsov .fo-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:var(--sp-4,16px);padding:4px;border-radius:var(--r-lg,16px);background:var(--line)}'
    + '.fsov .fo-seg button{min-height:var(--touch,44px);border:0;border-radius:var(--r-md,12px);background:transparent;color:var(--ink-2);font:inherit;font-weight:600;cursor:pointer}'
    + '.fsov .fo-seg button.on{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgb(0 0 0/.08)}'
    + '.fsov .fo-cards{display:flex;flex-direction:column;gap:var(--sp-3,12px);margin-top:var(--sp-4,16px)}'
    + '.fsov .fo-card{display:grid;grid-template-columns:56px 1fr 24px;align-items:center;gap:var(--sp-4,16px);width:100%;box-sizing:border-box;min-height:88px;padding:var(--sp-3,12px) var(--sp-4,16px);border:2px solid transparent;border-radius:var(--r-lg,16px);background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.fsov .fo-card.on{border-color:var(--accent)}'
    + '.fsov .fo-card:disabled{cursor:default}'
    + '.fsov .fo-card b{display:block;font-size:1.15em;font-weight:800}'
    + '.fsov .fo-card small{display:block;margin-top:2px;font-size:.9em;color:var(--ink-2)}'
    + '.fsov .fo-card .ck{width:24px;height:24px;fill:none;stroke:var(--accent);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:0}'
    + '.fsov .fo-card.on .ck{opacity:1}'
    + '.fsov .fo-pic{position:relative;width:56px;height:56px;border-radius:var(--r-md,12px);background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;overflow:hidden}'
    + '.fsov .fo-pic svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'
    + '.fsov .fo-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:var(--accent-soft)}'
    + '.fsov .fo-partner{margin:var(--sp-5,24px) 0 var(--sp-3,12px);text-align:center;font-size:.8em;font-weight:600;letter-spacing:.14em;color:var(--ink-2)}'
    + '.fsov .fo-partner b{display:block;margin-bottom:4px;font-size:1.5em;letter-spacing:.04em;color:var(--accent)}'
    + '.fsov .fo-dots{list-style:none;margin:0;padding:0}'
    + '.fsov .fo-dots li{position:relative;padding:4px 0 4px 16px;font-size:.92em;line-height:1.65;color:var(--ink-2);word-break:keep-all}'
    + '.fsov .fo-dots li::before{content:"";position:absolute;left:2px;top:.95em;width:3px;height:3px;border-radius:50%;background:var(--ink-2)}'
    + '.fsov .fo-dots a{color:var(--ink-2);text-decoration:underline}'
    + '.fsov .fo-acts{display:flex;gap:var(--sp-4,16px);margin-top:var(--sp-3,12px)}'
    + '.fsov .fo-lb{background:none;border:0;padding:var(--sp-2,8px) 0;color:var(--accent);font:inherit;font-size:.9em;font-weight:600;cursor:pointer}'
    + '.fsov .fo-st{margin:var(--sp-3,12px) 0 0;font-size:.92em;line-height:1.5;text-align:center}'
    + '.fsov .fo-st:empty{display:none}'
    + '.fsov .fo-photo{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:center 28%;margin-top:var(--sp-4,16px);border-radius:var(--r-lg,16px);background:var(--line)}'
    + '.fsov .fo-rows{margin:var(--sp-3,12px) 0 0}'
    + '.fsov .fo-row{display:flex;justify-content:space-between;align-items:baseline;gap:var(--sp-3,12px);padding:var(--sp-3,12px) 0;border-top:1px solid var(--line)}'
    + '.fsov .fo-row:first-child{border-top:0}'
    + '.fsov .fo-row span{color:var(--ink-2)}'
    + '.fsov .fo-row b{font-size:1.15em;font-weight:700;font-variant-numeric:tabular-nums}'
    + '.fsov .fo-done{display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--sp-3,12px);padding-top:18vh}'
    + '.fsov .fo-done p{margin:0;line-height:1.7;word-break:keep-all}'
    + '.fsov .fo-err{margin:var(--sp-3,12px) 0 0;font-size:.92em;color:var(--warn,var(--ink));text-align:center}'
    + '.fsov .fo-err:empty{display:none}'
    // 홈페이지 명단 화면(2026-12-15): 감사 머리, 질문 줄(ⓘ), 닉네임 칸. ⓘ 말풍선은 이 전체 화면 위에 떠야 한다
    + '.fsov .fo-nhead{display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--sp-3,12px);padding-top:6vh}'
    + '.fsov .fo-nhead p{margin:0;line-height:1.7;word-break:keep-all}'
    + '.fsov .fo-nq{display:flex;align-items:center;margin:var(--sp-5,24px) 0 var(--sp-3,12px);font-size:1.2em;font-weight:800;line-height:1.4;word-break:keep-all}'
    + '.fsov .fo-in{display:block;width:100%;box-sizing:border-box;min-height:56px;padding:0 var(--sp-4,16px);border:1px solid var(--line);border-radius:var(--r-lg,16px);background:var(--surface);color:var(--ink);font:inherit;font-size:1.1em;outline:0}'
    + '.fsov .fo-in:focus{border-color:var(--accent)}'
    + '.fsov .fo-in::placeholder{color:var(--ink-2);opacity:.6}'
    + '.fsov .fo-thanks .fo-lb{display:block;margin-top:var(--sp-1,4px)}'
    + 'body:has(.fsov) .info-tip{z-index:3001}';
  // 보내 주신 마음이 쓰이는 곳 네 가지. 두 번째 칸은 코이노비아가 두 앱을 이어 가는 데 드는 한 달 비용(2026-12-02, 사용자가 직접 정해 준 금액). 그림은 USE_SVG와 같은 차례
  var USES = [['서버와 기록 보관', 25000], ['도메인과 사이트', 2000], ['앱 유지보수', 22000], ['앱스토어 등록', 11000]];
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function useTotal() { return USES.reduce(function (a, u) { return a + u[1]; }, 0); }
  // 웹사이트의 후원 방법이 열렸는가. koinobia 저장소 site.js의 donate(또는 donateUrl)를 채우는 날 true로 바꾼다. 닫혀 있는 동안은 "준비 중"뿐인 쪽으로 보내지 않는다(2026-12-23)
  var SITE_OPEN = false;
  var KEEPS = [
    ['마음이 원할 때만', '한 번만 보내셔도 되고, 매달 보내셔도 돼요. 언제든 멈출 수 있어요. 앱 안에서 후원을 권하는 알림은 보내지 않아요.'],
    ['모두에게 같은 앱', '마음을 보내셔도, 보내지 않으셔도 앱의 기능은 같아요. 매달 함께하는 분께는 앱 아이콘과 앱 분위기 같은 꾸밈을 작은 선물로 드려요.'],
    ['가장 큰 도움은 기도예요', '금액이 아니어도 괜찮아요. 응원 한 줄과 기도가 가장 큰 힘이에요.']
  ];
  // 아이폰 앱 안 후원. 앱(Swift)이 만든 통로가 있을 때만 일한다. 웹에는 없다
  var IH = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.familyIap;
  var IAP = !!IH;
  var PREFIX = window.FAMILY_IAP_PREFIX || 'didako.support.';
  // 앱스토어 커넥트의 소비형 상품 3개(상품 ID = PREFIX + 숫자)와 매달 구독 3개(PREFIX + 'monthly.' + 숫자)와 같아야 한다.
  // 두 번째 칸: 금액마다 붙는 그림 이름, 세 번째·네 번째 칸: 매달·한 번 줄 때 붙는 한 줄
  var TIERS = [['5000', '차 한 잔', '매달 차 한 잔 나누기', '차 한 잔 나누기'], ['15000', '따뜻한 밥 한 끼', '매달 따뜻한 밥 한 끼 나누기', '따뜻한 밥 한 끼 나누기'], ['30000', '노트 한 권', '매달 노트 한 권 지키기', '노트 한 권 지키기']];
  var SUBKEY = 'family-support-sub';
  var TERMS = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
  var PRIVACY = 'https://koinobia.com/privacy/';
  var MAILTO = 'koinobia.admin@gmail.com';
  var sub = null, subKnown = false;   // sub: {id, since, until}(구독 중) 또는 null. subKnown: 앱에 물어서 알게 됐는지
  var THANKS_KEY = 'family-support-thanks';
  var iSeq = 0, iWait = {}, prices = null, busy = false;   // prices: 상품 ID → 현지 가격 글자(null이면 아직 불러오는 중, {}이면 상품이 없음)
  var ov = null, ui = { step: 'intro', tab: 'monthly', pick: null, text: '', st: '', err: '', sending: false }, curApp = '디다코', prevOverflow = '';
  var rpcFn = null, stats = null;   // rpcFn: 앱이 넘겨 주는 서버 함수 부르기(name, args). 없으면 DidakoSb.rpc. stats: 합계(null이면 아직, false이면 못 받음)
  var JOINKEY = 'family-support-join';
  // 홈페이지 명단(이 기기의 기억): {asked: 한 번 물었나, name: 올린 닉네임('' = 안 올림), test: 시험 결제로 올렸나, kept: 매달 끝나는 때를 마지막으로 알린 날}
  var NAMEKEY = 'family-support-name';
  function nameSt() { try { return JSON.parse(localStorage.getItem(NAMEKEY) || 'null') || {}; } catch (e) { return {}; } }
  function nameSave(o) { var n = Object.assign(nameSt(), o); try { localStorage.setItem(NAMEKEY, JSON.stringify(n)); } catch (e) { /* 저장 못 해도 괜찮다 */ } return n; }
  // 시험 결제(Xcode·TestFlight·샌드박스)로 올린 이름은 서버가 홈페이지에 내지 않는다
  function nameTest() {
    if (typeof ui.ntest === 'boolean') return ui.ntest;
    var n = nameSt(); if (typeof n.test === 'boolean') return n.test;
    return !!(sub && sub.env !== 'production');
  }
  function untilIso() { return subNow() ? new Date(sub.until).toISOString() : null; }
  // 소개 화면을 열 때: 전에 명단을 물었던 기기면 서버의 내 닉네임과 맞춘다(다른 기기에서 바꿨을 수 있다)
  function nameSync() {
    if (!nameSt().asked) return Promise.resolve();
    return srv('didako_support_name_mine', {}).then(function (r) { nameSave({ name: r && r.name ? String(r.name) : '' }); }, function () { /* 못 맞춰도 괜찮다 */ }).then(refresh);
  }
  // 매달 동참이 이어지는 동안 하루 한 번 끝나는 때를 알린다. 안 알리면 끝나는 때가 지나 '마음을 보태 주신 분들'로 옮겨 간다
  function nameKeep() {
    var n = nameSt(), today = new Date().toDateString();
    if (!n.name || !subNow() || n.kept === today) return;
    srv('didako_support_name_keep', { p_monthly_until: untilIso() }).then(function () { nameSave({ kept: today }); }, function () { /* 다음에 다시 */ });
  }
  // 한 번 동참으로 두 앱 꾸밈 열기(2026-12-16 사용자, 서버 046): 매달 동참 중이면 하루 한 번(끝나는 때가 바뀌면 바로) 서버에 '이 계정은 ○일까지 동참 중'을 알린다.
  // 같은 계정으로 로그인한 다른 앱이 이것을 보고 앱 아이콘 고르기를 연다. 로그인하지 않았으면 조용히 넘어간다
  var MONTHKEY = 'family-support-monthly-kept';
  function monthKeep() {
    if (!subNow()) return;
    var mark = new Date().toDateString() + '|' + sub.until, old = null;
    try { old = localStorage.getItem(MONTHKEY); } catch (e) { old = null; }
    if (old === mark) return;
    srv('family_support_monthly_keep', { p_until: untilIso(), p_test: sub.env !== 'production' }).then(function () {
      try { localStorage.setItem(MONTHKEY, mark); } catch (e) { /* 저장 못 해도 괜찮다 */ }
    }, function () { /* 다음에 다시 */ });
  }
  function subFrom(r) { return r && r.active ? { id: r.productId, since: r.since, until: r.until, orig: r.originalId ? String(r.originalId) : '', env: r.env || 'production' } : null; }   // 내가 몇 번째로 함께하는지(이 기기에만 기록): {tx, rank}
  function srv(name, args) {
    var f = rpcFn || (window.DidakoSb && window.DidakoSb.rpc);
    return f ? Promise.resolve().then(function () { return f(name, args || {}); }) : Promise.reject(new Error('no-server'));
  }
  // 두 앱이 같은 서버를 쓰므로 어느 앱인지 알려 앱별로 센다(2026-12-12, 서버 043)
  function appKey() { return /코이데/.test(curApp) ? 'koide' : 'didako'; }
  function loadStats() {
    return srv('didako_support_stats', { p_app: appKey() }).then(function (r) { stats = r || false; }, function () { stats = false; }).then(refresh);
  }
  // 매달 동참 중이면 서버에 거래 번호를 한 번 알려 몇 번째인지 받는다(번호는 계정과 이어지지 않는다). 못 하면 조용히 넘어간다
  function joinMine() {
    if (!subNow() || !sub.orig) return Promise.resolve();
    var c = null; try { c = JSON.parse(localStorage.getItem(JOINKEY) || 'null'); } catch (e) { c = null; }
    if (c && c.tx === sub.orig && sub.env === 'production') { sub.rank = c.rank; return Promise.resolve(); }   // 시험 결제는 기억해 둔 번호를 쓰지 않는다(매번 서버에 물어 지금 동참하면 몇 번째인지 본다)
    // 시험 결제(Xcode 가짜 결제·TestFlight·샌드박스)는 서버가 세지 않고, 지금 동참하면 몇 번째인지만 알려 준다
    return srv('didako_support_join', { p_tx: sub.orig, p_app: appKey(), p_test: sub.env !== 'production' }).then(function (r) {
      if (r && r.rank) { sub.rank = r.rank; if (sub.env === 'production') { try { localStorage.setItem(JOINKEY, JSON.stringify({ tx: sub.orig, rank: r.rank })); } catch (e) { /* 저장 못 해도 괜찮다 */ } } }
    }, function () { /* 서버에 못 알려도 동참은 그대로다 */ }).then(refresh);
  }
  function icall(op, data, ms) {
    return new Promise(function (res, rej) {
      var id = ++iSeq; iWait[id] = res;
      try { IH.postMessage(Object.assign({ op: op, id: id }, data || {})); } catch (e) { delete iWait[id]; return rej(e); }
      setTimeout(function () { if (iWait[id]) { delete iWait[id]; rej(new Error('timeout')); } }, ms || 15000);
    });
  }
  function thanks() { try { return JSON.parse(localStorage.getItem(THANKS_KEY) || 'null'); } catch (e) { return null; } }
  function markThanks() {
    var d = new Date(), t = thanks() || {};
    try { localStorage.setItem(THANKS_KEY, JSON.stringify({ y: t.y || d.getFullYear(), m: t.m || d.getMonth() + 1 })); } catch (e) { /* 저장 못 해도 후원은 끝났다 */ }
  }
  function subNow() { return !!(sub && sub.until > Date.now()); }
  function ym(ms) { var d = new Date(ms); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월'; }
  function md(ms) { var d = new Date(ms); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // 금액마다 그림 자리(Codex 그림 img/support/tea·meal·book.png가 있으면 그 위에 덮인다. 세 번째 book은 '노트 한 권'으로 이름만 바뀌었다, 2026-12-14). 그림 파일이 없으면 아래 선 그림이 보인다
  var PIC_KEYS = ['tea', 'meal', 'book'];
  var S = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var PIC_SVG = [
    S('M5 10h11v4a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-4zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8.5 4c0 1.5 1.5 1.5 1.5 3M12.5 4c0 1.5 1.5 1.5 1.5 3'),
    S('M4 11h16a8 8 0 0 1-16 0zM9 7.5c0-1.4 1-1.4 1-2.8M14 7.5c0-1.4 1-1.4 1-2.8'),
    S('M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zM8 17h10M10 4v7l2-1.5L14 11V4')
  ];
  var USE_SVG = [
    S('M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01'),
    S('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'),
    S('M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.2-.6-.6-2.2z'),
    S('M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM12 7v7M9 11l3 3 3-3M11 18.5h2')
  ];
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 3 12 3 9a4.5 4.5 0 0 1 9-1.3A4.5 4.5 0 0 1 21 9c0 3-2 6.5-9 11.5z"/></svg>';
  var IMG_BASE = window.FAMILY_SUPPORT_IMG || '/note/img/support/';
  function loadSub() {
    return icall('entitlement').then(function (r) {
      sub = subFrom(r); subKnown = true;
      try { localStorage.setItem(SUBKEY, JSON.stringify(sub)); } catch (e) { /* 저장 못 해도 괜찮다 */ }
    }, function () {
      // 앱에 물어보지 못했으면(오프라인 등) 마지막으로 알았던 상태를 쓴다. 끝나는 날이 지났으면 구독 아님으로 본다
      if (!subKnown) { try { sub = JSON.parse(localStorage.getItem(SUBKEY) || 'null'); } catch (e) { sub = null; } }
    }).then(refresh).then(function () {
      // 매달 동참이 시작되거나 끝났을 수 있으니 앱 아이콘 줄도 다시 묻는다
      if (IC) icLoad();
      nameKeep(); monthKeep(); return joinMine();
    });
  }
  function loadPrices() {
    return icall('products').then(function (r) {
      var m = {}; (r.items || []).forEach(function (it) { if (it && it.id && it.price) m[it.id] = String(it.price); });
      prices = m;
    }, function () { prices = {}; }).then(refresh);
  }
  function monthly() { return ui.tab === 'monthly'; }
  function pid(i) { return PREFIX + (monthly() ? 'monthly.' : '') + TIERS[i][0]; }
  // ---- 화면 세 장 ----
  // 합계 줄: 5 미만인 숫자는 서버가 null로 보내므로 줄이 빠지고, 줄이 하나도 없으면 칸 전체가 보이지 않는다
  var STAT_ROWS = [['churches', '함께하는 교회', '곳'], ['communities', '함께 읽는 공동체', '개'], ['notes', '잠가서 맡긴 기록', '건'], ['supporters', '함께하는 분', '명']];
  function statsHtml() {
    if (!stats) return '';
    var rows = STAT_ROWS.filter(function (r) { return typeof stats[r[0]] === 'number'; }).map(function (r) {
      return '<div class="fo-row"><span>' + r[1] + '</span><b>' + stats[r[0]].toLocaleString('ko-KR') + r[2] + '</b></div>';
    }).join('');
    if (!rows) return '';
    return '<section class="fo-sec"><h2 class="fo-hd"><i>' + HEART + '</i>어떤 일이 일어나고 있나요?</h2>'
      + '<p class="fo-p">지금까지 이렇게 함께하고 있습니다.</p><div class="fo-rows">' + rows + '</div>'
      + '<p class="fo-note">합계만 보입니다. 작은 숫자는 보이지 않습니다.</p></section>';
  }
  // '어떤 사역인가요?' 글: 만든 사람의 이야기(디다코는 사용자가 직접 쓴 글, 2026-12-02), 지금까지 만든 것, 앞으로 할 일. cls는 화면 종류에 따라 글 모양 이름(전체 화면 흐름 fo-p, 웹 안내 fs-text)
  var MADE = {
    '코이데': ['기도제목과 응답 기록', '기도할수록 자라는 그림', '10개의 길 245구간 순례길', '대림절, 사순절, 부활절 곁길'],
    '디다코': ['성경 66권을 질문으로 따라 걷는 묵상 길잡이', '본문 풀이 700여 편', '성경 읽기, 절기, 교회 역사 이야기까지 교재 여러 권', '모임을 위한 나눔, 설문, 이번 주 말씀 따라가기']
  };
  // 앞으로 하려는 일(2026-12-14, 사용자): 콘텐츠(순례길, 기도 음악, 새 교재)는 빼고 서버, 기록 보관, 운영, 오류 찾기, 앱 개선만 적는다. 두 앱이 같다
  var NEXT_ALL = ['서버를 안정적으로 유지하고, 맡겨 주신 기록을 안전하게 보관합니다.', '오류를 빨리 찾아 고치고, 앱이 매일 문제없이 열리도록 운영합니다.', '쓰시는 분들의 의견을 들으며 앱을 더 편하게 다듬어 갑니다.'];
  var NEXT = {
    '코이데': NEXT_ALL,
    '디다코': NEXT_ALL
  };
  function aboutHtml(cls) {
    var P = function (t) { return '<p class="' + cls + '">' + t + '</p>'; };
    var L = function (title, items) {
      return '<p class="' + cls + ' fo-sub">' + title + '</p><ul class="fo-ul">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    };
    var koide = /코이데/.test(curApp), k = koide ? '코이데' : '디다코';
    var story = koide
      ? P('기도는 응답이 바로 오지 않을 때가 많아요. 그래서 혼자서는 이어 가기 어렵고, 어느새 멈추기도 해요.')
        + P('코이데는 그 기도를 사랑방이 곁에서 함께 붙들어 주는 앱이에요. 기도제목을 적어 두고, 응답이 오면 기록하고, 서로를 위해 기도하는 시간을 조용히 이어 가요.')
        + P('오래 곁에 있으려면 광고도, 순위 경쟁도, 다른 사람과의 비교도 없어야 한다고 생각했어요. 기도 앞에 조용히 앉을 수 있는 도구를 만들고 싶었고, 그렇게 코이데가 태어났어요.')
      : P('성경을 읽다 보면 "이게 무슨 뜻일까?" 하는 질문이 생깁니다. 그런데 모임이 끝나면 그 질문은 어디론가 사라지곤 하죠. 하지만 어떤 질문은 몇 초, 혹은 몇 분만에 나오지 않습니다. 저는 7년 만에 하나님께 질문한 답을 찾은 적도 있어요. 처음에는 곧바로 답을 찾을 수 없는 것이 답답하기도 했지만, 7년이라는 세월은 그 답을 믿고 확신하는 데에 큰 도움이 되었답니다.')
        + P('이처럼 디다코는 그 질문을 붙잡아 두었다가, 답을 만날 때까지 곁에서 함께하는 앱이랍니다. 오랫동안 곁에 있으려면 광고도, 순위 경쟁도, 다른 사람과의 비교도 없어야 한다고 생각했어요. 말씀 앞에 조용히 앉을 수 있는 도구를 만들고 싶었고, 그 결과 디다코가 탄생했답니다.');
    return story + L('지금까지 만든 것', MADE[k]) + L('앞으로 하려는 일', NEXT[k]);
  }
  function introView() {
    var t = thanks(), line = '', nm = nameSt().name;
    // 감사 상자 끝에 홈페이지 명단 줄(바꾸기·올리기 단추). 글은 짧게, 설명은 명단 화면의 ⓘ에 둔다
    var nl = '<p>' + (nm ? '홈페이지 명단에 "' + esc(nm) + '"(으)로 올라 있습니다.' : '') + '<button class="fo-lb" type="button" data-fs-name-open>' + (nm ? '명단 이름 바꾸기' : '홈페이지 명단에 이름 올리기') + '</button></p>';
    if (subNow()) {
      // 감사 상자(2026-12-01, 사용자가 정한 형태): 몇 번째인지는 서버가 알려 준 뒤에만 넣는다
      line = '<div class="fo-thanks"><b>함께해 주셔서 고맙습니다.</b>'
        + '<p>' + (sub.rank ? sub.rank + '번째로 ' : '') + '동참해 주셨습니다. 보내 주신 마음은 서버와 앱, 교재를 오래 이어 가는 데 쓰겠습니다.</p>'
        + '<p>' + (sub.since ? ym(sub.since) + '부터 ' : '') + '매달 마음을 보태 주고 계십니다. 이번 동참은 ' + md(sub.until) + '까지 이어집니다. 해지는 아이폰 설정의 "구독"에서 언제든 할 수 있습니다.</p>'
        + (IC ? '<p>작은 선물로 코이데와 디다코의 앱 아이콘과 앱 분위기(시작 화면과 기도·묵상 화면의 계절 그림)을 고르실 수 있게 했습니다. 노트 더보기의 작은 선물에서 바꿀 수 있고, 다른 앱은 같은 계정으로 로그인하면 열립니다.</p>' : '') + nl + '</div>';
    } else if (t) {
      line = '<div class="fo-thanks"><b>함께해 주셔서 고맙습니다.</b><p>' + t.y + '년 ' + t.m + '월에 마음을 보내 주셨습니다. 보내 주신 마음은 서버와 앱, 교재를 오래 이어 가는 데 쓰겠습니다.</p>' + nl + '</div>';
    }
    var uses = USES.map(function (u, i) { return '<div class="fo-use">' + USE_SVG[i] + '<span>' + u[0] + '<small>한 달 ' + won(u[1]) + '</small></span></div>'; }).join('');
    return '<div class="fo-top r"><button class="fo-ic" type="button" data-fs-close aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<p class="fo-app">' + esc(curApp) + '</p><h1 class="fo-title c">사역에 동참해 주세요</h1>'
      + '<img class="fo-photo" src="' + IMG_BASE + 'photo.jpg" alt="" onerror="this.remove()">' + line
      + '<section class="fo-sec"><h2 class="fo-hd"><i>' + HEART + '</i>어떤 사역인가요?</h2>' + aboutHtml('fo-p') + '</section>'
      + statsHtml()
      + '<section class="fo-sec"><h2 class="fo-hd"><i>' + HEART + '</i>보내 주신 마음은 어디에 쓰이나요?</h2>'
      + '<p class="fo-p">이 앱에는 광고가 없습니다. 말씀 앞에 앉은 조용한 시간에 다른 것이 끼어들지 않도록, 함께해 주시는 분들의 마음으로 이어 갑니다. 코이노비아가 두 앱을 이어 가는 데 드는 한 달 비용은 이렇습니다.</p>'
      + '<div class="fo-uses">' + uses + '</div>'
      + '<p class="fo-p">모두 합해 한 달에 ' + won(useTotal()) + '이 듭니다. 남는 마음은 다음 교재를 만드는 데 쓰겠습니다.</p></section>'
      + '<section class="fo-sec"><h2 class="fo-hd"><i>' + HEART + '</i>당부드리는 말씀</h2>'
      + '<p class="fo-p">마음을 보내셔도, 보내지 않으셔도 앱의 기능은 같습니다. 한 번만 보내셔도 되고, 매달 보내셔도 됩니다. 언제든 멈출 수 있습니다. 금액이 아니어도 괜찮아요. 응원 한 줄과 기도가 가장 큰 힘이에요.</p></section>'
      + '<div class="fo-bot"><div><button class="fo-btn" type="button" data-fs-go="cheer">응원 보내기</button><button class="fo-btn p" type="button" data-fs-go="amount">동참하기</button></div></div>';
  }
  function cheerView() {
    return '<div class="fo-top"><button class="fo-ic" type="button" data-fs-go="intro" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></div>'
      + '<h1 class="fo-title">응원하고 싶은 내용을<br>작성해 주세요</h1>'
      + '<textarea class="fo-ta" data-fs-text maxlength="1000" placeholder="이곳에 마음을 적어 주세요" aria-label="응원 내용">' + esc(ui.text) + '</textarea>'
      + '<div class="fo-send"><button class="fo-btn p" type="button" data-fs-send style="width:100%"' + (ui.text.trim() && !ui.sending ? '' : ' disabled') + '>' + (ui.sending ? '보내는 중…' : '보내기') + '</button></div>'
      + '<p class="fo-err" role="status">' + esc(ui.err) + '</p>'
      + '<p class="fo-note">운영자가 읽어요. 이름은 남지 않고, 답장은 따로 가지 않아요.</p>';
  }
  function doneView() {
    return '<div class="fo-top r"><button class="fo-ic" type="button" data-fs-close aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="fo-done"><i class="fo-pic" style="width:56px;height:56px;border-radius:50%">' + HEART + '</i><h1 class="fo-title">고마워요</h1><p>응원이 잘 전해졌어요.<br>보내 주신 마음이 힘이 돼요.</p></div>'
      + '<div class="fo-bot"><div><button class="fo-btn" type="button" data-fs-go="intro">처음으로</button></div></div>';
  }
  // 홈페이지 명단 화면: 후원이 끝난 뒤 한 번(ui.nfrom 'pay'), 또는 소개 화면 감사 상자에서(ui.nfrom 'manage'). 기본은 안 올림
  var NAME_TIP = '코이노비아 홈페이지의 후원 명단에 닉네임만 올라가요. 금액과 횟수는 보이지 않고 가나다순으로 놓여요. 매달 함께하시는 동안은 "함께하는 분들"에, 그 밖에는 "마음을 보태 주신 분들"에 보여요. 닉네임은 12자까지 쓸 수 있고, 언제든 소개 화면의 감사 글에서 바꾸거나 뺄 수 있어요.';
  function nameView() {
    var cur = nameSt().name || '', v = ui.name, T = window.DidakoTip || window.KoideTip;
    var tip = T && T.btn ? T.btn(NAME_TIP, '홈페이지 명단') : '';
    var same = !!cur && v.trim() === cur, can = !!v.trim() && !same && !ui.sending;
    var head = ui.nfrom === 'pay'
      ? '<div class="fo-nhead"><i class="fo-pic" style="width:56px;height:56px;border-radius:50%">' + HEART + '</i><h1 class="fo-title">고마워요</h1><p>마음이 잘 전해졌어요.</p></div>'
      : '<h1 class="fo-title">홈페이지 명단</h1>';
    var q = cur ? '명단에 보일 닉네임' : '홈페이지 명단에 이름을 올릴까요?';
    return '<div class="fo-top r"><button class="fo-ic" type="button" data-fs-name-skip aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + head
      + '<h2 class="fo-nq">' + q + tip + '</h2>'
      + '<input class="fo-in" type="text" data-fs-name maxlength="12" autocomplete="nickname" enterkeyhint="done" placeholder="보여 줄 닉네임" aria-label="보여 줄 닉네임" value="' + esc(v) + '">'
      + (tip ? '' : '<p class="fo-note">' + esc(NAME_TIP) + '</p>')
      + '<p class="fo-err" role="status">' + esc(ui.err) + '</p>'
      + '<div class="fo-bot"><div>'
      + (cur ? '<button class="fo-btn" type="button" data-fs-name-del' + (ui.sending ? ' disabled' : '') + '>명단에서 빼기</button>' : '<button class="fo-btn" type="button" data-fs-name-skip>올리지 않기</button>')
      + '<button class="fo-btn p" type="button" data-fs-name-save' + (can ? '' : ' disabled') + '>' + (ui.sending ? '보내는 중…' : cur ? '바꾸기' : '명단에 올리기') + '</button>'
      + '</div></div>';
  }
  function amountView() {
    var m = monthly(), cur = m && subNow() ? sub.id : '', rows = '', any = false;
    if (prices === null) rows = '<p class="fo-note">불러오는 중…</p>';
    else {
      TIERS.forEach(function (t, i) {
        var id = pid(i); if (!prices[id]) return; any = true;
        var mine = id === cur, on = ui.pick === id;
        rows += '<button type="button" class="fo-card' + (on ? ' on' : '') + '" data-fs-pick="' + id + '"' + (busy ? ' disabled' : '') + ' aria-pressed="' + on + '">'
          + '<span class="fo-pic">' + PIC_SVG[i] + '<img src="' + IMG_BASE + PIC_KEYS[i] + '.png" alt="" onerror="this.remove()">' + '</span>'
          + '<span><b>' + (m ? '월 ' : '') + esc(prices[id]) + '</b><small>' + (mine ? '<em>지금 함께하는 중</em>' : t[m ? 2 : 3]) + '</small></span>'
          + '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>';
      });
      if (!any) rows = '<p class="fo-note">지금은 열 수 없어요. 잠시 뒤 다시 와 주세요.</p>';
    }
    var dots = m
      ? ['매달 같은 날 Apple 계정으로 자동 결제돼요. 다음 결제 24시간 전까지 아이폰 설정 앱의 "구독"에서 언제든 해지할 수 있어요.', '해지해도 이미 낸 달은 끝까지 이어져요.', '마음을 보내 주셔도 앱의 기능은 같아요.'].concat(IC ? ['매달 함께하는 동안에는 작은 선물로 코이데와 디다코의 앱 아이콘과 앱 분위기(시작 화면과 기도·묵상 화면의 계절 그림)을 골라 쓸 수 있어요.'] : []).concat([ '앱 안 결제는 기부금 영수증을 드릴 수 없어요.'])
      : ['한 번만 결제되고 다시 결제되지 않아요.', '마음을 보내 주셔도 앱의 기능은 같아요.', '앱 안 결제는 기부금 영수증을 드릴 수 없어요.'];
    var d = dots.map(function (x) { return '<li>' + x + '</li>'; }).join('')
      + '<li>결제 시 <a href="' + TERMS + '" target="_blank" rel="noopener">이용약관</a>과 <a href="' + PRIVACY + '" target="_blank" rel="noopener">개인정보처리방침</a>에 동의합니다</li>';
    var label, can = false;
    if (busy) label = '결제 창을 여는 중…';
    else if (!ui.pick) label = '금액을 선택해 주세요';
    else if (cur && ui.pick === cur) label = '지금 함께하는 중이에요';
    else { var i = -1; TIERS.forEach(function (t, k) { if (pid(k) === ui.pick) i = k; }); can = i >= 0; label = can ? (m ? (cur ? '매달 ' + prices[ui.pick] + '으로 바꾸기' : stats && stats.next ? stats.next + '번째 함께하는 분 되기' : '매달 ' + prices[ui.pick] + ' 동참하기') : prices[ui.pick] + ' 보내기') : '금액을 선택해 주세요'; }
    return '<div class="fo-top"><button class="fo-ic" type="button" data-fs-go="intro" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></div>'
      + '<h1 class="fo-title">' + (m ? '매달 함께할' : '한 번 함께할') + '<br>금액을 선택해 주세요</h1>'
      + '<div class="fo-seg" role="tablist"><button type="button" role="tab" class="' + (m ? 'on' : '') + '" aria-selected="' + m + '" data-fs-tab="monthly">매달</button><button type="button" role="tab" class="' + (m ? '' : 'on') + '" aria-selected="' + !m + '" data-fs-tab="once">한 번만</button></div>'
      + '<div class="fo-cards">' + rows + '</div>'
      + '<p class="fo-partner"><b>' + esc(curApp) + '</b>' + (m ? '매달 함께하는 분' : '한 번 함께하는 분') + '</p>'
      + '<ul class="fo-dots">' + d + '</ul>'
      + '<div class="fo-acts"><button class="fo-lb" type="button" data-fs-op="manage">동참 관리</button><button class="fo-lb" type="button" data-fs-op="restore">구매 복원</button></div>'
      + '<p class="fo-st" role="status" aria-live="polite">' + esc(ui.st) + '</p>'
      + '<div class="fo-bot"><div><button class="fo-btn p" type="button" data-fs-pay' + (can && !busy ? '' : ' disabled') + '>' + label + '</button></div></div>';
  }
  var animUntil = 0;   // 전환 움직임이 끝나는 때. 그 안에는 앱의 응답으로 다시 그리지 않는다(움직임이 끊기므로)
  var ORDER = { intro: 0, cheer: 1, amount: 1, done: 2, name: 2 };
  // anim: 'fwd'(앞으로) · 'back'(뒤로) · 'up'(처음 열 때) · 'fade'(매달/한 번만 바꿀 때). 없으면 움직임 없이 다시 그린다
  function render(keep, anim) {
    if (!ov) return;
    var y = keep ? ov.scrollTop : 0;
    if (anim) animUntil = Date.now() + 380;
    if (window.DidakoTip && window.DidakoTip.close) window.DidakoTip.close(); else if (window.KoideTip && window.KoideTip.close) window.KoideTip.close();
    ov.innerHTML = '<div class="fo-wrap' + (anim ? ' fo-in-' + anim : '') + '">' + (ui.step === 'cheer' ? cheerView() : ui.step === 'done' ? doneView() : ui.step === 'amount' ? amountView() : ui.step === 'name' ? nameView() : introView()) + '</div>';
    ov.scrollTop = y;
  }
  // 앱이 가격·구독 상태를 알려 줄 때마다 금액 화면과 소개 화면을 지금 상태에 맞춘다(글을 쓰는 중에는 다시 그리지 않는다)
  function refresh() {
    if (!ov || ui.step === 'cheer' || ui.step === 'done' || ui.step === 'name') return;
    var wait = animUntil - Date.now();
    if (wait > 0) { setTimeout(refresh, wait + 20); return; }
    render(true);
  }
  function go(step) { var back = ORDER[step] < ORDER[ui.step]; ui.step = step; ui.st = ''; ui.err = ''; render(false, back ? 'back' : 'fwd'); if (step === 'amount' && prices === null) loadPrices(); }
  var flagOff = function () { return !!(window.FamilyFlags && window.FamilyFlags.off('support')); };   // 운영자 사이트 [기능]에서 끈 때(family-flags.js, 2026-12-13)
  function open(app) {
    if (!IAP || ov || flagOff()) return;
    inject(); if (app) curApp = app;
    ui = { step: 'intro', tab: 'monthly', pick: null, text: '', st: '', err: '', sending: false };
    ov = document.createElement('div'); ov.className = 'fsup fsov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '사역에 동참하기');
    document.body.appendChild(ov);
    prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    render(false, 'up');
    if (prices === null) loadPrices();
    loadSub();
    loadStats();
    nameSync();
  }
  // 명단 화면 열기. from: 'pay'(후원이 끝난 뒤), 'manage'(감사 상자에서). test: 방금 결제가 시험 결제였나
  function nameOpen(from, test) {
    var n = nameSt();
    ui.nfrom = from; ui.name = n.name || ''; ui.sending = false;
    if (typeof test === 'boolean') ui.ntest = test;
    go('name');
  }
  // 올리지 않기·닫기: 다시 묻지 않고 소개 화면으로(감사 상자에서 언제든 올릴 수 있다)
  function nameSkip() { nameSave({ asked: true }); ui.ntest = undefined; go('intro'); }
  function nameErr(e) {
    if (e && e.code === 'login') return '명단에 올리려면 로그인이 필요해요. 더보기의 "계정과 동기화"에서 로그인한 뒤 다시 해 주세요.';
    if (e && e.message === 'no-server') return '지금은 명단에 올릴 수 없어요.';
    return (e && (e.code === 'bad' || e.code === 'busy' || e.code === 'net') && e.message) || '보내지 못했어요. 잠시 뒤 다시 해 주세요.';
  }
  function nameSend(del) {
    var v = ui.name.trim(); if (ui.sending || (!del && !v)) return;
    var test = nameTest();
    ui.sending = true; ui.err = ''; render(true);
    var p = del ? srv('didako_support_name_del', {}) : srv('didako_support_name_put', { p_name: v, p_monthly_until: untilIso(), p_app: appKey(), p_test: test });
    p.then(function (r) {
      nameSave(del ? { asked: true, name: '' } : { asked: true, name: r && r.name ? String(r.name) : v, test: test, kept: new Date().toDateString() });
      ui.sending = false; ui.ntest = undefined; go('intro');
    }, function (e) { ui.sending = false; ui.err = nameErr(e); render(true); });
  }
  function close() {
    if (!ov) return;
    ov.remove(); ov = null; document.body.style.overflow = prevOverflow;
  }
  function pay() {
    var id = ui.pick; if (busy || !IAP || !id) return;
    var isSub = id.indexOf('.monthly.') > 0;
    busy = true; ui.st = ''; render(true);
    var ask = null;   // 결제가 끝나고 명단을 물을 때: {test}
    icall('purchase', { productId: id }, 300000).then(function (r) {
      var res = r && r.result;
      // 처음 후원이 끝나면 한 번만 명단을 묻는다. env가 없는 옛 앱은 시험 앱뿐이라 시험으로 본다
      if (res === 'ok' && !nameSt().asked) ask = { test: (r.env || 'xcode') !== 'production' };
      if (res === 'ok' && isSub) { ui.st = '고마워요. 함께해 주셔서 힘이 돼요.'; ui.pick = null; return loadSub(); }
      if (res === 'ok') { markThanks(); ui.st = '고마워요. 마음이 잘 전해졌어요.'; ui.pick = null; }
      else if (res === 'pending') ui.st = '승인을 기다리고 있어요. 승인이 나면 자동으로 이어져요.';
      else if (res === 'cancel') ui.st = '';
      else ui.st = '결제하지 못했어요. 잠시 뒤 다시 해 주세요.';
    }, function () { ui.st = '결제하지 못했어요. 잠시 뒤 다시 해 주세요.'; }).then(function () {
      busy = false;
      if (ask && ov) { ui.st = ''; return nameOpen('pay', ask.test); }
      render(true);
    });
  }
  // 구매 복원(다른 아이폰에서 구독했거나 앱을 다시 깔았을 때)과 구독 관리(애플의 구독 화면)
  function subOp(op) {
    if (busy || !IAP) return;
    busy = true; ui.st = op === 'restore' ? '구매 내역을 확인하는 중이에요…' : ''; render(true);
    icall(op, null, 60000).then(function () {
      if (op === 'restore') return loadSub().then(function () { ui.st = subNow() ? '동참 내역을 찾았어요.' : '복원할 내역이 없어요.'; });
    }, function () { ui.st = op === 'restore' ? '확인하지 못했어요. 잠시 뒤 다시 해 주세요.' : ''; }).then(function () { busy = false; render(true); });
  }
  function send() {
    var t = ui.text.trim(); if (!t || ui.sending) return;
    ui.sending = true; ui.err = ''; render(true);
    srv('didako_support_cheer_put', { p_text: t, p_ver: '' }).then(function () {
      ui.text = ''; ui.sending = false; ui.step = 'done'; render(false, 'fwd');
    }, function (e) {
      ui.sending = false;
      if (e && e.message === 'no-server') {
        // 서버에 연결되지 않은 앱(데모)에서는 쓰는 분의 메일 앱으로 넘긴다
        window.location.href = 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('[' + curApp + '] 응원') + '&body=' + encodeURIComponent(t);
        ui.err = ''; return render(true);
      }
      ui.err = (e && typeof e.message === 'string' && e.message && e.code !== 'net' ? e.message : (e && e.code === 'net' && e.message ? e.message : '보내지 못했어요. 잠시 뒤 다시 해 주세요.'));
      render(true);
    });
  }
  if (IAP) {
    // 앱(Swift)이 결과를 돌려주는 곳. late: 앱이 꺼져 있는 동안 승인된 구입이 뒤늦게 끝났을 때
    window.FamilyNativeIap = {
      done: function (r) { var f = r && iWait[r.id]; if (f) { delete iWait[r.id]; f(r); } },
      late: function (r) { if (!(r && r.sub)) markThanks(); loadSub(); }
    };
    // 동참 화면을 열지 않아도, 앱이 켜지고 조금 뒤 매달 동참 중이면 서버에 알린다(다른 앱 꾸밈 열기, 하루 한 번)
    setTimeout(function () { if (!subKnown) icall('entitlement').then(function (r) { if (!subKnown) sub = subFrom(r); monthKeep(); }, function () { /* 다음에 다시 */ }); }, 6000);
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest; if (!t) return;
      var q = function (s) { return e.target.closest(s); }, b;
      if ((b = q('[data-fs-open]'))) return open(b.getAttribute('data-fs-open'));
      if (!ov || !ov.contains(e.target)) return;
      if (q('[data-fs-close]')) return close();
      if ((b = q('[data-fs-go]'))) return go(b.getAttribute('data-fs-go'));
      if ((b = q('[data-fs-tab]'))) { ui.tab = b.getAttribute('data-fs-tab'); ui.pick = null; ui.st = ''; return render(true, 'fade'); }
      if ((b = q('[data-fs-pick]'))) { ui.pick = b.getAttribute('data-fs-pick'); return render(true); }
      if (q('[data-fs-pay]')) return pay();
      if (q('[data-fs-send]')) return send();
      if (q('[data-fs-name-open]')) return nameOpen('manage');
      if (q('[data-fs-name-skip]')) return nameSkip();
      if (q('[data-fs-name-save]')) return nameSend(false);
      if (q('[data-fs-name-del]')) return nameSend(true);
      if ((b = q('[data-fs-op]'))) subOp(b.getAttribute('data-fs-op'));
    });
    document.addEventListener('input', function (e) {
      var nin = e.target && e.target.matches && e.target.matches('[data-fs-name]') ? e.target : null;
      if (nin) {
        ui.name = nin.value; ui.err = '';
        var cur = nameSt().name || '', bt = ov && ov.querySelector('[data-fs-name-save]'), er = ov && ov.querySelector('.fo-err');
        if (bt) bt.disabled = !ui.name.trim() || ui.name.trim() === cur || ui.sending;
        if (er) er.textContent = '';
        return;
      }
      var ta = e.target && e.target.matches && e.target.matches('[data-fs-text]') ? e.target : null; if (!ta) return;
      ui.text = ta.value;
      var sb = ov && ov.querySelector('[data-fs-send]'); if (sb) sb.disabled = !ui.text.trim();
    });
  }
  /* 앱 아이콘 고르기(2026-12-16, 사용자): 아이폰 앱에서 매달 함께하는 분(정기 후원 중)과 앱 운영자(앱 관리자)만 더보기 › 앱 설정 › 화면 설정 아래 '앱 아이콘' 줄을 본다.
   *   기본(그림+레터링, 모두), 심볼(레터링 없이 금빛 포인트), 레터링(글자만 크게) 셋 중에서 고른다. 기능은 같고 홈 화면 아이콘 모양만 바뀐다(꾸밈).
   *   정기 후원 중인지는 앱(Swift FamilyIconBridge)이 이 기기의 애플 구독(StoreKit)으로 알고, 운영자인지는 서버 admin_me(로그인한 누구나 부를 수 있다)로 안다.
   *   매달 동참을 멈추면 앱이 다음에 열릴 때 기본 아이콘으로 되돌린다. 운영자가 고른 아이콘은 되돌리지 않는다. 웹(사파리·홈 화면 앱)에는 이 줄이 없다(아이콘을 바꿀 수 없다).
   *   (2026-12-16 밤) 앱 아이콘은 앱 분위기(시작 화면 계절 그림)과 함께 앱 설정 카드 안 '작은 선물' 줄로 옮겼다. 앱은 giftRow({ chev, chevOpen })를 화면 설정 줄 바로 다음에 넣는다.
   *   이 파일이 묶음 제목과 카드를 스스로 그리고 다시 그린다(앱의 다시 그리기와 따로). */
  var IC = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.familyIcon;
  var icSeq = 0, icWait = {}, icSt = null, icBusy = false, icErr = '', icOpt = {}, icLoading = null, icLockMsg = false;   // icSt: {supporter, admin, current}. null이면 아직 모름
  var IC_LIST = [['default', '기본'], ['picture', '심볼'], ['word', '레터링']];   // 이름(2026-12-16 사용자): 그림만 있는 것은 '심볼', 글자만 있는 것은 '레터링'
  function iccall(op, data) {
    return new Promise(function (res, rej) {
      var id = ++icSeq; icWait[id] = res;
      try { IC.postMessage(Object.assign({ op: op, id: id }, data || {})); } catch (e) { delete icWait[id]; return rej(e); }
      setTimeout(function () { if (icWait[id]) { delete icWait[id]; rej(new Error('timeout')); } }, 15000);
    });
  }
  function icLoad() {
    if (!IC) return Promise.resolve();
    if (icLoading) return icLoading;
    // 서버 답: true·false, 못 물었으면(로그인 안 함, 오프라인) null
    var admin = srv('admin_me', {}).then(function (r) { return !!(r && r.admin); }, function () { return null; });
    // 같은 계정이 다른 앱(또는 이 앱의 다른 애플 계정)에서 매달 동참 중인가(서버 046)
    var shared = srv('family_support_monthly_mine', {}).then(function (r) { return !!(r && r.monthly); }, function () { return null; });
    icLoading = Promise.all([iccall('state'), admin, shared]).then(function (a) {
      var r = a[0] || {};
      icSt = { supporter: !!r.supporter, admin: a[1] === true, shared: a[2] === true, current: r.current || 'default', can: r.can !== false, unsure: a[1] === null || a[2] === null, at: Date.now() };
      // 시작 화면(splash.js)이 앱 코드보다 먼저 읽도록 이 기기에 적어 둔다. 서버에 못 물었으면 앞서 알던 값을 둔다
      giftSave({ free: icFree() || (icSt.unsure && !!giftSt().free) });
      // 운영자·다른 앱 동참으로 고른 아이콘은 앱이 스스로 되돌리지 못한다. 서버가 둘 다 아니라고 분명히 답했을 때만 기본으로 되돌린다
      if (icSt.can && icSt.current !== 'default' && !icSt.supporter && a[1] === false && a[2] === false) {
        return iccall('set', { name: 'default', admin: false }).then(function (x) { if (x && x.ok) icSt.current = x.current || 'default'; }, function () { /* 다음에 다시 */ });
      }
    }, function () { /* 앱이 답하지 않으면 줄을 그리지 않는다 */ }).then(function () { icLoading = null; icPaint(); });
    return icLoading;
  }
  // 아이폰 앱이면 모두 이 줄을 본다(2026-12-16 사용자 선택). 정기 후원자·운영자가 아니면 심볼·레터링은 잠겨 있고, 누르면 안내와 [동참] 단추가 나온다
  function icShow() { return !!(IC && icSt && icSt.can); }
  function icFree() { return !!(icSt && (icSt.supporter || icSt.admin || icSt.shared)); }
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  // 작은 선물(2026-12-16 사용자): 더보기 › 앱 설정 카드 안, 화면 설정 아래 줄 하나. 펼치면 앱 분위기와 앱 아이콘. 줄 모양은 그 앱의 더보기 줄을 그대로 쓴다
  //  (코이데 .mrow·.mset, 디다코 .gr(펼치면 .open)·.ex)
  // 앱 분위기: 앱을 켤 때 시작 화면 바탕에 계절 그림이 깔린다(splash.js가 이 기기의 'family-gift'를 읽는다). 두 팩 모두 두 앱에서 고를 수 있다
  var PACKS = [['off', '기본'], ['koide', '들판과 계절'], ['didako', '성경 땅']];   // 'off' = 기본(그림 없는 시작 화면). 이름은 '기본'으로, 맨 왼쪽에(2026-12-16 사용자)
  var GIFT_KEY = 'family-gift', gfOpen = false, pkLockMsg = false;
  function giftSt() { try { return JSON.parse(localStorage.getItem(GIFT_KEY) || 'null') || {}; } catch (e) { return {}; } }
  function giftSave(o) { try { localStorage.setItem(GIFT_KEY, JSON.stringify(Object.assign(giftSt(), o))); } catch (e) { /* 저장 못 해도 괜찮다 */ } giftApply(); }
  function appKind() { return /^koide/.test(PREFIX) ? 'koide' : 'didako'; }
  function season() { var m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
  function pkCur() { return icFree() ? (giftSt().pack || appKind()) : 'off'; }
  function giftRow(K, o, key, label, tip, open) {
    var T = window.DidakoTip || window.KoideTip;
    var lb = '<b' + (o.mhead === false ? '' : ' class="mhead"') + '>' + label + '</b>' + (T && T.btn ? T.btn(tip, label) : '');
    // 줄 안에 ⓘ 단추가 있어서 줄 전체를 단추로 만들지 않는다. 펼침 단추는 오른쪽 표시이고, 줄의 빈 곳을 눌러도 펼쳐진다
    var tog = '<button type="button" class="fi-tog" data-fg-tog aria-expanded="' + open + '" aria-label="' + label + ' ' + (open ? '접기' : '펼치기') + '">' + ((open && o.chevOpen) || o.chev || '') + '</button>';
    return K ? '<div class="mrow" data-fg-open="' + key + '"><span>' + lb + '</span>' + tog + '</div>'
      : '<div class="gr' + (open ? ' open' : '') + '" data-fg-open="' + key + '"><span class="gt">' + lb + '</span>' + tog + '</div>';
  }
  function giftAsk(app) {
    return '<div class="fi-ask"><p class="fi-note">매달 함께하는 분께 드리는 작은 선물이에요.</p>' + (IAP && !flagOff() ? '<button type="button" class="fi-join" data-fs-open="' + app + '">' + HEART + '동참</button>' : '') + '</div>';
  }
  // (2026-12-16 밤, 사용자) 따로 카드가 아니라 앱 설정 카드 안의 '작은 선물' 줄 하나. 펼치면 화면 설정처럼 이름표 아래에 앱 분위기와 앱 아이콘이 함께 열린다
  function icHtml() {
    if (!icShow()) return '';
    var K = /^koide/.test(PREFIX), o = icOpt, free = icFree(), app = K ? '코이데' : '디다코';
    var dir = IMG_BASE.replace(/support\/?$/, 'icon-pick/'), gdir = IMG_BASE.replace(/support\/?$/, 'gift/');
    var lockLabel = ', 매달 함께하는 분께 드려요';
    var tip = icSt.admin ? '운영자 계정이라 언제든 고를 수 있어요. 앱 분위기는 시작 화면과 기도하기·묵상하기 화면 바탕에 계절마다 바뀌는 그림을 깔고, 앱 아이콘은 홈 화면 아이콘 모양을 바꿔요.'
      : free ? '매달 함께해 주시는 분께 드리는 작은 선물이에요. 앱 분위기는 시작 화면과 기도하기·묵상하기 화면 바탕에 계절마다 바뀌는 그림을 깔고, 앱 아이콘은 홈 화면 아이콘 모양을 바꿔요. 코이데와 디다코 어느 앱에서 동참해도 같은 계정으로 로그인한 두 앱 모두 고를 수 있어요. 동참을 멈추면 기본으로 돌아가요.'
      : '매달 함께해 주시는 분께 고마운 마음으로 드리는 작은 선물이에요. 앱 분위기는 시작 화면과 기도하기·묵상하기 화면 바탕에 계절마다 바뀌는 그림을 깔고, 앱 아이콘은 홈 화면 아이콘 모양을 바꿔요. 앱의 기능은 같고, 색 테마와 화면 설정은 누구나 바꿀 수 있어요. 다른 앱에서 동참하고 계시면 같은 계정으로 로그인해 주세요.';
    var part = function (label, picks, msg, tall) { return '<div><p class="mlabel">' + label + '</p><div class="fi-pick' + (tall ? ' tall' : '') + '" role="radiogroup" aria-label="' + label + '">' + picks + '</div>' + msg + '</div>'; };
    var h = giftRow(K, o, 'gift', '작은 선물', tip, gfOpen);
    if (!gfOpen) return h;
    // 앱 분위기: 기본(그림 없음)·들판과 계절(코이데 그림)·성경 땅(디다코 그림). 작은 그림은 지금 계절의 것
    var cur = pkCur();
    var pack = part('앱 분위기', PACKS.map(function (k) {
      var on = cur === k[0], lock = !free && k[0] !== 'off';
      var pic = k[0] === 'off' ? '<span class="fi-off"><img src="' + dir + (K ? 'koide' : 'didako') + '-default.png" alt=""></span>' : '<img src="' + gdir + k[0] + '-' + season() + '.webp" alt="">';
      return '<button type="button" class="' + (on ? 'on' : '') + (lock ? ' lock' : '') + '" role="radio" aria-checked="' + on + '" data-fg-set="' + k[0] + '"' + (lock ? ' aria-label="' + k[1] + lockLabel + '"' : '') + '>'
        + '<span class="fi-img">' + pic + (lock ? '<i class="fi-lock">' + LOCK + '</i>' : '') + '</span>' + k[1] + '</button>';
    }).join(''), pkLockMsg ? giftAsk(app) : '', true);
    var icon = part('앱 아이콘', IC_LIST.map(function (k) {
      var on = icSt.current === k[0], lock = !free && k[0] !== 'default';
      return '<button type="button" class="' + (on ? 'on' : '') + (lock ? ' lock' : '') + '" role="radio" aria-checked="' + on + '" data-fi-set="' + k[0] + '"' + (icBusy ? ' disabled' : '') + (lock ? ' aria-label="' + k[1] + lockLabel + '"' : '') + '>'
        + '<span class="fi-img"><img src="' + dir + (K ? 'koide' : 'didako') + '-' + k[0] + '.png" alt="">' + (lock ? '<i class="fi-lock">' + LOCK + '</i>' : '') + '</span>' + k[1] + '</button>';
    }).join(''), icLockMsg ? giftAsk(app) : icErr ? '<p class="fi-note" role="status">' + esc(icErr) + '</p>' : '');
    // 코이데는 화면 설정과 같은 .mset, 디다코는 화면 설정과 같은 .ex 안에 둔다
    return h + '<div class="' + (K ? 'mset' : 'ex') + '">' + pack + icon + '</div>';
  }
  function icPaint() { var h = icHtml(); document.querySelectorAll('[data-fi-box]').forEach(function (el) { el.innerHTML = h; }); }
  function pkSet(name) {
    if (!icShow()) return;
    if (!icFree() && name !== 'off') { pkLockMsg = true; return icPaint(); }
    pkLockMsg = false;
    if (icFree()) giftSave({ pack: name });
    icPaint();
  }
  function icSet(name) {
    if (!icShow() || icBusy) return;
    if (!icFree() && name !== 'default') { icLockMsg = true; icErr = ''; return icPaint(); }
    icLockMsg = false;
    if (name === icSt.current) return icPaint();
    icBusy = true; icErr = ''; icPaint();
    // admin: 애플 구독 밖의 근거(운영자, 다른 앱 동참)로 고른 것. 앱은 이 표시가 있으면 열릴 때 스스로 되돌리지 않고, 위 icLoad가 서버에 물어 되돌린다
    iccall('set', { name: name, admin: !!(icSt.admin || icSt.shared) }).then(function (r) {
      if (r && r.ok) icSt.current = r.current || name;
      else icErr = r && r.error === 'not-allowed' ? '매달 동참이 확인되지 않아 바꾸지 못했어요.' : '바꾸지 못했어요. 잠시 뒤 다시 해 주세요.';
    }, function () { icErr = '바꾸지 못했어요. 잠시 뒤 다시 해 주세요.'; }).then(function () { icBusy = false; icPaint(); });
  }
  if (IC) {
    // 앱을 켤 때마다 조금 뒤 한 번 물어 둔다: 동참이 끝났으면 다음 시작 화면부터 앱 분위기가 꺼진다
    setTimeout(function () { if (!icSt) icLoad(); }, 6500);
    window.FamilyNativeIcon = { done: function (r) { var f = r && icWait[r.id]; if (f) { delete icWait[r.id]; f(r); } } };
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest; if (!t) return;
      var b;
      // ⓘ 같은 다른 단추를 누른 것은 펼치지 않는다
      if ((b = e.target.closest('[data-fg-open]')) && (!e.target.closest('button') || e.target.closest('[data-fg-tog]'))) {
        gfOpen = !gfOpen; pkLockMsg = false; icErr = ''; icLockMsg = false;
        return icPaint();
      }
      if ((b = e.target.closest('[data-fi-set]'))) return icSet(b.getAttribute('data-fi-set'));
      if ((b = e.target.closest('[data-fg-set]'))) return pkSet(b.getAttribute('data-fg-set'));
    });
  }
  /* 앱 분위기 배경(2026-12-16 밤, 사용자 선택): 노트의 기도하기(코이데)·묵상하기(디다코) 몰입 화면(.pss) 바탕에도 시작 화면과 같은 계절 그림을 은은하게 깐다.
   *   위에 그 화면의 바탕색(--page)을 위는 옅게, 아래는 짙게 덮어 글이 잘 읽히게 하고, 카드와 단추는 반투명 유리처럼 둔다(밝은·어두운 화면 모두 --page를 따른다).
   *   여는 한 장(코이데 기도를 열며, 디다코 말씀을 열며)은 그대로 둔다. 노트만(스크립트 줄의 data-gift-bg) 받고, 교회·공동체 화면에는 깔지 않는다 */
  var GIFT_BG_CSS = '.gift-on .pss:not(:has(> .pss-open, > [data-a="psskip"])){background:linear-gradient(color-mix(in srgb,var(--page) 40%,transparent),color-mix(in srgb,var(--page) 62%,transparent) 45%,color-mix(in srgb,var(--page) 88%,transparent)),var(--gift-bg) center/cover no-repeat var(--page)}'
    // 위 줄·아래 단추 줄의 덮개는 줄 상자(가운데 640px)가 아니라 화면 끝까지 깐다. 줄 상자에 깔면 그림 위에 네모 판처럼 보였다(2026-12-16 사용자 "그림자 박스 같은 게 있어")
    + '.gift-on .pss:not(:has(> .pss-open, > [data-a="psskip"])) :is(.pss-top,.pss-nav){background:none;z-index:2}'
    + '.gift-on .pss:not(:has(> .pss-open, > [data-a="psskip"])) :is(.pss-top,.pss-nav)::before{content:"";position:absolute;top:0;bottom:0;left:calc(50% - 50vw);right:calc(50% - 50vw);z-index:-1;pointer-events:none}'
    + '.gift-on .pss:not(:has(> .pss-open, > [data-a="psskip"])) .pss-top::before{background:linear-gradient(color-mix(in srgb,var(--page) 55%,transparent) 50%,transparent)}'
    + '.gift-on .pss:not(:has(> .pss-open, > [data-a="psskip"])) .pss-nav::before{background:linear-gradient(transparent,color-mix(in srgb,var(--page) 80%,transparent) 45%)}'
    + '.gift-on .pss :is(.pss-body li,.pss-body .card,.pss-x,.pss-music:not(.on),.pss-nav button:not(.pss-pray)){background:color-mix(in srgb,var(--surface) 76%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}';
  function giftBgUrl() {
    var g = giftSt(); if (!g.free) return '';
    var pack = g.pack || appKind(); if (pack !== 'koide' && pack !== 'didako') return '';
    return IMG_BASE.replace(/support\/?$/, 'gift/') + pack + '-' + season() + '.webp';
  }
  function giftApply() {
    if (!(ME && ME.hasAttribute('data-gift-bg'))) return;
    var r = document.documentElement, u = giftBgUrl();
    if (!u) { r.classList.remove('gift-on'); r.style.removeProperty('--gift-bg'); return; }
    if (!document.getElementById('fgift-css')) { var s = document.createElement('style'); s.id = 'fgift-css'; s.textContent = GIFT_BG_CSS; (document.head || r).appendChild(s); }
    r.style.setProperty('--gift-bg', 'url("' + u + '")'); r.classList.add('gift-on');
  }
  giftApply();
  function inject() {
    if (document.getElementById('fsup-css')) return;
    var s = document.createElement('style'); s.id = 'fsup-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  window.FamilySupport = {
    url: URL,
    /* 아이폰 앱(native/) 안에서 웹사이트로 후원을 안내하는 줄은 보이지 않는다(2026-11-30). 애플은 앱에서 결제·후원을 앱 밖으로 안내하는 것을 막는다(심사 3.1.1).
       앱 안 후원 통로(familyIap)가 있는 앱은 더보기의 줄 대신 맨 위 카드(card)를 두고, 누르면 앱 안 구입 흐름(open)이 전체 화면으로 열린다(2026-12-01).
       웹(사파리·홈 화면 앱)에서는 그대로 줄 "후원 안내"다. hidden()이 참이면 더보기에 줄을 그리지 않는다. */
    hidden: function () { var m = window.webkit && window.webkit.messageHandlers; return IAP || flagOff() || !!(m && (m.familyAuth || m.familyNotify)); },
    iap: function () { return IAP; },
    /* 더보기 줄과 화면 제목에 쓰는 이름 */
    rowName: function () { return IAP ? '함께하기' : '후원 안내'; },
    /* 더보기 맨 위 카드(아이폰 앱 안에서만. 그 밖에는 빈 글자) */
    card: function (app) {
      if (!IAP || flagOff()) return '';
      inject();
      return '<div class="fs-entry"><p>' + esc(app) + '는 함께해 주시는 분들의 마음으로 광고 없이 이어 가요</p><button type="button" data-fs-open="' + esc(app) + '">' + HEART + '동참</button></div>';
    },
    open: open,
    /* 더보기 › 앱 설정 카드 안, 화면 설정 줄 바로 다음에 넣는 '작은 선물' 줄(펼치면 앱 분위기, 앱 아이콘). 아이폰 앱에서만 보이고 웹에서는 비어 있다.
       chev: 그 앱의 펼침 표시(화면 설정 줄과 같은 것). 처음 부를 때 앱과 서버에 물어보고, 답이 오면 스스로 채운다 */
    giftRow: function (o) {   // o: { chev: 접힌 표시, chevOpen: 펼친 표시(디다코), mhead: false면 이름에 mhead를 붙이지 않는다 }
      if (!IC) return '';
      inject(); icOpt = o || {};
      // 서버에 못 물었던 때(로그인 전 등)는 30초에 한 번까지 다시 묻는다. 로그인한 뒤 열면 다른 앱 동참이 보인다
      if (!icSt || (icSt.unsure && Date.now() - icSt.at > 30000)) icLoad();
      return '<div data-fi-box style="display:contents">' + icHtml() + '</div>';
    },
    /* 앱이 서버 함수 부르는 길을 알려 준다: fn(name, args) → Promise. 안 알려 주면 window.DidakoSb.rpc를 쓴다 */
    setRpc: function (fn) { rpcFn = fn; },
    /* app: 앱 이름("디다코" 또는 "코이데"). 반환: 본문 카드들의 HTML 글자 */
    html: function (app) {
      inject();
      curApp = app || curApp;
      // 운영자 사이트에서 끈 때: 옛 주소(#support)로 들어와도 쉰다는 글만
      if (flagOff()) return '<div class="fsup"><section class="card fs-card"><p class="fs-text">' + esc(window.FamilyFlags.msg('support')) + '</p></section></div>';
      if (IAP) {
        // 옛 주소(#support)로 들어왔을 때: 같은 흐름을 여는 단추만 둔다
        return '<div class="fsup"><section class="card fs-card"><p class="fs-text">' + esc(app) + '는 함께해 주시는 분들의 마음으로 광고 없이 이어 가요.</p>'
          + '<button type="button" class="btn fs-btn" data-fs-open="' + esc(app) + '">사역에 동참하기</button></section></div>';
      }
      var uses = USES.map(function (u) { return '<li class="fs-one fs-cost"><b>' + u[0] + '</b><span>한 달 ' + won(u[1]) + '</span></li>'; }).join('');
      var keeps = KEEPS.map(function (k) { return '<li><b>' + k[0] + '</b><span>' + k[1] + '</span></li>'; }).join('');
      return '<div class="fsup">'
        + '<section class="card fs-card"><p class="fs-label">함께 이어 가는 작은 일</p>' + aboutHtml('fs-text').replace(/fo-sub/g, 'fs-sub') + '</section>'
        + '<section class="card fs-card"><p class="fs-label">후원금은 이렇게 쓰여요</p><p class="fs-text">코이노비아가 두 앱을 이어 가는 데 드는 한 달 비용이에요.</p><ul class="fs-keep">' + uses + '</ul><p class="fs-text">모두 합해 한 달에 ' + won(useTotal()) + '이 들어요. 남는 마음은 다음 교재를 만드는 데 써요.</p></section>'
        + '<section class="card fs-card"><p class="fs-label">우리가 지키는 것</p><ul class="fs-keep">' + keeps + '</ul></section>'
        + (SITE_OPEN ? '<section class="card fs-card"><p class="fs-label">자세한 안내</p><p class="fs-text">후원 방법과 후원금 사용 내역은 코이노비아 웹사이트에서 볼 수 있어요.</p>'
        + '<a class="btn fs-btn" href="' + URL + '" target="_blank" rel="noopener">웹사이트에서 보기</a></section>'
          : '<section class="card fs-card"><p class="fs-label">후원하는 방법</p><p class="fs-text">웹에서 후원하는 방법은 준비하고 있어요. 열리면 이 자리에서 알려 드릴게요.</p></section>')
        + '</div>';
    }
  };
})();
