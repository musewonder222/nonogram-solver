// Probing DFS nonogram solver for make.fun's nonogram-solver-01 bounty.
//
// Core: the kit's nonogram.mjs search() with probing enabled (line solving plus
// probing at every node), which collapses most small and medium puzzles before
// any branching is needed. All cutoffs are fixed work budgets (line-solve
// counts), never the clock, so two runs of the same set write identical bytes.
//
// Budgets by puzzle size (max side):
//   - up to 30: 500,000 work. Practice smalls solve in under 1,000 work, so
//     this is a wide safety margin that still terminates deterministically.
//   - 31 to 50: 500,000 work. The hardest practice medium needed 75,971 work
//     (i005) and the other 8,708 (i006); 500,000 is roughly 6.6x the harder one.
//   - 51 and up: 20,000 work. On practice larges probing barely moves the grid
//     (i007: 4,024 unknown cells before probing, 4,023 after), so a large
//     budget cannot realistically solve them; a small one gives up early and
//     protects the 60 second wall for the whole set. Measured locally, a
//     200,000 budget costs about 7 seconds per large puzzle, while 20,000
//     costs about 1 second.
//
// Puzzles are processed smallest first (area ascending, id as tie-break) so
// the reliably solvable ones are always answered before any large puzzle
// spends its budget. Every instance gets a solution.txt: a puzzle the search
// does not finish is answered with its line-solved partial grid (unknown
// cells written as '.'), the same fallback shape the house baseline uses.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gridText, readPuzzle } from './puzzle.mjs';
import { lineSolve, search } from './nonogram.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function budgetFor(puzzle) {
  const side = Math.max(puzzle.width, puzzle.height);
  if (side <= 30) return 500000;
  if (side <= 50) return 500000;
  return 20000;
}

const jobs = [];
for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  jobs.push({ id, puzzle, area: puzzle.width * puzzle.height });
}
jobs.sort((a, b) => a.area - b.area || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

for (const { id, puzzle } of jobs) {
  const { solutions } = search(puzzle, { limit: 1, probing: true, budget: budgetFor(puzzle) });
  let grid;
  if (solutions.length > 0) {
    grid = solutions[0];
  } else {
    grid = new Int8Array(puzzle.width * puzzle.height);
    lineSolve(puzzle, grid);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
