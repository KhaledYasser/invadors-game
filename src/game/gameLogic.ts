import { GameState, mkAliens, mkBunkers, gCol, W, H } from './gameEngine';

export type GameCallback = (g: GameState) => void;

export function update(g: GameState, onWin: () => void, onLose: () => void) {
  if (!g.running) return;
  if (g.transit) {
    g.transitTick++;
    if (g.transitTick >= 120) {
      nextLevel(g);
    }
    return;
  }

  // Player movement
  if (g.keys.L) g.px = Math.max(0, g.px - g.spd);
  if (g.keys.R) g.px = Math.min(W - g.pw, g.px + g.spd);
  if (g.fireCool > 0) g.fireCool--;

  // Fire
  if (g.keys.F && g.fireCool <= 0 && g.bullets.filter(b => !b.alien).length < 3) {
    g.bullets.push({ x: g.px + g.pw / 2, y: g.py, vy: -11, alien: false });
    g.fireCool = 10;
  }

  // Alien movement
  const alive = g.aliens.filter(a => a.alive);
  const count = alive.length;
  const total = g.aliens.length;
  const baseSpd = 1.5 + g.lvl * 0.4;
  const rushMult = 1 + (1 - count / Math.max(total, 1)) * 2.5;
  const alienSpd = baseSpd * rushMult;

  g.moveAccum += alienSpd;
  if (g.moveAccum >= 1) {
    const step = Math.floor(g.moveAccum);
    g.moveAccum -= step;
    g.animTick++;
    if (g.animTick % 8 === 0) g.animFrame = 1 - g.animFrame;
    let edge = false;
    for (const a of g.aliens) {
      if (!a.alive) continue;
      a.x += g.dir * step;
      if (a.x < 6 || a.x + a.w > W - 6) edge = true;
    }
    if (edge) {
      g.dir *= -1;
      for (const a of g.aliens) {
        if (!a.alive) continue;
        a.y += 14;
        if (a.y + a.h > g.py) {
          killPlayer(g, onLose);
          return;
        }
      }
    }
  }

  // Alien shooting
  g.shootAccum++;
  const shootInterval = Math.max(15, 50 - g.lvl * 3);
  if (g.shootAccum >= shootInterval && alive.length > 0) {
    g.shootAccum = 0;
    const s = alive[Math.floor(Math.random() * alive.length)];
    g.abuls.push({ x: s.x + s.w / 2, y: s.y + s.h, vy: 3.5 + g.lvl * 0.35, alien: true });
  }

  // Saucer
  g.saucerTick++;
  if (!g.saucerOn && g.saucerTick > 350) {
    g.saucerOn = true;
    g.saucerTick = 0;
    g.saucerDir = Math.random() < 0.5 ? 1 : -1;
    g.saucerX = g.saucerDir === 1 ? -60 : W + 10;
  }
  if (g.saucerOn) {
    g.saucerX += g.saucerDir * 2.2;
    if (g.saucerX > W + 70 || g.saucerX < -70) g.saucerOn = false;
  }

  // Player bullets
  for (let i = g.bullets.length - 1; i >= 0; i--) {
    const b = g.bullets[i];
    b.y += b.vy;
    if (b.y < 0 || b.y > H) {
      g.bullets.splice(i, 1);
      continue;
    }
    let hit = false;

    // Check alien hits
    for (const a of g.aliens) {
      if (!a.alive) continue;
      if (b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h) {
        a.alive = false;
        hit = true;
        g.score += a.pts;
        g.exps.push({ x: a.x + a.w / 2, y: a.y + a.h / 2, t: 0, c: gCol(a.type, g.lvl)[0] });
        g.hits.push({ x: a.x + a.w / 2, y: a.y, txt: '+' + a.pts, t: 0 });
        break;
      }
    }

    // Check saucer hit
    if (!hit && g.saucerOn && b.x > g.saucerX && b.x < g.saucerX + 50 && b.y > 12 && b.y < 36) {
      const sp = [50, 100, 150, 300][Math.floor(Math.random() * 4)] * g.lvl;
      g.score += sp;
      g.saucerOn = false;
      hit = true;
      g.exps.push({ x: g.saucerX + 25, y: 24, t: 0, c: '#ff00cc' });
      g.hits.push({ x: g.saucerX + 25, y: 18, txt: '+' + sp, t: 0 });
    }

    // Check bunker hits
    if (!hit) {
      for (const bk of g.bunkers) {
        const lx = b.x - bk.x;
        const ly = b.y - bk.y;
        const col = Math.floor(lx / bk.sc);
        const row = Math.floor(ly / bk.sc);
        if (row >= 0 && row < bk.bh && col >= 0 && col < bk.bw && bk.grid[row * bk.bw + col]) {
          bk.grid[row * bk.bw + col] = 0;
          hit = true;
          break;
        }
      }
    }

    if (hit) g.bullets.splice(i, 1);
  }

  // Alien bullets
  for (let i = g.abuls.length - 1; i >= 0; i--) {
    const b = g.abuls[i];
    b.y += b.vy;
    if (b.y > H) {
      g.abuls.splice(i, 1);
      continue;
    }

    // Check player hit
    if (b.x > g.px && b.x < g.px + g.pw && b.y > g.py && b.y < g.py + g.ph) {
      g.abuls.splice(i, 1);
      killPlayer(g, onLose);
      return;
    }

    // Check bunker hits
    let hitBk = false;
    for (const bk of g.bunkers) {
      const lx = b.x - bk.x;
      const ly = b.y - bk.y;
      const col = Math.floor(lx / bk.sc);
      const row = Math.floor(ly / bk.sc);
      if (row >= 0 && row < bk.bh && col >= 0 && col < bk.bw && bk.grid[row * bk.bw + col]) {
        bk.grid[row * bk.bw + col] = 0;
        hitBk = true;
        break;
      }
    }
    if (hitBk) g.abuls.splice(i, 1);
  }

  // Update effects
  for (let i = g.exps.length - 1; i >= 0; i--) {
    g.exps[i].t++;
    if (g.exps[i].t > 22) g.exps.splice(i, 1);
  }
  for (let i = g.hits.length - 1; i >= 0; i--) {
    g.hits[i].t++;
    if (g.hits[i].t > 28) g.hits.splice(i, 1);
  }

  // Check level complete
  if (g.aliens.every(a => !a.alive)) {
    if (g.lvl >= 10) {
      onWin();
      return;
    }
    g.transit = true;
    g.transitTick = 0;
  }
}

function nextLevel(g: GameState) {
  g.lvl++;
  g.aliens = mkAliens(g.lvl);
  g.bunkers = mkBunkers();
  g.bullets = [];
  g.abuls = [];
  g.dir = 1;
  g.moveAccum = 0;
  g.shootAccum = 0;
  g.saucerOn = false;
  g.saucerTick = 0;
  g.exps = [];
  g.hits = [];
  g.transit = false;
  g.lastTime = performance.now();
}

function killPlayer(g: GameState, onLose: () => void) {
  g.lives--;
  g.exps.push({ x: g.px + 15, y: g.py + 12, t: 0, c: '#00ffcc', big: true });
  if (g.lives <= 0) {
    g.running = false;
    setTimeout(onLose, 700);
    return;
  }
  g.bullets = [];
  g.abuls = [];
  g.px = W / 2 - 15;
  g.lastTime = performance.now();
}