/** Clock puzzle rules and board generation, independent of the interface. */
export const MIN_SIZE = 5;
export const MAX_SIZE = 13;

export function validateBoard(board) {
  return Array.isArray(board) && board.length >= MIN_SIZE && board.length <= MAX_SIZE &&
    board.every(value => Number.isInteger(value) && value >= 1 && value <= Math.floor(board.length / 2));
}

export function parseBoard(text) {
  if (typeof text !== 'string' || !/^\d+(,\d+)*$/.test(text)) return null;
  const board = text.split(',').map(Number);
  return validateBoard(board) ? board : null;
}

export function nextPositions(board, position) {
  const n = board.length;
  const jump = board[position];
  return [...new Set([(position + jump) % n, (position + n - jump) % n])];
}

export function availableMoves(board, path) {
  if (!path.length) return board.map((_, index) => index);
  const visited = new Set(path);
  return nextPositions(board, path[path.length - 1]).filter(index => !visited.has(index));
}

/** Construct a valid path first, then assign the numbers that realize it. */
export function generateBoard(size, random = Math.random) {
  if (!Number.isInteger(size) || size < MIN_SIZE || size > MAX_SIZE) throw new RangeError('Invalid board size');
  const path = Array.from({ length: size }, (_, index) => index);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [path[i], path[j]] = [path[j], path[i]];
  }
  const board = Array(size).fill(1);
  for (let i = 0; i < size - 1; i++) {
    const distance = Math.abs(path[i + 1] - path[i]);
    board[path[i]] = Math.min(distance, size - distance);
  }
  board[path[size - 1]] = 1 + Math.floor(random() * Math.floor(size / 2));
  return { board, path };
}

export function playMove(board, path, position) {
  if (!validateBoard(board) || !availableMoves(board, path).includes(position)) return null;
  return [...path, position];
}
