# Clock Puzzle

『ファイナルファンタジーXIII-2』の「時計盤の針」に着想を得た、時計パズルの研究プロジェクトです。円形に並ぶ数字を一度ずつ選ぶパズルを Lean でモデル化・検証しています。ブラウザでこの問題を体感できるページも実装しています。

ブラウザ版は [GitHub Pages](https://init-ikuya.github.io/clock-puzzle/) で体感できます。

本プロジェクトはファンによる非公式の取り組みです。

## 現在の内容

- 盤面と、時計回り・反時計回りの移動を定義します。
- 解答となる位置の並びをチェックします。
- 全候補を調べるソルバーと、移動先だけをたどる深さ優先探索を実装しています。
- 5 マスの 32 盤面で両者の解を照合し、13 マスの例で動作を確認しています。 
- 両ソルバーが返す各解答について、チェックを満たすことを証明します。
- 深さ優先探索がチェックを満たすすべての解答を返すこと、および空の結果と解答が存在しないことの同値性を証明します。
- 選択の履歴を持つ状態遷移を定義し、クリア条件と解答チェックの同値性を証明します。

全候補の列挙は入力サイズに対して非常に遅くなります。深さ優先探索もすべての解を列挙するため、盤面によっては多くの時間とメモリが必要です。探索の網羅性は `isSolution` の定義に対して証明しています。選択の履歴を持つ状態遷移と解答チェックの同値性も、Lean で定義したルールに対する証明です。実際のゲームの実装との同一性は検証していません。ブラウザ版は JavaScript で実装しており、Lean による形式検証の対象ではありません。

## Lean の証明

`dfsSolutions_sound` と `dfsSolutions_complete` は、深さ優先探索の結果に含まれることと、`isSolution` を満たすことの両方向を示します。`dfsSolutions_iff` がその同値性、`dfsSolutions_empty_iff` が結果の空と解の不存在の同値性をまとめています。チェックは未訪問条件を `List.Nodup` で定義します。

`ClockPuzzle/Game.lean` では、直前の位置と選択済みの位置を持つ状態から、未選択の位置を順に選ぶ `LegalPlay` を定義します。`WinningPlay` は空でない盤面のすべての位置を選んだ状態を表し、`winningPlay_iff_isSolution` が解答チェックとの同値性を示します。`mem_dfsSolutions_iff_winningPlay` は、ソルバーの結果とこの状態遷移モデルのクリア条件を直接結びます。移動規則も命題 `LegalJump` として定め、`canMove` との対応を証明しています。

これらの保証は Lean で形式化したルールに基づきます。ゲームそのものの実装との同一性や JavaScript で実装したブラウザ版の正しさは証明していません。また、ソルバーの出力に同じ解が重複しないことは証明していません。

## ファイル構成

- `ClockPuzzle/Rules.lean`：盤面、移動、解答条件
- `ClockPuzzle/Solver.lean`：全候補の列挙と深さ優先探索
- `ClockPuzzle/Proofs.lean`：正しさと網羅性の証明
- `ClockPuzzle/Game.lean`：状態遷移と解答チェックの対応の証明
- `ClockPuzzle/Examples.lean`：具体例と比較実験

## 実行

`lean-toolchain` に指定されたバージョンの Lean 4 を elan で用意し、次を実行します。

```sh
lake build
```

ビルドには具体例の検査と `#eval` の実行も含まれます。

## 出典

パズルの数学的な分析と6マスの例については [Nathaniel Johnston の解説](https://njohnston.ca/2012/02/counting-and-solving-final-fantasy-xiii-2s-clock-puzzles/)を参照してください。
