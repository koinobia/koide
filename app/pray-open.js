// 기도를 열며(기도하기 첫 장): 공동체 기도하기, 기도 노트 기도하기, 모임 모드가 함께 쓴다. 모양은 pray-open.css, 문구는 pray-data.js
//  세 줄이 1초쯤 간격으로 하나씩 나타나고, 다 나오면 기도의 끈이 고리를 지으며 그어진다(2026-12-16 새 로고). 아래에 날마다 바뀌는 작은 글 한 줄
//  약 6초 뒤 저절로 첫 장으로 넘어간다(움직임 줄이기는 3초). 넘어가는 일은 앱이 정한다: begin(onDone)으로 맡기면 때가 됐을 때 부른다
//  화면을 다시 그려도 움직임이 처음부터 다시 돌지 않게, 지난 시간을 재서 그만큼 앞선 자리부터 보여 준다
window.KoidePrayOpen = (() => {
  const KOIDE = () => window.KOIDE_PRAY;
  let timer = 0, t0 = 0;
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // 시작: 시간을 재기 시작한다. 이미 돌고 있으면 처음부터 다시
  function begin(onDone) {
    stop(); t0 = Date.now();
    timer = setTimeout(() => { timer = 0; onDone(); }, calm() ? 3000 : 6000);
  }
  // 멈춤: 끝내기·닫기·누르기·넘어감에서 꼭 부른다(닫은 뒤에 화면이 바뀌지 않게)
  function stop() { clearTimeout(timer); timer = 0; }
  // 화면 속(매듭 · 세 줄 · 작은 글). 매듭 꼴은 시작 화면(splash.js)과 같다. 누르면 넘어가는 자리는 앱이 감싼다
  function html() {
    const K = KOIDE(), note = K.openNote(), back = -(Date.now() - t0) / 1000;
    return `<div class="po" style="--po-el:${back.toFixed(2)}s">
      <span class="po-mark" aria-hidden="true"><svg viewBox="0 0 16 12"><path class="k1" pathLength="1" d="M0.5 10C2.19 10 2.34 9.5 5.22 10.16C9.72 11.19 11.56 5.19 8 0.97C4.44 5.19 6.28 11.19 10.78 10.16C13.66 9.5 13.81 10 15.5 10"/><g transform="translate(8 5.6)"><g class="po-spark"><path transform="scale(.028 .036)" d="M0 -47C5 -14 11 -6 38 0C11 6 5 14 0 47C-5 14 -11 6 -38 0C-11 -6 -5 -14 0 -47Z"/></g></g></svg></span>
      <p class="eyebrow">기도를 열며</p>
      <div class="po-lines">${K.OPENING.map((x, i) => `<p style="--d:${(0.4 + i).toFixed(1)}s">${esc(x)}</p>`).join('')}</div>
      <p class="po-note">${esc(note[0])}<small>${esc(note[1])}</small></p></div>`;
  }
  return { begin, stop, html };
})();
