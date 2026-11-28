// Gobble Dash — the game itself: state machine, loop, collisions, scoring and the
// deterministic screenshot modes (?shot=start|play|chase|end|win&seed=N).
import {
  STAGE_W,
  STAGE_H,
  GROUND_Y,
  ESCAPE_DISTANCE,
  START_LIVES,
  BASE_SPEED,
  MAX_SPEED,
  SPEED_PER_METRE,
  FARMER_START_GAP,
  FARMER_CATCH_GAP,
  FARMER_MAX_GAP,
  HIT_GAP_COST,
  GAP_RECOVERY,
  CORN_SCORE,
  FEATHER_SCORE,
} from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, updateTurkey, turkeyHitbox, stumbleTurkey, drawTurkey } from './turkey.js';
import { createFarmer, farmerCaught, drawFarmer } from './farmer.js';
import {
  createWorld,
  updateWorld,
  obstacleHitbox,
  knifeLandingDanger,
  pickupHitbox,
  pickupScore,
  drawWorld,
} from './world.js';
import { drawBackground } from './render.js';
import { drawHUD, drawTitle, drawEnd, drawPaused, buttonsFor } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot'); // null in normal play
const seed = Number(params.get('seed') || '7');
const hits = []; // every stumble, for the play-test driver

const state = {
  screen: 'title', // title | playing | caught | escaped
  paused: false,
  time: 0,
  distance: 0,
  bonus: 0, // points from corn and feathers
  corn: 0,
  lives: START_LIVES,
  speed: BASE_SPEED,
  best: loadBest(),
  endKind: null,
  shotFrozen: false,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(seed),
};

function loadBest() {
  try {
    return Number(localStorage.getItem('gobble-dash-best') || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem('gobble-dash-best', String(state.best));
  } catch {
    // Private mode or file:// without storage: best score just doesn't persist.
  }
}

function score() {
  return Math.floor(state.distance) + state.bonus;
}

function startRun() {
  state.screen = 'playing';
  state.paused = false;
  state.distance = 0;
  state.bonus = 0;
  state.corn = 0;
  state.lives = START_LIVES;
  state.speed = BASE_SPEED;
  state.endKind = null;
  state.turkey = createTurkey();
  state.farmer = createFarmer();
  // In screenshot mode the world seed is fixed so a run replays exactly;
  // in normal play every run gets a fresh random world.
  state.world = createWorld(shotMode ? seed : seed + Math.floor(Math.random() * 100000));
  state.turkey.runPhase = 0;
  if (!shotMode) {
    audio.unlock();
    audio.gobble();
  }
  announce('Run started! Jump the fences, dodge the knives, reach the forest!');
}

function endRun(kind) {
  state.screen = kind;
  state.endKind = kind;
  const s = score();
  if (s > state.best) {
    state.best = s;
    saveBest();
  }
  if (kind === 'escaped') {
    if (!shotMode) audio.win();
    announce(`You escaped! Score ${s}. Press R to run again.`);
  } else {
    if (!shotMode) audio.lose();
    announce(`Caught by the farmer! Score ${s}. Press R to run again.`);
  }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function hitObstacle(obstacle) {
  if (state.turkey.invincibleTimer > 0) return;
  state.lives -= 1;
  hits.push({
    kind: obstacle.kind,
    atMetre: Math.floor(state.distance),
    livesLeft: state.lives,
    farmerGap: Math.round(state.farmer.gap),
  });
  stumbleTurkey(state.turkey);
  state.farmer.gap = Math.max(FARMER_CATCH_GAP - 1, state.farmer.gap - HIT_GAP_COST);
  if (!shotMode) {
    audio.thud();
    audio.farmerShout();
  }
  // Remove the obstacle so one hit can't hurt twice.
  state.world.obstacles = state.world.obstacles.filter((o) => o !== obstacle);
  if (state.lives <= 0 || farmerCaught(state.farmer)) endRun('caught');
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlaying(dt, inputLike) {
  const t = state.turkey;
  const action = updateTurkey(t, inputLike, dt, true);
  if (action === 'jump' && !shotMode) audio.jump();
  if (action === 'double' && !shotMode) audio.doubleJump();

  state.speed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * SPEED_PER_METRE);
  state.distance += (state.speed * dt) / 50; // 50 px of scroll = 1 metre
  const difficulty = Math.min(1, state.distance / ESCAPE_DISTANCE);

  updateWorld(state.world, dt, state.speed, state.distance, difficulty);

  // The farmer slowly loses ground while the turkey runs clean.
  state.farmer.gap = Math.min(FARMER_MAX_GAP, state.farmer.gap + GAP_RECOVERY * dt);
  state.farmer.runPhase += dt * 12;

  const box = turkeyHitbox(t);
  const onGround = t.y >= GROUND_Y - 4;

  for (const o of [...state.world.obstacles]) {
    // A falling knife hurts only if you are standing where it lands.
    if (o.kind === 'knife' && !o.stuck) {
      const danger = knifeLandingDanger(o);
      if (o.y + o.h >= GROUND_Y - 30 && onGround && danger && rectsOverlap(box, danger)) {
        o.stuck = true;
        o.y = GROUND_Y - o.h;
        hitObstacle(o);
        continue;
      }
      if (o.y + o.h >= GROUND_Y - 4) {
        o.stuck = true;
        o.y = GROUND_Y - o.h;
        if (!shotMode) audio.knifeWhistle();
      }
      continue;
    }
    const hb = obstacleHitbox(o);
    if (hb && rectsOverlap(box, hb)) hitObstacle(o);
    if (state.screen !== 'playing') return;
  }

  for (const p of state.world.pickups) {
    if (!p.taken && rectsOverlap(box, pickupHitbox(p))) {
      p.taken = true;
      state.bonus += pickupScore(p.kind);
      if (p.kind === 'corn') {
        state.corn += 1;
        if (!shotMode) audio.corn();
      } else if (!shotMode) audio.feather();
    }
  }

  if (farmerCaught(state.farmer)) {
    endRun('caught');
    return;
  }
  if (state.distance >= ESCAPE_DISTANCE) {
    endRun('escaped');
  }
}

// --- a simple auto-player used only by the deterministic screenshot modes -------
// Jumps when an obstacle is ~175 px ahead: any earlier and the turkey lands on top
// of it (one jump carries ~280 px). Double-jumps while descending if the obstacle
// is still ahead — that is what clears the wide oven. Falling knives are ignored
// until they stick: they land well ahead of the turkey.
function aiInput() {
  let jump = false;
  const t = state.turkey;
  for (const o of state.world.obstacles) {
    if (o.kind === 'knife' && !o.stuck) continue;
    const ahead = o.x - t.x;
    if (ahead > -10 && ahead < 175 && t.y >= GROUND_Y - 4 && t.jumps < 2) jump = true;
    if (ahead > -10 && ahead < 130 && t.y < GROUND_Y - 4 && t.jumps === 1 && t.vy > 0) jump = true;
  }
  return {
    jumpPressed: () => {
      const j = jump;
      jump = false;
      return j;
    },
    slideHeld: () => false,
  };
}

function simulate(seconds, useAi) {
  const dt = 1 / 60;
  const steps = Math.floor(seconds / dt);
  for (let i = 0; i < steps; i++) {
    if (state.screen !== 'playing') break;
    updatePlaying(dt, useAi ? aiInput() : { jumpPressed: () => false, slideHeld: () => false });
  }
}

// Simulate a run of about `seconds` with the auto-player, retrying from the start
// with a slightly shorter run until the turkey is on the ground at the freeze
// moment — so the screenshot shows it running, not frozen mid-jump. The world
// seed is fixed in shot mode, so every retry replays the same run.
function runUntilGrounded(seconds) {
  const tries = [seconds, seconds - 0.3, seconds - 0.6, seconds - 0.9, seconds - 1.2, seconds - 1.5];
  for (const t of tries) {
    startRun();
    simulate(t, true);
    if (state.screen === 'playing' && state.turkey.y >= GROUND_Y - 4) return;
  }
  startRun();
  simulate(seconds, true);
}

function setupShotMode() {
  startRun();
  if (shotMode === 'play') {
    runUntilGrounded(6);
  } else if (shotMode === 'chase') {
    runUntilGrounded(8);
    // The farmer is right behind: close the gap and wobble the turkey, but do not
    // flash it invincible (the flash would hide the turkey in the screenshot).
    state.farmer.gap = 105;
    state.turkey.stumbleTimer = 0.6;
  } else if (shotMode === 'end') {
    simulate(60, false); // never jumps: the farmer catches the turkey
    if (state.screen === 'playing') endRun('caught');
  } else if (shotMode === 'win') {
    simulate(240, true); // a clean run all the way to the forest
    if (state.screen === 'playing') endRun('escaped');
  }
  // start / unknown: stay on the title screen.
  if (shotMode === 'start') {
    state.screen = 'title';
    state.turkey = createTurkey();
    state.farmer = createFarmer();
    state.world = createWorld(seed);
  }
  state.shotFrozen = true;
}

// --- rendering -----------------------------------------------------------------

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}

function render() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  const ox = (canvas.width - STAGE_W * scale) / 2;
  const oy = (canvas.height - STAGE_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1d1208';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);

  drawBackground(ctx, state.distance, state.time);
  drawWorld(ctx, state.world, state.time);
  if (state.screen !== 'title' || state.time > 0) drawFarmer(ctx, state.farmer, state.time);
  drawTurkey(ctx, state.turkey, state.time);

  if (state.screen === 'playing') {
    drawHUD(ctx, {
      score: score(),
      distance: state.distance,
      lives: state.lives,
      farmerGap: state.farmer.gap,
      muted: audio.isMuted(),
      level: 1 + Math.floor(state.distance / 300),
      time: state.time,
    });
    if (state.paused) drawPaused(ctx);
  } else if (state.screen === 'title') {
    drawTitle(ctx, { best: state.best }, hoverId);
  } else {
    drawEnd(
      ctx,
      { endKind: state.endKind, score: score(), distance: state.distance, corn: state.corn, best: state.best },
      hoverId,
    );
  }
  void dpr;
}

let hoverId = null;
function updateHover() {
  hoverId = null;
}

// --- main loop -----------------------------------------------------------------

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  if (!state.shotFrozen) {
    // Global keys.
    if (input.wasPressed('KeyM')) audio.toggleMute();
    if (input.wasPressed('KeyP') && state.screen === 'playing') state.paused = !state.paused;

    if (state.screen === 'title') {
      state.turkey.runPhase += dt * 6;
      if (input.jumpPressed() || input.wasPressed('Enter') || input.anyClick()) startRun();
      for (const c of input.takeClicks()) {
        if (buttonsFor('title').some((b) => c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h)) startRun();
      }
    } else if (state.screen === 'playing' && !state.paused) {
      updatePlaying(dt, input);
    } else if (state.screen === 'caught' || state.screen === 'escaped') {
      if (input.wasPressed('KeyR', 'Enter', 'Space')) startRun();
      for (const c of input.takeClicks()) {
        if (
          buttonsFor(state.screen).some((b) => c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h)
        ) {
          startRun();
        }
      }
    } else {
      input.takeClicks();
      input.clearTransient();
    }
  }

  updateHover();
  render();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
if (shotMode) setupShotMode();
// Test hook (read-only state for the play-test driver, not part of gameplay).
window.__gobble = { state, score, hits };
requestAnimationFrame(frame);
