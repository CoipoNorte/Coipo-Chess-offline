import React, { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import ChessBoard from './ChessBoard';
import MoveHistory from './MoveHistory';
import { PIECE_UNICODE } from './ChessPieces';
import {
  Home, Undo2, ArrowUpDown, Volume2, VolumeX,
  RotateCcw, Flag, RefreshCw, ChevronLeft, List,
} from 'lucide-react';

const AI_ICON: Record<string, string> = { beginner: '🐣', easy: '🐥', medium: '🦊', hard: '🐺', expert: '🐉' };

const GameScreen: React.FC = () => {
  const {
    fen, selectedSquare, legalMoves, lastMove, isCheck, gameStatus,
    playerColor, aiDifficulty, isAIThinking, boardFlipped, showCoordinates,
    capturedPieces, history, screenShake, selectSquare, makeMove, undoMove, resign,
    flipBoard, toggleSound, soundEnabled, setScreen, newGame, promotionPending,
    completePromotion, currentMoveIndex, goToMove,
  } = useGameStore();

  const handleDragDrop = React.useCallback((from: import('chess.js').Square, to: import('chess.js').Square) => {
    selectSquare(from);
    const ok = makeMove(from, to);
    if (!ok) selectSquare(to);
  }, [selectSquare, makeMove]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undoMove(); }
      if (e.key === 'f') flipBoard();
      if (e.key === 'Escape') setScreen('menu');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undoMove, flipBoard, setScreen]);

  const isGameOver = gameStatus !== 'playing';
  const topColor = boardFlipped ? playerColor : (playerColor === 'w' ? 'b' : 'w');
  const bottomColor = boardFlipped ? (playerColor === 'w' ? 'b' : 'w') : playerColor;
  const topIsAI = topColor !== playerColor;

  const renderCaptured = (color: 'w' | 'b') => {
    const pieces = capturedPieces[color];
    if (!pieces.length) return null;
    const sorted = [...pieces].sort((a, b) => 'qrbnp'.indexOf(a) - 'qrbnp'.indexOf(b));
    const values: Record<string, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 };
    const own = pieces.reduce((s, p) => s + (values[p] || 0), 0);
    const other = capturedPieces[color === 'w' ? 'b' : 'w'].reduce((s, p) => s + (values[p] || 0), 0);
    const diff = own - other;
    return (
      <div className="flex items-center gap-1.5">
        <div className="flex flex-wrap">{sorted.map((p, i) => <span key={i} className="-mr-px text-sm opacity-60">{PIECE_UNICODE[color === 'w' ? 'b' : 'w'][p]}</span>)}</div>
        {diff > 0 && <span className="text-[11px] font-black text-coipo-orange-400">+{diff}</span>}
      </div>
    );
  };

  const status = (() => {
    switch (gameStatus) {
      case 'checkmate': { const w = history[history.length - 1]?.color === playerColor; return { text: w ? '🏆 Checkmate — You win!' : '💀 Checkmate — AI wins!', tone: w ? 'green' : 'red' }; }
      case 'stalemate': return { text: '🤝 Stalemate', tone: 'yellow' };
      case 'draw': return { text: '🤝 Draw', tone: 'yellow' };
      case 'resigned': return { text: '🏳️ Resigned', tone: 'red' };
      default:
        if (isAIThinking) return { text: '🤔 Thinking…', tone: 'orange' };
        if (isCheck) return { text: '⚠️ Check!', tone: 'red' };
        return null;
    }
  })();

  const tc = (t: string) =>
    t === 'green' ? 'bg-green-900/25 text-green-300 border-green-700/30' :
    t === 'red' ? 'bg-red-900/25 text-red-300 border-red-700/30' :
    t === 'yellow' ? 'bg-yellow-900/25 text-yellow-300 border-yellow-700/30' :
    'bg-coipo-orange-900/25 text-coipo-orange-300 border-coipo-orange-700/30';

  const PlayerBar = ({ color, isAI }: { color: 'w' | 'b'; isAI: boolean }) => (
    <div className="player-card">
      <div className="flex items-center gap-2.5">
        <div className={`player-avatar text-base ${color === 'w' ? 'bg-gradient-to-br from-board-light to-[#d4c4a8] text-coipo-dark-500' : 'bg-gradient-to-br from-coipo-orange-600 to-coipo-orange-800 text-white'}`}>
          {isAI ? (AI_ICON[aiDifficulty] || '🤖') : '👤'}
        </div>
        <div>
          <p className="text-[13px] font-bold leading-tight text-piece-white">{isAI ? 'Coipo AI' : 'You'}</p>
          <p className="mt-0.5 text-[11px] leading-tight text-coipo-dark-50">{isAI ? aiDifficulty.charAt(0).toUpperCase() + aiDifficulty.slice(1) : (color === 'w' ? 'White' : 'Black')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {renderCaptured(color)}
        {isAI && isAIThinking && <div className="flex gap-1">{[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 rounded-full bg-coipo-orange-400 animate-pulse" style={{ animationDelay: `${i * 180}ms` }} />)}</div>}
      </div>
    </div>
  );

  const I = 16; // icon size

  return (
    <div className={`game-layout ${screenShake ? 'animate-shake' : ''}`}>
      <main className="board-stage">
        <PlayerBar color={topColor} isAI={topIsAI} />

        <ChessBoard
          fen={fen} flipped={boardFlipped} showCoordinates={showCoordinates}
          selectedSquare={selectedSquare} legalMoves={legalMoves} lastMove={lastMove}
          isCheck={isCheck} onSquareClick={selectSquare} onDragDrop={handleDragDrop}
          interactive={!isGameOver} promotionPending={promotionPending} onPromotion={completePromotion}
        />

        <PlayerBar color={bottomColor} isAI={!topIsAI} />

        {status && <div className={`status-chip text-[13px] animate-slide-up ${tc(status.tone)}`}>{status.text}</div>}

        {isGameOver && (
          <div className="control-row animate-slide-up">
            <button className="ui-button-primary" onClick={() => newGame()}><RefreshCw size={I} /> New Game</button>
            <button className="ui-button" onClick={() => setScreen('menu')}><Home size={I} /> Menu</button>
          </div>
        )}

        {/* Mobile controls — includes Menu button */}
        <div className="control-row lg:hidden">
          <button className="ui-button" onClick={() => setScreen('menu')} title="Menu"><Home size={I} /></button>
          <button className="ui-button" onClick={undoMove} disabled={isGameOver || isAIThinking || history.length < 2} title="Undo"><Undo2 size={I} /></button>
          <button className="ui-button" onClick={flipBoard} title="Flip"><ArrowUpDown size={I} /></button>
          <button className="ui-button" onClick={toggleSound} title={soundEnabled ? 'Mute' : 'Unmute'}>{soundEnabled ? <Volume2 size={I} /> : <VolumeX size={I} />}</button>
          {!isGameOver && <>
            <button className="ui-button" onClick={() => newGame()} title="New Game"><RotateCcw size={I} /></button>
            <button className="ui-button-danger" onClick={resign} title="Resign"><Flag size={I} /></button>
          </>}
        </div>

        <details className="w-full max-w-[620px] lg:hidden">
          <summary className="flex cursor-pointer items-center justify-center gap-2 py-2 text-xs text-coipo-dark-50 transition-colors hover:text-coipo-orange-400">
            <List size={14} /> Moves ({history.length})
          </summary>
          <div className="surface mt-2 max-h-40 overflow-auto p-4">
            <MoveHistory moves={history} currentIndex={currentMoveIndex} onMoveClick={goToMove} />
          </div>
        </details>
      </main>

      <aside className="game-sidebar">
        <div className="sidebar-section flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-coipo-orange-500 to-coipo-orange-700 text-sm">♞</div>
            <div>
              <h2 className="text-sm font-black leading-tight text-coipo-orange-400">Coipo Chess</h2>
              <p className="mt-0.5 text-[11px] capitalize text-coipo-dark-50">vs AI ({aiDifficulty}) · {playerColor === 'w' ? 'White' : 'Black'}</p>
            </div>
          </div>
          <button className="ui-button" onClick={() => setScreen('menu')}><ChevronLeft size={I} /> Menu</button>
        </div>

        <div className="sidebar-fill"><MoveHistory moves={history} currentIndex={currentMoveIndex} onMoveClick={goToMove} /></div>

        <div className="sidebar-section flex flex-col gap-3 border-b-0">
          <div className="grid grid-cols-[1fr_1fr_auto] gap-3">
            <button className="ui-button" onClick={undoMove} disabled={isGameOver || isAIThinking || history.length < 2}><Undo2 size={I} /> Undo</button>
            <button className="ui-button" onClick={flipBoard}><ArrowUpDown size={I} /> Flip</button>
            <button className="ui-button" onClick={toggleSound}>{soundEnabled ? <Volume2 size={I} /> : <VolumeX size={I} />}</button>
          </div>
          {!isGameOver ? (
            <div className="grid grid-cols-2 gap-3">
              <button className="ui-button" onClick={() => newGame()}><RotateCcw size={I} /> New</button>
              <button className="ui-button-danger" onClick={resign}><Flag size={I} /> Resign</button>
            </div>
          ) : <button className="ui-button-primary" onClick={() => newGame()}><RefreshCw size={I} /> Play Again</button>}
        </div>
      </aside>
    </div>
  );
};

export default GameScreen;
