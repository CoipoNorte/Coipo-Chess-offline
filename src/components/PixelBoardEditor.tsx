import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { ChevronLeft, Download, Pencil, Eraser, PaintBucket, Trash2 } from 'lucide-react';

const GS = 16; // 16x16 is more usable on mobile
const DL = '#f5e6d3', DD = '#b08968';
const PAL = ['#f5e6d3','#e8d5bf','#d4c4a8','#c9b896','#b08968','#a07858','#7c5e3c','#5a4020','#f97316','#ea580c','#fb923c','#fdba74','#ffffff','#e5e5e5','#a3a3a3','#737373','#404040','#1a1a1a','#000000','#dc2626','#16a34a','#2563eb','#7c3aed','#db2777','#ca8a04'];

const PixelBoardEditor: React.FC = () => {
  const { setScreen } = useGameStore();
  const prevRef = useRef<HTMLCanvasElement>(null);
  const [lPx, setLPx] = useState(() => Array.from({length:GS},()=>Array(GS).fill(DL)));
  const [dPx, setDPx] = useState(() => Array.from({length:GS},()=>Array(GS).fill(DD)));
  const [col, setCol] = useState(DL);
  const [tile, setTile] = useState<'light'|'dark'>('light');
  const [tool, setTool] = useState<'draw'|'erase'|'fill'>('draw');
  const [drw, setDrw] = useState(false);

  const px = tile==='light'?lPx:dPx, sP = tile==='light'?setLPx:setDPx;

  const paint = useCallback((r:number,c:number,cl:string)=>sP(p=>{const n=p.map(x=>[...x]);n[r][c]=cl;return n;}),[sP]);
  const flood = useCallback((r:number,c:number,t:string,cl:string)=>{if(t===cl)return;sP(p=>{const n=p.map(x=>[...x]);const s:([number,number])[]=[[r,c]];while(s.length){const[rr,cc]=s.pop()!;if(rr<0||rr>=GS||cc<0||cc>=GS||n[rr][cc]!==t)continue;n[rr][cc]=cl;s.push([rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]);}return n;});},[sP]);
  const act = useCallback((r:number,c:number)=>{if(tool==='draw')paint(r,c,col);else if(tool==='erase')paint(r,c,tile==='light'?DL:DD);else flood(r,c,px[r][c],col);},[tool,col,tile,px,paint,flood]);

  useEffect(()=>{
    const cv=prevRef.current;if(!cv)return;const ctx=cv.getContext('2d')!;
    const S=256;cv.width=S;cv.height=S;const sq=S/8,ps=sq/GS;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const t=(r+c)%2===0?lPx:dPx;
      for(let pr=0;pr<GS;pr++)for(let pc=0;pc<GS;pc++){ctx.fillStyle=t[pr][pc];ctx.fillRect(c*sq+pc*ps,r*sq+pr*ps,ps+.5,ps+.5);}
    }
  },[lPx,dPx]);

  const exp = ()=>{
    const cv=document.createElement('canvas');cv.width=512;cv.height=512;const ctx=cv.getContext('2d')!;const sq=64,ps=sq/GS;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const t=(r+c)%2===0?lPx:dPx;for(let pr=0;pr<GS;pr++)for(let pc=0;pc<GS;pc++){ctx.fillStyle=t[pr][pc];ctx.fillRect(c*sq+pc*ps,r*sq+pr*ps,ps+.5,ps+.5);}}
    const a=document.createElement('a');a.download='coipo-board.png';a.href=cv.toDataURL();a.click();
  };

  const clear = ()=>sP(Array.from({length:GS},()=>Array(GS).fill(tile==='light'?DL:DD)));
  const cs = Math.min(20, (Math.min(window.innerWidth - 40, 360)) / GS);

  return (
    <div className="screen flex flex-col">
      <header className="app-header">
        <button className="ui-button" onClick={()=>setScreen('menu')}><ChevronLeft size={16} /> Menu</button>
        <h2 className="app-header-title">🎨 Board Editor</h2>
        <button className="ui-button-primary" onClick={exp}><Download size={16} /> Export</button>
      </header>

      <main className="editor-layout">
        <div className="editor-main">
          {/* Tile selector + tools in one row */}
          <div className="tool-row">
            <button className={`ui-button ${tile==='light'?'!bg-[#f5e6d3] !text-black !border-coipo-orange-400':''}`} onClick={()=>setTile('light')}>Light</button>
            <button className={`ui-button ${tile==='dark'?'!bg-[#b08968] !text-white !border-coipo-orange-400':''}`} onClick={()=>setTile('dark')}>Dark</button>
            <span className="w-px h-6 bg-[var(--line)]" />
            <button className={`ui-button ${tool==='draw'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('draw')}><Pencil size={14} /></button>
            <button className={`ui-button ${tool==='erase'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('erase')}><Eraser size={14} /></button>
            <button className={`ui-button ${tool==='fill'?'!bg-[var(--orange)] !text-white':''}`} onClick={()=>setTool('fill')}><PaintBucket size={14} /></button>
            <button className="ui-button" onClick={clear}><Trash2 size={14} /></button>
          </div>

          {/* Grid */}
          <div className="overflow-auto rounded-2xl border border-[var(--line)]" style={{touchAction:'none'}}>
            <div className="pixel-grid" style={{gridTemplateColumns:`repeat(${GS},${cs}px)`,gridTemplateRows:`repeat(${GS},${cs}px)`}} onPointerLeave={()=>setDrw(false)}>
              {px.map((row,r)=>row.map((cl,c)=><div key={`${r}-${c}`} className="pixel-cell" style={{backgroundColor:cl,width:cs,height:cs}} onPointerDown={e=>{e.preventDefault();setDrw(true);act(r,c);}} onPointerEnter={()=>{if(drw&&tool!=='fill')act(r,c);}} onPointerUp={()=>setDrw(false)} />))}
            </div>
          </div>

          {/* Palette */}
          <div className="flex flex-wrap gap-1.5 justify-center max-w-[400px]">
            {PAL.map((c,i)=><button key={i} className="w-7 h-7 rounded-lg transition-all" style={{backgroundColor:c, outline:col===c?'2px solid white':'2px solid transparent',outlineOffset:'2px'}} onClick={()=>setCol(c)} />)}
            <input type="color" value={col} onChange={e=>setCol(e.target.value)} className="w-7 h-7 rounded-lg cursor-pointer" />
          </div>
        </div>

        <div className="editor-side items-center">
          <p className="field-label text-center">Live Preview</p>
          <canvas ref={prevRef} className="surface w-full max-w-[256px]" style={{imageRendering:'pixelated',aspectRatio:'1'}} />
          <p className="text-xs text-coipo-dark-50 text-center leading-relaxed">Paint tiles for light and dark squares.<br/>Export the finished board as PNG.</p>
        </div>
      </main>
    </div>
  );
};

export default PixelBoardEditor;
