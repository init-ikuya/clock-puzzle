import Lean

namespace ClockPuzzle

/-- The entries are ordered clockwise, starting at position zero. -/
abbrev Board := List Nat

/-- A clockwise or counterclockwise jump on a clock with `n` positions. -/
def canMove (board : Board) (src dst : Nat) : Bool :=
  let n := board.length
  if n == 0 || src >= n || dst >= n then false
  else
    let step := board[src]!
    dst == (src + step) % n || dst == (src + n - (step % n)) % n

/-- Check each consecutive pair in a proposed path. -/
def validMoves (board : Board) : List Nat → Bool
  | [] => true
  | [_] => true
  | a :: b :: rest => canMove board a b && validMoves board (b :: rest)

/-- A solution visits every position exactly once and follows the jump rule. -/
def isSolution (board : Board) (path : List Nat) : Bool :=
  !board.isEmpty && path.length == board.length &&
  path.all (fun i => i < board.length) && decide path.Nodup &&
  validMoves board path

end ClockPuzzle
