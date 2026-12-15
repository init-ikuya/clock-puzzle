import test from 'node:test';
import assert from 'node:assert/strict';

class Element {
  constructor() { this.children = []; this.style = {}; this.listeners = {}; this.textContent = ''; this.hidden = false; this.disabled = false; this.value = '6'; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  append(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  setAttribute(name, value) { this[name] = value; }
  click() { if (!this.disabled) return this.listeners.click?.(); }
}

test('play a shared puzzle, undo, complete it and construct a share link', async () => {
  const names = ['board', 'board-size', 'progress-text', 'status', 'undo', 'restart', 'celebration', 'result', 'share-x', 'copy-link', 'copy-status', 'size', 'new-game', 'clockwise-arrow', 'counterclockwise-arrow', 'center-default', 'clear-banner'];
  const elements = Object.fromEntries(names.map(name => [name, new Element()]));
  globalThis.document = { getElementById: id => elements[id], createElement: () => new Element() };
  globalThis.location = { href: 'https://example.com/clock-puzzle/?board=3%2C1%2C3%2C1%2C2%2C3' };
  globalThis.history = { replaceState: (_state, _title, url) => { location.href = url; } };
  await import('../docs/app.js');
  assert.equal(elements.board.children.length, 6);
  assert.equal(elements['clockwise-arrow'].style.display, 'none');
  elements.board.children[1].click();
  assert.equal(elements['clockwise-arrow'].style.display, '');
  assert.equal(elements['counterclockwise-arrow'].style.display, '');
  assert.match(elements['clockwise-arrow'].d, / A 52 52 0 0 1 /);
  assert.match(elements['counterclockwise-arrow'].d, / A 52 52 0 0 0 /);
  assert.equal(elements['progress-text'].textContent, '1 / 6');
  assert.equal(elements.board.children[1].disabled, true);
  assert.equal(elements.board.children[1].textContent, '1');
  assert.match(elements.board.children[1].className, /visited/);
  assert.equal(elements.board.children[2].disabled, false);
  elements.undo.click();
  assert.equal(elements['progress-text'].textContent, '0 / 6');
  assert.equal(elements['clockwise-arrow'].style.display, 'none');
  elements.board.children[0].click();
  assert.equal(elements['clockwise-arrow'].style.display, '');
  assert.equal(elements['counterclockwise-arrow'].style.display, '');
  elements.undo.click();
  for (const position of [1, 0, 3, 4, 2, 5]) elements.board.children[position].click();
  assert.equal(elements.celebration.hidden, false);
  assert.equal(elements['clear-banner'].hidden, false);
  assert.equal(elements['center-default'].hidden, true);
  assert.equal(elements['clockwise-arrow'].style.display, 'none');
  assert.match(elements.status.textContent, /クリア/);
  assert.match(elements.result.textContent, /6個の数字/);
  const share = new URL(elements['share-x'].href);
  assert.equal(share.hostname, 'twitter.com');
  assert.equal(new URL(share.searchParams.get('url')).searchParams.get('board'), '3,1,3,1,2,3');
  elements.restart.click();
  assert.equal(elements.celebration.hidden, true);
  assert.equal(elements['clear-banner'].hidden, true);
  assert.equal(elements['center-default'].hidden, false);
  assert.equal(elements['progress-text'].textContent, '0 / 6');
  elements.size.value = '13';
  elements['new-game'].click();
  assert.equal(elements.board.children.length, 13);
  assert.equal(new URL(location.href).searchParams.get('board').split(',').length, 13);
});
