import React, { useState, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import ChessBoard from './ChessBoard';
import { Chess } from 'chess.js';
import { getPieceComponent } from './ChessPieces';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface Lesson {
  id: string; title: string; category: string; icon: string; description: string;
  steps: Array<{ fen: string; text: string }>;
}

const LESSONS: Lesson[] = [
  {
    id: 'p-pawn', title: 'The Pawn', category: 'Pieces', icon: '♟',
    description: 'How the pawn moves, captures, and promotes.',
    steps: [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', text: 'Pawns are the soul of chess! Each side starts with 8 pawns on the second rank. They are the least valuable piece but can become the most powerful.' },
      { fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', text: 'A pawn moves forward ONE square at a time. On its very first move, it has the option to advance TWO squares instead.' },
      { fen: '8/8/8/3p1p2/4P3/8/8/8 w - - 0 1', text: 'Pawns capture DIAGONALLY — one square forward-left or forward-right. They cannot capture straight ahead. Here the white pawn can take either black pawn.' },
      { fen: '8/4P3/8/8/8/8/8/8 w - - 0 1', text: 'When a pawn reaches the last rank (8th for white, 1st for black), it PROMOTES — it becomes a Queen, Rook, Bishop, or Knight of your choice!' },
    ],
  },
  {
    id: 'p-knight', title: 'The Knight', category: 'Pieces', icon: '♞',
    description: 'The only piece that jumps over others.',
    steps: [
      { fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', text: 'The Knight moves in an "L" shape: two squares in one direction, then one square perpendicular. It can reach 8 squares from the center of the board.' },
      { fen: '8/8/2p1p3/1p3p2/3N4/1p3p2/2p1p3/8 w - - 0 1', text: 'The Knight is UNIQUE — it\'s the only piece that can JUMP over other pieces! Blocked paths don\'t matter. Here all marked squares can be captured.' },
      { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', text: 'In the opening, develop your knights toward the center early. Nf3 and Nc3 (or Nf6/Nc6 for black) are classic developing moves.' },
    ],
  },
  {
    id: 'p-bishop', title: 'The Bishop', category: 'Pieces', icon: '♝',
    description: 'Master of the diagonals.',
    steps: [
      { fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', text: 'The Bishop slides diagonally any number of squares. It ALWAYS stays on the same color it started on — a light-squared bishop never touches a dark square.' },
      { fen: '8/8/6b1/8/8/1B6/8/8 w - - 0 1', text: 'Having BOTH bishops (the "bishop pair") is very valuable because together they control all 64 squares. One on light, one on dark.' },
      { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', text: 'Bishops are strongest on open diagonals. The Italian Game (Bc4) aims the bishop at the vulnerable f7 square.' },
    ],
  },
  {
    id: 'p-rook', title: 'The Rook', category: 'Pieces', icon: '♜',
    description: 'Power along ranks and files.',
    steps: [
      { fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', text: 'The Rook moves horizontally or vertically any number of squares. It\'s worth about 5 points — nearly as much as a Bishop and Knight combined.' },
      { fen: '4r3/8/8/8/8/8/8/4R3 w - - 0 1', text: 'Rooks are most powerful on OPEN files (no pawns blocking) and on the 7th rank where they can attack the opponent\'s pawns from behind.' },
      { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', text: 'Rooks participate in CASTLING — the only move where two pieces move at once. The king goes two squares toward a rook, and the rook jumps over.' },
    ],
  },
  {
    id: 'p-queen', title: 'The Queen', category: 'Pieces', icon: '♛',
    description: 'The most powerful piece.',
    steps: [
      { fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', text: 'The Queen combines the power of BOTH the Rook and Bishop. She moves horizontally, vertically, AND diagonally any number of squares.' },
      { fen: '3k4/8/8/8/3Q4/8/8/3K4 w - - 0 1', text: 'Worth about 9 points, the Queen is your most powerful piece. But don\'t bring her out too early — she can become a target for your opponent\'s minor pieces.' },
    ],
  },
  {
    id: 'p-king', title: 'The King', category: 'Pieces', icon: '♚',
    description: 'Protect him at all costs!',
    steps: [
      { fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', text: 'The King moves ONE square in any direction. He\'s the most important piece — if he\'s checkmated, you lose!' },
      { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', text: 'CASTLING tucks the King behind a wall of pawns for safety. Castle early in your games! Kingside (short) castling is the most common.' },
      { fen: '8/8/8/4r3/8/8/3K4/8 w - - 0 1', text: 'When the King is attacked, it\'s CHECK. You MUST escape: move the King, block the attack, or capture the attacker. If none work, it\'s CHECKMATE!' },
    ],
  },
  {
    id: 't-fork', title: 'The Fork', category: 'Tactics', icon: '🍴',
    description: 'Attack two pieces simultaneously.',
    steps: [
      { fen: '4k3/8/8/8/8/5N2/8/r3K2r w - - 0 1', text: 'A FORK attacks two or more pieces at once. The opponent can only save one, so you win material! Knights are excellent forkers due to their unique movement.' },
      { fen: 'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4', text: 'Always scan for fork opportunities. A Knight on e4 or d5 can often fork the King and Queen, or attack a Rook and Bishop simultaneously.' },
    ],
  },
  {
    id: 't-pin', title: 'The Pin', category: 'Tactics', icon: '📌',
    description: 'Immobilize a piece against a valuable target.',
    steps: [
      { fen: '4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1', text: 'A PIN restricts a piece from moving because it would expose a more valuable piece behind it. Here the Bishop pins the Rook to the King — the Rook cannot move!' },
      { fen: 'rn1qkbnr/ppp1pppp/8/3p4/4P1b1/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', text: 'Bishops are natural pinners. Here Black\'s bishop pins the Knight to the Queen. Pins can be "absolute" (to the King) or "relative" (to a valuable piece).' },
    ],
  },
  {
    id: 't-skewer', title: 'The Skewer', category: 'Tactics', icon: '🗡️',
    description: 'A reverse pin — attack through a valuable piece.',
    steps: [
      { fen: '4k3/8/8/4R3/8/8/8/4K3 w - - 0 1', text: 'A SKEWER is like a reverse pin: you attack a valuable piece, and when it moves, you capture the piece behind it. Here the Rook can check the King and then take whatever\'s behind.' },
      { fen: '6k1/8/4b3/8/8/8/4B3/6K1 w - - 0 1', text: 'Bishops and Rooks are common skewering pieces. The key is attacking along a line where two enemy pieces are aligned.' },
    ],
  },
];

// Mini board preview — renders a tiny static board
const MiniBoard: React.FC<{ fen: string }> = ({ fen }) => {
  const board = useMemo(() => {
    try { return new Chess(fen).board(); }
    catch { return new Chess().board(); }
  }, [fen]);

  return (
    <div className="grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden border border-[var(--line)]" style={{ width: 96, height: 96, flexShrink: 0 }}>
      {board.map((row, r) =>
        row.map((sq, c) => {
          const light = (r + c) % 2 === 0;
          return (
            <div key={`${r}${c}`} style={{ backgroundColor: light ? '#f5e6d3' : '#b08968', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {sq && (
                <div style={{ width: '88%', height: '88%' }}>
                  {getPieceComponent(sq.type, sq.color, 'w-full h-full')}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

const LearnScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [step, setStep] = useState(0);
  const categories = [...new Set(LESSONS.map(l => l.category))];

  /* ── Lesson viewer ── */
  if (lesson) {
    const s = lesson.steps[step];
    return (
      <div className="screen flex flex-col">
        <header className="app-header">
          <button className="ui-button" onClick={() => { setLesson(null); setStep(0); }}><ChevronLeft size={16} /></button>
          <h2 className="app-header-title">{lesson.icon} {lesson.title}</h2>
          <span className="text-xs font-mono text-coipo-dark-50">{step + 1}/{lesson.steps.length}</span>
        </header>

        <main className="board-stage">
          <ChessBoard fen={s.fen} showCoordinates interactive={false} />

          <div className="surface w-full max-w-lg p-4 sm:p-5">
            <p className="text-[13px] sm:text-sm leading-relaxed">{s.text}</p>
          </div>

          <div className="control-row">
            <button className="ui-button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}><ChevronLeft size={14} /> Prev</button>
            <div className="flex items-center gap-1.5">
              {lesson.steps.map((_, i) => (
                <button key={i} onClick={() => setStep(i)}
                  className={`rounded-full transition-all ${i === step ? 'w-5 h-2 bg-coipo-orange-400' : 'w-2 h-2 bg-coipo-dark-50/30'}`} />
              ))}
            </div>
            <button className="ui-button-primary"
              onClick={() => step < lesson.steps.length - 1 ? setStep(step + 1) : (setLesson(null), setStep(0))}>
              {step < lesson.steps.length - 1 ? <><ChevronRight size={14} /> Next</> : <><Check size={14} /> Done</>}
            </button>
          </div>
        </main>
      </div>
    );
  }

  /* ── Catalogue ── */
  return (
    <div className="screen flex flex-col">
      <header className="app-header">
        <button className="ui-button" onClick={() => setScreen('menu')}><ChevronLeft size={16} /> Menu</button>
        <h2 className="app-header-title">📚 Learn Chess</h2>
        <div className="w-16" />
      </header>

      <main className="screen-scroll" style={{ padding: 'var(--gutter)' }}>
        <div className="mx-auto max-w-2xl flex flex-col gap-10 pb-8">
          {categories.map(cat => (
            <section key={cat}>
              <h3 className="field-label mb-4">{cat}</h3>
              <div className="flex flex-col gap-4">
                {LESSONS.filter(l => l.category === cat).map(l => (
                  <button
                    key={l.id}
                    onClick={() => setLesson(l)}
                    className="surface flex items-center gap-4 sm:gap-5 p-4 sm:p-5 text-left transition-all hover:border-coipo-orange-500/30 active:scale-[0.99]"
                  >
                    {/* Mini board preview */}
                    <MiniBoard fen={l.steps[0].fen} />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-bold text-piece-white">{l.icon} {l.title}</p>
                      <p className="text-xs text-coipo-dark-50 mt-1.5 leading-relaxed line-clamp-2">{l.description}</p>
                      <p className="text-[11px] text-coipo-orange-400 mt-2 font-bold">{l.steps.length} steps →</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
};

export default LearnScreen;
