import ClockPuzzle.Proofs

namespace ClockPuzzle

/-- A legal jump, stated as a proposition independently of the Boolean checker. -/
def LegalJump (board : Board) (src dst : Nat) : Prop :=
  board.length ≠ 0 ∧ src < board.length ∧ dst < board.length ∧
    (dst = (src + board[src]!) % board.length ∨
     dst = (src + board.length - board[src]! % board.length) % board.length)

theorem legalJump_iff (board : Board) (src dst : Nat) :
    LegalJump board src dst ↔ canMove board src dst = true := by
  simp [LegalJump, canMove, Bool.or_eq_true, Nat.not_le, and_assoc]

/-- Follow selections while tracking the previous position and visited positions. -/
def LegalPlay (board : Board) : Option Nat → List Nat → List Nat → Prop
  | _, _, [] => True
  | previous, visited, next :: rest =>
    next < board.length ∧ next ∉ visited ∧
    (match previous with | none => True | some current => LegalJump board current next) ∧
    LegalPlay board (some next) (next :: visited) rest

/-- A play wins when the board is nonempty and every position has been selected. -/
def WinningPlay (board : Board) (path : List Nat) : Prop :=
  board ≠ [] ∧ path.length = board.length ∧ LegalPlay board none [] path

theorem legalPlay_iff (board : Board) (path : List Nat) :
    ∀ (previous : Option Nat) (visited : List Nat),
    LegalPlay board previous visited path ↔
      (∀ x ∈ path, x < board.length) ∧ path.Nodup ∧
      (∀ x ∈ path, x ∉ visited) ∧
      (match previous with
       | none => validMoves board path = true
       | some current => validMoves board (current :: path) = true) := by
  induction path with
  | nil =>
    intro previous visited
    cases previous <;> simp [LegalPlay, validMoves]
  | cons next rest ih =>
    intro previous visited
    change (next < board.length ∧ next ∉ visited ∧
      (match previous with | none => True | some current => LegalJump board current next) ∧
      LegalPlay board (some next) (next :: visited) rest) ↔ _
    rw [ih]
    simp only [legalJump_iff]
    cases previous with
    | none =>
      cases rest <;> simp_all [validMoves, List.nodup_cons] <;> grind
    | some current =>
      cases rest <;> simp_all [validMoves, List.nodup_cons] <;> grind

theorem winningPlay_iff_isSolution (board : Board) (path : List Nat) :
    WinningPlay board path ↔ isSolution board path = true := by
  simp [WinningPlay, legalPlay_iff, isSolution, and_assoc]

/-- The solver enumerates exactly the winning plays of the state-transition model. -/
theorem mem_dfsSolutions_iff_winningPlay (board : Board) (path : List Nat) :
    path ∈ dfsSolutions board ↔ WinningPlay board path := by
  rw [dfsSolutions_iff, ← winningPlay_iff_isSolution]

end ClockPuzzle
