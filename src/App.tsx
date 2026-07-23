import React, { useEffect, useState } from 'react';
import { useGameStore } from './store/gameStore';
import MainMenu from './components/MainMenu';
import GameScreen from './components/GameScreen';
import PuzzleScreen from './components/PuzzleScreen';
import LearnScreen from './components/LearnScreen';
import PixelBoardEditor from './components/PixelBoardEditor';
import PixelPieceEditor from './components/PixelPieceEditor';

const SplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    const timer = setTimeout(onDone, 1800);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-coipo-dark-500">
      <div className="animate-scale-in flex flex-col items-center">
        <div className="w-20 h-20 bg-gradient-to-br from-coipo-orange-500 to-coipo-orange-700 rounded-3xl flex items-center justify-center shadow-2xl shadow-coipo-orange-600/30 mb-6 animate-pulse-slow">
          <span className="text-5xl filter drop-shadow-lg">♞</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight mb-2">
          <span className="bg-gradient-to-r from-coipo-orange-400 to-coipo-orange-600 bg-clip-text text-transparent">Coipo</span>
          <span className="text-piece-white"> Chess</span>
        </h1>
        <p className="text-coipo-dark-50 text-sm">El roedor que juega ajedrez 🇨🇱</p>
        <div className="mt-4 w-32 h-1 bg-coipo-dark-300 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-coipo-orange-600 to-coipo-orange-400 rounded-full animate-loading" 
               style={{ animation: 'loading 1.5s ease-in-out' }} />
        </div>
      </div>
      <style>{`
        @keyframes loading {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

const App: React.FC = () => {
  const { currentScreen, particles } = useGameStore();
  const [showSplash, setShowSplash] = useState(true);

  // Prevent zoom on mobile double-tap
  useEffect(() => {
    const handler = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    document.addEventListener('touchstart', handler, { passive: false });

    // Prevent double-tap zoom
    let lastTouchEnd = 0;
    const dtHandler = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };
    document.addEventListener('touchend', dtHandler, { passive: false });

    return () => {
      document.removeEventListener('touchstart', handler);
      document.removeEventListener('touchend', dtHandler);
    };
  }, []);

  // Handle browser back button
  useEffect(() => {
    const handler = () => {
      const { currentScreen, setScreen } = useGameStore.getState();
      if (currentScreen !== 'menu') {
        setScreen('menu');
        window.history.pushState(null, '', window.location.pathname);
      }
    };
    window.history.pushState(null, '', window.location.pathname);
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  // Push history state on screen change
  useEffect(() => {
    if (currentScreen !== 'menu') {
      window.history.pushState(null, '', window.location.pathname);
    }
  }, [currentScreen]);

  if (showSplash) {
    return <SplashScreen onDone={() => setShowSplash(false)} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'menu': return <MainMenu />;
      case 'vs-computer': return <GameScreen />;
      case 'puzzle': return <PuzzleScreen />;
      case 'learn': return <LearnScreen />;
      case 'editor-board': return <PixelBoardEditor />;
      case 'editor-pieces': return <PixelPieceEditor />;
      case 'analysis': return <GameScreen />;
      default: return <MainMenu />;
    }
  };

  return (
    <div className="h-full w-full overflow-hidden bg-coipo-dark-500 relative no-select">
      <div className="h-full w-full animate-fade-in">
        {renderScreen()}
      </div>

      {/* Particle effects overlay */}
      {particles.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map(p => {
            const angle = Math.random() * Math.PI * 2;
            const distance = 30 + Math.random() * 80;
            return (
              <div
                key={p.id}
                className="absolute rounded-full"
                style={{
                  left: p.x,
                  top: p.y,
                  width: 4 + Math.random() * 6,
                  height: 4 + Math.random() * 6,
                  backgroundColor: p.color,
                  animation: `particleFly 0.6s ease-out forwards`,
                  '--px': `${Math.cos(angle) * distance}px`,
                  '--py': `${Math.sin(angle) * distance}px`,
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default App;
