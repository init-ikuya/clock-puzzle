import ClockPuzzle.Solver

namespace ClockPuzzle

/-- Every returned path satisfies the solution checker. -/
theorem solutions_sound (board : Board) (path : List Nat)
    (h : path ∈ solutions board) : isSolution board path = true := by
  simp only [solutions, List.mem_filter] at h
  exact h.2

theorem dfsSolutions_sound (board : Board) (path : List Nat)
    (h : path ∈ dfsSolutions board) : isSolution board path = true := by
  simp only [dfsSolutions, List.mem_filter] at h
  exact h.2

/-- Any valid continuation from the current state is explored. -/
theorem search_complete (board : Board) (todo : List Nat) :
    ∀ (current : Nat) (visited : List Nat),
    current < board.length →
    (∀ x ∈ todo, x < board.length) →
    ((current :: visited).reverse ++ todo).Nodup →
    validMoves board (current :: todo) = true →
    ((current :: visited).reverse ++ todo) ∈ search board todo.length (current :: visited) := by
  induction todo with
  | nil =>
    intro current visited _ _ _ _
    simp [search]
  | cons next rest ih =>
    intro current visited hcurrent hb hnodup hmoves
    have hnext : next < board.length := hb next (by simp)
    have hrest : ∀ x ∈ rest, x < board.length := by
      intro x hx
      exact hb x (by simp [hx])
    have hnot : next ∉ current :: visited := by
      intro hx
      have hn := (List.nodup_append.mp hnodup).2.2
      have hx' : next ∈ (current :: visited).reverse := List.mem_reverse.mpr hx
      exact (hn next hx' next (by simp)) rfl
    have hboth : canMove board current next = true ∧ validMoves board (next :: rest) = true := by
      simpa [validMoves] using hmoves
    have hmove := hboth.1
    have hmoves' := hboth.2
    have hchoices : next ∈ ([(current + board[current]!) % board.length,
      (current + board.length - board[current]! % board.length) % board.length] : List Nat).eraseDups := by
      simp only [List.mem_eraseDups, List.mem_cons, List.not_mem_nil, or_false]
      have hzero : board.length ≠ 0 := by omega
      have hguard : (board.length == 0 || current >= board.length || next >= board.length) = false := by
        simp [hzero, Nat.not_le_of_gt hcurrent, Nat.not_le_of_gt hnext]
      simp only [canMove, hguard, Bool.false_eq_true, ↓reduceIte, Bool.or_eq_true,
        beq_iff_eq] at hmove
      exact hmove
    have hnodup' : ((next :: current :: visited).reverse ++ rest).Nodup := by
      simpa [List.reverse_cons, List.append_assoc] using hnodup
    have hrec := ih next (current :: visited) hnext hrest hnodup' hmoves'
    simp only [List.length_cons, search, List.mem_flatMap]
    refine ⟨next, hchoices, ?_⟩
    simp only [List.contains_iff_mem, hnot, ite_false]
    simpa [List.reverse_cons, List.append_assoc] using hrec


/-- Every path accepted by the solution checker is returned by the DFS solver. -/
theorem dfsSolutions_complete (board : Board) (path : List Nat)
    (h : isSolution board path = true) : path ∈ dfsSolutions board := by
  have parts := h
  simp [isSolution] at parts
  obtain ⟨⟨⟨⟨hboard, hlen⟩, hall⟩, hnodup⟩, hmoves⟩ := parts
  apply List.mem_filter.mpr
  refine ⟨?_, h⟩
  cases path with
  | nil =>
    have hz : board.length = 0 := by simpa using hlen.symm
    exact False.elim (hboard (List.length_eq_zero_iff.mp hz))
  | cons start rest =>
    have hstart : start < board.length := hall start (by simp)
    have hrest : ∀ x ∈ rest, x < board.length := by
      intro x hx
      exact hall x (by simp [hx])
    have hn : ((start :: []).reverse ++ rest).Nodup := by simpa using hnodup
    have hs := search_complete board rest start [] hstart hrest hn hmoves
    have hremaining : board.length - 1 = rest.length := by simp at hlen; omega
    have hb : board.isEmpty = false := by simpa using hboard
    simp only [dfsCandidates, hb, Bool.false_eq_true, ↓reduceIte, List.mem_flatMap]
    refine ⟨start, List.mem_range.mpr hstart, ?_⟩
    rw [hremaining]
    simpa using hs


/-- The solver returns precisely the paths accepted by the solution checker. -/
theorem dfsSolutions_iff (board : Board) (path : List Nat) :
    path ∈ dfsSolutions board ↔ isSolution board path = true := by
  constructor
  · exact dfsSolutions_sound board path
  · exact dfsSolutions_complete board path

/-- An empty result means that the checker accepts no solution, and conversely. -/
theorem dfsSolutions_empty_iff (board : Board) :
    dfsSolutions board = [] ↔ ¬ ∃ path, isSolution board path = true := by
  constructor
  · intro hempty ⟨path, hvalid⟩
    have hmem := dfsSolutions_complete board path hvalid
    simp [hempty] at hmem
  · intro hnone
    cases hresult : dfsSolutions board with
    | nil => rfl
    | cons path rest =>
      have hmem : path ∈ dfsSolutions board := by simp [hresult]
      exact False.elim (hnone ⟨path, dfsSolutions_sound board path hmem⟩)

end ClockPuzzle
