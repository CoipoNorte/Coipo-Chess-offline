import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { ChevronLeft, Download, Pencil, Eraser, PaintBucket, Trash2, FlipHorizontal } from 'lucide-react';

const GS = 16;
const TYPES = ['king','queen','rook','bishop','knight','pawn'] as const;
const ICO: Record<string,string> = {king:'♚',queen:'♛',rook:'♜',bishop:'♝',knight:'♞',pawn:'♟'};
const PAL = ['transparent','#f5e6d3','#e8d5bf','#d4c4a8','#b08968','#f97316','#ea580c','#fb923c','#c2410c','#ffffff','#e5e5e5','#a3a3a3','#737373','#404040','#1a1a1a','#000000','#dc2626','#16a34a','#2563eb','#7c3aed','#ca8a04','#fbbf24','#92400e'];
type PC = 'white'|'black';

const PixelPieceEditor: React.FC = () => {
  const { setScreen } = useGameStore();
  const prevRef = useRef<HTMLCanvasElement>(null);
  const [piece,setPiece] = useState<typeof TYPES[number]>('king');
  const [pCol,setPCol] = useState<PC>('white');
  const [col,setCol] = useState('#f5e6d3');
  const [tool,setTool] = useState<'draw'|'erase'|'fill'>('draw');
  const [drw,setDrw] = useState(false);
  const [sn,setSn] = useState('MyPieces');

  const [all,setAll] = useState<Record<string,Record<string,string[][]>>>(()=>{const o:any={};for(const t of TYPES)o[t]={white:Array.from({length:GS},()=>Array(GS).fill('transparent')),black:Array.from({length:GS},()=>Array(GS).fill('transparent'))};return o;});

  const px = all[piece][pCol];
  const sP = useCallback((fn:string[][]|((p:string[][])=>string[][]))=>setAll(prev=>{const r=typeof fn==='function'?fn(prev[piece][pCol]):fn;return{...prev,[piece]:{...prev[piece],[pCol]:r}};}),[piece,pCol]);
  const paint = useCallback((r:number,c:number,cl:string)=>sP(p=>{const n=p.map(x=>[...x]);n[r][c]=cl;return n;}),[sP]);
  const flood = useCallback((r:number,c:number,t:string,cl:string)=>{if(t===cl)return;sP(p=>{const n=p.map(x=>[...x]);const s:([number,number])[]=[[r,c]];while(s.length){const[rr,cc]=s.pop()!;if(rr<0||rr>=GS||cc<0||cc>=GS||n[rr][cc]!==t)continue;n[rr][cc]=cl;s.push([rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]);}return n;});},[sP]);
  const act = useCallback((r:number,c:number)=>{if(tool==='draw')paint(r,c,col);else if(tool==='erase')paint(r,c,'transparent');else flood(r,c,px[r][c],col);},[tool,col,px,paint,flood]);

  useEffect(()=>{const cv=prevRef.current;if(!cv)return;const ctx=cv.getContext('2d')!;const S=128;cv.width=S;cv.height=S;const ps=S/GS;for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){ctx.fillStyle=(r+c)%2===0?'#2a2520':'#221e1a';ctx.fillRect(c*ps,r*ps,ps,ps);}for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){if(px[r][c]!=='transparent'){ctx.fillStyle=px[r][c];ctx.fillRect(c*ps,r*ps,ps+.5,ps+.5);}}},[px]);

  const expOne = ()=>{const cv=document.createElement('canvas');cv.width=GS;cv.height=GS;const ctx=cv.getContext('2d')!;for(let r=0;r<GS;r++)for(let c=0;c<GS;c++){if(px[r][c]!=='transparent'){ctx.fillStyle=px[r][c];ctx.fillRect(c,r,1,1);}}const a=document.createElement('a');a.download=`${sn}_${pCol}_${piece}.png`;a.href=cv.toDataURL();a.click();};
  const clear = ()=>sP(Array.from({length:GS},()=>Array(GS).fill('transparent')));
  const mirror = ()=>sP(prev=>prev.map(row=>[...row].reverse()));
  const cs = Math.min(20, (Math.min(window.innerWidth - 40, 360)) / GS);

  return (
    <div className="screen flex flex-col">
      <header className="app-header">
        <button className="ui-button" onClick={()=>setScreen('menu')}><ChevronLeft size={16} /> Menu</button>
        <h2 className="app-header-title">✏️ Piece Editor</h2>
        <button className="ui-button-primary" onClick={expOne}><Download size={16} /> Export</button>
      </header>

      <main className="editor-layout">
        <div className="editor-side">
          <div className="field-group">
            <span className="field-label">Set Name</span>
            <input type="text" value={sn} onChange={e=>setSn(e.target.value)} className="w-full px-3 py-2.5 rounded-xl text-sm bg-[var(--surface-2)] border border-[var(--line)] text-piece-white outline-none focus:border-coipo-orange-500" />
          </div>
          <div className="field-group">
            <span className="field-label">Color</span>
            <div className="grid grid-cols-2 gap-2">
              {(['white','black'] as PC[]).map(c=><button key={c} className={`ui-button capitalize ${pCol===c?(c==='white'?'!bg-[#f5e6d3] !text-black':'!bg-coipo-orange-600 !text-white'):''}`} onClick={()=>setPCol(c)}>{c}</button>)}
            </div>
          </div>
          <div className="field-group">
            <span className="field-label">Piece</span>
            <div className="grid grid-cols-3 gap-2">
              {TYPES.map(t=><button key={t} className={`ui-button text-xs capitalize ${piece===t?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setPiece(t)}>{ICO[t]}</button>)}
            </div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="field-label">Preview</span>
            <canvas ref={prevRef} className="surface" style={{imageRendering:'pixelated',width:100,height:100}} />
          </div>
        </div>

        <div className="editor-main">
          <div className="tool-row">
            <button className={`ui-button ${tool==='draw'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('draw')}><Pencil size={14} /></button>
            <button className={`ui-button ${tool==='erase'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('erase')}><Eraser size={14} /></button>
            <button className={`ui-button ${tool==='fill'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('fill')}><PaintBucket size={14} /></button>
            <button className="ui-button" onClick={mirror}><FlipHorizontal size={14} /></button>
            <button className="ui-button" onClick={clear}><Trash2 size={14} /></button>
          </div>

          <div className="overflow-auto rounded-2xl border border-[var(--line)]" style={{touchAction:'none'}}>
            <div className="pixel-grid" style={{gridTemplateColumns:`repeat(${GS},${cs}px)`,gridTemplateRows:`repeat(${GS},${cs}px)`}} onPointerLeave={()=>setDrw(false)}>
              {px.map((row,r)=>row.map((cl,c)=><div key={`${r}-${c}`} className="pixel-cell" style={{backgroundColor:cl==='transparent'?((r+c)%2===0?'#2a2520':'#221e1a'):cl,width:cs,height:cs}} onPointerDown={e=>{e.preventDefault();setDrw(true);act(r,c);}} onPointerEnter={()=>{if(drw&&tool!=='fill')act(r,c);}} onPointerUp={()=>setDrw(false)} />))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 justify-center max-w-[400px]">
            {PAL.map((cl,i)=><button key={i} className="w-7 h-7 rounded-lg transition-all" style={{backgroundColor:cl==='transparent'?'#1a1a1a':cl, outline:col===cl?'2px solid white':'2px solid transparent', outlineOffset:'2px'}} onClick={()=>setCol(cl)}>{cl==='transparent'?<span className="text-[10px]">🚫</span>:null}</button>)}
            <input type="color" value={col==='transparent'?'#000':col} onChange={e=>setCol(e.target.value)} className="w-7 h-7 rounded-lg cursor-pointer" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default PixelPieceEditor;
