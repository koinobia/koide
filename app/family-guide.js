// 따라 하기(안내): 화면의 한 곳만 밝게 비추고, 코이노비아 유리 방울이 화면 아래 한 자리에서 한 걸음씩 말해 준다(family-guide.js, 2026-12-15).
//  가족 앱 공용 부품이다. 원본은 디다코 저장소 shared/family-ui/에만 두고 sync.sh로 디다코 노트(note/, 교회·공동체 화면도 ../note/에서 읽는다)와 코이데 앱(app/, 공동체 앱·기도 노트)에 복사한다. 모양은 family-guide.css
//  2026-12-15 바뀐 것(사용자: 말풍선이 옮겨 다니고, 어디선 단추를 누르고 어디선 [다음]을 눌러 헷갈린다):
//   ① 말하는 자리는 한 곳: 말풍선이 비출 곳을 따라 다니지 않고, 화면 아래(아래 메뉴 바로 위)에 늘 떠 있다. 비출 곳은 그 위로 끌어올린다(아래 창은 들어 올린다)
//   ② 넘어가는 방법은 [다음] 하나: 누르는 단계(tap)도 [다음]이 있고, 누르면 방울이 비춘 단추를 대신 눌러 보여 준다(press). 빛나는 곳을 직접 눌러도 똑같이 넘어간다
//   ③ 그만하기는 어느 걸음에서나(첫 걸음은 "이미 써 봤어요"). 걸음 수는 위쪽 가는 막대로
//  예전 이름(KoideGuide, DidakoGuide)은 그대로 쓸 수 있다(맨 아래에서 같은 것을 가리킨다)
//  이 파일은 앱 안쪽을 모른다. 앱이 단계(steps)를 넘기면 그대로 그리고, 끝나거나 건너뛰면 앱이 넘긴 함수를 부른다
//  KoideGuide.run(steps, { onDone, onSkipFirst, onStep })
//   nudge?: true    알림 판(2026-12-15, 동기화 권하기·위젯 알리기): 걸음 수·그만하기·[‹]가 없고 제목과 글, 단추만. 걸음에 laterLabel([나중에])을 두면 왼쪽에 작은 단추로 그리고, 누르면 건너뛴 것으로 끝난다
//   noStuck?: true  오래 걸려도 [넘어가기]를 보여 주지 않는다(갇힐 일이 없는 연습 페이지에서 쓴다. 비출 곳이 안 나타났을 때의 [다음]은 그대로 있다)
//   단계 하나 = {
//     target: () => 요소 | 요소들 | 선택자   비출 곳(없으면 화면 가운데 말풍선만). 다시 그려져도 늘 새로 찾는다
//     text, title?                        말풍선 글
//     mode: 'tap' | 'next'                tap: 비춘 곳만 눌리고, 누르면(또는 done이 참이 되면) 넘어간다. [다음]을 누르면 방울이 대신 누른다 / next: 비추기만 하고 [다음]으로 넘어간다
//     press?: () => 요소                   tap에서 [다음]이 대신 누를 단추(없으면 비춘 곳 가운데 눌리는 칸 중 마지막: 단추·링크, 아니면 그 안의 첫 단추)
//     done?: () => 참/거짓                 tap에서 "다 했다"의 기준. 없으면 비춘 곳을 누른 것
//     ready?: () => 참/거짓, readyLabel?   tap에서 이 조건이 참일 때만 말풍선에 [다음] 같은 단추를 더한다(글을 다 쓴 뒤 등)
//     wait?: () => 참/거짓                 참이 될 때까지 기다린다(다음 화면이 그려질 때까지). waitText: 기다리는 동안 보여 줄 글
//     before?: () => 미리 할 일             단계에 들어올 때마다(앞으로든 [이전]으로든) 한 번: 이 단계가 보일 화면으로 옮겨 두기(다른 탭으로 가기 등). 비출 곳이 다른 탭에 있는 둘러보기 단계는 꼭 쓴다
//     inert?: () => 요소들                 비춘 곳 안에 있어도 눌리지 않게 할 칸(예시가 들어간 글 칸을 밝게 보여 주되 키보드는 안 열리게). 투명한 판으로 덮는다
//     waitStyle?: 'pill'                  기다리는 동안(waitText) 어둡게 하는 막·테두리를 걷고 위쪽 얇은 띠만 보인다(눌림은 투명한 판이 막는다). 기다림이 끝나면 평소 비춤으로 돌아온다
//     skip?: () => 참/거짓                 참이면 이 단계는 건너뛴다
//     back?: () => 참/거짓                 참이면 앞 단계로 되돌아간다
//     nextLabel?                          [다음] 단추의 글(마지막 단계는 [시작하기])
//     laterLabel?                         (nudge) [다음] 왼쪽의 작은 단추 글. 누르면 안내를 닫고 건너뛴 것으로 친다
//     extra?: 글 | () => 글                 (nudge) 글 아래에 넣을 그림 칸 HTML. 앱이 직접 만든 것만 넣는다
//     then?: () => 참/거짓                 next 단계에서 단추를 누르면 안내를 잠시 접어 두고, 이 조건이 참이 될 때까지 기다렸다 이어 간다
//     timeout?: ms                        비출 곳이 이만큼 안 나타나면 말풍선과 [다음]만 보여 준다(기본 8초)
//     typing?: 선택자 | () => 요소          글 칸. 이 칸에 커서가 있는 동안은 "쓰는 중 모드": 어둡게 하는 막·테두리·마름모·눌림 막는 판을 모두 걷고, 보이는 화면 맨 위 얇은 알약만 남긴다.
//        (2026-10-22부터 두 앱 모두 쓰지 않는다: 따라 하기에서 직접 쓰기를 뺐다. 엔진에는 남겨 둔 채 쓰이지 않는다)
//                                        쓰는 동안 안내는 화면을 전혀 움직이지 않는다(스크롤·칸 높이·빈 공간 없음). 아이폰은 키보드가 올라올 때 커서를 따라 스스로 화면을 움직이는데,
//                                        안내까지 매 순간 움직이면 서로 부딪혀 화면이 떨리고 글이 안 써진다. 알약 자리는 보이는 화면이 움직일 때(visualViewport 이벤트)만 맞춘다
//       typingAlso?: () => 요소들          (쓰는 중에는 막는 판이 없어 어디든 눌린다. 예전 호환용으로만 남겨 둔다)
//       typingText?, typingReady?          띠의 글(typingReady는 ready가 참일 때). 띠에는 readyLabel 단추가 붙는다
//       쓰기 단계는 [넘어가기]와 "비출 곳 없음" 안전장치가 없다(빈 칸으로 넘어가 갇히지 않게)
//     bounce?: () => 글 | ''              글이 있으면 앞 단계로 되돌리고 그 글을 말풍선에 보여 준다(앞 단계에서 글자를 입력하면 사라진다)
//   }
//  둘러보기(mode 'next', then 없음) 단계는 [‹ 이전] [다음 ›]. 앞 단계도 둘러보기일 때만 [이전]이 있고, 마지막 단계에는 없다. 누르는 단계(tap)는 머리 줄의 [‹ 이전]이
//  앞 단계 설명만 읽어 보게 하고(읽기만: 한 일을 되돌리거나 다시 시키지 않는다) [돌아가기]로 이 단계에 돌아온다
//  첫 단계에만 "이미 써 봤어요"(skipLabel)가 있다. Esc로는 닫히지 않는다. 비출 곳이 없거나 막혀도 영영 갇히지 않게 안전장치가 있다(timeout, 한참 걸리면 [넘어가기]. 쓰기 단계 제외)
window.FamilyGuide = (() => {
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const PAD = 6, STUCK = 30000;
  // 코이노비아 세 고리(2026-12-15에 바뀐 로고). 방울 안에 크림색으로 그린다
  const MARK = '<svg class="kg-mark" viewBox="190 190 700 700" aria-hidden="true"><path d="M683.7 833.0C581.9 825.4 479.3 746.8 423.7 633.8C412.1 610.4 400.7 580.8 402.5 579.2C403.7 578.2 443.4 562.0 444.8 562.0C445.3 562.0 447.0 565.5 448.5 569.8C461.4 606.3 482.8 642.4 509.2 672.1C576.6 747.6 676.9 780.7 741.5 748.8C774.6 732.4 790.1 700.6 783.5 662.4C781.4 650.4 778.0 640.5 771.4 627.5C763.5 611.6 754.4 599.4 738.9 583.9L725.3 570.2L729.1 542.4C731.2 527.0 733.0 514.4 733.0 514.2C733.1 513.4 751.4 525.7 762.7 534.2C829.8 584.3 863.5 655.4 851.0 720.0C842.8 762.4 814.2 798.5 774.0 817.4C747.1 829.9 715.6 835.4 683.7 833.0ZM357.0 826.0C304.6 818.8 263.3 791.8 242.2 751.1C214.8 698.4 223.3 635.7 265.3 579.0C275.0 565.9 299.9 541.4 314.5 530.4C349.0 504.6 390.2 485.2 434.5 474.1C472.1 464.7 502.7 461.4 544.0 462.3C570.0 462.9 583.6 464.2 606.2 468.1C617.0 469.9 619.0 470.6 619.0 472.1C619.0 474.3 613.1 517.2 612.8 517.6C612.6 517.7 609.2 517.2 605.1 516.4C523.2 500.8 434.9 520.6 371.6 568.8C359.1 578.3 340.5 596.7 332.2 607.8C300.9 649.6 293.7 693.7 312.9 726.0C317.4 733.5 327.0 743.8 334.0 748.7C345.4 756.5 361.4 762.8 376.8 765.5C388.2 767.5 413.5 767.5 426.0 765.5C436.0 763.9 456.1 758.8 461.5 756.6L464.7 755.2L486.6 772.2C498.6 781.5 508.9 789.5 509.3 789.9C510.2 790.8 495.8 798.5 481.1 805.0C461.8 813.4 436.7 821.0 416.0 824.6C405.0 826.5 367.2 827.4 357.0 826.0ZM585.7 699.3L567.0 684.8L570.0 681.1C588.6 659.0 602.5 637.9 614.0 614.5C627.1 588.0 634.6 566.1 640.0 539.0C644.3 517.5 645.3 506.7 645.4 484.5C645.4 446.5 639.1 416.4 625.0 387.5C617.3 371.7 610.4 361.6 599.8 350.4C580.8 330.6 560.7 321.0 538.0 321.0C516.0 321.0 495.9 330.2 477.8 348.5C457.0 369.5 443.3 397.6 435.5 435.6C435.1 437.3 430.1 439.7 409.1 448.4C394.8 454.2 382.8 459.0 382.4 459.0C381.5 459.0 382.7 439.8 384.6 424.2C394.7 339.6 439.7 274.8 503.2 253.5C516.8 249.0 529.6 247.0 545.6 247.0C582.0 247.0 615.3 260.9 643.4 288.0C660.4 304.4 671.1 319.1 681.9 340.7C725.9 429.0 712.4 552.9 647.5 656.5C635.6 675.5 622.0 693.7 606.5 711.6L604.5 713.9L585.7 699.3Z"/></svg>';
  let G = null, ran = false;   // ran: 이 앱을 연 뒤 안내가 한 번이라도 돌았는지(설문 팝업이 안내 직후에는 뜨지 않게)

  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  // 비출 곳을 요소들로: 요소 하나, 요소 여럿, 선택자 모두 받는다
  function elsOf(t) {
    let v; try { v = typeof t === 'function' ? t() : t; } catch (e) { v = null; }
    if (!v) return [];
    return (Array.isArray(v) ? v : [v]).map(x => typeof x === 'string' ? document.querySelector(x) : x).filter(x => x && x.isConnected && shown(x));
  }
  // 보이는 화면(키보드가 올라오면 줄어든다). 말풍선과 구멍은 이 안에서 계산한다
  function view() {
    const v = window.visualViewport;
    return v ? { x: v.offsetLeft, y: v.offsetTop, w: v.width, h: v.height } : { x: 0, y: 0, w: innerWidth, h: innerHeight };
  }
  function unionRect(els, V) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    els.forEach(e => { const q = e.getBoundingClientRect(); l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); });
    // 화면 가장자리에 2px 남겨서 테두리가 잘리지 않게
    l = Math.max(2, l - V.x - PAD); t = Math.max(2, t - V.y - PAD); r = Math.min(V.w - 2, r - V.x + PAD); b = Math.min(V.h - 2, b - V.y + PAD);
    return { left: l, top: t, width: Math.max(0, r - l), height: Math.max(0, b - t), right: r, bottom: b };
  }
  const fixedIn = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };

  function run(steps, opts) {
    if (G || !steps || !steps.length) return false;
    ran = true;
    const root = document.createElement('div');
    root.className = 'kg';
    root.innerHTML = '<div class="kg-full" hidden></div><div class="kg-b"></div><div class="kg-b"></div><div class="kg-b"></div><div class="kg-b"></div><div class="kg-shield" hidden></div><div class="kg-ring" hidden></div>' +
      '<i class="kg-safe" aria-hidden="true"></i><i class="kg-edge kg-edge-b" aria-hidden="true"></i><i class="kg-edge" aria-hidden="true"></i>' +
      '<section class="kg-bubble" role="dialog" aria-modal="true" aria-label="따라 하기" tabindex="-1"><span class="kg-orb" aria-hidden="true"><i class="kg-orb-halo"></i><i class="kg-orb-liq"></i><i class="kg-orb-glass"></i>' + MARK + '</span><span class="kg-bar-p" aria-hidden="true"><i></i></span><div class="kg-in"></div></section><i class="kg-arrow" hidden></i>';
    G = { steps, opts: opts || {}, root, i: -1, raf: 0, paused: false, sig: '', bsig: '', inerts: [], isig: null };
    const q = s => root.querySelector(s);
    Object.assign(G, { full: q('.kg-full'), blocks: [...root.querySelectorAll('.kg-b')], shield: q('.kg-shield'), ring: q('.kg-ring'), bubble: q('.kg-bubble'), arrow: q('.kg-arrow'), inner: q('.kg-in'), orb: q('.kg-orb'), prog: q('.kg-bar-p i') });
    if (G.opts.nudge) q('.kg-bubble').classList.add('kg-nudge'), q('.kg-bubble').setAttribute('aria-label', '방울 안내');
    document.body.appendChild(root);
    document.documentElement.classList.add('kg-on');
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    ['pointerdown', 'keydown', 'input', 'focusin'].forEach(t => document.addEventListener(t, onAct, true));
    document.addEventListener('focusout', onOut, true);
    // 키보드가 올라오거나 화면이 밀려도 막과 말풍선이 바로 따라가게(쓰는 중에는 알약 자리만 맞춘다)
    if (window.visualViewport) ['resize', 'scroll'].forEach(t => visualViewport.addEventListener(t, onView));
    root.addEventListener('click', onBubble);
    // 띠의 단추를 누를 때 글 칸에서 커서가 빠지지 않게(빠지면 키보드가 접히며 화면이 움직여 눌림이 빗나간다)
    ['pointerdown', 'mousedown'].forEach(t => root.addEventListener(t, e => { if (e.target.closest('.kg-bar button')) e.preventDefault(); }));
    root.addEventListener('wheel', e => { if (!e.target.closest('.kg-bubble')) e.preventDefault(); }, { passive: false });
    go(0);
    tick();
    return true;
  }

  // 다음 단계로(건너뛸 단계는 건너뛰고, 끝이면 마친다)
  function go(n, dir = 1) {
    while (G && n >= 0 && n < G.steps.length && G.steps[n].skip && safe(G.steps[n].skip)) n += dir;
    if (!G) return;
    if (n < 0) n = 0;
    if (G.s && G.s.typing && document.activeElement && document.activeElement.matches('textarea, input')) document.activeElement.blur(); // 쓰기를 마치면 키보드를 접는다
    if (n >= G.steps.length) return finish(false);
    const s = G.steps[n];
    unlift();
    Object.assign(G, { i: n, s, paused: false, clicked: false, pressing: 0, state: '', dock: null, born: Date.now(), act: Date.now(), miss: 0, seen: false, focused: false, els: [], hole: null, bsig: '', isig: null, lastState: null, peek: false, notice: '', typing: false, te: null, keepT: 0, psig: '', rsig: '', vis: '', pt: '' });
    G.root.classList.remove('kg-typing'); G.bubble.classList.remove('kg-bar'); G.bubble.style.transform = '';   // 자리(left·top)는 지우지 않는다: 지우면 새 걸음이 그려지기 전 잠깐 화면 맨 위로 튀었다
    G.root.hidden = false;
    G.root.classList.toggle('kg-anim', !calm());
    clearTimeout(G.animOff); G.animOff = setTimeout(() => G && G.root.classList.remove('kg-anim'), 400);
    if (s.before) safe(s.before);
    if (G.opts.onStep) safe(() => G.opts.onStep(n, s));
  }
  const safe = f => { try { return f(); } catch (e) { return false; } };

  function finish(skipped) {
    if (!G) return;
    const g = G; G = null;
    cancelAnimationFrame(g.raf); clearTimeout(g.animOff);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKey, true);
    ['pointerdown', 'keydown', 'input', 'focusin'].forEach(t => document.removeEventListener(t, onAct, true));
    document.removeEventListener('focusout', onOut, true);
    if (window.visualViewport) ['resize', 'scroll'].forEach(t => visualViewport.removeEventListener(t, onView));
    clearTimeout(g.pressT); clearInterval(g.typer);
    if (g.lifted) { g.lifted.el.style.translate = g.lifted.was; g.lifted = null; }
    g.root.remove();
    if (g.spacer) g.spacer.remove();
    document.documentElement.classList.remove('kg-on');
    if (skipped === null) return; // stop(): 앱이 직접 접은 것이라 마침으로 치지 않는다
    const f = skipped && g.opts.onSkipFirst ? g.opts.onSkipFirst : g.opts.onDone;
    if (f) safe(() => f({ skipped, step: g.i + 1, of: g.steps.length }));
  }

  // 비춘 곳을 눌렀는지 기억한다(done이 따로 없는 단계의 "다 했다"). 앱의 누름 처리가 끝난 다음 틱에서 넘어간다
  function onClick(e) {
    if (!G || G.paused || G.root.contains(e.target)) return;
    const near = e.clientX || e.clientY ? G.hole && inside(G.hole, e.clientX, e.clientY) : false;
    if (G.els.some(x => x.contains(e.target)) || near) G.clicked = true;
  }
  const inside = (h, x, y) => { const V = view(); x -= V.x; y -= V.y; return x >= h.left && x <= h.right && y >= h.top && y <= h.bottom; };

  // 사람이 한 일(누름·입력·글 칸에 들어감)을 본다: 글자를 입력하면 되돌림 안내는 사라진다
  function onAct(e) {
    if (!G) return; if (e.type === 'input') G.notice = '';
    // 눌리지 않게 한 칸에 어떻게든 커서가 들어가면 바로 뺀다(키보드가 열리지 않게)
    if (e.type === 'focusin' && G.s && G.s.inert && inertEls().some(x => x === e.target || x.contains(e.target))) e.target.blur();
  }
  // 글 칸에서 커서가 빠져도 잠깐은 쓰는 중으로 친다(띠의 단추를 누르는 사이에 띠가 풀리지 않게)
  function onOut(e) { if (G && G.s && G.s.typing && e.target === (G.te || typingEl())) G.keepT = Date.now() + 600; }
  // 보이는 화면이 움직였을 때: 쓰는 중이면 알약 자리만, 아니면 구멍·말풍선을 다시 맞춘다(둘 다 값이 바뀔 때만 쓴다)
  function onView() { if (!G) return; if (G.typing) pillPos(); else update(); }
  // 되돌아왔을 때(앞 설명 보기에서 돌아가기, 쓰기를 마치고 막이 돌아올 때 등) 기억해 둔 것을 모두 비워 구멍·막·말풍선을 처음부터 다시 그린다
  const refresh = () => { G.sig = ''; G.psig = ''; G.bsig = ''; G.vis = ''; G.rsig = ''; G.focused = false; };
  const inertEls = () => (G && G.s && G.s.inert ? elsOf(G.s.inert) : []);
  const lookOnly = s => !!s && s.mode === 'next' && !s.then;
  const typingEl = () => { if (!G || !G.s || !G.s.typing) return null; const t = G.s.typing; return elsOf(typeof t === 'string' ? () => t : t)[0] || null; };

  function onBubble(e) {
    const b = e.target.closest('button'); if (!b || !G) return;
    const s = G.s;
    if (b.classList.contains('kg-skip') || b.classList.contains('kg-quit') || b.classList.contains('kg-later')) return finish(true);
    // 둘러보기: 앞 둘러보기 단계로. 누르는 단계: 앞 단계 설명만 읽어 본다(한 일은 그대로)
    if (b.classList.contains('kg-prev')) {
      if (s.mode === 'next' && lookOnly(G.steps[G.i - 1])) return go(G.i - 1, -1);
      G.peek = true; refresh(); return update();   // 앞이 누르는 걸음이면 되돌리지 않고 그 설명만 다시 본다(되돌리면 이미 한 일이라 곧바로 다시 넘어온다)
    }
    if (b.classList.contains('kg-ret')) { G.peek = false; refresh(); return update(); }
    if (b.classList.contains('kg-go')) {
      // then: 단추를 누르면 안내를 접어 두고 조건이 될 때까지 기다렸다 이어 간다
      if (s.then && !G.paused) { G.paused = true; G.root.hidden = true; document.documentElement.classList.remove('kg-on'); return; }
      // 누르는 단계: 방울이 비춘 단추를 대신 눌러 보여 준다(비출 곳을 못 찾았을 때만 그냥 넘어간다)
      if (s.mode === 'tap' && G.state === 'on' && !G.peek) return press();
      return go(G.i + 1);
    }
  }

  // [다음]으로 대신 누르기: 누를 칸을 고르고, 그 자리에 톡 하는 동그라미를 띄운 뒤 진짜로 누른다(앱이 평소처럼 처리한다)
  function pressEl() {
    const s = G.s; if (s.press) return elsOf(s.press)[0] || null;
    const inert = inertEls(), ok = x => !inert.some(i => i === x || i.contains(x));
    const els = G.els.filter(ok);
    for (let k = els.length - 1; k >= 0; k--) { const x = els[k]; if (x.matches('button, a[href], [role="button"], label, summary, input[type="checkbox"], input[type="radio"]')) return x; }
    for (const x of els) { const y = [...x.querySelectorAll('button, a[href], [role="button"]')].find(z => shown(z) && ok(z)); if (y) return y; }
    return els[els.length - 1] || null;
  }
  function press() {
    if (G.pressing && Date.now() - G.pressing < 1500) return;
    const el = pressEl(); if (!el) return go(G.i + 1);
    G.pressing = Date.now();
    const q = el.getBoundingClientRect(), V = view(), dot = document.createElement('i');
    dot.className = 'kg-tap'; dot.style.left = Math.round(q.left - V.x + q.width / 2) + 'px'; dot.style.top = Math.round(q.top - V.y + q.height / 2) + 'px';
    G.root.appendChild(dot); setTimeout(() => dot.remove(), 700);
    const i = G.i;
    G.pressT = setTimeout(() => { if (!G || G.i !== i) return; if (!G.els.some(x => x.contains(el))) G.clicked = true; el.click(); }, calm() ? 0 : 380);
  }

  function onKey(e) {
    if (!G) return;
    // 강제 안내: Esc로 닫히지 않는다(앱의 다른 Esc 처리도 막는다)
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return; }
    if (e.key !== 'Tab' || G.paused || G.typing) return;
    // Tab은 비춘 곳 안과 말풍선 단추 사이에서만 돈다
    const inHole = el => { if (!G.hole || G.s.mode === 'next') return false; const q = el.getBoundingClientRect(), V = view(), h = G.hole;
      return q.left - V.x >= h.left - 4 && q.right - V.x <= h.right + 4 && q.top - V.y >= h.top - 4 && q.bottom - V.y <= h.bottom + 4; };
    const L = [...document.querySelectorAll('button, a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !G.root.contains(el) && !el.disabled && shown(el) && inHole(el) && !inertEls().includes(el)).concat([...G.bubble.querySelectorAll('button')]);
    if (!L.length) return;
    const i = L.indexOf(document.activeElement);
    e.preventDefault();
    L[e.shiftKey ? (i <= 0 ? L.length - 1 : i - 1) : (i < 0 || i === L.length - 1 ? 0 : i + 1)].focus();
  }

  // 매 프레임: 지금 단계의 비출 곳을 새로 찾아(앱이 화면을 다시 그려도 따라간다) 구멍·말풍선을 맞추고, 끝났는지 본다
  function tick() {
    if (!G) return;
    G.raf = requestAnimationFrame(tick);
    update();
  }
  function update() {
    if (!G) return;
    const s = G.s, now = Date.now();
    if (G.paused) { if (safe(s.then)) { document.documentElement.classList.add('kg-on'); go(G.i + 1); } return; }
    if (!G.peek) {
      // 눌러서 하는 단계의 끝: 다 했다는 기준이 참이 되면 넘어간다
      if (s.mode === 'tap' && (s.done ? safe(s.done) : G.clicked)) return go(G.i + 1);
      // 앞 단계로 되돌아가야 할 때(미리보기를 다시 쓰기로 닫았을 때 등)
      if (s.back && G.seen && G.i > 0 && safe(s.back)) return go(G.i - 1, -1);
    }
    // 쓰는 중에는 화면에 아무것도 쓰지 않는다(읽기만): 글 칸에 커서가 있는 동안, 알약의 [다 썼어요] 상태만 바뀔 때 고친다
    if (G.typing && !G.peek) {
      const te = G.te && G.te.isConnected ? G.te : typingEl();
      if (te && (document.activeElement === te || now < G.keepT)) { G.te = te; paintBubble('on', false, true); return; }
    }
    const ok = !s.wait || safe(s.wait);
    // 이 단계에 꼭 필요한 것이 비었으면 앞 단계로 되돌리고 이유를 알려 준다(빈 칸으로 정리하기를 누르려는 때 등)
    if (!G.peek && s.bounce && ok && G.i > 0) {
      const m = safe(s.bounce);
      if (m) { const to = G.i - 1; go(to, -1); if (G && G.i === to) G.notice = m; return; }
    }
    const els = ok && s.target ? elsOf(s.target) : [];
    // 쓰는 중 모드: 글 칸에 커서가 있는 동안(단계가 정한 칸일 때만)
    const te = !G.peek && els.length && s.typing ? typingEl() : null;
    if (te && (document.activeElement === te || now < G.keepT)) return enterTyping(te, els);
    const V = view();
    if (G.typing) leaveTyping(els, V);
    // 보이는 화면 틀: 값이 바뀔 때만 쓴다(매 프레임 쓰면 휴대폰이 버벅인다)
    const rs = [V.x, V.y, V.w, V.h].map(Math.round).join();
    if (rs !== G.rsig) { G.rsig = rs; Object.assign(G.root.style, { left: V.x + 'px', top: V.y + 'px', width: V.w + 'px', height: V.h + 'px' }); }
    G.els = els;
    let state;
    if (!s.target) state = 'center';
    // 비출 곳을 보이게 끌어오는 것은 단계에 들어올 때 한 번뿐이다(키보드로 화면 크기가 바뀔 때마다 끌어오면 화면이 흔들린다)
    else if (els.length) { state = 'on'; G.miss = 0; if (!G.seen) { G.seen = true; if (!G.peek) reveal(els); } }
    else {
      G.miss = G.miss || now;
      // 화면을 다시 그리는 사이에 잠깐 없는 것은 기다린다(깜빡이지 않게)
      if (now - G.miss <= 250) return;
      // 쓰기 단계는 [다음]으로 넘기지 않는다(빈 칸으로 가면 갇힌다)
      state = now - G.miss > (s.timeout || 8000) && !s.typing ? 'lost' : 'wait';
    }
    if (G.peek) state = 'center';
    // 안전장치: 눌러도 안 넘어가는 채로 오래 걸리면 [넘어가기]를 보여 준다(글을 쓰는 단계는 쓰는 동안 시간이 가니 제외)
    paintBubble(state, now - G.born > STUCK && !s.typing && !G.opts.noStuck, false);
    layout(state, els, V);
    if (!G.focused && (state === 'on' || state === 'center' || state === 'lost')) { G.focused = true; focusStart(state, els); }
  }

  // 쓰는 중으로 들어간다(한 번만): 막·테두리·마름모·눌림 막는 판을 모두 걷어 아무것도 눌림을 가로채지 않게 하고, 알약만 남긴다.
  //  스크롤·칸 높이·빈 공간은 건드리지 않는다. 알약은 위(보이는 화면 맨 위)에 transform으로만 놓고, 이후엔 visualViewport 이벤트가 자리를 맞춘다
  function enterTyping(te, els) {
    if (G.typing) return;
    G.typing = true; G.te = te; G.els = els; G.hole = null; G.seen = true; G.vis = 'typing'; G.sig = ''; G.pt = '';
    G.full.hidden = true; G.ring.hidden = true; G.shield.hidden = true; G.arrow.hidden = true; G.blocks.forEach(b => { b.hidden = true; });
    G.root.classList.add('kg-typing');
    G.bubble.classList.add('kg-bar'); G.bubble.classList.remove('kg-tight'); G.bubble.style.left = ''; G.bubble.style.top = '';
    G.bsig = ''; paintBubble('on', false, true); pillPos();
  }
  // 쓰기를 마치거나 커서가 빠졌을 때: 스크롤 없이 평소 막으로 돌아간다. 비출 곳이 아예 화면 밖일 때만 한 번 끌어온다
  function leaveTyping(els, V) {
    G.typing = false; G.te = null;
    G.root.classList.remove('kg-typing'); G.bubble.classList.remove('kg-bar'); G.bubble.style.transform = ''; G.pt = '';
    refresh(); G.focused = true;
    if (els.length) { const r = els[0].getBoundingClientRect(); if (r.bottom < 0 || r.top > V.h) G.seen = false; }
  }
  // 알약 자리: 보이는 화면의 위(키보드로 화면이 밀려도 그 위)로. 쓰는 중에 하는 유일한 화면 쓰기이고, 값이 바뀔 때만 쓴다
  function pillPos() {
    const v = window.visualViewport, t = 'translate(' + Math.round(v ? v.offsetLeft : 0) + 'px,' + Math.round(v ? v.offsetTop : 0) + 'px)';
    if (t !== G.pt) { G.pt = t; G.bubble.style.transform = t; }
  }

  // 화면 위·아래에 붙박이로 떠 있는 막대(머리글, 아래 메뉴 막대)가 가린 만큼: 넓고 낮은 fixed·sticky 요소의 안쪽 경계를 구한다. 단계에 들어올 때 한 번만 읽는다
  function bars(V) {
    let top = 0, bot = V.h;
    document.body.querySelectorAll('*').forEach(e => {
      if (G.root.contains(e) || e === G.root) return;
      const p = getComputedStyle(e).position; if (p !== 'fixed' && p !== 'sticky') return;
      const r = e.getBoundingClientRect();
      if (r.width < V.w * .5 || r.height < 20 || r.height > V.h * .4 || r.bottom <= 0 || r.top >= V.h) return;
      if (r.top < V.h * .3 && r.bottom < V.h * .5) top = Math.max(top, r.bottom);
      else if (r.bottom > V.h - 64 && r.top > V.h * .5) bot = Math.min(bot, r.top);   // 아래 막대는 화면 밑에 붙은 것만(잠깐 뜨는 알림은 막대가 아니다: 방울이 들려 올라갔다)
    });
    return { top, bot };
  }
  // 비출 곳이 화면 밖이거나 위·아래 막대에 가리면 막대 사이로 보이게 끌어온다. 단계에 들어올 때 딱 한 번(이미 막대 사이에 다 보이면 그대로)
  function reveal(els) {
    const V = view();
    if (els.every(fixedIn)) return lift(els, V); // 막대·떠 있는 창 안을 비추는 단계: 방울과 겹치면 창을 들어 올린다
    let t = 1e9, b = -1e9;
    els.forEach(e => { const q = e.getBoundingClientRect(); t = Math.min(t, q.top); b = Math.max(b, q.bottom); });
    const B = bars(V), M = PAD + 10, lo = B.top + M, hi = dockTop(V, B) - M, h = b - t;
    if (t >= lo && b <= hi) return;
    // 위로 올릴 만큼: 작은 것은 막대 사이 가운데로, 막대 사이보다 큰 것은 위쪽에 맞춘다
    let delta = h > (hi - lo) * .7 ? t - lo : (t + b) / 2 - (lo + hi) / 2;
    let sc = els[0].parentElement;
    while (sc && sc !== document.body && sc !== document.documentElement && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 1)) sc = sc.parentElement;
    const inner = sc && sc !== document.body && sc !== document.documentElement;
    if (!inner && delta > 0) {
      // 화면이 짧아 더 못 내려가면(맨 아래 단추가 메뉴 막대 밑에 깔림) 가운데로 맞추기는 접고, 막대를 벗어날 만큼만 아래에 빈 자리를 한 번 더한다(안내가 끝나면 걷는다)
      const room = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight - scrollY;
      if (delta > room + 1) {
        delta = Math.max(room, b - hi);
        if (delta > room + 1) {
          if (!G.spacer) { G.spacer = document.createElement('div'); G.spacer.setAttribute('aria-hidden', 'true'); document.body.appendChild(G.spacer); }
          G.spacer.style.height = Math.ceil((parseFloat(G.spacer.style.height) || 0) + delta - room) + 'px';
        }
      }
    }
    const o = { top: delta, behavior: calm() ? 'auto' : 'smooth' };
    if (inner) sc.scrollBy(o); else window.scrollBy(o);
  }
  // 처음 눌러야 할 단추가 있으면 거기로, 아니면 말풍선으로(글 칸은 건드리지 않는다: 키보드가 갑자기 올라오지 않게)
  function focusStart(state, els) {
    const go = G.bubble.querySelector(G.peek ? '.kg-ret' : '.kg-go:not(.kg-later)');   // [나중에]가 아니라 본 단추로
    (go || G.bubble).focus({ preventScroll: true });
  }

  function layout(state, els, V) {
    const full = state !== 'on', s = G.s, pill = state === 'wait' && s.waitStyle === 'pill';
    // 켜고 끄는 것은 바뀔 때만(어두운 막 full / 테두리 ring: 그림자가 어둠을 맡는다 / 눌림을 막는 판들)
    // 띠(pill): 어둡게 하지 않고(투명한 판만 눌림을 막는다) 위쪽 얇은 띠만 보인다
    const vis = (full ? 1 : 0) + ',' + (s.mode === 'next' ? 1 : 0) + ',' + (pill ? 1 : 0);
    if (vis !== G.vis) {
      G.vis = vis;
      G.full.hidden = !full; G.full.classList.toggle('kg-clear', pill); G.ring.hidden = full; G.shield.hidden = full || s.mode !== 'next';
      G.blocks.forEach(b => { b.hidden = full; });
      G.bubble.classList.toggle('kg-bar', pill); G.bubble.classList.remove('kg-tight');
      if (pill) { G.bubble.style.left = ''; G.bubble.style.top = ''; G.arrow.hidden = true; }
      G.psig = '';
    }
    let h = null;
    if (!full) {
      h = unionRect(els, V);
      const sig = [h.left, h.top, h.width, h.height, V.w, V.h].map(Math.round).join();
      if (sig !== G.sig) {
        G.sig = sig;
        const p = (el, l, t, w, hh) => Object.assign(el.style, { left: l + 'px', top: t + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, hh) + 'px' });
        p(G.ring, h.left, h.top, h.width, h.height); p(G.shield, h.left, h.top, h.width, h.height);
        const [bt, bb, bl, br] = G.blocks;
        p(bt, 0, 0, V.w, h.top); p(bb, 0, h.bottom, V.w, V.h - h.bottom); p(bl, 0, h.top, h.left, h.height); p(br, h.right, h.top, V.w - h.right, h.height);
      }
    } else G.sig = '';
    G.hole = h;
    inertPlace(full ? [] : inertEls(), V);
    if (!pill) place(h, V);
  }
  // 눌리지 않게 한 칸(s.inert) 위에 투명한 판을 덮는다. 칸의 자리가 바뀔 때만 쓴다
  function inertPlace(list, V) {
    const sig = list.map(e => { const q = e.getBoundingClientRect(); return [q.left - V.x, q.top - V.y, q.width, q.height].map(Math.round).join(); }).join('|');
    if (sig === G.isig) return;
    G.isig = sig;
    while (G.inerts.length < list.length) { const d = document.createElement('div'); d.className = 'kg-shield kg-inert'; G.root.insertBefore(d, G.ring); G.inerts.push(d); }
    G.inerts.forEach((d, k) => {
      const e = list[k]; d.hidden = !e; if (!e) return;
      const q = e.getBoundingClientRect();
      Object.assign(d.style, { left: q.left - V.x + 'px', top: q.top - V.y + 'px', width: q.width + 'px', height: q.height + 'px' });
    });
  }

  // 방울 자리: 화면 아래, 아래 메뉴 막대 바로 위 한 곳(PC처럼 막대가 없으면 화면 아래). 어느 걸음에서도 옮기지 않는다
  function dockBox(V, B) {
    const w = Math.min(440, V.w - 24), h = Math.max(G.bubble.offsetHeight || 0, 150);
    const bot = Math.min(B.bot, V.h - safeB()) - 12;
    return { left: (V.w - w) / 2, w, top: bot - h, bot, h };
  }
  const safeB = () => { const p = G.root.querySelector('.kg-safe'); return p ? p.offsetHeight : 0; };   // 아이폰 아래 둥근 모서리 여백(env)
  // 방울 윗변(방울 그림이 걸친 만큼 더 위). reveal이 비출 곳을 이보다 위로 끌어온다
  function dockTop(V, B) { const d = dockBox(V, B || bars(V)); return d.top - 30; }
  // 떠 있는 창(아래에서 올라온 창 등) 안을 비추는데 방울과 겹치면 그 창을 방울 위로 들어 올린다(걸음을 옮기면 되돌린다)
  function lift(els, V) {
    let t = 1e9, b = -1e9; els.forEach(e => { const q = e.getBoundingClientRect(); t = Math.min(t, q.top - V.y); b = Math.max(b, q.bottom - V.y); });
    const B = bars(V), top = dockTop(V, B) - PAD - 8;
    if (b <= top || t >= dockBox(V, B).bot) return;   // 겹치지 않거나, 아래 메뉴 막대처럼 방울 밑에 있다
    let el = els[0]; while (el && el !== document.body && getComputedStyle(el).position !== 'fixed') el = el.parentElement;
    if (!el || el === document.body) return;
    const up = Math.min(b - top, Math.max(0, t - B.top - PAD - 8));
    if (up <= 0) return;
    G.lifted = { el, was: el.style.translate };
    el.style.transition = 'translate .3s ease'; el.style.translate = '0 ' + (-Math.round(up)) + 'px';
  }
  function unlift() { if (G && G.lifted) { G.lifted.el.style.translate = G.lifted.was; G.lifted = null; } }
  function place(h, V) {
    const psig = [h ? [h.left, h.top, h.width, h.height].map(Math.round).join() : '-', Math.round(V.w), Math.round(V.h), G.bsig, G.bubble.offsetHeight].join('|');
    if (psig === G.psig) return;
    G.psig = psig;
    const b = G.bubble, B = G.dock || (G.dock = bars(V)), d = dockBox(V, B);
    G.arrow.hidden = true;
    // 방울은 늘 이 한 자리에 있다(비춘 곳을 따라 위로 피하지 않는다: 화면이 끌려 올라가는 사이 위아래로 튀어 보였다, 2026-12-15 사용자). 비출 곳은 reveal·lift가 방울 위로 끌어온다
    const top = d.top;
    b.style.left = Math.round(d.left) + 'px'; b.style.width = Math.round(d.w) + 'px';
    b.style.top = Math.round(Math.max(12, top)) + 'px';
  }

  // 방울 안: 걸음 막대, 이 걸음이 속한 장 이름, 글, 단추. 바뀔 때만 다시 쓴다(읽는 중에 흔들리지 않게)
  //  글은 말하듯 몇 글자씩 나타난다(움직임 줄이기면 한 번에). 읽어 주는 기능에는 숨은 줄로 한 번에 읽힌다
  const secOf = i => { for (let k = i; k >= 0; k--) if (G.steps[k].title) return G.steps[k].title; return ''; };
  //  이모지(2026-12-15, ux-common 108번): 앞 낱말에 붙여 혼자 다음 줄로 떨어지지 않게 하고, 한 글자로 세어 나타나는 동안 깨져 보이지 않게 하고, 읽어 주는 기능에서는 뺀다
  const EMO = /\p{Extended_Pictographic}/u;
  const glue = t => t.replace(/([^\s\u200d])(?=\p{Extended_Pictographic})/gu, '$1\u2060');
  const noEmo = t => t.replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u2060]/gu, '').replace(/ {2,}/g, ' ').trim();
  const letters = t => { try { if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(t), x => x.segment); } catch (e) { /* 아래로 */ } return [...t]; };
  function say(box, text, live) {
    clearInterval(G.typer);
    const vis = box.querySelector('.kg-say'), sr = box.querySelector('.kg-sr');
    const emo = EMO.test(text);
    if (sr) sr.textContent = emo ? noEmo(text) : text;
    if (!vis) return;
    if (emo) text = glue(text);
    if (calm() || !live) { vis.textContent = text; return; }
    const ch = letters(text); let k = 0;
    G.orb.classList.remove('kg-talk'); void G.orb.offsetWidth; G.orb.classList.add('kg-talk');
    vis.textContent = '';
    G.typer = setInterval(() => { k += 2; vis.textContent = ch.slice(0, k).join(''); if (k >= ch.length) clearInterval(G.typer); }, 26);
  }
  function paintBubble(state, stuck, typing) {
    const s = G.s, n = G.steps.length, last = G.i === n - 1, ready = s.mode === 'tap' && s.ready && safe(s.ready);
    const lost = state === 'lost', waiting = state === 'wait';
    G.state = state;
    let text = waiting ? (s.waitText || '잠시만 기다려 주세요…') : G.notice || s.text;
    if (G.peek) text = G.steps[G.i - 1].text;
    const canPrev = G.i > 0 && !last;   // 첫 걸음과 마지막 걸음 말고는 늘 [‹]를 쓸 수 있다(누르는 걸음 바로 뒤도: 앞 설명만 다시 보여 준다)
    const pill = waiting && s.waitStyle === 'pill';
    // [다음]: 둘러보기는 늘, 누르는 단계도 비출 곳이 보이면(대신 누른다). 기다리는 중에는 없다
    const goLabel = s.mode === 'next' ? (s.nextLabel || (last ? '시작하기' : '다음')) : (state === 'on' || lost) ? (ready ? (s.readyLabel || '다음') : '다음') : '';
    const key = [G.i, state, text, goLabel, stuck, canPrev, G.peek, typing, ready, pill].join('|');
    if (key === G.bsig) return;
    const sameText = G.btext === text; G.bsig = key; G.btext = text;
    G.prog.style.width = (n > 1 ? G.i / (n - 1) * 100 : 100) + '%';
    const textHtml = '<p class="kg-text"><span class="kg-say" aria-hidden="true"></span><span class="kg-sr" role="status" aria-live="polite"></span></p>';
    const B = G.inner;
    if (G.peek) {
      B.innerHTML = `<div class="kg-head"><span class="kg-sec">앞 설명</span></div>${textHtml}
        <div class="kg-act"><button class="kg-go kg-ret" type="button" aria-label="지금 걸음으로 돌아가기">돌아가기</button></div>`;
      return say(B, text, false);
    }
    if (typing) {
      const bt = ready ? (s.typingReady || '') : (s.typingText || '');
      B.innerHTML = `${textHtml}${goLabel ? `<div class="kg-act"><button class="kg-go" type="button">${esc(goLabel)}</button></div>` : ''}`;
      return say(B, bt || text, false);
    }
    if (pill) { B.innerHTML = textHtml; return say(B, text, false); }
    const first = G.i === 0 && G.opts.skipLabel !== '';
    const quit = first ? `<button class="kg-quit kg-skip" type="button">${esc(G.opts.skipLabel || '이미 써 봤어요')}</button>` : last ? '' : '<button class="kg-quit" type="button">그만하기</button>';
    const prev = canPrev ? '<button class="kg-prev" type="button" aria-label="앞 걸음">‹</button>' : (last || G.i === 0 ? '' : '<button class="kg-prev" type="button" aria-label="앞 걸음" disabled>‹</button>');
    // 알림 판(nudge): 걸음 수·그만하기 없이 제목만, 왼쪽에 [나중에](laterLabel) 같은 작은 단추. extra는 앱이 만든 그림 칸(서버 글을 넣지 않는다)
    const nudge = !!G.opts.nudge;
    const later = s.laterLabel ? `<button class="kg-go kg-soft kg-later" type="button">${esc(s.laterLabel)}</button>` : '';
    B.innerHTML = `<div class="kg-head"><span class="kg-sec">${esc(secOf(G.i))}</span>${nudge ? '' : `<span class="kg-count" aria-label="${G.i + 1}번째 걸음, 모두 ${n}걸음">${G.i + 1} / ${n}</span>${quit}`}</div>
      ${textHtml}${s.extra ? `<div class="kg-extra">${typeof s.extra === 'function' ? s.extra() : s.extra}</div>` : ''}
      <div class="kg-act${last ? ' kg-final' : ''}">${nudge ? '' : prev}${later}${stuck && !goLabel ? '<button class="kg-go kg-soft" type="button">넘어가기</button>' : ''}${goLabel ? `<button class="kg-go" type="button">${esc(goLabel)}</button>` : ''}</div>`;
    say(B, text, !sameText);
  }

  return { run, stop: () => finish(null), running: () => !!G, ran: () => ran };
})();
window.KoideGuide = window.DidakoGuide = window.FamilyGuide;   // 두 앱이 예전부터 부르던 이름
