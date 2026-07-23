import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { getPieceComponent } from './ChessPieces';

interface ChessBoardProps {
  fen: string;
  flipped?: boolean;
  showCoordinates?: boolean;
  selectedSquare?: Square | null;
  legalMoves?: Square[];
  lastMove?: { from: Square; to: Square } | null;
  isCheck?: boolean;
  onSquareClick?: (square: Square) => void;
  onDragDrop?: (from: Square, to: Square) => void;
  interactive?: boolean;
  promotionPending?: { from: Square; to: Square } | null;
  onPromotion?: (piece: string) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

// Convert square name to row/col indices in the visual grid
function squareToVisual(sq: Square, files: string[], ranks: string[]): { row: number; col: number } {
  const file = sq[0];
  const rank = sq[1];
  return { col: files.indexOf(file), row: ranks.indexOf(rank) };
}

interface MoveAnim {
  piece: { type: string; color: 'w' | 'b' };
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  id: number;
}

const ANIM_DURATION = 200; // ms

const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  flipped = false,
  showCoordinates = true,
  selectedSquare = null,
  legalMoves = [],
  lastMove = null,
  isCheck = false,
  onSquareClick,
  onDragDrop,
  interactive = true,
  promotionPending = null,
  onPromotion,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const prevFenRef = useRef(fen);
  const prevLastMoveRef = useRef(lastMove);

  const [dragState, setDragState] = useState<{
    square: Square;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    isDragging: boolean;
  } | null>(null);

  // Animation state
  const [moveAnim, setMoveAnim] = useState<MoveAnim | null>(null);
  const [animPhase, setAnimPhase] = useState<'idle' | 'sliding' | 'landed'>('idle');
  const animIdRef = useRef(0);

  const game = useMemo(() => {
    try { return new Chess(fen); } catch { return new Chess(); }
  }, [fen]);

  const board = useMemo(() => game.board(), [game]);
  const files = flipped ? [...FILES].reverse() : FILES;
  const ranks = flipped ? [...RANKS].reverse() : RANKS;

  // Trigger slide animation when lastMove changes
  useEffect(() => {
    const prevLM = prevLastMoveRef.current;
    prevLastMoveRef.current = lastMove;
    const prevFen = prevFenRef.current;
    prevFenRef.current = fen;

    if (!lastMove) { setMoveAnim(null); setAnimPhase('idle'); return; }
    // Only animate if lastMove actually changed
    if (prevLM && prevLM.from === lastMove.from && prevLM.to === lastMove.to && prevFen === fen) return;

    // Find the piece that moved — look at the DESTINATION in the new FEN
    const movedPiece = game.get(lastMove.to);
    if (!movedPiece) { setAnimPhase('idle'); return; }

    const from = squareToVisual(lastMove.from, files, ranks);
    const to = squareToVisual(lastMove.to, files, ranks);

    const id = ++animIdRef.current;
    setMoveAnim({
      piece: { type: movedPiece.type, color: movedPiece.color },
      fromCol: from.col, fromRow: from.row,
      toCol: to.col, toRow: to.row,
      id,
    });
    setAnimPhase('sliding');

    // After transition ends, show piece normally
    const timer = setTimeout(() => {
      if (animIdRef.current === id) {
        setAnimPhase('landed');
        // Brief "land" effect then idle
        setTimeout(() => {
          if (animIdRef.current === id) {
            setMoveAnim(null);
            setAnimPhase('idle');
          }
        }, 120);
      }
    }, ANIM_DURATION);

    return () => clearTimeout(timer);
  }, [lastMove, fen, files, ranks, game]);

  const getSquareFromCoords = useCallback((clientX: number, clientY: number): Square | null => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const sqSize = rect.width / 8;
    const col = Math.floor(x / sqSize);
    const row = Math.floor(y / sqSize);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return `${files[col]}${ranks[row]}` as Square;
  }, [files, ranks]);

  const handlePointerDown = useCallback((e: React.PointerEvent, square: Square) => {
    if (!interactive) return;
    e.preventDefault();
    const piece = game.get(square);
    if (piece) {
      setDragState({
        square, startX: e.clientX, startY: e.clientY,
        currentX: e.clientX, currentY: e.clientY, isDragging: false,
      });
    }
    onSquareClick?.(square);
  }, [interactive, game, onSquareClick]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState) return;
    e.preventDefault();
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const isDragging = dragState.isDragging || Math.abs(dx) > 4 || Math.abs(dy) > 4;
    setDragState(prev => prev ? { ...prev, currentX: e.clientX, currentY: e.clientY, isDragging } : null);
  }, [dragState]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragState) return;
    if (dragState.isDragging) {
      const sq = getSquareFromCoords(e.clientX, e.clientY);
      if (sq && sq !== dragState.square) {
        if (onDragDrop) onDragDrop(dragState.square, sq);
        else { onSquareClick?.(dragState.square); requestAnimationFrame(() => onSquareClick?.(sq)); }
      }
    }
    setDragState(null);
  }, [dragState, getSquareFromCoords, onSquareClick, onDragDrop]);

  const isLightSquare = (file: string, rank: string) => (FILES.indexOf(file) + RANKS.indexOf(rank)) % 2 === 0;

  const kingInCheckSquare = useMemo(() => {
    if (!isCheck) return null;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === 'k' && p.color === game.turn()) return `${FILES[c]}${RANKS[r]}` as Square;
    }
    return null;
  }, [isCheck, board, game]);

  const promotionColor = useMemo(() => {
    if (!promotionPending) return 'w' as const;
    const p = game.get(promotionPending.from);
    return (p?.color || 'w') as 'w' | 'b';
  }, [promotionPending, game]);

  // Is this square's piece currently being animated (hide it from static render)?
  const isAnimatingTo = moveAnim && animPhase === 'sliding' ? `${files[moveAnim.toCol]}${ranks[moveAnim.toRow]}` : null;

  return (
    <div className="relative board-container mx-auto select-none">
      <div
        ref={boardRef}
        className="grid grid-cols-8 grid-rows-8 w-full h-full rounded-lg overflow-hidden shadow-2xl border-2 border-coipo-dark-100/50"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragState(null)}
        style={{ touchAction: 'none' }}
      >
        {ranks.map((rank, rowIdx) =>
          files.map((file, colIdx) => {
            const square = `${file}${rank}` as Square;
            const r = RANKS.indexOf(rank);
            const c = FILES.indexOf(file);
            const piece = board[r]?.[c];
            const isLight = isLightSquare(file, rank);
            const isSelected = selectedSquare === square;
            const isLegalMove = legalMoves.includes(square);
            const isLastFrom = lastMove?.from === square;
            const isLastTo = lastMove?.to === square;
            const isKingCheck = kingInCheckSquare === square;
            const hasPiece = !!piece;
            const isBeingDragged = dragState?.isDragging && dragState.square === square;

            // Hide the destination piece while the slide animation is running
            const hideForAnim = isAnimatingTo === square;
            // Show land effect
            const showLand = moveAnim && animPhase === 'landed' && `${files[moveAnim.toCol]}${ranks[moveAnim.toRow]}` === square;

            let bg = isLight ? '#f5e6d3' : '#b08968';
            if (isLastFrom || isLastTo) bg = isLight ? '#ffe4b5' : '#cc9544';
            if (isSelected) bg = isLight ? '#fcd9a8' : '#d4882e';
            if (isKingCheck) bg = isLight ? '#ff9999' : '#cc4444';

            return (
              <div
                key={square}
                className={`chess-square relative ${isKingCheck ? 'animate-check-pulse' : ''}`}
                style={{ backgroundColor: bg }}
                onPointerDown={(e) => handlePointerDown(e, square)}
                data-square={square}
              >
                {showCoordinates && colIdx === 0 && (
                  <span className="absolute top-[2px] left-[3px] text-[0.5rem] font-bold leading-none pointer-events-none select-none"
                    style={{ color: isLight ? '#b08968' : '#f5e6d3', opacity: 0.8 }}>{rank}</span>
                )}
                {showCoordinates && rowIdx === 7 && (
                  <span className="absolute bottom-[1px] right-[3px] text-[0.5rem] font-bold leading-none pointer-events-none select-none"
                    style={{ color: isLight ? '#b08968' : '#f5e6d3', opacity: 0.8 }}>{file}</span>
                )}

                {isLegalMove && !hasPiece && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[28%] h-[28%] rounded-full bg-black/20" />
                  </div>
                )}
                {isLegalMove && hasPiece && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[88%] h-[88%] rounded-full border-[3px] border-black/20" />
                  </div>
                )}

                {/* Static piece — hidden when animating to this square or being dragged */}
                {piece && !isBeingDragged && !hideForAnim && (
                  <div className={`chess-piece ${showLand ? 'animate-piece-drop' : ''}`}
                    style={{ width: '86%', height: '86%' }}>
                    {getPieceComponent(piece.type, piece.color, 'w-full h-full drop-shadow-md')}
                  </div>
                )}

                {/* Ghost while dragging */}
                {isBeingDragged && piece && (
                  <div className="chess-piece opacity-30" style={{ width: '86%', height: '86%' }}>
                    {getPieceComponent(piece.type, piece.color, 'w-full h-full')}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ═══ SLIDING PIECE OVERLAY ═══ */}
      {moveAnim && animPhase === 'sliding' && boardRef.current && (() => {
        const rect = boardRef.current!.getBoundingClientRect();
        const sq = rect.width / 8;
        const fromX = moveAnim.fromCol * sq;
        const fromY = moveAnim.fromRow * sq;
        const toX = moveAnim.toCol * sq;
        const toY = moveAnim.toRow * sq;
        const pad = sq * 0.07; // 7% padding like static pieces

        return (
          <div
            className="absolute pointer-events-none z-30 drop-shadow-lg"
            style={{
              left: fromX + pad,
              top: fromY + pad,
              width: sq - pad * 2,
              height: sq - pad * 2,
              transform: `translate(${toX - fromX}px, ${toY - fromY}px)`,
              transition: `transform ${ANIM_DURATION}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            {getPieceComponent(moveAnim.piece.type, moveAnim.piece.color as 'w' | 'b', 'w-full h-full')}
          </div>
        );
      })()}

      {/* ═══ DRAG OVERLAY ═══ */}
      {dragState?.isDragging && boardRef.current && (() => {
        const piece = game.get(dragState.square);
        if (!piece) return null;
        const rect = boardRef.current!.getBoundingClientRect();
        const sqSize = rect.width / 8;
        return (
          <div className="fixed pointer-events-none z-50 drop-shadow-xl"
            style={{
              left: dragState.currentX - sqSize * 0.5,
              top: dragState.currentY - sqSize * 0.7,
              width: sqSize * 1.1, height: sqSize * 1.1,
            }}>
            {getPieceComponent(piece.type, piece.color, 'w-full h-full')}
          </div>
        );
      })()}

      {/* ═══ PROMOTION ═══ */}
      {promotionPending && (
        <div className="absolute inset-0 bg-black/60 z-40 flex items-center justify-center rounded-lg backdrop-blur-sm">
          <div className="surface p-5 animate-scale-in">
            <p className="text-center text-sm mb-4 text-coipo-orange-300 font-bold tracking-wide uppercase">Promote Pawn</p>
            <div className="flex gap-3">
              {['q', 'r', 'b', 'n'].map(p => (
                <button key={p}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] hover:bg-coipo-orange-600 transition-all hover:scale-110 active:scale-95 shadow-lg"
                  onClick={() => onPromotion?.(p)}>
                  {getPieceComponent(p, promotionColor, 'w-full h-full p-1')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(ChessBoard);
