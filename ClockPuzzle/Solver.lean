import ClockPuzzle.Rules

namespace ClockPuzzle

/-- Enumerate all lists of `remaining` positions. -/
def candidates (size : Nat) : Nat → List (List Nat)
  | 0 => [[]]
  | remaining + 1 =>
    (List.range size).flatMap fun i =>
      (candidates size remaining).map fun tail => i :: tail

/-- Retain candidate orders satisfying the rules. -/
def solutions (board : Board) : List (List Nat) :=
  (candidates board.length board.length).filter (isSolution board)

/-- Follow the two possible jumps, without revisiting an already chosen position.
    The partial path is stored in reverse order, with the current position first. -/
def search (board : Board) : Nat → List Nat → List (List Nat)
  | 0, path => [path.reverse]
  | _ + 1, [] => []
  | remaining + 1, current :: visited =>
    let n := board.length
    let step := board[current]!
    let choices := [(current + step) % n, (current + n - step % n) % n]
    choices.eraseDups.flatMap fun next =>
      if (current :: visited).contains next then []
      else search board remaining (next :: current :: visited)

/-- Search from every possible starting position. -/
def dfsCandidates (board : Board) : List (List Nat) :=
  if board.isEmpty then []
  else (List.range board.length).flatMap fun start =>
    search board (board.length - 1) [start]

/-- Check the completed paths; the final filter checks every returned path. -/
def dfsSolutions (board : Board) : List (List Nat) :=
  (dfsCandidates board).filter (isSolution board)

end ClockPuzzle
