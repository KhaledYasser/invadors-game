import { GameState, gCol, ALIEN_A, ALIEN_B, ALIEN_C, PLAYER, W, H } from './gameEngine';

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  px: number[],
  x: number,
  y: number,
  sc: number,
  c1: string,
  c2: string,
  glow: boolean
) {
  if (glow) {
    ctx.shadowBlur = 8;
    ctx.shadowColor = c1 + '99';
  }
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (px[r * 8 + c]) {
        ctx.fillStyle = r < 4 ? c1 : c2;
        ctx.fillRect(x + c * sc, y + r * sc, sc, sc);
      }
    }
  }
  ctx.shadowBlur = 0;
}

export function drawPlayer(ctx: CanvasRenderingContext2D, x: number, y: number, sc: number) {
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#00ffcc66';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 10; c++) {
      if (PLAYER[r * 10 + c]) {
        ctx.fillStyle = r < 4 ? '#00ffcc' : '#00aaaa';
        ctx.fillRect(x + c * sc, y + r * sc, sc, sc);
      }
    }
  }
  ctx.shadowBlur = 0;
}

export function render(ctx: CanvasRenderingContext2D, g: GameState) {
  ctx.clearRect(0, 0, W, H);
  
  // Background grid
  ctx.fillStyle = 'rgba(0,0,40,.12)';
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 1);
  }
  
  // Ground line
  ctx.fillStyle = '#1a4a2a';
  ctx.fillRect(0, H - 8, W, 2);

  // Saucer
  if (g.saucerOn) {
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#ff00ccbb';
    ctx.fillStyle = '#ff00cc';
    ctx.beginPath();
    ctx.ellipse(g.saucerX + 25, 26, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff88ee';
    ctx.beginPath();
    ctx.ellipse(g.saucerX + 25, 20, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#fff9';
      ctx.beginPath();
      ctx.arc(g.saucerX + 12 + i * 13, 22, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffaaee';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('? ? ?', g.saucerX + 6, 44);
  }

  // Bunkers
  for (const bk of g.bunkers) {
    for (let r = 0; r < bk.bh; r++) {
      for (let c = 0; c < bk.bw; c++) {
        if (bk.grid[r * bk.bw + c]) {
          ctx.fillStyle = r < 2 ? '#44cc66' : r < 4 ? '#338855' : '#226644';
          ctx.fillRect(bk.x + c * bk.sc, bk.y + r * bk.sc, bk.sc, bk.sc);
        }
      }
    }
  }

  // Aliens
  for (const a of g.aliens) {
    if (!a.alive) continue;
    const [c1, c2] = gCol(a.type, g.lvl);
    const sp = a.type === 0 ? ALIEN_A : a.type === 1 ? ALIEN_B : ALIEN_C;
    drawSprite(ctx, sp[g.animFrame], a.x, a.y, a.sc, c1, c2, true);
  }

  // Player
  drawPlayer(ctx, g.px, g.py, 3);

  // Player bullets
  for (const b of g.bullets) {
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#ffffaacc';
    ctx.fillStyle = '#ffff88';
    ctx.fillRect(b.x - 1.5, b.y - 8, 3, 14);
    ctx.shadowBlur = 0;
  }

  // Alien bullets
  for (const b of g.abuls) {
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#ff4488aa';
    ctx.fillStyle = '#ff4488';
    ctx.fillRect(b.x - 1.5, b.y - 5, 3, 10);
    ctx.fillStyle = '#ffaacc';
    ctx.fillRect(b.x - 1, b.y - 2, 2, 4);
    ctx.shadowBlur = 0;
  }

  // Explosions
  for (const ex of g.exps) {
    const p = ex.t / 22;
    const r = ex.big ? 32 : 16;
    const alpha = Math.floor((1 - p) * 255).toString(16).padStart(2, '0');
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + p;
      ctx.fillStyle = ex.c + alpha;
      ctx.fillRect(ex.x + Math.cos(ang) * p * r - 2, ex.y + Math.sin(ang) * p * r - 2, 4, 4);
    }
  }

  // Hit text
  for (const h of g.hits) {
    ctx.globalAlpha = 1 - h.t / 28;
    ctx.fillStyle = '#ffee00';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(h.txt, h.x - 10, h.y - h.t * 1.3);
    ctx.globalAlpha = 1;
  }

  // Level transition
  if (g.transit) {
    ctx.fillStyle = 'rgba(0,255,204,.07)';
    ctx.fillRect(0, 0, W, H);
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ffcc';
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL ' + (g.lvl + 1) + '!', W / 2, H / 2 - 10);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#88ffee';
    ctx.font = '14px monospace';
    ctx.fillText('GET READY...', W / 2, H / 2 + 22);
    ctx.textAlign = 'left';
  }

  // Score display at bottom
  ctx.fillStyle = 'rgba(0,0,30,.6)';
  ctx.fillRect(0, H - 30, W, 30);
  let rx = 20;
  for (let t = 0; t < 3; t++) {
    const [c1, c2] = [
      ['#ff4488', '#ff88bb'],
      ['#00ffcc', '#88ffee'],
      ['#ffcc00', '#ffee88']
    ][t];
    drawSprite(ctx, [ALIEN_A, ALIEN_B, ALIEN_C][t][0], rx, H - 27, 1.8, c1, c2, false);
    ctx.fillStyle = '#88aacc';
    ctx.font = '10px monospace';
    const pts = [10, 20, 30][t] + [10, 20, 30][t] * (g.lvl - 1);
    ctx.fillText('=' + pts, rx + 18, H - 14);
    rx += 76;
  }
  ctx.fillStyle = '#ff88ee';
  ctx.font = '10px monospace';
  ctx.fillText('UFO=???', rx, H - 14);
}