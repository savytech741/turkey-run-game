// TURKEY RUN — Gobble or Get Gobbled. Shared tuning for the whole game.
// One bird, one farmer, one oven, and 1500 metres of autumn farm between
// the turkey and the forest. Everything here is a number the world step
// reads; nothing here knows how to draw.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2200;
export const JUMP_VY = -1050;
export const BASE_SPEED = 270;
export const MAX_SPEED = 540;
export const GOAL_M = 1500;
export const PX_PER_M = 50;
export const START_LIVES = 3;
export const START_GAP = 72; // farmer gap, 0..100. 0 means caught.
export const GAP_DECAY = 0.55; // points per second the farmer gains
export const GAP_HIT = 18; // gap lost on a hit
export const GAP_CORN = 4; // gap regained per corn
export const GAP_SPRINT = 2.5; // gap regained per second of sprinting
export const SLIDE_TIME = 0.7;
export const INVULN_TIME = 1.6;
export const CORN_SCORE = 50;
export const FEATHER_SCORE = 250;

// How far ahead the world spawns its trouble, in pixels.
export const SPAWN_AHEAD = VIEW_W + 120;

// Obstacle kinds, each with its own shape and dodge.
export const OBSTACLES = {
  haybale: { w: 74, h: 64, score: 10 },
  fence: { w: 56, h: 78, score: 10 },
  oven: { w: 96, h: 110, score: 25 },
  knife: { w: 46, h: 120, score: 25 }, // a blade that drops from above
  puddle: { w: 130, h: 14, score: 0 }, // mud: slows, never hurts
  branch: { w: 70, h: 32, score: 15 }, // low limb: slide under it, never jump
};

export const PHASE = {
  title: 'title',
  playing: 'playing',
  paused: 'paused',
  caught: 'caught',
  escaped: 'escaped',
};

export const STEP = 1 / 60;
