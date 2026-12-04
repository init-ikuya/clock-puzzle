import test from 'node:test';
import assert from 'node:assert/strict';
import { availableMoves, generateBoard, nextPositions, parseBoard, playMove, validateBoard } from '../docs/game.js';

test('game example follows each valid jump and covers the board', () => {
  const board = [3, 1, 3, 1, 2, 3];
  let path = [];
  for (const index of [1, 0, 3, 4, 2, 5]) {
    path = playMove(board, path, index);
    assert.ok(path);
  }
  assert.deepEqual(path, [1, 0, 3, 4, 2, 5]);
  assert.deepEqual(availableMoves(board, path), []);
});

test('only a legal unvisited position can be selected', () => {
  const board = [3, 1, 3, 1, 2, 3];
  assert.deepEqual(availableMoves(board, [1]), [2, 0]);
  assert.equal(playMove(board, [1], 1), null);
  assert.equal(playMove(board, [1], 3), null);
  assert.deepEqual(nextPositions(board, 0), [3]);
});

test('shared board parsing rejects malformed and invalid inputs', () => {
  assert.deepEqual(parseBoard('3,1,3,1,2,3'), [3, 1, 3, 1, 2, 3]);
  for (const input of ['', '1,2,3', '1,1,1,1,0', '1,1,1,1,3', '1,1,1,1,1,', '1,1,1,1,1e0', '1,1,1,1,-1']) assert.equal(parseBoard(input), null);
});

test('generated puzzles have a valid solution at every supported size', () => {
  for (let size = 5; size <= 13; size++) {
    for (let iteration = 0; iteration < 100; iteration++) {
      const { board, path } = generateBoard(size);
      assert.equal(validateBoard(board), true);
      let played = [];
      for (const position of path) {
        played = playMove(board, played, position);
        assert.ok(played, `invalid generated path for size ${size}`);
      }
      assert.equal(played.length, size);
    }
  }
  assert.throws(() => generateBoard(4), RangeError);
});
