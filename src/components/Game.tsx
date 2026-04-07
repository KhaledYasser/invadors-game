import React, { useRef, useEffect, useCallback } from 'react';
import { createGame, W, H } from '../game/gameEngine';
import { render } from '../game/gameRenderer';
import { update } from '../game/gameLogic';

interface GameProps {
  onGameOver: (score: number, level: number, lives: number) => void;
  onWin: (score: number) => void;
  onScoreUpdate: (score: number, level: number, lives: number) => void;
  leftRef:  React.MutableRefObject<boolean>;
  rightRef: React.MutableRefObject<boolean>;
  fireRef:  React.MutableRefObject<boolean>;
}

export const Game: React.FC<GameProps> = ({
  onGameOver, onWin, onScoreUpdate,
  leftRef, rightRef, fireRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const gameRef   = useRef(createGame());

  // Keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const g = gameRef.current;
    if (!g.keys) return;
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') g.keys.L = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') g.keys.R = true;
    if (e.key === ' ') { e.preventDefault(); g.keys.F = true; }
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const g = gameRef.current;
    if (!g.keys) return;
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') g.keys.L = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') g.keys.R = false;
    if (e.key === ' ') g.keys.F = false;
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup',   handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup',   handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const game = gameRef.current;
    game.lastTime = performance.now();

    const tick = (now: number) => {
      if (!game.running) return;

      // Merge mobile ref controls into game keys
      game.keys.L = game.keys.L || leftRef.current;
      game.keys.R = game.keys.R || rightRef.current;
      game.keys.F = game.keys.F || fireRef.current;

      const dt = Math.min((now - game.lastTime) / 16.67, 3);
      game.lastTime = now;

      update(
        game,
        () => { game.running = false; onWin(game.score); },
        () => { game.running = false; onGameOver(game.score, game.lvl, game.lives); }
      );

      // Push live HUD updates
      onScoreUpdate(game.score, game.lvl, game.lives);

      render(ctx, game);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [onGameOver, onWin, onScoreUpdate, leftRef, rightRef, fireRef]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className="game-canvas"
    />
  );
};
