// Game Constants
export const W = 680;
export const H = 480;

// Alien Sprites
export const ALIEN_A = [
  [0,0,1,1,1,1,0,0,0,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,0,1,0,0],
  [0,0,1,1,1,1,0,0,0,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,0,1,0,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,1]
];
export const ALIEN_B = [
  [0,0,0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,0,0,1,0,0,0,1,0,1,1,0,1,0,1,0,1,0,0,1,0,1],
  [0,0,0,1,1,0,0,0,0,0,1,1,1,1,0,0,0,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,0,1,0,0,1,0,1,0,0,1,0,0,1,0,0]
];
export const ALIEN_C = [
  [0,1,1,0,0,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0,1,1,0,1,0,0,1,1,0,0,1,0,1,0,0,0,0,1,0],
  [0,1,1,0,0,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,1,0,1,1,0,0,1,1,0,1,0,0,1,1,0,0,1]
];
export const PLAYER = [
  0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,1,0,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0
];

export const ALIEN_COLORS = [
  ['#ff4488', '#ff88bb'],
  ['#00ffcc', '#88ffee'],
  ['#ffcc00', '#ffee88']
];

export const LEVEL_TINTS: (string[] | null)[] = [
  null,
  ['#ff8800', '#ffcc66'],
  ['#cc00ff', '#ee88ff'],
  ['#00ff44', '#88ffaa'],
  ['#ff0066', '#ff66aa'],
  ['#0088ff', '#66ccff'],
  ['#ff4400', '#ffaa66'],
  ['#ff00cc', '#ff88ee'],
  ['#00ccff', '#88eeff'],
  ['#ffff00', '#ffff88']
];

export interface Alien {
  x: number;
  y: number;
  type: number;
  alive: boolean;
  w: number;
  h: number;
  sc: number;
  pts: number;
}

export interface Bunker {
  x: number;
  y: number;
  grid: number[];
  bw: number;
  bh: number;
  sc: number;
}

export interface Bullet {
  x: number;
  y: number;
  vy: number;
  alien: boolean;
}

export interface Explosion {
  x: number;
  y: number;
  t: number;
  c: string;
  big?: boolean;
}

export interface HitText {
  x: number;
  y: number;
  txt: string;
  t: number;
}

export interface GameState {
  score: number;
  lives: number;
  lvl: number;
  px: number;
  py: number;
  pw: number;
  ph: number;
  spd: number;
  bullets: Bullet[];
  abuls: Bullet[];
  aliens: Alien[];
  bunkers: Bunker[];
  dir: number;
  moveAccum: number;
  animFrame: number;
  animTick: number;
  shootAccum: number;
  saucerX: number;
  saucerOn: boolean;
  saucerTick: number;
  saucerDir: number;
  exps: Explosion[];
  hits: HitText[];
  running: boolean;
  transit: boolean;
  transitTick: number;
  keys: { L: boolean; R: boolean; F: boolean };
  fireCool: number;
  lastTime: number;
}

export function gCol(type: number, lvl: number): string[] {
  const t = LEVEL_TINTS[lvl - 1];
  return t || ALIEN_COLORS[type % 3];
}

export function mkAliens(lvl: number): Alien[] {
  const a: Alien[] = [];
  const rows = Math.min(3 + Math.floor((lvl - 1) / 2), 5);
  const cols = Math.min(9 + Math.floor((lvl - 1) / 2), 11);
  const sc = 3;
  const sx = 52;
  const sy = 38;
  const ox = (W - (cols - 1) * sx - 8 * sc) / 2;
  const oy = 55;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = r < 1 ? 2 : r < 3 ? 1 : 0;
      const base = [10, 20, 30][t];
      a.push({
        x: ox + c * sx,
        y: oy + r * sy,
        type: t,
        alive: true,
        w: 8 * sc,
        h: 8 * sc,
        sc,
        pts: base + base * (lvl - 1)
      });
    }
  }
  return a;
}

export function mkBunkers(): Bunker[] {
  const BMAP = [
    0,1,1,1,1,1,1,1,1,1,1,0,
    1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,0,0,1,1,0,0,1,1,0,0,
    1,1,0,0,1,1,0,0,1,1,0,0
  ];
  return [80, 220, 370, 520].map(bx => ({
    x: bx,
    y: 375,
    grid: [...BMAP],
    bw: 12,
    bh: 6,
    sc: 3
  }));
}

export function createGame(): GameState {
  return {
    score: 0,
    lives: 3,
    lvl: 1,
    px: W / 2 - 15,
    py: H - 52,
    pw: 30,
    ph: 24,
    spd: 5,
    bullets: [],
    abuls: [],
    aliens: mkAliens(1),
    bunkers: mkBunkers(),
    dir: 1,
    moveAccum: 0,
    animFrame: 0,
    animTick: 0,
    shootAccum: 0,
    saucerX: -60,
    saucerOn: false,
    saucerTick: 0,
    saucerDir: 1,
    exps: [],
    hits: [],
    running: true,
    transit: false,
    transitTick: 0,
    keys: { L: false, R: false, F: false },
    fireCool: 0,
    lastTime: performance.now()
  };
}