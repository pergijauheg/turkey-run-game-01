// Gobble Dash — tuning numbers in one place.
// The whole game runs on a fixed logical stage of 1280x720 and is scaled to fit the window.
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const GROUND_Y = 612; // y of the dirt the turkey runs on

export const PLAYER_X = 230; // the turkey stays near this x; the world scrolls past it
export const GRAVITY = 2400; // px/s^2 pulling the turkey back down
export const JUMP_VELOCITY = -1000; // px/s at the top of a jump
export const DOUBLE_JUMP_VELOCITY = -860; // a second jump is allowed mid-air
export const SLIDE_TIME = 0.55; // seconds a slide lasts

export const ESCAPE_DISTANCE = 1200; // metres to the forest gate: reach it and you escape
export const START_LIVES = 3;
export const BASE_SPEED = 330; // px/s of world scroll at the start
export const MAX_SPEED = 640; // px/s once the run gets frantic
export const SPEED_PER_METRE = 0.22; // scroll speeds up this much per metre run

export const FARMER_START_GAP = 300; // px behind the turkey when the run begins
export const FARMER_CATCH_GAP = 46; // px: closer than this and the farmer grabs the turkey
export const FARMER_MAX_GAP = 420; // px: the farmer never falls further back than this
export const HIT_GAP_COST = 95; // px the farmer gains each time the turkey stumbles
export const GAP_RECOVERY = 14; // px/s the gap re-opens while running clean

export const CORN_SCORE = 50;
export const FEATHER_SCORE = 100;
export const METRE_SCORE = 1; // one point per metre survived

export const PALETTE = {
  skyTop: '#ff9d5c',
  skyMid: '#ffb37a',
  skyLow: '#ffd9a0',
  sun: '#fff3b0',
  hillFar: '#c98a4b',
  hillNear: '#a86f35',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  grass: '#7da23c',
  grassDark: '#5d7f2c',
  barn: '#b03a2e',
  barnRoof: '#7e2a20',
  leaf: '#e07b39',
  leaf2: '#f2b134',
  hud: '#fff7e6',
  hudDark: '#4a2c14',
  danger: '#e63946',
};
