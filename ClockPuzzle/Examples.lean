import ClockPuzzle.Game

namespace ClockPuzzle

/-- The six-position example discussed in the article. -/
def exampleBoard : Board := [3, 1, 3, 1, 2, 3]

example : isSolution exampleBoard [1, 0, 3, 4, 2, 5] = true := by decide

example : isSolution exampleBoard [1, 0, 3, 4, 2, 4] = false := by decide
example : solutions [2, 2, 2, 2] = [] := by decide
example : dfsSolutions exampleBoard = [[1, 0, 3, 4, 2, 5]] := by decide
example : dfsSolutions [2, 2, 2, 2] = [] := by decide
example : dfsSolutions [1, 1] = [[0, 1], [1, 0]] := by decide
example : dfsSolutions [] = [] := by decide

example : WinningPlay exampleBoard [1, 0, 3, 4, 2, 5] := by
  apply (winningPlay_iff_isSolution _ _).mpr
  decide

example : ¬ WinningPlay exampleBoard [1, 0, 3, 4, 2, 4] := by
  intro h
  have hv := (winningPlay_iff_isSolution _ _).mp h
  contradiction

#eval dfsSolutions exampleBoard
#eval (candidates 2 5).all fun digits =>
  let board := digits.map (· + 1)
  let brute := solutions board
  let depthFirst := dfsSolutions board
  brute.all depthFirst.contains && depthFirst.all brute.contains
#eval (dfsSolutions (List.replicate 13 1)).length

/-- A fully checked example: this board has no accepted solution. -/
example : ¬ ∃ path, isSolution [2, 2, 2, 2] path = true := by
  apply (dfsSolutions_empty_iff [2, 2, 2, 2]).mp
  decide

/- Compare the old duplicate check with `Nodup` on all short paths. -/
#eval (List.range 7).all fun size =>
  (candidates size size).all fun path =>
    decide path.Nodup == (path.eraseDups.length == path.length)

end ClockPuzzle
