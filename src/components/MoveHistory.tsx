import React, { useEffect, useRef } from 'react';
import { Move } from 'chess.js';

interface Props { moves: Move[]; currentIndex: number; onMoveClick?: (i:number)=>void; }

const MoveHistory: React.FC<Props> = ({ moves, currentIndex, onMoveClick }) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block:'nearest', behavior:'smooth' }); }, [currentIndex, moves.length]);

  if (!moves.length) return (
    <div className="flex flex-col items-center justify-center py-12 text-coipo-dark-50">
      <span className="text-4xl opacity-20 mb-4">♟️</span>
      <p className="font-medium text-sm">No moves yet</p>
      <p className="text-xs mt-2 opacity-40">Make your first move!</p>
    </div>
  );

  const pairs: Array<{n:number;w:Move;b?:Move}> = [];
  for (let i = 0; i < moves.length; i += 2) pairs.push({n:i/2+1,w:moves[i],b:moves[i+1]});

  const cls = (idx:number) => {
    const m = moves[idx], a = currentIndex===idx;
    let x = '';
    if (m.captured) x += ' font-bold';
    if (m.san.includes('+')) x += ' text-red-300';
    if (m.san.includes('#')) x += ' text-red-400 font-black';
    return `px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-mono leading-none transition-colors ${x} ${a?'bg-coipo-orange-600/25 text-coipo-orange-300':'text-piece-white/75 hover:bg-coipo-dark-200 hover:text-piece-white'}`;
  };

  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-[10px] font-bold text-coipo-orange-400/50 uppercase tracking-[0.15em] mb-3">Moves</h3>
      {pairs.map((p,i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="w-8 text-right text-[11px] text-coipo-dark-50/40 font-mono tabular-nums shrink-0 select-none">{p.n}.</span>
          <button ref={currentIndex===i*2?ref:undefined} className={`flex-1 min-w-0 ${cls(i*2)}`} onClick={()=>onMoveClick?.(i*2)}>{p.w.san}</button>
          {p.b ? <button ref={currentIndex===i*2+1?ref:undefined} className={`flex-1 min-w-0 ${cls(i*2+1)}`} onClick={()=>onMoveClick?.(i*2+1)}>{p.b.san}</button> : <div className="flex-1" />}
        </div>
      ))}
    </div>
  );
};

export default React.memo(MoveHistory);
