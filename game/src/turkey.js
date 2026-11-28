// The turkey: physics, stumble/invincibility, and its hand-drawn canvas art.
// It runs in place at PLAYER_X while the farm scrolls past; jump, double-jump and slide.
import {
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  DOUBLE_JUMP_VELOCITY,
  PLAYER_X,
  SLIDE_TIME,
} from './config.js';

export function createTurkey() {
  return {
    x: PLAYER_X,
    y: GROUND_Y,
    vy: 0,
    jumps: 0, // jumps used since leaving the ground (0, 1 or 2)
    sliding: false,
    slideTimer: 0,
    stumbleTimer: 0, // seconds of wobble after a hit
    invincibleTimer: 0, // seconds of flashing safety after a hit
    runPhase: 0, // leg animation clock
    dead: false,
  };
}

// The collision box is deliberately smaller than the drawing, so near misses feel fair.
export function turkeyHitbox(t) {
  if (t.sliding) return { x: t.x - 34, y: t.y - 34, w: 78, h: 34 };
  return { x: t.x - 26, y: t.y - 62, w: 62, h: 62 };
}

export function updateTurkey(t, input, dt, running) {
  if (t.invincibleTimer > 0) t.invincibleTimer -= dt;
  if (t.stumbleTimer > 0) t.stumbleTimer -= dt;
  if (!running) return null;

  t.runPhase += dt * 11;
  const onGround = t.y >= GROUND_Y;
  let action = null;

  // Jump (or double-jump mid-air), then ALWAYS fall through to gravity and
  // movement below: an early return here would freeze the turkey on the ground
  // whenever jump stays pressed for more than one frame.
  if (input.jumpPressed()) {
    if (onGround) {
      t.vy = JUMP_VELOCITY;
      t.jumps = 1;
      t.sliding = false;
      t.slideTimer = 0;
      action = 'jump';
    } else if (t.jumps === 1) {
      t.vy = DOUBLE_JUMP_VELOCITY;
      t.jumps = 2;
      action = 'double';
    }
  }

  if (onGround && input.slideHeld() && !t.sliding) {
    t.sliding = true;
    t.slideTimer = SLIDE_TIME;
  }
  if (t.sliding) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0 || !input.slideHeld()) t.sliding = false;
  }

  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.jumps = 0;
  }
  return action;
}

export function stumbleTurkey(t) {
  t.stumbleTimer = 0.6;
  t.invincibleTimer = 1.4;
}

// --- drawing ----------------------------------------------------------------

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTurkey(ctx, t, time) {
  const x = t.x;
  const y = t.y;
  const air = y < GROUND_Y - 4;
  const legSwing = air ? 0.5 : Math.sin(t.runPhase) * 0.55;
  const wobble = t.stumbleTimer > 0 ? Math.sin(time * 40) * 0.08 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wobble);
  // Flash while invincible so the player can see the safe window.
  if (t.invincibleTimer > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;

  // Tail feathers, fanned behind.
  const tailColors = ['#8d4b2a', '#b5651d', '#d98e32', '#a34a24', '#c97b2d'];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    const flap = air ? Math.sin(time * 9 + i) * 0.12 : Math.sin(t.runPhase * 0.5 + i) * 0.05;
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(a + flap);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.ellipse(0, -46, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const hipY = -18;
  for (const s of [-1, 1]) {
    const swing = legSwing * s;
    ctx.beginPath();
    ctx.moveTo(-4 + s * 6, hipY);
    ctx.lineTo(-4 + s * 6 + swing * 16, 0);
    ctx.stroke();
    // Three-toed foot.
    ctx.beginPath();
    ctx.moveTo(-4 + s * 6 + swing * 16, 0);
    ctx.lineTo(-4 + s * 6 + swing * 16 + 9, -2);
    ctx.moveTo(-4 + s * 6 + swing * 16, 0);
    ctx.lineTo(-4 + s * 6 + swing * 16 - 8, -2);
    ctx.stroke();
  }

  // Body: a plump brown oval, lighter belly.
  ctx.fillStyle = '#6e3f1d';
  ellipse(ctx, 0, -38, 34, 30);
  ctx.fillStyle = '#8d5a30';
  ellipse(ctx, 6, -32, 24, 20);

  // Wing, flapping harder in the air.
  const wingFlap = air ? Math.sin(time * 14) * 0.5 - 0.3 : Math.sin(t.runPhase) * 0.12;
  ctx.save();
  ctx.translate(-6, -42);
  ctx.rotate(wingFlap);
  ctx.fillStyle = '#5a3016';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#8d5a30';
  ctx.fillRect(20, -78, 12, 30);
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, 28, -84, 13, 13);
  // Beak.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(38, -86);
  ctx.lineTo(52, -82);
  ctx.lineTo(38, -78);
  ctx.closePath();
  ctx.fill();
  // Wattle and snood (the red bits that make it a turkey).
  ctx.fillStyle = '#d63030';
  ctx.beginPath();
  ctx.ellipse(34, -74, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(38, -96, 4, 10);
  // Eye: wide and worried.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -88, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(31.5, -88, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Panicked sweat drop when the farmer is close.
  if (t.stumbleTimer > 0) {
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.ellipse(14, -102, 4, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
