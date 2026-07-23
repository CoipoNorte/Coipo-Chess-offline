import React, { useEffect, useState } from 'react';
import { AIDifficulty, PlayerColor, useGameStore } from '../store/gameStore';
import { ChevronLeft, ChevronDown, ChevronUp, Trophy } from 'lucide-react';

const MainMenu: React.FC = () => {
  const { setScreen, newGame, scores, aiDifficulty, playerColor, setDifficulty, setPlayerColor } = useGameStore();
  const [showSettings, setShowSettings] = useState(false);
  const [showScores, setShowScores] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<AIDifficulty>(aiDifficulty);
  const [selectedColor, setSelectedColor] = useState<PlayerColor>(playerColor);
  const [selectedTime, setSelectedTime] = useState(10);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  const difficulties: Array<{ val: AIDifficulty; label: string; elo: string }> = [
    { val: 'beginner', label: 'Beginner', elo: '~400' },
    { val: 'easy', label: 'Easy', elo: '~800' },
    { val: 'medium', label: 'Medium', elo: '~1200' },
    { val: 'hard', label: 'Hard', elo: '~1600' },
    { val: 'expert', label: 'Expert', elo: '~2000' },
  ];

  const timeOptions = [
    { val: 1, label: '1 min', icon: '⚡' },
    { val: 3, label: '3 min', icon: '🔥' },
    { val: 5, label: '5 min', icon: '⏱️' },
    { val: 10, label: '10 min', icon: '🕐' },
    { val: 15, label: '15 min', icon: '🕑' },
    { val: 30, label: '30 min', icon: '🕒' },
  ];

  const stats = {
    wins: scores.filter((s) => s.result === 'Win').length,
    losses: scores.filter((s) => s.result === 'Loss').length,
    draws: scores.filter((s) => s.result === 'Draw').length,
  };

  const startGame = () => {
    setDifficulty(selectedDifficulty);
    setPlayerColor(selectedColor);
    newGame(selectedColor, selectedDifficulty, selectedTime);
  };

  if (showScores) {
    return (
      <div className="screen flex flex-col">
        <header className="app-header">
          <button className="ui-button" onClick={() => setShowScores(false)}><ChevronLeft size={16} /> Back</button>
          <h2 className="app-header-title">🏆 Score History</h2>
          <div className="w-24" />
        </header>

        <main className="screen-scroll px-6 py-8 sm:px-10 sm:py-12">
          <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
            {scores.length > 0 && (
              <section className="grid grid-cols-3 gap-4 sm:gap-5">
                <div className="surface-soft p-5 text-center"><p className="text-3xl font-black text-green-400">{stats.wins}</p><p className="mt-2 text-xs text-green-300/80">Wins</p></div>
                <div className="surface-soft p-5 text-center"><p className="text-3xl font-black text-red-400">{stats.losses}</p><p className="mt-2 text-xs text-red-300/80">Losses</p></div>
                <div className="surface-soft p-5 text-center"><p className="text-3xl font-black text-yellow-400">{stats.draws}</p><p className="mt-2 text-xs text-yellow-300/80">Draws</p></div>
              </section>
            )}

            {scores.length === 0 ? (
              <section className="surface p-10 text-center text-coipo-dark-50 sm:p-14">
                <p className="mb-5 text-5xl opacity-40">📊</p>
                <p className="text-lg font-bold text-piece-white">No games yet</p>
                <p className="mt-2 text-sm opacity-60">Play a game to see your history.</p>
              </section>
            ) : (
              <section className="flex flex-col gap-4">
                {scores.map((score, index) => (
                  <article key={index} className="surface flex items-center gap-5 px-5 py-5 animate-fade-in" style={{ animationDelay: `${index * 35}ms` }}>
                    <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${score.result === 'Win' ? 'bg-green-900/30' : score.result === 'Loss' ? 'bg-red-900/30' : 'bg-yellow-900/30'}`}>
                      {score.result === 'Win' ? '🏆' : score.result === 'Loss' ? '💀' : '🤝'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`font-bold ${score.result === 'Win' ? 'text-green-400' : score.result === 'Loss' ? 'text-red-400' : 'text-yellow-400'}`}>{score.result}</p>
                      <p className="mt-1 text-xs capitalize text-coipo-dark-50">vs AI ({score.difficulty})</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs text-coipo-dark-50">{score.moves} moves</p>
                      <p className="mt-1 text-[11px] text-coipo-dark-50/60">{score.date}</p>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <main className="screen menu-screen">
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'repeating-conic-gradient(#f97316 0% 25%, transparent 0% 50%)', backgroundSize: '56px 56px' }} />
        <div className="absolute left-[8%] top-[8%] text-7xl opacity-[0.035] animate-pulse-slow">♚</div>
        <div className="absolute right-[12%] top-[18%] text-6xl opacity-[0.035] animate-pulse-slow">♛</div>
        <div className="absolute bottom-[18%] left-[14%] text-6xl opacity-[0.035] animate-pulse-slow">♞</div>
      </div>

      <div className={`menu-shell transition-all duration-700 ${ready ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
        <header className="menu-brand">
          <div className="brand-mark"><span className="text-4xl drop-shadow-lg">♞</span></div>
          <div>
            <h1 className="brand-title"><span>Coipo</span><span> Chess</span></h1>
            <p className="brand-subtitle">Free Chess 🇨🇱 Por amor al arte</p>
          </div>
        </header>

        <button className="ui-button-primary primary-play" onClick={startGame}>♟️ Play vs Computer</button>

        <button className="settings-toggle" onClick={() => setShowSettings((value) => !value)}>
          {showSettings ? <ChevronUp size={16} className="inline mr-1.5" /> : <ChevronDown size={16} className="inline mr-1.5" />}
          {showSettings ? 'Hide Settings' : 'Customize Game'}
        </button>

        {showSettings && (
          <section className="settings-panel surface animate-slide-up">
            <div className="field-group">
              <span className="field-label">Play as</span>
              <div className="option-grid-2">
                {[
                  { val: 'w' as PlayerColor, label: 'White', icon: '⬜', desc: 'Move first' },
                  { val: 'b' as PlayerColor, label: 'Black', icon: '🟧', desc: 'Move second' },
                ].map((option) => (
                  <button key={option.val} className={`choice-tile ${selectedColor === option.val ? 'is-active' : ''}`} onClick={() => setSelectedColor(option.val)}>
                    <span className="block text-2xl">{option.icon}</span>
                    <span className="mt-2 block font-bold">{option.label}</span>
                    <span className="mt-1 block text-[11px] opacity-65">{option.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">AI Difficulty</span>
              <div className="option-stack">
                {difficulties.map((difficulty) => (
                  <button key={difficulty.val} className={`choice-row ${selectedDifficulty === difficulty.val ? 'is-active' : ''}`} onClick={() => setSelectedDifficulty(difficulty.val)}>
                    <span>{difficulty.label}</span><span className="font-mono text-xs opacity-65">{difficulty.elo}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Time Control</span>
              <div className="option-grid-3">
                {timeOptions.map((time) => (
                  <button key={time.val} className={`choice-chip ${selectedTime === time.val ? 'is-active' : ''}`} onClick={() => setSelectedTime(time.val)}>{time.icon} {time.label}</button>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="section-divider" />

        <section className="mode-grid" aria-label="Game modes">
          {[
            { screen: 'puzzle' as const, icon: '🧩', label: 'Puzzles', desc: 'Train tactics' },
            { screen: 'learn' as const, icon: '📚', label: 'Learn', desc: 'Chess basics' },
            { screen: 'editor-board' as const, icon: '🎨', label: 'Board Art', desc: 'Pixel editor' },
            { screen: 'editor-pieces' as const, icon: '✏️', label: 'Piece Art', desc: 'Create pieces' },
          ].map((mode) => (
            <button key={mode.screen} className="mode-card" onClick={() => setScreen(mode.screen)}>
              <span className="text-4xl">{mode.icon}</span>
              <span className="font-bold">{mode.label}</span>
              <span className="text-xs text-coipo-dark-50">{mode.desc}</span>
            </button>
          ))}
        </section>

        <div className="section-divider" />

        <button className="ui-button score-entry surface" onClick={() => setShowScores(true)}>
          <Trophy size={18} /> Score History
          {scores.length > 0 && <span className="rounded-full bg-coipo-orange-600 px-2.5 py-1 text-[11px] font-black text-white">{scores.length}</span>}
        </button>

        <p className="mt-10 text-center text-[11px] text-coipo-dark-50/45">Coipo Chess v1.0 — Free &amp; Open Source<br/>Named after the Coipo, the Chilean nutria 🦫</p>
      </div>
    </main>
  );
};

export default MainMenu;