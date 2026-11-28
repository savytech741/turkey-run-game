// TURKEY RUN — the world: one turkey, one farmer, and the farm between
// them and the forest. Pure state + step: no canvas, no DOM. The draw
// module reads this state; main.js feeds it input.
import {
  BASE_SPEED, MAX_SPEED, GOAL_M, PX_PER_M, START_LIVES, START_GAP,
  GAP_DECAY, GAP_HIT, GAP_CORN, GAP_SPRINT, SLIDE_TIME, INVULN_TIME,
  CORN_SCORE, FEATHER_SCORE, GROUND_Y, GRAVITY, JUMP_VY, SPAWN_AHEAD,
  OBSTACLES, PHASE, VIEW_W,
} from './config.js';
import { makeRng, pick, range } from './random.js';

export const TURKEY_X = 260;
const TURKEY_W = 50;
const TURKEY_H = 76;
const TURKEY_SLIDE_H = 44;

function loadBest() {
  try {
    return Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
  } catch {
    return 0;
  }
}
function saveBest(v) {
  try {
    window.localStorage.setItem('turkey-run-best', String(v));
  } catch {
    /* private mode: best score just does not persist */
  }
}

export function createWorld() {
  return {
    phase: PHASE.title,
    time: 0,
    distancePx: 0,
    score: 0,
    lives: START_LIVES,
    gap: START_GAP,
    speed: BASE_SPEED,
    combo: 0,
    best: loadBest(),
    turkey: { y: 0, vy: 0, grounded: true, sliding: false, slideTimer: 0, invuln: 0, runCycle: 0 },
    obstacles: [],
    pickups: [],
    spawnIn: 500,
    leafTimer: 0,
    flash: 0, // red flash timer after a hit
    message: '',
    messageTimer: 0,
    seed: 7,
    rng: makeRng(7),
    muted: false,
    events: [], // one-frame sound cues for main.js: 'jump' | 'hit' | 'corn' | 'feather' | 'caught' | 'escaped' | 'gobble'
  };
}

export function startRun(world, seed) {
  const fresh = createWorld();
  fresh.best = world.best;
  fresh.muted = world.muted;
  Object.assign(world, fresh);
  world.phase = PHASE.playing;
  world.seed = seed ?? Math.floor(Math.random() * 1e9);
  world.rng = makeRng(world.seed);
  world.events.push('gobble');
}

export function toTitle(world) {
  const best = world.best;
  const muted = world.muted;
  Object.assign(world, createWorld());
  world.best = best;
  world.muted = muted;
  world.phase = PHASE.title;
  world.rng = makeRng(7);
}

function difficulty(world) {
  // 0 at the farm gate, 1 at the forest edge.
  return Math.min(1, world.distancePx / (PX_PER_M * GOAL_M));
}

function currentSpeed(world, input) {
  const d = difficulty(world);
  let sp = BASE_SPEED + (MAX_SPEED - BASE_SPEED) * d;
  if (input.sprint) sp *= 1.35;
  if (input.slow) sp *= 0.7;
  return sp;
}

function chooseObstacle(world) {
  const rng = world.rng;
  const d = difficulty(world);
  const table = [
    ['haybale', 3],
    ['fence', 3],
    ['puddle', 2],
    ['branch', 2],
  ];
  if (d > 0.15) table.push(['oven', 2]);
  if (d > 0.3) table.push(['knife', 2]);
  let total = 0;
  for (const [, w] of table) total += w;
  let roll = rng() * total;
  for (const [kind, w] of table) {
    roll -= w;
    if (roll <= 0) return kind;
  }
  return 'haybale';
}

function spawnObstacle(world) {
  const kind = chooseObstacle(world);
  const spec = OBSTACLES[kind];
  const ob = {
    kind,
    x: SPAWN_AHEAD,
    w: spec.w,
    h: spec.h,
    scored: false,
    hitDone: false,
    slowDone: false,
    state: kind === 'knife' ? 'warn' : 'solid',
    warnTimer: kind === 'knife' ? 0.7 : 0,
    bladeY: -140,
    bladeVy: 0,
  };
  world.obstacles.push(ob);
  // Corn often trails an obstacle; sometimes a line of corn on its own.
  const rng = world.rng;
  if (rng() < 0.55) {
    const n = 3 + Math.floor(rng() * 3);
    const baseX = SPAWN_AHEAD + 130 + rng() * 160;
    for (let i = 0; i < n; i += 1) {
      world.pickups.push({
        kind: 'corn',
        x: baseX + i * 52,
        y: GROUND_Y - 46 - (i % 2) * 26,
        taken: false,
      });
    }
  }
  if (rng() < 0.1) {
    world.pickups.push({
      kind: 'feather',
      x: SPAWN_AHEAD + 260 + rng() * 200,
      y: GROUND_Y - 170,
      taken: false,
    });
  }
  // Next gap shrinks as the farm gets meaner.
  const d = difficulty(world);
  world.spawnIn = range(rng, 520, 900) * (1 - d * 0.35);
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  return {
    x: TURKEY_X - TURKEY_W / 2,
    y: GROUND_Y - h - t.y,
    w: TURKEY_W,
    h,
  };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleBox(ob) {
  if (ob.kind === 'puddle') {
    return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
  }
  if (ob.kind === 'branch') {
    // A low limb at head height: a sliding turkey ducks under it.
    return { x: ob.x, y: GROUND_Y - 80, w: ob.w, h: 32 };
  }
  if (ob.kind === 'knife') {
    if (ob.state === 'warn') return null; // only a shadow so far
    return { x: ob.x + 8, y: ob.bladeY, w: ob.w - 16, h: 110 };
  }
  // Shave the drawn shape a little: fair hits only.
  return { x: ob.x + 6, y: GROUND_Y - ob.h + 8, w: ob.w - 12, h: ob.h - 8 };
}

function hurt(world, why) {
  const t = world.turkey;
  if (t.invuln > 0) return;
  world.lives -= 1;
  world.gap = Math.max(0, world.gap - GAP_HIT);
  world.combo = 0;
  t.invuln = INVULN_TIME;
  world.flash = 0.35;
  world.events.push('hit');
  world.message = why === 'farmer' ? 'The farmer nearly grabbed you!' : 'Ouch! That hurt!';
  world.messageTimer = 1.4;
  if (world.lives <= 0 || world.gap <= 0) {
    endCaught(world);
  }
}

function endCaught(world) {
  world.phase = PHASE.caught;
  world.events.push('caught');
  if (world.score > world.best) {
    world.best = Math.floor(world.score);
    saveBest(world.best);
  }
}

function endEscaped(world) {
  world.phase = PHASE.escaped;
  world.events.push('escaped');
  if (world.score > world.best) {
    world.best = Math.floor(world.score);
    saveBest(world.best);
  }
}

function stepPlaying(world, input, dt) {
  const t = world.turkey;
  const rng = world.rng;
  world.time += dt;
  world.speed = currentSpeed(world, input);
  let sp = world.speed;

  // The farmer gains ground every second; sprinting and corn buy space.
  world.gap -= GAP_DECAY * dt * (0.7 + difficulty(world));
  if (input.sprint) world.gap += GAP_SPRINT * dt;
  world.gap = Math.min(100, world.gap);
  if (world.gap <= 0) {
    endCaught(world);
    return;
  }

  // Turkey physics.
  t.runCycle += (sp / 260) * dt * 11;
  if (t.invuln > 0) t.invuln -= dt;
  if (world.flash > 0) world.flash -= dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (input.jumpPressed && t.grounded) {
    t.vy = JUMP_VY;
    t.grounded = false;
    t.sliding = false;
    world.events.push('jump');
  }
  if ((input.slidePressed || input.slide) && t.grounded && !t.sliding) {
    // A tap slides once; holding Down keeps the turkey low.
    t.sliding = true;
    t.slideTimer = SLIDE_TIME;
  }
  if (t.sliding) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0) t.sliding = false;
  }
  if (!t.grounded) {
    t.vy += GRAVITY * dt;
    t.y += -t.vy * dt;
    if (t.y <= 0) {
      t.y = 0;
      t.vy = 0;
      t.grounded = true;
    }
  }

  // World scrolls; distance and score tick up. Mud slows the scroll.
  {
    const earlyBox = turkeyBox(world);
    for (const ob of world.obstacles) {
      if (ob.kind !== 'puddle') continue;
      const obBox = obstacleBox(ob);
      if (obBox && overlap(earlyBox, obBox)) sp *= 0.55;
    }
  }
  world.distancePx += sp * dt;
  world.score += sp * dt * 0.02;
  const distM = world.distancePx / PX_PER_M;
  if (distM >= GOAL_M) {
    endEscaped(world);
    return;
  }

  // Spawn trouble.
  world.spawnIn -= sp * dt;
  if (world.spawnIn <= 0) spawnObstacle(world);

  // Move obstacles and knives.
  for (const ob of world.obstacles) {
    ob.x -= sp * dt;
    if (ob.kind === 'knife') {
      if (ob.state === 'warn') {
        // The telegraph only counts down once the blade is on screen,
        // so the player actually sees the warning.
        if (ob.x < VIEW_W + 40) ob.warnTimer -= dt;
        if (ob.warnTimer <= 0) {
          ob.state = 'falling';
          ob.bladeVy = 0;
        }
      } else if (ob.state === 'falling') {
        ob.bladeVy += 5200 * dt;
        ob.bladeY += ob.bladeVy * dt;
        if (ob.bladeY >= GROUND_Y - 118) {
          ob.bladeY = GROUND_Y - 118;
          ob.state = 'stuck';
        }
      }
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);

  // Move pickups.
  for (const p of world.pickups) p.x -= sp * dt;
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -60);

  // Collisions with obstacles.
  const box = turkeyBox(world);
  for (const ob of world.obstacles) {
    const obBox = obstacleBox(ob);
    if (!obBox) continue;
    if (ob.kind === 'puddle') {
      if (overlap(box, obBox)) {
        if (!ob.slowDone) {
          ob.slowDone = true;
          world.gap = Math.max(0, world.gap - 6);
          world.message = 'Mud! The farmer is gaining!';
          world.messageTimer = 1.2;
        }
      }
      continue;
    }
    if (overlap(box, obBox) && !ob.hitDone) {
      ob.hitDone = true;
      hurt(world, ob.kind);
      if (world.phase !== PHASE.playing) return;
    } else if (!overlap(box, obBox) && !ob.scored && ob.x + ob.w < TURKEY_X - TURKEY_W / 2) {
      ob.scored = true;
      world.score += OBSTACLES[ob.kind].score;
    }
  }

  // Pickups.
  for (const p of world.pickups) {
    if (p.taken) continue;
    const pb = { x: p.x - 20, y: p.y - 20, w: 40, h: 40 };
    if (overlap(box, pb)) {
      p.taken = true;
      if (p.kind === 'corn') {
        world.combo += 1;
        world.score += CORN_SCORE + Math.min(world.combo, 8) * 5;
        world.gap = Math.min(100, world.gap + GAP_CORN);
        world.events.push('corn');
      } else {
        world.score += FEATHER_SCORE;
        if (world.lives < START_LIVES) world.lives += 1;
        world.events.push('feather');
        world.message = 'Golden feather! +1 heart!';
        world.messageTimer = 1.4;
      }
    }
  }

  // Drifting leaves, purely for looks.
  world.leafTimer -= dt;
  if (world.leafTimer <= 0) {
    world.leafTimer = 0.25 + rng() * 0.5;
    world.events.push('leaf');
  }
}

/** The title screen runs a harmless demo: the turkey jogs, nothing hurts. */
function stepTitle(world, dt) {
  world.time += dt;
  const t = world.turkey;
  t.runCycle += dt * 11;
  world.distancePx += BASE_SPEED * dt;
  world.spawnIn -= BASE_SPEED * dt;
  if (world.spawnIn <= 0) spawnObstacle(world);
  for (const ob of world.obstacles) ob.x -= BASE_SPEED * dt;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  for (const p of world.pickups) p.x -= BASE_SPEED * dt;
  world.pickups = world.pickups.filter((p) => p.x > -60);
  world.leafTimer -= dt;
  if (world.leafTimer <= 0) {
    world.leafTimer = 0.3 + world.rng() * 0.5;
    world.events.push('leaf');
  }
}

export function stepWorld(world, input, dt) {
  world.events.length = 0;
  if (world.phase === PHASE.playing) stepPlaying(world, input, dt);
  else if (world.phase === PHASE.title) stepTitle(world, dt);
  // paused / caught / escaped: the world holds still; particles keep going.
}

export function distanceM(world) {
  return Math.floor(world.distancePx / PX_PER_M);
}

export function farmerX(world) {
  // The farmer runs behind the turkey; the gap sets how close he is.
  return TURKEY_X - 110 - world.gap * 1.6;
}

/** The autopilot: jumps the next jumpable hazard, slides under nothing
 * (there is nothing to slide under yet), and otherwise jogs along. Used
 * by the deterministic screenshot scenes. */
export function autopilotInput(world) {
  const input = {
    jump: false, jumpPressed: false, slide: false, slidePressed: false,
    sprint: false, slow: false, pausePressed: false, restartPressed: false,
    mutePressed: false, confirmPressed: false, mouseX: 0, mouseY: 0,
    clicked: false, clickX: 0, clickY: 0, pointerDown: false,
  };
  const t = world.turkey;
  if (!t.grounded || world.phase !== PHASE.playing) return input;
  let nearest = null;
  for (const ob of world.obstacles) {
    if (ob.kind === 'puddle') continue; // mud only slows: run through it
    if (ob.x + ob.w < TURKEY_X - 31) continue; // already past the turkey
    if (!nearest || ob.x < nearest.x) nearest = ob;
  }
  if (!nearest) return input;
  // A knife still hanging in the sky is waited out — hop it once the
  // blade has landed.
  if (nearest.kind === 'knife' && nearest.state === 'warn') return input;
  // A low branch is slid under, never jumped: duck as it arrives.
  if (nearest.kind === 'branch') {
    const speed = world.speed;
    const timeToOverlap = (nearest.x - (TURKEY_X + TURKEY_W / 2)) / speed;
    // Duck late: the slide must still be going when the limb finishes
    // passing, so start it just before it arrives.
    if (timeToOverlap > -0.05 && timeToOverlap < 0.08 && !world.turkey.sliding) {
      input.slide = true;
      input.slidePressed = true;
    }
    return input;
  }
  // Jump inside the window where the turkey is high enough for the whole
  // pass: it must rise above the obstacle's top before the obstacle
  // reaches it, and stay above it until the obstacle has passed under.
  // (Puddles are skipped above on purpose: mud only slows, so run through.)
  const box = obstacleBox(nearest);
  if (!box) return input;
  const needY = GROUND_Y - box.y; // height the turkey must reach
  const v0 = -JUMP_VY;
  const halfG = GRAVITY / 2;
  const disc = v0 * v0 - 4 * halfG * needY;
  if (disc <= 0) return input; // cannot clear it: do not jump into it
  const rise = (v0 - Math.sqrt(disc)) / (2 * halfG);
  const airTime = (2 * v0) / GRAVITY;
  const speed = world.speed;
  const timeToOverlap = (nearest.x - (TURKEY_X + TURKEY_W / 2)) / speed;
  const overlapTime = (nearest.w + TURKEY_W) / speed;
  if (timeToOverlap > rise + 0.01 && timeToOverlap < airTime - rise - overlapTime - 0.03) {
    input.jump = true;
    input.jumpPressed = true;
  }
  return input;
}

export { PHASE };
