/* 하단 메뉴 리퀴드 유리 알 (2026-12-15, 사용자: "애플 리퀴드 느낌, 옆으로 갈 때도 물방울 흐르듯"). 처음에는 글래스만, 같은 날 "basic이랑 new가 없어서 좀 아쉽네"로 클래식만 빼고 모두.
   클래식(skeu)이 아닌 스타일에서 하단 메뉴(nav.tabs)에 .liquid를 붙이고, 메뉴의 ::before를 유리 알로 쓴다. 고른 칸(.on)이 바뀌면 알을 물방울처럼 흘려 옮긴다.
   막대 위를 손가락으로 끌면 알이 따라오고, 놓은 칸을 대신 눌러 준다. 모양은 design-styles.css의 "글래스 리퀴드 유리 알" 덩어리에 있다.
   메뉴 안에 요소를 더 넣지 않는다(코이데는 메뉴 칸 수를 세어 다시 그릴지 정한다). 앱 코드는 고치지 않는다: 각 앱은 지금처럼 칸에 .on만 붙이고, 이 파일이 그것을 보고 따라간다.
   원본은 gbs/shared/family-ui/ 한 곳(sync.sh로 복사) */
(() => {
  const root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  // 알은 ::before라서 움직임에 pseudoElement가 필요하다. 못 쓰는 브라우저는 흐르지 않고 바로 옮긴다(메뉴 전체가 움직이지 않게)
  const CAN = typeof KeyframeEffect === 'function' && 'pseudoElement' in KeyframeEffect.prototype;
  const glass = () => root.dataset.style !== 'skeu';   // 이름은 처음 글래스만 하던 때 그대로. 알 모양은 스타일마다 CSS가 정한다
  const S = new WeakMap();   // 메뉴마다: 지금 칸, 움직임, 끌기
  let lastIdx = -1;          // 화면을 통째로 다시 그려 메뉴가 새로 생기는 앱(코이데 노트)은 앞 칸 번호에서부터 흐른다
  let skipClick = false;     // 끌고 놓은 뒤 저절로 따라오는 누름은 한 번 막는다(놓은 칸은 이 파일이 대신 누른다)

  // 같은 값이면 건드리지 않는다: classList는 바뀌지 않아도 속성을 다시 써서 지켜보기가 끝없이 돈다
  const cls = (el, n, on) => { if (el.classList.contains(n) !== on) el.classList.toggle(n, on); };
  const prop = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };
  const cellsOf = nav => [...nav.children].filter(c => c.matches('a, button'));
  const onIdx = cs => cs.findIndex(c => c.classList.contains('on'));
  const tx = (x, sx = 1, sy = 1) => `translateX(${x}px) scale(${sx}, ${sy})`;

  function size(nav, c) { prop(nav, '--dp-w', c.offsetWidth + 'px'); prop(nav, '--dp-h', c.offsetHeight + 'px'); prop(nav, '--dp-t', c.offsetTop + 'px'); }
  function stop(s) { if (s.anim) { s.anim.cancel(); s.anim = null; } }
  function rest(nav, s, c) { stop(s); cls(nav, 'tb-lift', false); size(nav, c); prop(nav, '--dp-x', c.offsetLeft + 'px'); }
  function play(nav, s, kf, opt) {
    stop(s);
    if (!CAN || RM.matches) { cls(nav, 'tb-lift', false); return; }
    cls(nav, 'tb-lift', true);
    const a = s.anim = nav.animate(kf, { ...opt, pseudoElement: '::before' });
    a.onfinish = () => { if (s.anim === a) { s.anim = null; cls(nav, 'tb-lift', false); } };
  }

  // 물방울처럼 흐르기: 떠오르며 늘어나고, 가는 동안 길게 당겨지고, 닿으면 살짝 눌렸다가 둥글게 맺힌다
  function flow(nav, s, cs, from, to) {
    const c = cs[to];
    if (from < 0 || from >= cs.length || from === to) { rest(nav, s, c); return; }
    size(nav, c);
    const x0 = cs[from].offsetLeft, x1 = c.offsetLeft, dx = x1 - x0, n = Math.abs(to - from), sg = Math.sign(dx);
    const st = Math.min(.22 + .16 * n, .75);
    prop(nav, '--dp-x', x1 + 'px');
    play(nav, s, [
      { transform: tx(x0), offset: 0 },
      { transform: tx(x0 + dx * .06, 1 + st * .35, 1 - st * .12), offset: .16 },
      { transform: tx(x0 + dx * .55, 1 + st, 1 - st * .28), offset: .48 },
      { transform: tx(x1 + sg * 4, .9, 1.08), offset: .74 },
      { transform: tx(x1 - sg * 1.5, 1.03, .98), offset: .88 },
      { transform: tx(x1), offset: 1 }
    ], { duration: 380 + 70 * n, easing: 'cubic-bezier(.35, .1, .25, 1)' });
  }

  function update(nav) {
    const s = S.get(nav);
    if (!glass()) { cls(nav, 'liquid', false); cls(nav, 'tb-lift', false); stop(s); s.idx = undefined; return; }
    const cs = cellsOf(nav);
    if (!cs.length || !nav.offsetWidth) return;   // PC 폭처럼 메뉴가 안 보이면 둔다
    cls(nav, 'liquid', true);
    if (s.drag) return;
    const i = onIdx(cs);
    cls(nav, 'tb-none', i < 0);
    if (i < 0) { s.idx = -1; return; }
    const from = s.idx === undefined ? lastIdx : s.idx;
    if (i !== s.idx) flow(nav, s, cs, from, i);
    else if (!s.anim) rest(nav, s, cs[i]);
    s.idx = lastIdx = i;
  }

  function nearest(cs, x) {
    let best = 0, bd = Infinity;
    cs.forEach((c, j) => { const dd = Math.abs(c.offsetLeft - x); if (dd < bd) { bd = dd; best = j; } });
    return best;
  }
  // 끌기: 손가락을 따라 알이 부풀어 따라오고, 빠르게 움직이면 그만큼 늘어난다. 놓으면 가까운 칸에 맺히고 그 칸을 누른다
  function bindDrag(nav) {
    const s = S.get(nav);
    nav.addEventListener('pointerdown', e => {
      if (!glass() || !nav.classList.contains('liquid') || e.button > 0) return;
      const c = e.target.closest('a, button');
      if (!c || c.parentElement !== nav) return;
      s.p = { id: e.pointerId, sx: e.clientX, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false, x: 0 };
    });
    nav.addEventListener('pointermove', e => {
      const p = s.p;
      if (!p || e.pointerId !== p.id) return;
      if (!p.moved && Math.abs(e.clientX - p.sx) < 10) return;
      const cs = cellsOf(nav);
      if (!cs.length) return;
      if (!p.moved) {
        p.moved = true; s.drag = true; stop(s);
        try { nav.setPointerCapture(p.id); } catch (err) {}
        cls(nav, 'tb-none', false); cls(nav, 'tb-lift', true); size(nav, cs[0]);
      }
      // 글래스는 알이 막대 위로 떠오르듯 커지고, 기본·뉴모피즘은 막대 안에 머문다(막대 밖으로 삐져나오지 않게)
      const up = root.dataset.style === 'glass', base = up ? 1.12 : 1, edge = up ? 6 : 0;
      const w = cs[0].offsetWidth, r = nav.getBoundingClientRect();
      const v = (e.clientX - p.lx) / Math.max(8, e.timeStamp - p.lt);
      p.v = p.v * .6 + v * .4; p.lx = e.clientX; p.lt = e.timeStamp;
      p.x = Math.max(cs[0].offsetLeft - edge, Math.min(e.clientX - r.left - w / 2, cs[cs.length - 1].offsetLeft + edge));
      const k = RM.matches ? 0 : Math.min(Math.abs(p.v) * .35, up ? .4 : .25);
      prop(nav, '--dp-x', p.x + 'px');
      prop(nav, '--dp-s', RM.matches ? '1, 1' : `${base + k}, ${base - k * .45}`);
      p.base = base;
      const near = nearest(cs, p.x);
      cs.forEach((c, j) => cls(c, 'tb-near', j === near));
    });
    const end = e => {
      const p = s.p;
      if (!p || e.pointerId !== p.id) return;
      s.p = null;
      if (!p.moved) return;
      s.drag = false;
      const cs = cellsOf(nav);
      cs.forEach(c => cls(c, 'tb-near', false));
      nav.style.removeProperty('--dp-s');
      const cancel = e.type === 'pointercancel', cur = onIdx(cs);
      const to = cancel ? Math.max(0, cur) : nearest(cs, p.x), c = cs[to];
      if (!c) return;
      const x1 = c.offsetLeft;
      prop(nav, '--dp-x', x1 + 'px');
      play(nav, s, [{ transform: tx(p.x, p.base || 1, p.base || 1) }, { transform: tx(x1, .92, 1.08), offset: .55 }, { transform: tx(x1, 1.03, .98), offset: .8 }, { transform: tx(x1) }], { duration: 340, easing: 'cubic-bezier(.3, .7, .3, 1)' });
      if (cancel) return;
      if (cur !== to) { s.idx = lastIdx = to; c.click(); }   // 앱의 누름 처리를 그대로 쓴다
      cls(nav, 'tb-none', false);
      skipClick = true; setTimeout(() => { skipClick = false; }, 400);
    };
    // 칸이 링크(a)인 앱은 끌면 브라우저가 링크 끌어 옮기기를 시작해 끌기가 끊긴다
    nav.addEventListener('dragstart', e => { if (nav.classList.contains('liquid')) e.preventDefault(); });
    nav.addEventListener('pointerup', end);
    nav.addEventListener('pointercancel', end);
    nav.addEventListener('click', e => { if (skipClick && e.isTrusted) { skipClick = false; e.preventDefault(); e.stopPropagation(); } }, true);
  }

  function watch(nav) {
    if (S.has(nav)) return;
    S.set(nav, {});
    bindDrag(nav);
    new MutationObserver(() => update(nav)).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    update(nav);
  }
  const scan = () => document.querySelectorAll('nav.tabs').forEach(n => S.has(n) ? update(n) : watch(n));
  const start = () => {
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(scan).observe(root, { attributes: true, attributeFilter: ['data-style', 'data-big', 'data-mode'] });
    addEventListener('resize', scan);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
