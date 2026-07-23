import { Chess, Move, PieceSymbol } from 'chess.js';

// Piece values for evaluation
const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000
};

// Piece-square tables for positional evaluation
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 25, 25, 10,  5,  5,
  0,  0,  0, 20, 20,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-20,-20, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50
];

const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20
];

const ROOK_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  5,  5,  0,  0,  0
];

const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
  0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const KING_MIDDLE_TABLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20
];

const KING_END_TABLE = [
  -50,-40,-30,-20,-20,-30,-40,-50,
  -30,-20,-10,  0,  0,-10,-20,-30,
  -30,-10, 20, 30, 30, 20,-10,-30,
  -30,-10, 30, 40, 40, 30,-10,-30,
  -30,-10, 30, 40, 40, 30,-10,-30,
  -30,-10, 20, 30, 30, 20,-10,-30,
  -30,-30,  0,  0,  0,  0,-30,-30,
  -50,-30,-30,-30,-30,-30,-30,-50
];

const PST: Record<PieceSymbol, number[]> = {
  p: PAWN_TABLE,
  n: KNIGHT_TABLE,
  b: BISHOP_TABLE,
  r: ROOK_TABLE,
  q: QUEEN_TABLE,
  k: KING_MIDDLE_TABLE
};

function isEndgame(game: Chess): boolean {
  const board = game.board();
  let queens = 0;
  let minors = 0;
  for (const row of board) {
    for (const sq of row) {
      if (sq) {
        if (sq.type === 'q') queens++;
        if (sq.type === 'n' || sq.type === 'b') minors++;
      }
    }
  }
  return queens === 0 || (queens <= 2 && minors <= 2);
}

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.isDraw() || game.isStalemate()) return 0;

  const endgame = isEndgame(game);
  let score = 0;
  const board = game.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const val = PIECE_VALUES[piece.type];
      const table = piece.type === 'k' && endgame ? KING_END_TABLE : PST[piece.type];

      if (piece.color === 'w') {
        score += val + table[r * 8 + c];
      } else {
        score -= val + table[(7 - r) * 8 + c];
      }
    }
  }

  // Mobility bonus
  const currentMoves = game.moves().length;
  score += (game.turn() === 'w' ? 1 : -1) * currentMoves * 2;

  return score;
}

function orderMoves(_game: Chess, moves: Move[]): Move[] {
  return moves.sort((a, b) => {
    let scoreA = 0, scoreB = 0;

    // Captures first (MVV-LVA)
    if (a.captured) scoreA += PIECE_VALUES[a.captured as PieceSymbol] * 10 - PIECE_VALUES[a.piece as PieceSymbol];
    if (b.captured) scoreB += PIECE_VALUES[b.captured as PieceSymbol] * 10 - PIECE_VALUES[b.piece as PieceSymbol];

    // Promotions
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion as PieceSymbol];
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion as PieceSymbol];

    // Checks
    if (a.san.includes('+')) scoreA += 50;
    if (b.san.includes('+')) scoreB += 50;

    return scoreB - scoreA;
  });
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  nodesSearched: { count: number }
): number {
  nodesSearched.count++;

  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = orderMoves(game, game.moves({ verbose: true }));

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const eval_ = minimax(game, depth - 1, alpha, beta, false, nodesSearched);
      game.undo();
      maxEval = Math.max(maxEval, eval_);
      alpha = Math.max(alpha, eval_);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const eval_ = minimax(game, depth - 1, alpha, beta, true, nodesSearched);
      game.undo();
      minEval = Math.min(minEval, eval_);
      beta = Math.min(beta, eval_);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export type AIDifficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

const DIFFICULTY_CONFIG: Record<AIDifficulty, { depth: number; randomness: number }> = {
  beginner: { depth: 1, randomness: 0.5 },
  easy: { depth: 2, randomness: 0.3 },
  medium: { depth: 3, randomness: 0.1 },
  hard: { depth: 4, randomness: 0.02 },
  expert: { depth: 5, randomness: 0 }
};

export function getAIMove(fen: string, difficulty: AIDifficulty): Move | null {
  const game = new Chess(fen);
  const config = DIFFICULTY_CONFIG[difficulty];
  const moves = game.moves({ verbose: true });

  if (moves.length === 0) return null;

  // Random move chance for lower difficulties
  if (Math.random() < config.randomness) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const isMaximizing = game.turn() === 'w';
  let bestMove: Move | null = null;
  let bestEval = isMaximizing ? -Infinity : Infinity;
  const nodesSearched = { count: 0 };

  const orderedMoves = orderMoves(game, moves);

  for (const move of orderedMoves) {
    game.move(move);
    const eval_ = minimax(game, config.depth - 1, -Infinity, Infinity, !isMaximizing, nodesSearched);
    game.undo();

    if (isMaximizing ? eval_ > bestEval : eval_ < bestEval) {
      bestEval = eval_;
      bestMove = move;
    }
  }

  return bestMove || moves[0];
}

// Puzzle evaluation - find the best move
export function evaluatePosition(fen: string): { score: number; bestMove: Move | null } {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return { score: 0, bestMove: null };

  const isMaximizing = game.turn() === 'w';
  let bestMove: Move | null = null;
  let bestEval = isMaximizing ? -Infinity : Infinity;
  const nodesSearched = { count: 0 };

  for (const move of orderMoves(game, moves)) {
    game.move(move);
    const eval_ = minimax(game, 3, -Infinity, Infinity, !isMaximizing, nodesSearched);
    game.undo();

    if (isMaximizing ? eval_ > bestEval : eval_ < bestEval) {
      bestEval = eval_;
      bestMove = move;
    }
  }

  return { score: bestEval, bestMove };
}
