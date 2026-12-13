import { availableMoves, generateBoard, parseBoard, playMove } from './game.js';

const $ = id => document.getElementById(id);
const elements = Object.fromEntries(['board', 'board-size', 'progress-text', 'status', 'undo', 'restart', 'celebration', 'result', 'share-x', 'copy-link', 'copy-status', 'size', 'new-game', 'clockwise-arrow', 'counterclockwise-arrow', 'center-default', 'clear-banner'].map(id => [id, $(id)]));
const supplied = new URL(location.href).searchParams.get('board');
let board = supplied ? parseBoard(supplied) : null;
let badLink = supplied !== null && !board;
if (!board) board = generateBoard(6).board;
let path = [];
let startedAt = null;
let completedAt = null;
let timer = null;

function challengeUrl() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('board', board.join(','));
  return url.toString();
}
function syncUrl() { history.replaceState(null, '', challengeUrl()); }
function elapsed() { return Math.max(0, Math.floor(((completedAt ?? Date.now()) - startedAt) / 1000)); }
function formatTime(seconds) { return `${Math.floor(seconds / 60)}分${String(seconds % 60).padStart(2, '0')}秒`; }
function stopTimer() { if (timer !== null) clearInterval(timer); timer = null; }
function reset() { path = []; startedAt = null; completedAt = null; stopTimer(); elements['copy-status'].textContent = ''; render(); }

function renderArrows(possible, done) {
  const current = path.at(-1);
  for (const [id, direction] of [['clockwise-arrow', 1], ['counterclockwise-arrow', -1]]) {
    const arrow = elements[id];
    const destination = current === undefined ? -1 : (current + direction * board[current] + board.length) % board.length;
    const visible = !done && possible.includes(destination);
    arrow.style.display = visible ? '' : 'none';
    if (!visible) continue;
    // The nodes lie on a circle of radius 40 in the SVG's 100×100 viewBox.
    const angle = index => 2 * Math.PI * index / board.length - Math.PI / 2;
    const point = a => [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)];
    // Leave room for the circular buttons at either end of the arc.
    const gap = Math.min(0.15, Math.PI * board[current] / (2 * board.length));
    const [x1, y1] = point(angle(current) + direction * gap);
    const [x2, y2] = point(angle(current) + direction * (2 * Math.PI * board[current] / board.length - gap));
    arrow.setAttribute('d', `M ${x1} ${y1} A 40 40 0 0 ${direction === 1 ? 1 : 0} ${x2} ${y2}`);
  }
}

function render() {
  const possible = availableMoves(board, path);
  const done = path.length === board.length;
  const stuck = path.length > 0 && possible.length === 0 && !done;
  const visited = new Set(path);
  renderArrows(possible, done);
  elements['center-default'].hidden = done;
  elements['clear-banner'].hidden = !done;
  elements.board.replaceChildren();
  board.forEach((value, index) => {
    const angle = (2 * Math.PI * index / board.length) - Math.PI / 2;
    const button = document.createElement('button');
    const selected = visited.has(index);
    const allowed = !done && possible.includes(index);
    const current = path.at(-1) === index;
    button.type = 'button';
    button.className = `node${selected ? ' visited' : ''}${allowed ? ' available' : ''}${current ? ' current' : ''}`;
    button.style.left = `${50 + 40 * Math.cos(angle)}%`;
    button.style.top = `${50 + 40 * Math.sin(angle)}%`;
    button.textContent = selected ? '✓' : String(value);
    button.disabled = !allowed;
    button.setAttribute('aria-label', `位置${index}、数字${value}${selected ? '、選択済み' : allowed ? '、選択可能' : '、選択不可'}`);
    button.addEventListener('click', () => {
      const next = playMove(board, path, index);
      if (!next) return;
      if (startedAt === null) { startedAt = Date.now(); timer = setInterval(updateTime, 1000); }
      path = next;
      if (path.length === board.length) { completedAt = Date.now(); stopTimer(); }
      render();
    });
    elements.board.append(button);
  });
  elements['board-size'].textContent = `${board.length}個`;
  elements['progress-text'].textContent = `${path.length} / ${board.length}`;
  elements.undo.disabled = path.length === 0;
  elements.restart.disabled = path.length === 0;
  elements.celebration.hidden = !done;
  if (done) elements.status.textContent = 'クリア！ すべての数字を消しました！';
  else if (stuck) elements.status.textContent = '行き詰まりました。一手戻して別の道を試してみよう。';
  else if (path.length === 0) elements.status.textContent = badLink ? '共有された盤面を読み取れなかったため、新しい問題を用意しました。' : 'まずは好きな数字を選んでください。';
  else elements.status.textContent = '矢印の先にある数字を選んでください。';
  if (done) {
    updateTime();
    const message = `時計パズル（${board.length}個）を ${formatTime(elapsed())} でクリア！ あなたも挑戦してみませんか？ #時計パズル`;
    const intent = new URL('https://twitter.com/intent/tweet');
    intent.searchParams.set('text', message);
    intent.searchParams.set('url', challengeUrl());
    elements['share-x'].href = intent.toString();
  }
}
function updateTime() {
  if (startedAt !== null && path.length === board.length) elements.result.textContent = `${board.length}個の数字を ${formatTime(elapsed())} で消しました。`;
}
elements.undo.addEventListener('click', () => {
  if (!path.length) return;
  path.pop();
  if (completedAt !== null) { completedAt = null; timer = setInterval(updateTime, 1000); }
  render();
});
elements.restart.addEventListener('click', reset);
elements['new-game'].addEventListener('click', () => { board = generateBoard(Number(elements.size.value)).board; badLink = false; syncUrl(); reset(); });
elements['copy-link'].addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(challengeUrl()); elements['copy-status'].textContent = '問題のリンクをコピーしました。'; }
  catch { elements['copy-status'].textContent = `アドレスバーのURLをコピーしてください。`; }
});
syncUrl();
render();
