# Probing DFS nonogram solver

A Node 22 solver for nonogram (paint-by-numbers) puzzles: one program answers
every instance of a set, writing a grid that satisfies every row and column
clue.

- Depth-first search over line solving with probing at every node (each
  unknown cell tried both ways; a value that contradicts is ruled out), which
  collapses most small and medium puzzles before branching.
- All cutoffs are fixed work budgets counted in line solves, never the clock,
  so two runs of the same set produce byte-identical output. Budgets grow by
  puzzle size; the largest puzzles get a deliberately small budget because
  probing barely moves them, which protects the set's overall time wall.
- Puzzles are processed smallest first, and every instance is answered: an
  unsolved puzzle is answered with its line-solved partial grid.

## Run it

The program reads instances from `/input/<id>/puzzle.txt` (or
`$MAKEFUN_INPUT_DIR`) and writes `/output/<id>/solution.txt` (or
`$MAKEFUN_OUTPUT_DIR`):

```
node main.ts
```

The solving core (`nonogram.mjs`, `puzzle.mjs`) is the make.fun kit's own
module from the line-guess 1.0.0 baseline (MIT, itself derived from
nonogram-solver 2.0.0 under Apache-2.0); see NOTICE for attribution and
LICENSE for the licence text.
