import { create } from 'zustand';
import { Chess, Move, Square } from 'chess.js';
import { type AIDifficulty, getAIMove } from '../engine/chessAI';
import { saveScore, getScores } from './db';
export type { AIDifficulty };

export type GameMode = 'menu' | 'vs-computer' | 'puzzle' | 'learn' | 'editor-board' | 'editor-pieces' | 'analysis';
export type GameStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw' | 'resigned' | 'timeout';
export type PlayerColor = 'w' | 'b';

export interface GameState {
  // Navigation
  currentScreen: GameMode;
  setScreen: (screen: GameMode) => void;

  // Game state
  game: Chess;
  fen: string;
  history: Move[];
  currentMoveIndex: number;
  selectedSquare: Square | null;
  legalMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  isCheck: boolean;
  gameStatus: GameStatus;
  playerColor: PlayerColor;
  aiDifficulty: AIDifficulty;
  isAIThinking: boolean;
  boardFlipped: boolean;
  showCoordinates: boolean;
  moveAnimation: { from: Square; to: Square; piece: string } | null;
  capturedPieces: { w: string[]; b: string[] };
  timeWhite: number;
  timeBlack: number;
  timerEnabled: boolean;
  timerMinutes: number;
  gameStarted: boolean;
  promotionPending: { from: Square; to: Square } | null;
  
  // Particles/effects
  particles: Array<{ id: number; x: number; y: number; color: string }>;
  screenShake: boolean;

  // Scores
  scores: Array<{ date: string; result: string; difficulty: string; moves: number }>;

  // Sound enabled
  soundEnabled: boolean;

  // Piece set & board theme
  pieceSet: string;
  boardTheme: string;
  availablePieceSets: string[];
  availableBoardThemes: string[];

  // Actions
  newGame: (color?: PlayerColor, difficulty?: AIDifficulty, timeMinutes?: number) => void;
  selectSquare: (square: Square) => void;
  makeMove: (from: Square, to: Square, promotion?: string) => boolean;
  makeAIMove: () => void;
  undoMove: () => void;
  resign: () => void;
  flipBoard: () => void;
  toggleCoordinates: () => void;
  toggleSound: () => void;
  goToMove: (index: number) => void;
  setDifficulty: (d: AIDifficulty) => void;
  setPlayerColor: (c: PlayerColor) => void;
  setTimerMinutes: (m: number) => void;
  setTimerEnabled: (e: boolean) => void;
  addParticles: (x: number, y: number, count: number, color: string) => void;
  clearParticles: () => void;
  triggerShake: () => void;
  setPieceSet: (s: string) => void;
  setBoardTheme: (t: string) => void;
  setPromotionPending: (p: { from: Square; to: Square } | null) => void;
  completePromotion: (piece: string) => void;
  addScore: (result: string) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentScreen: 'menu',
  game: new Chess(),
  fen: new Chess().fen(),
  history: [],
  currentMoveIndex: -1,
  selectedSquare: null,
  legalMoves: [],
  lastMove: null,
  isCheck: false,
  gameStatus: 'playing',
  playerColor: 'w',
  aiDifficulty: 'medium',
  isAIThinking: false,
  boardFlipped: false,
  showCoordinates: true,
  moveAnimation: null,
  capturedPieces: { w: [], b: [] },
  timeWhite: 600,
  timeBlack: 600,
  timerEnabled: true,
  timerMinutes: 10,
  gameStarted: false,
  promotionPending: null,
  particles: [],
  screenShake: false,
  scores: [],
  soundEnabled: true,
  pieceSet: 'default',
  boardTheme: 'default',
  availablePieceSets: ['default'],
  availableBoardThemes: ['default'],

  setScreen: (screen) => set({ currentScreen: screen }),

  newGame: (color, difficulty, timeMinutes) => {
    const g = new Chess();
    const pc = color || get().playerColor;
    const diff = difficulty || get().aiDifficulty;
    const tm = timeMinutes ?? get().timerMinutes;
    set({
      game: g,
      fen: g.fen(),
      history: [],
      currentMoveIndex: -1,
      selectedSquare: null,
      legalMoves: [],
      lastMove: null,
      isCheck: false,
      gameStatus: 'playing',
      playerColor: pc,
      aiDifficulty: diff,
      isAIThinking: false,
      boardFlipped: pc === 'b',
      capturedPieces: { w: [], b: [] },
      timeWhite: tm * 60,
      timeBlack: tm * 60,
      timerMinutes: tm,
      gameStarted: true,
      promotionPending: null,
      currentScreen: 'vs-computer',
    });

    // If player is black, AI moves first
    if (pc === 'b') {
      setTimeout(() => get().makeAIMove(), 500);
    }
  },

  selectSquare: (square) => {
    const { game, selectedSquare, playerColor, isAIThinking, gameStatus } = get();
    if (gameStatus !== 'playing' || isAIThinking) return;
    if (game.turn() !== playerColor) return;

    const piece = game.get(square);

    // If a square is already selected, try to move
    if (selectedSquare) {
      if (selectedSquare === square) {
        set({ selectedSquare: null, legalMoves: [] });
        return;
      }

      // Check if this is a promotion move
      const movingPiece = game.get(selectedSquare);
      if (movingPiece && movingPiece.type === 'p') {
        const targetRank = square[1];
        if ((movingPiece.color === 'w' && targetRank === '8') || (movingPiece.color === 'b' && targetRank === '1')) {
          // Check if this move is legal
          const legalMoves = game.moves({ square: selectedSquare, verbose: true });
          const isLegal = legalMoves.some(m => m.to === square);
          if (isLegal) {
            set({ promotionPending: { from: selectedSquare, to: square } });
            return;
          }
        }
      }

      const moved = get().makeMove(selectedSquare, square);
      if (!moved && piece && piece.color === playerColor) {
        // Select new piece
        const moves = game.moves({ square, verbose: true });
        set({
          selectedSquare: square,
          legalMoves: moves.map(m => m.to as Square)
        });
      }
      return;
    }

    // Select a piece
    if (piece && piece.color === playerColor) {
      const moves = game.moves({ square, verbose: true });
      set({
        selectedSquare: square,
        legalMoves: moves.map(m => m.to as Square)
      });
    }
  },

  makeMove: (from, to, promotion) => {
    const { game, capturedPieces } = get();
    try {
      const move = game.move({ from, to, promotion: promotion as any || undefined });
      if (!move) return false;

      const newCaptured = { ...capturedPieces };
      if (move.captured) {
        newCaptured[move.color === 'w' ? 'w' : 'b'] = [
          ...newCaptured[move.color === 'w' ? 'w' : 'b'],
          move.captured
        ];
      }

      let status: GameStatus = 'playing';
      if (game.isCheckmate()) status = 'checkmate';
      else if (game.isStalemate()) status = 'stalemate';
      else if (game.isDraw()) status = 'draw';

      set({
        fen: game.fen(),
        history: game.history({ verbose: true }),
        currentMoveIndex: game.history().length - 1,
        selectedSquare: null,
        legalMoves: [],
        lastMove: { from, to },
        isCheck: game.isCheck(),
        gameStatus: status,
        capturedPieces: newCaptured,
        promotionPending: null,
      });

      // Trigger effects
      if (move.captured) {
        get().triggerShake();
      }

      // Play sound effect
      if (get().soundEnabled) {
        playMoveSound(move.captured ? 'capture' : 'move');
      }

      // If game is over, add score
      if (status !== 'playing') {
        const { playerColor } = get();
        let result = 'Draw';
        if (status === 'checkmate') {
          result = game.turn() !== playerColor ? 'Win' : 'Loss';
        }
        get().addScore(result);
      }

      // AI response
      if (status === 'playing') {
        const { playerColor } = get();
        if (game.turn() !== playerColor) {
          setTimeout(() => get().makeAIMove(), 300 + Math.random() * 400);
        }
      }

      return true;
    } catch {
      return false;
    }
  },

  makeAIMove: () => {
    const { game, gameStatus, playerColor } = get();
    if (gameStatus !== 'playing') return;
    if (game.turn() === playerColor) return;

    set({ isAIThinking: true });

    setTimeout(() => {
      const { game: g, aiDifficulty, capturedPieces } = get();
      const move = getAIMove(g.fen(), aiDifficulty);
      if (move) {
        try {
          const result = g.move(move);
          if (result) {
            const newCaptured = { ...capturedPieces };
            if (result.captured) {
              newCaptured[result.color === 'w' ? 'w' : 'b'] = [
                ...newCaptured[result.color === 'w' ? 'w' : 'b'],
                result.captured
              ];
            }

            let status: GameStatus = 'playing';
            if (g.isCheckmate()) status = 'checkmate';
            else if (g.isStalemate()) status = 'stalemate';
            else if (g.isDraw()) status = 'draw';

            set({
              fen: g.fen(),
              history: g.history({ verbose: true }),
              currentMoveIndex: g.history().length - 1,
              lastMove: { from: move.from as Square, to: move.to as Square },
              isCheck: g.isCheck(),
              gameStatus: status,
              isAIThinking: false,
              capturedPieces: newCaptured,
            });

            if (result.captured) {
              get().triggerShake();
            }

            if (get().soundEnabled) {
              playMoveSound(result.captured ? 'capture' : 'move');
            }

            if (status !== 'playing') {
              const pc = get().playerColor;
              let res = 'Draw';
              if (status === 'checkmate') {
                res = g.turn() !== pc ? 'Win' : 'Loss';
              }
              get().addScore(res);
            }
          }
        } catch {
          set({ isAIThinking: false });
        }
      } else {
        set({ isAIThinking: false });
      }
    }, 100);
  },

  undoMove: () => {
    const { game, gameStatus } = get();
    if (gameStatus !== 'playing') return;
    // Undo both player and AI move
    game.undo();
    game.undo();
    set({
      fen: game.fen(),
      history: game.history({ verbose: true }),
      currentMoveIndex: game.history().length - 1,
      selectedSquare: null,
      legalMoves: [],
      lastMove: null,
      isCheck: game.isCheck(),
    });
  },

  resign: () => {
    set({ gameStatus: 'resigned' });
    get().addScore('Loss');
  },

  flipBoard: () => set(s => ({ boardFlipped: !s.boardFlipped })),
  toggleCoordinates: () => set(s => ({ showCoordinates: !s.showCoordinates })),
  toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),

  goToMove: (index) => {
    set({ currentMoveIndex: index });
  },

  setDifficulty: (d) => set({ aiDifficulty: d }),
  setPlayerColor: (c) => set({ playerColor: c }),
  setTimerMinutes: (m) => set({ timerMinutes: m }),
  setTimerEnabled: (e) => set({ timerEnabled: e }),

  addParticles: (x, y, count, color) => {
    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
      color,
    }));
    set(s => ({ particles: [...s.particles, ...newParticles] }));
    setTimeout(() => get().clearParticles(), 700);
  },

  clearParticles: () => set({ particles: [] }),

  triggerShake: () => {
    set({ screenShake: true });
    setTimeout(() => set({ screenShake: false }), 500);
  },

  setPieceSet: (s) => set({ pieceSet: s }),
  setBoardTheme: (t) => set({ boardTheme: t }),

  setPromotionPending: (p) => set({ promotionPending: p }),

  completePromotion: (piece) => {
    const { promotionPending } = get();
    if (promotionPending) {
      get().makeMove(promotionPending.from, promotionPending.to, piece);
    }
  },

  addScore: (result) => {
    const { aiDifficulty, history } = get();
    const score = {
      date: new Date().toLocaleDateString(),
      result,
      difficulty: aiDifficulty,
      moves: history.length,
    };
    set(s => ({ scores: [score, ...s.scores].slice(0, 50) }));
    // Persist to IndexedDB
    saveScore(score).catch(() => {});
  },
}));

// Load scores from IndexedDB on startup
getScores().then(scores => {
  if (scores.length > 0) {
    useGameStore.setState({
      scores: scores.map(s => ({
        date: s.date,
        result: s.result,
        difficulty: s.difficulty,
        moves: s.moves,
      })),
    });
  }
}).catch(() => {});

// Simple audio using Web Audio API
function playMoveSound(type: 'move' | 'capture') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'capture') {
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    }
  } catch {
    // Audio not available
  }
}
