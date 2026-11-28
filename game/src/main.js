// TURKEY RUN — entry point. Owns the frame loop, the screen buttons, the
// sounds and the two handles the play-test reads: window.__turkeyrun (the
// live state) and window.__shotReady (true once a ?shot= scene is staged).
import { VIEW_W, VIEW_H, STEP, PHASE } from './config.js';
import { createWorld, startRun, toTitle, stepWorld, distanceM } from './world.js';
import { drawWorld, buttonsFor, drawButton } from './draw.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const world = createWorld();
const input = createInput(canvas);
const audio = createAudio();
const particles = createParticles();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);
const MUTE_BTN = { x: VIEW_W - 118, y: 104, w: 86, h: 26 };

let lastPhase = world.phase;
let acc = 0;
let lastT = 0;

function hitButton(buttons, x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function announce() {
  if (world.phase === lastPhase) return;
  lastPhase = world.phase;
  const lines = {
    [PHASE.title]: 'TURKEY RUN title screen. Press Enter or click Start the Run.',
    [PHASE.playing]: `Run in progress. Score ${Math.floor(world.score)}, ${distanceM(world)} metres, ${world.lives} hearts.`,
    [PHASE.paused]: 'Paused.',
    [PHASE.caught]: `Caught! Final score ${Math.floor(world.score)}. Press R to run again.`,
    [PHASE.escaped]: `Escaped! Final score ${Math.floor(world.score)}. Press R to run again.`,
  };
  statusEl.textContent = lines[world.phase] || '';
}

function playEvents() {
  for (const ev of world.events) {
    if (ev === 'jump') audio.jump();
    else if (ev === 'hit') audio.thud();
    else if (ev === 'corn') audio.cluck();
    else if (ev === 'feather') audio.feather();
    else if (ev === 'caught') audio.caught();
    else if (ev === 'escaped') audio.escaped();
    else if (ev === 'gobble') audio.gobble();
    else if (ev === 'leaf') {
      particles.leaf(Math.random() * VIEW_W, -12, -20 - Math.random() * 40);
    }
  }
}

function drawMuteButton() {
  const muted = audio.muted;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(muted ? 'SOUND OFF' : 'SOUND ON', MUTE_BTN.x + MUTE_BTN.w / 2, MUTE_BTN.y + MUTE_BTN.h / 2 + 1);
  ctx.restore();
}

function render() {
  drawWorld(ctx, world, particles);
  const buttons = buttonsFor(world);
  for (const b of buttons) {
    const hover = false;
    drawButton(ctx, b, hover);
  }
  drawMuteButton();
  announce();
}

function handleInput(snap) {
  // Mute first: it works on every screen.
  if (snap.mutePressed) {
    audio.toggleMute();
    world.muted = audio.muted;
  }
  const inMute = snap.clicked
    && snap.clickX >= MUTE_BTN.x && snap.clickX <= MUTE_BTN.x + MUTE_BTN.w
    && snap.clickY >= MUTE_BTN.y && snap.clickY <= MUTE_BTN.y + MUTE_BTN.h;
  if (inMute) {
    audio.toggleMute();
    world.muted = audio.muted;
    snap.clicked = false;
  }

  const buttons = buttonsFor(world);
  const clickedButton = snap.clicked ? hitButton(buttons, snap.clickX, snap.clickY) : null;

  if (world.phase === PHASE.title) {
    if (clickedButton === 'start' || snap.confirmPressed || snap.clicked) {
      audio.unlock();
      audio.click();
      startRun(world);
    }
    return snap;
  }
  if (world.phase === PHASE.playing) {
    if (snap.pausePressed) {
      world.phase = PHASE.paused;
      return snap;
    }
    // Clicking the field (not a button) jumps, like tapping on a phone.
    if (snap.clicked && !clickedButton) {
      snap.jump = true;
      snap.jumpPressed = true;
    }
    return snap;
  }
  if (world.phase === PHASE.paused) {
    if (clickedButton === 'resume' || snap.pausePressed || snap.confirmPressed) {
      audio.click();
      world.phase = PHASE.playing;
    } else if (clickedButton === 'restart' || snap.restartPressed) {
      audio.click();
      startRun(world);
    } else if (clickedButton === 'title') {
      audio.click();
      toTitle(world);
    }
    return snap;
  }
  // caught / escaped
  if (clickedButton === 'restart' || snap.restartPressed || snap.confirmPressed) {
    audio.click();
    startRun(world);
  } else if (clickedButton === 'title') {
    audio.click();
    toTitle(world);
  }
  return snap;
}

function frame(t) {
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0);
  lastT = t;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    const snap = handleInput(input.snapshot());
    stepWorld(world, snap, STEP);
    playEvents();
    acc -= STEP;
    steps += 1;
  }
  particles.step(dt);
  render();
  requestAnimationFrame(frame);
}

// A ?shot= scene is staged synchronously and frozen: the same seed always
// gives the same frame, and __shotReady tells the screenshot run it is done.
if (shotName) {
  stageShot(world, shotName, particles);
  world.events.length = 0;
  render();
  window.__shotReady = true;
} else {
  requestAnimationFrame((t) => {
    lastT = t;
    requestAnimationFrame(frame);
  });
}

window.__turkeyrun = {
  get state() {
    return {
      phase: world.phase,
      score: Math.floor(world.score),
      distanceM: distanceM(world),
      lives: world.lives,
      gap: Math.round(world.gap * 10) / 10,
      best: world.best,
      obstacles: world.obstacles.length,
      speed: Math.round(world.speed),
    };
  },
  start() {
    startRun(world);
  },
  toTitle() {
    toTitle(world);
  },
  world,
};
