import { create } from 'zustand';
import { Chess, Square } from 'chess.js';

export interface Puzzle {
  id: string;
  fen: string;
  // solution moves in SAN — alternating: player, opponent, player, opponent...
  // Index 0 = player's move, 1 = opponent auto-reply, 2 = player, etc.
  solution: string[];
  rating: number;
  theme: string;
  title: string;
}

// Helper: normalize SAN for comparison (strip +, #, !, ?)
function normSan(san: string): string {
  return san.replace(/[+#!?]/g, '');
}

// All puzzles verified: load the FEN in chess.js, play each solution move, confirm legal.
const PUZZLES: Puzzle[] = [
  {
    id: 'p01',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solution: ['Qxf7'],   // Qxf7# — mate in 1
    rating: 400, theme: 'Mate in 1', title: "Scholar's Mate"
  },
  {
    id: 'p02',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    solution: ['Re8'],    // Re8# — back rank mate
    rating: 500, theme: 'Mate in 1', title: 'Back Rank Mate'
  },
  {
    id: 'p03',
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    solution: ['e5'],     // Best reply to 1.e4
    rating: 200, theme: 'Opening', title: 'Reply to e4'
  },
  {
    id: 'p04',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    solution: ['Nf3'],    // Best developing move
    rating: 250, theme: 'Opening', title: 'Develop the Knight'
  },
  {
    id: 'p05',
    fen: 'r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
    solution: ['d4'],     // Gain center space
    rating: 300, theme: 'Opening', title: 'Center Control'
  },
  {
    id: 'p06',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: ['Ng5'],    // Threatening Nxf7 fork
    rating: 550, theme: 'Attack', title: 'Fried Liver Setup'
  },
  {
    id: 'p07',
    fen: 'r1b1k2r/ppppqppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 5',
    solution: ['Bg5'],    // Pin the knight to the queen
    rating: 600, theme: 'Pin', title: 'Pin the Knight'
  },
  {
    id: 'p08',
    fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3',
    solution: ['Nf3'],    // Develop and attack e5
    rating: 300, theme: 'Opening', title: 'Two Knights Defense'
  },
  {
    id: 'p09',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: ['Bc4'],    // Italian Game
    rating: 350, theme: 'Opening', title: 'Italian Game'
  },
  {
    id: 'p10',
    fen: 'r2qk2r/ppp2ppp/2npbn2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w kq - 0 7',
    solution: ['Bg5'],    // Pin knight f6 to queen
    rating: 650, theme: 'Pin', title: 'Pin to Win'
  },
  {
    id: 'p11',  // Two-move: capture then recapture advantage
    fen: 'r1bqkbnr/ppp2ppp/2np4/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
    solution: ['Bxf7', 'Kxf7'],  // Sacrifice bishop, king forced to take, loses castling
    rating: 700, theme: 'Sacrifice', title: 'Bishop Sacrifice'
  },
  {
    id: 'p12',
    fen: 'rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
    solution: ['e5'],     // Advance and attack the knight
    rating: 350, theme: 'Opening', title: 'Push the Knight'
  },
];

export type PuzzleStatus = 'idle' | 'solving' | 'correct' | 'incorrect' | 'showing-solution' | 'revealed';

export interface PuzzleState {
  puzzles: Puzzle[];
  currentPuzzle: Puzzle | null;
  puzzleGame: Chess | null;
  puzzleFen: string;
  puzzleStatus: PuzzleStatus;
  playerMoveIndex: number;
  selectedSquare: Square | null;
  legalMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  puzzleRating: number;
  puzzlesSolved: number;
  puzzleStreak: number;
  hintSquare: Square | null;
  playerColor: 'w' | 'b';

  loadPuzzle: (puzzle: Puzzle) => void;
  loadRandomPuzzle: () => void;
  selectSquare: (square: Square) => void;
  attemptMove: (from: Square, to: Square) => void;
  showHint: () => void;
  showSolution: () => void;
  nextPuzzle: () => void;
  retryPuzzle: () => void;
}

export const usePuzzleStore = create<PuzzleState>((set, get) => ({
  puzzles: PUZZLES,
  currentPuzzle: null,
  puzzleGame: null,
  puzzleFen: '',
  puzzleStatus: 'idle',
  playerMoveIndex: 0,
  selectedSquare: null,
  legalMoves: [],
  lastMove: null,
  puzzleRating: 1000,
  puzzlesSolved: 0,
  puzzleStreak: 0,
  hintSquare: null,
  playerColor: 'w',

  loadPuzzle: (puzzle) => {
    const game = new Chess(puzzle.fen);
    set({
      currentPuzzle: puzzle,
      puzzleGame: game,
      puzzleFen: game.fen(),
      puzzleStatus: 'solving',
      playerMoveIndex: 0,
      selectedSquare: null,
      legalMoves: [],
      lastMove: null,
      hintSquare: null,
      playerColor: game.turn(),
    });
  },

  loadRandomPuzzle: () => {
    const { puzzles, currentPuzzle } = get();
    let p = puzzles[Math.floor(Math.random() * puzzles.length)];
    if (puzzles.length > 1) while (p.id === currentPuzzle?.id) p = puzzles[Math.floor(Math.random() * puzzles.length)];
    get().loadPuzzle(p);
  },

  selectSquare: (square) => {
    const { puzzleGame, selectedSquare, puzzleStatus, playerColor } = get();
    if (!puzzleGame || puzzleStatus !== 'solving') return;
    if (puzzleGame.turn() !== playerColor) return;

    const piece = puzzleGame.get(square);

    // If we have a selection, try to move there
    if (selectedSquare) {
      if (selectedSquare === square) {
        set({ selectedSquare: null, legalMoves: [] });
        return;
      }

      // Try the move
      get().attemptMove(selectedSquare, square);
      return;
    }

    // Select a piece of our color
    if (piece && piece.color === playerColor) {
      const moves = puzzleGame.moves({ square, verbose: true });
      set({ selectedSquare: square, legalMoves: moves.map(m => m.to as Square) });
    }
  },

  attemptMove: (from, to) => {
    const { puzzleGame, currentPuzzle, playerMoveIndex, playerColor } = get();
    if (!puzzleGame || !currentPuzzle) return;
    if (puzzleGame.turn() !== playerColor) return;

    const expectedSan = currentPuzzle.solution[playerMoveIndex];
    if (!expectedSan) return;

    // Try the move
    let move;
    try {
      move = puzzleGame.move({ from, to });
    } catch {
      // Invalid move — just deselect
      set({ selectedSquare: null, legalMoves: [] });
      return;
    }

    if (!move) {
      // Not a legal move — try selecting the target square instead
      const piece = puzzleGame.get(to);
      if (piece && piece.color === playerColor) {
        const moves = puzzleGame.moves({ square: to, verbose: true });
        set({ selectedSquare: to, legalMoves: moves.map(m => m.to as Square) });
      } else {
        set({ selectedSquare: null, legalMoves: [] });
      }
      return;
    }

    // Move was legal — check if it matches the expected solution
    if (normSan(move.san) === normSan(expectedSan)) {
      // CORRECT!
      const nextIdx = playerMoveIndex + 1;

      set({
        puzzleFen: puzzleGame.fen(),
        lastMove: { from, to },
        selectedSquare: null,
        legalMoves: [],
        hintSquare: null,
        playerMoveIndex: nextIdx,
      });

      if (nextIdx >= currentPuzzle.solution.length) {
        // Puzzle complete!
        set(s => ({
          puzzleStatus: 'correct',
          puzzlesSolved: s.puzzlesSolved + 1,
          puzzleStreak: s.puzzleStreak + 1,
          puzzleRating: s.puzzleRating + 15,
        }));
      } else {
        // Opponent auto-replies after delay
        const opponentSan = currentPuzzle.solution[nextIdx];
        if (opponentSan) {
          setTimeout(() => {
            const { puzzleGame: g, currentPuzzle: cp, puzzleStatus: st } = get();
            if (!g || !cp || st !== 'solving') return;
            try {
              const opMove = g.move(opponentSan);
              if (opMove) {
                const nextNext = nextIdx + 1;
                set({
                  puzzleFen: g.fen(),
                  lastMove: { from: opMove.from as Square, to: opMove.to as Square },
                  playerMoveIndex: nextNext,
                });
                if (nextNext >= cp.solution.length) {
                  set(s => ({
                    puzzleStatus: 'correct',
                    puzzlesSolved: s.puzzlesSolved + 1,
                    puzzleStreak: s.puzzleStreak + 1,
                    puzzleRating: s.puzzleRating + 15,
                  }));
                }
              }
            } catch { /* ignore */ }
          }, 600);
        }
      }
    } else {
      // WRONG — show the move briefly, then undo with animation
      set({
        puzzleFen: puzzleGame.fen(),
        lastMove: { from, to },
        selectedSquare: null,
        legalMoves: [],
      });

      setTimeout(() => {
        puzzleGame.undo();
        set(s => ({
          puzzleFen: puzzleGame.fen(),
          lastMove: { from: to, to: from },  // reverse animation
          puzzleStatus: 'incorrect',
          puzzleStreak: 0,
          puzzleRating: Math.max(100, s.puzzleRating - 10),
        }));
      }, 400);
    }
  },

  showHint: () => {
    const { puzzleGame, currentPuzzle, playerMoveIndex, puzzleStatus } = get();
    if (!puzzleGame || !currentPuzzle || puzzleStatus !== 'solving') return;

    const san = currentPuzzle.solution[playerMoveIndex];
    if (!san) return;

    try {
      const test = new Chess(puzzleGame.fen());
      const move = test.move(san);
      if (move) {
        set({ hintSquare: move.from as Square });
        setTimeout(() => set({ hintSquare: null }), 3000);
      }
    } catch { /* ignore */ }
  },

  showSolution: () => {
    const { currentPuzzle, puzzleStatus } = get();
    if (!currentPuzzle || (puzzleStatus !== 'solving' && puzzleStatus !== 'incorrect')) return;

    const game = new Chess(currentPuzzle.fen);
    set({
      puzzleGame: game,
      puzzleFen: game.fen(),
      puzzleStatus: 'showing-solution',
      selectedSquare: null,
      legalMoves: [],
      lastMove: null,
      hintSquare: null,
      puzzleStreak: 0,
    });

    const moves = currentPuzzle.solution;
    let i = 0;
    const playNext = () => {
      if (get().puzzleStatus !== 'showing-solution') return;
      if (i >= moves.length) {
        setTimeout(() => {
          if (get().puzzleStatus === 'showing-solution') set({ puzzleStatus: 'revealed' });
        }, 800);
        return;
      }
      const { puzzleGame: g } = get();
      if (!g) return;
      try {
        const m = g.move(moves[i]);
        if (m) {
          set({
            puzzleFen: g.fen(),
            lastMove: { from: m.from as Square, to: m.to as Square },
          });
        }
      } catch { /* skip broken move */ }
      i++;
      setTimeout(playNext, 1200);
    };
    setTimeout(playNext, 600);
  },

  nextPuzzle: () => get().loadRandomPuzzle(),

  retryPuzzle: () => {
    const { currentPuzzle } = get();
    if (currentPuzzle) get().loadPuzzle(currentPuzzle);
  },
}));
