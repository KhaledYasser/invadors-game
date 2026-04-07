import React, { useState, useCallback, useRef } from 'react';
import { Game } from './components/Game';
import { W, H } from './game/gameEngine';
import './App.css';

type Screen = 'start' | 'playing' | 'won' | 'gameover';

function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [score, setScore]   = useState(0);
  const [level, setLevel]   = useState(1);
  const [lives, setLives]   = useState(3);

  // Mobile control refs (avoid re-renders on every press)
  const leftRef  = useRef(false);
  const rightRef = useRef(false);
  const fireRef  = useRef(false);

  const handleStart = useCallback(() => {
    setScore(0); setLevel(1); setLives(3);
    setScreen('playing');
  }, []);

  const handleGameOver = useCallback((s: number, lv: number, li: number) => {
    setScore(s); setLevel(lv); setLives(li);
    setScreen('gameover');
  }, []);

  const handleWin = useCallback((s: number) => {
    setScore(s);
    setScreen('won');
  }, []);

  const handleScoreUpdate = useCallback((s: number, lv: number, li: number) => {
    setScore(s); setLevel(lv); setLives(li);
  }, []);

  return (
    <div className="game-wrapper">
      <div className="game-container">

        {/* ── HUD (only while playing) ── */}
        {screen === 'playing' && (
          <div className="hud">
            <div>
              <div className="hud-label">Score</div>
              <div className="hud-value">{score.toLocaleString()}</div>
            </div>
            <div className="hud-center">
              <div className="hud-label">Level</div>
              <div className="hud-level">{level}</div>
            </div>
            <div className="hud-right">
              <div className="hud-label">Lives</div>
              <div className="hud-lives">
                {Array.from({ length: lives }, (_, i) => (
                  <span key={i} className="life-icon">▲</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Canvas area ── */}
        {screen === 'playing' ? (
          <>
            <Game
              onGameOver={handleGameOver}
              onWin={handleWin}
              onScoreUpdate={handleScoreUpdate}
              leftRef={leftRef}
              rightRef={rightRef}
              fireRef={fireRef}
            />
            {/* Mobile controls */}
            <div className="mobile-controls">
              <button
                className="control-btn"
                onMouseDown={() => { leftRef.current = true; }}
                onMouseUp={() => { leftRef.current = false; }}
                onMouseLeave={() => { leftRef.current = false; }}
                onTouchStart={(e) => { e.preventDefault(); leftRef.current = true; }}
                onTouchEnd={(e) => { e.preventDefault(); leftRef.current = false; }}
              >◀</button>
              <button
                className="control-btn fire-btn"
                onMouseDown={() => { fireRef.current = true; }}
                onMouseUp={() => { fireRef.current = false; }}
                onMouseLeave={() => { fireRef.current = false; }}
                onTouchStart={(e) => { e.preventDefault(); fireRef.current = true; }}
                onTouchEnd={(e) => { e.preventDefault(); fireRef.current = false; }}
              >🔥 FIRE</button>
              <button
                className="control-btn"
                onMouseDown={() => { rightRef.current = true; }}
                onMouseUp={() => { rightRef.current = false; }}
                onMouseLeave={() => { rightRef.current = false; }}
                onTouchStart={(e) => { e.preventDefault(); rightRef.current = true; }}
                onTouchEnd={(e) => { e.preventDefault(); rightRef.current = false; }}
              >▶</button>
            </div>
          </>
        ) : (
          /* Placeholder canvas so the overlay has a proper height */
          <div style={{ position: 'relative', width: W, height: H, maxWidth: '100%' }}>
            <canvas width={W} height={H} style={{ display: 'block', background: '#050510' }} />

            {/* ── Start screen ── */}
            {screen === 'start' && (
              <div className="overlay">
                <h1>INVADERS</h1>
                <p>10 LEVELS OF PIXEL WARFARE</p>
                <div className="instructions">
                  ARROWS / WASD TO MOVE &nbsp;•&nbsp; SPACE TO FIRE
                </div>
                <button className="start-btn" onClick={handleStart}>
                  START GAME
                </button>
              </div>
            )}

            {/* ── Win / Game-over screen ── */}
            {(screen === 'won' || screen === 'gameover') && (
              <div className="overlay">
                <h1>{screen === 'won' ? 'YOU WIN!' : 'GAME OVER'}</h1>
                <div className="final-score">SCORE: {score.toLocaleString()}</div>
                <div className="result-message">
                  {screen === 'won' ? 'ALL 10 LEVELS CONQUERED!' : 'BETTER LUCK NEXT TIME'}
                </div>
                <button className="start-btn" onClick={handleStart}>
                  PLAY AGAIN
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
