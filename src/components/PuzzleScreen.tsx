import React, { useEffect } from 'react';
import { usePuzzleStore } from '../store/puzzleStore';
import { useGameStore } from '../store/gameStore';
import ChessBoard from './ChessBoard';
import { ChevronLeft, SkipForward, RefreshCw, ArrowRight, Lightbulb, Eye } from 'lucide-react';

const PuzzleScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const {
    currentPuzzle, puzzleFen, puzzleStatus, selectedSquare, legalMoves,
    lastMove, puzzleRating, puzzlesSolved, puzzleStreak, hintSquare,
    playerColor, loadRandomPuzzle, selectSquare, attemptMove, showHint,
    showSolution, nextPuzzle, retryPuzzle,
  } = usePuzzleStore();

  useEffect(() => { if (!currentPuzzle) loadRandomPuzzle(); }, [currentPuzzle, loadRandomPuzzle]);

  // Highlight hint square via selectedSquare-style glow
  const effectiveLegalMoves = legalMoves;

  const statusLabel = (() => {
    switch (puzzleStatus) {
      case 'solving': return { text: '✨ Find the best move!', color: 'text-coipo-orange-300' };
      case 'correct': return { text: '🎉 Puzzle Complete!', color: 'text-green-400' };
      case 'incorrect': return { text: '❌ Not quite — try again', color: 'text-red-400' };
      case 'showing-solution': return { text: '👁 Showing solution…', color: 'text-coipo-orange-300' };
      case 'revealed': return { text: '📖 Solution shown', color: 'text-coipo-dark-50' };
      default: return null;
    }
  })();

  return (
    <div className="screen flex flex-col">
      <header className="app-header">
        <button className="ui-button" onClick={() => setScreen('menu')}><ChevronLeft size={16} /></button>
        <div className="flex items-center gap-3 sm:gap-5 text-xs">
          <span className="font-black text-green-400">{puzzlesSolved}<span className="ml-1 font-normal text-coipo-dark-50 hidden sm:inline">solved</span></span>
          <span className="font-black text-coipo-orange-400">🔥{puzzleStreak}</span>
          <span className="font-black text-yellow-400">⭐{currentPuzzle?.rating ?? 0}</span>
          <span className="font-mono text-coipo-dark-50"><b className="text-coipo-orange-400">{puzzleRating}</b></span>
        </div>
      </header>

      <main className="board-stage">
        {currentPuzzle && <>
          <div className="text-center">
            <h3 className="text-sm sm:text-base font-black text-piece-white">{currentPuzzle.title}</h3>
            <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-coipo-dark-50">
              <span className={`rounded-full px-2.5 py-1 font-bold ${playerColor === 'w' ? 'bg-board-light/15 text-board-light' : 'bg-coipo-orange-600/15 text-coipo-orange-400'}`}>
                {playerColor === 'w' ? '⬜ White' : '🟧 Black'} to move
              </span>
              <span className="opacity-30">·</span>
              <span>{currentPuzzle.theme}</span>
            </div>
          </div>

          <div className="relative">
            <ChessBoard
              fen={puzzleFen}
              flipped={playerColor === 'b'}
              showCoordinates
              selectedSquare={hintSquare || selectedSquare}
              legalMoves={effectiveLegalMoves}
              lastMove={lastMove}
              isCheck={false}
              onSquareClick={selectSquare}
              onDragDrop={attemptMove}
              interactive={puzzleStatus === 'solving'}
            />
            {/* Hint glow overlay on the source square */}
            {hintSquare && (
              <div className="absolute inset-0 pointer-events-none z-20 rounded-lg" 
                style={{ boxShadow: 'inset 0 0 60px rgba(249,115,22,0.3)' }} />
            )}
          </div>

          {/* Status + actions */}
          <div className="w-full max-w-sm flex flex-col items-center gap-3">
            {statusLabel && (
              <p className={`text-sm font-bold ${statusLabel.color} ${puzzleStatus === 'solving' ? 'animate-pulse-slow' : ''}`}>
                {statusLabel.text}
              </p>
            )}

            {puzzleStatus === 'correct' && (
              <div className="surface p-5 sm:p-6 text-center animate-scale-in w-full">
                <p className="text-3xl mb-2">🎉</p>
                <p className="text-lg font-black text-green-400">Brilliant!</p>
                <p className="mt-1 text-xs text-green-300/70">+15 Rating</p>
                <button className="ui-button-primary mt-4 w-full" onClick={nextPuzzle}><ArrowRight size={16} /> Next Puzzle</button>
              </div>
            )}

            {puzzleStatus === 'incorrect' && (
              <div className="surface p-5 sm:p-6 text-center animate-shake w-full">
                <p className="text-lg font-black text-red-400">Try again!</p>
                <p className="mt-1 text-xs text-red-300/70">The piece was returned to its square</p>
                <div className="mt-4 flex flex-col gap-3">
                  <div className="control-row">
                    <button className="ui-button" onClick={retryPuzzle}><RefreshCw size={16} /> Retry</button>
                    <button className="ui-button" onClick={showSolution}><Eye size={16} /> Solution</button>
                  </div>
                  <button className="ui-button-primary w-full" onClick={nextPuzzle}><ArrowRight size={16} /> Next Puzzle</button>
                </div>
              </div>
            )}

            {puzzleStatus === 'solving' && (
              <div className="control-row">
                <button className="ui-button" onClick={showHint} title="Show hint"><Lightbulb size={16} /> Hint</button>
                <button className="ui-button" onClick={showSolution}><Eye size={16} /> Solution</button>
                <button className="ui-button" onClick={nextPuzzle}><SkipForward size={16} /> Skip</button>
              </div>
            )}

            {puzzleStatus === 'showing-solution' && (
              <div className="surface-soft p-4 text-center w-full animate-pulse-slow">
                <p className="text-sm font-bold text-coipo-orange-300">👁 Watch the solution…</p>
              </div>
            )}

            {puzzleStatus === 'revealed' && (
              <div className="surface p-5 sm:p-6 text-center w-full animate-scale-in">
                <p className="text-base font-black text-piece-white">Solution complete</p>
                <p className="mt-1 text-xs text-coipo-dark-50">Study the moves, then try a new puzzle</p>
                <div className="mt-4 flex flex-col gap-3">
                  <div className="control-row">
                    <button className="ui-button" onClick={retryPuzzle}><RefreshCw size={16} /> Retry</button>
                    <button className="ui-button-primary" onClick={nextPuzzle}><ArrowRight size={16} /> Next Puzzle</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>}
      </main>
    </div>
  );
};

export default PuzzleScreen;
