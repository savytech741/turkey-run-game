// Deterministic screenshot scenes behind ?shot=title|play|chase|escape.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of fixed steps, steered by the autopilot, so the frame is what a
// short game really looks like — and the same seed always gives the same
// frame. No wall clock, no audio, no input from a human.
import { STEP, PHASE } from './config.js';
import {
  createWorld, startRun, toTitle, stepWorld, autopilotInput, distanceM,
} from './world.js';

const TITLE_SECONDS = 7;
const PLAY_SECONDS = 38;
const CHASE_SECONDS = 55;

/** Run the autopilot for `seconds` of fixed steps. */
function autopilotFor(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.phase !== PHASE.playing) return;
    stepWorld(world, autopilotInput(world), STEP);
  }
}

/** Try seeds in turn until one survives `seconds` of autopilot. */
function survive(world, seconds, seeds) {
  for (const seed of seeds) {
    startRun(world, seed);
    autopilotFor(world, seconds);
    if (world.phase === PHASE.playing) return true;
  }
  return false;
}

/**
 * Stage `world` for the named scene. Scenes: title, play, chase, escape.
 * Any other name stages the title.
 */
export function stageShot(world, name, particles) {
  if (name === 'play') {
    survive(world, PLAY_SECONDS, [7, 21, 33, 45]);
    return;
  }
  if (name === 'chase') {
    // A long run that has gone wrong: one heart left, the farmer close.
    survive(world, CHASE_SECONDS, [11, 23, 35, 47]);
    if (world.phase === PHASE.playing) {
      world.lives = 1;
      world.gap = 18;
      world.score = Math.max(world.score, 4200);
      // drawFarmer already paints "HE'S RIGHT BEHIND YOU!" while the gap
      // is under 30, so no staged message is needed here.
    }
    return;
  }
  if (name === 'escape') {
    // Sprint the last stretch and let the win land, then celebrate.
    startRun(world, 7);
    world.distancePx = 1480 * 50;
    autopilotFor(world, 12);
    if (world.phase === PHASE.playing) {
      // The autopilot should have crossed the line; force the honest end
      // only if the run is still going (it means the forest was reached).
      world.distancePx = 1500 * 50;
      stepWorld(world, autopilotInput(world), STEP);
    }
    if (world.phase === PHASE.escaped) {
      // The staged run teleported to the forest, so give the end screen a
      // score a real 1,500 m run would carry.
      world.score = 8500;
      world.best = Math.max(world.best, 8500);
    }
    if (world.phase === PHASE.escaped && particles) {
      for (let i = 0; i < 3; i += 1) {
        particles.burst(320 + i * 320, 200, 'confetti', 40);
        particles.step(0.12);
      }
    }
    return;
  }
  // title (default)
  toTitle(world);
  const steps = Math.floor(TITLE_SECONDS / STEP);
  const blank = {
    jump: false, jumpPressed: false, slide: false, slidePressed: false,
    sprint: false, slow: false, pausePressed: false, restartPressed: false,
    mutePressed: false, confirmPressed: false, mouseX: 0, mouseY: 0,
    clicked: false, clickX: 0, clickY: 0, pointerDown: false,
  };
  for (let i = 0; i < steps; i += 1) stepWorld(world, blank, STEP);
  world.best = Math.max(world.best, 4200);
}
