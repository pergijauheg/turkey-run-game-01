// The farm the turkey runs through: obstacles, pickups and falling leaves.
// Obstacles: fence (jump), hay bale (high jump), oven (big hot jump), pumpkin (small
// jump) and the carving knife (falls from the sky with a warning shadow — don't stand
// under it). Pickups: corn cobs (+50) and rare golden feathers (+100).
import { GROUND_Y, STAGE_W, CORN_SCORE, FEATHER_SCORE } from './config.js';
import { makeRng, pickWeighted, range } from './random.js';

export function createWorld(seed) {
  return {
    rng: makeRng(seed),
    obstacles: [], // {kind, x, w, h, y?, vy?, stuck?, phase}
    pickups: [], // {kind, x, y, taken, bob}
    leaves: [], // {x, y, s, spin, vy}
    spawnTimer: 1.1, // seconds until the next obstacle
    distanceSincePickup: 0,
  };
}

function spawnObstacle(world, difficulty) {
  const rng = world.rng;
  const kind = pickWeighted(rng, [
    [26, 'fence'],
    [22, 'hay'],
    [16, 'oven'],
    [18, 'pumpkin'],
    [18, 'knife'],
  ]);
  const x = STAGE_W + 80;
  if (kind === 'fence') world.obstacles.push({ kind, x, w: 26, h: 78 });
  else if (kind === 'hay') world.obstacles.push({ kind, x, w: 64, h: 92 });
  else if (kind === 'oven') world.obstacles.push({ kind, x, w: 84, h: 104 });
  else if (kind === 'pumpkin') world.obstacles.push({ kind, x, w: 46, h: 40 });
  else {
    // A carving knife drops from the sky onto a spot ahead of the turkey, scrolling
    // with the world as it falls so its red warning shadow is visible on-screen.
    world.obstacles.push({ kind: 'knife', x: 230 + range(rng, 480, 720), w: 16, h: 96, y: -140, vy: 0, stuck: false });
  }
  // Corn often trails an obstacle so a good jump is rewarded.
  if (rng() < 0.55) {
    const n = 1 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({ kind: 'corn', x: x + 60 + i * 44, y: GROUND_Y - 130 - (i % 2) * 40, taken: false, bob: rng() * 6 });
    }
  } else if (rng() < 0.18) {
    world.pickups.push({ kind: 'feather', x: x + 80, y: GROUND_Y - 190, taken: false, bob: 0 });
  }
  // Next spawn sooner as the run gets harder.
  world.spawnTimer = range(rng, Math.max(0.55, 1.35 - difficulty * 0.5), Math.max(0.9, 2.1 - difficulty * 0.7));
}

export function updateWorld(world, dt, speed, distance, difficulty) {
  const rng = world.rng;
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) spawnObstacle(world, difficulty);

  for (const o of world.obstacles) {
    if (o.kind === 'knife') {
      if (!o.stuck) {
        o.vy += 2400 * dt;
        o.y += o.vy * dt;
        o.x -= speed * dt; // it falls while the world scrolls, so it lands ahead, on-screen
        if (o.y >= GROUND_Y - o.h) {
          o.y = GROUND_Y - o.h;
          o.stuck = true;
        }
      } else {
        o.x -= speed * dt;
      }
    } else {
      o.x -= speed * dt;
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -220);

  for (const p of world.pickups) {
    p.x -= speed * dt;
    p.bob += dt * 4;
  }
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -80);

  // Autumn leaves drifting down.
  if (rng() < dt * 6) {
    world.leaves.push({ x: range(rng, 0, STAGE_W), y: -12, s: range(rng, 5, 11), spin: range(rng, -2, 2), vy: range(rng, 30, 70) });
  }
  for (const l of world.leaves) {
    l.y += l.vy * dt;
    l.x += Math.sin(l.y * 0.02 + l.spin) * 24 * dt;
  }
  world.leaves = world.leaves.filter((l) => l.y < 740);
}

export function obstacleHitbox(o) {
  if (o.kind === 'knife') {
    if (!o.stuck) return null; // still falling: only its shadow warns you
    return { x: o.x - 6, y: GROUND_Y - 84, w: 14, h: 84 };
  }
  const h = o.h;
  return { x: o.x - o.w / 2 + 4, y: GROUND_Y - h + 6, w: o.w - 8, h: h - 6 };
}

// A falling knife is dangerous only where its shadow is: standing there when it lands hurts.
export function knifeLandingDanger(o) {
  if (o.kind !== 'knife' || o.stuck) return null;
  return { x: o.x - 26, y: GROUND_Y - 6, w: 52, h: 6 };
}

export function pickupHitbox(p) {
  return { x: p.x - 22, y: p.y - 22, w: 44, h: 44 };
}

export function pickupScore(kind) {
  return kind === 'feather' ? FEATHER_SCORE : CORN_SCORE;
}

// --- drawing ----------------------------------------------------------------

export function drawWorld(ctx, world, time) {
  // Falling leaves behind everything.
  for (const l of world.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.spin * time * 0.4);
    ctx.fillStyle = l.s % 2 === 0 ? '#e07b39' : '#f2b134';
    ctx.beginPath();
    ctx.ellipse(0, 0, l.s, l.s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const p of world.pickups) {
    const bobY = p.y + Math.sin(p.bob) * 5;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x, bobY);
      ctx.rotate(Math.sin(p.bob * 0.5) * 0.2);
      ctx.fillStyle = '#f7c948';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a91c';
      for (let r = -1; r <= 1; r++) {
        ctx.fillRect(-7, r * 9, 14, 2);
      }
      ctx.fillStyle = '#5d7f2c';
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.lineTo(-14, 26);
      ctx.lineTo(-2, 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Golden feather, glowing and spinning.
      ctx.save();
      ctx.translate(p.x, bobY);
      ctx.rotate(Math.sin(p.bob * 0.7) * 0.4);
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 20, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 20);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const o of world.obstacles) {
    if (o.kind === 'fence') {
      const x = o.x;
      const top = GROUND_Y - o.h;
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(x - 13, top, 7, o.h);
      ctx.fillRect(x + 6, top, 7, o.h);
      ctx.fillStyle = '#9c6228';
      ctx.fillRect(x - 22, top + 8, 44, 9);
      ctx.fillRect(x - 22, top + 34, 44, 9);
      ctx.fillRect(x - 22, top + 58, 44, 9);
    } else if (o.kind === 'hay') {
      const x = o.x;
      const top = GROUND_Y - o.h;
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(x, GROUND_Y - 34, 36, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(x - 36, GROUND_Y - 34, 72, 34);
      ctx.strokeStyle = '#b57f22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, GROUND_Y - 34, 26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 30, GROUND_Y - 10);
      ctx.lineTo(x + 30, GROUND_Y - 10);
      ctx.stroke();
    } else if (o.kind === 'oven') {
      const x = o.x;
      const top = GROUND_Y - o.h;
      // The dreaded oven: black iron box, glowing door, chimney smoke.
      ctx.fillStyle = '#2b2b30';
      ctx.beginPath();
      ctx.roundRect(x - 42, top, 84, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#1a1a1e';
      ctx.fillRect(x - 42, top, 84, 14);
      // Chimney.
      ctx.fillStyle = '#3d3d44';
      ctx.fillRect(x + 18, top - 34, 20, 36);
      ctx.fillStyle = 'rgba(220,220,220,0.5)';
      for (let i = 0; i < 3; i++) {
        const sy = top - 44 - ((time * 30 + i * 22) % 66);
        ctx.beginPath();
        ctx.arc(x + 28 + Math.sin(time * 2 + i) * 5, sy, 7 + i * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glowing door with a turkey-shaped warning.
      ctx.fillStyle = '#ff7b2f';
      ctx.beginPath();
      ctx.roundRect(x - 22, top + 44, 44, 52, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(x, top + 70, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2b30';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', x, top + 30);
      // Fire licking out of the door bottom.
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.moveTo(x - 16, top + 96);
      ctx.quadraticCurveTo(x - 7, top + 78, x, top + 96);
      ctx.quadraticCurveTo(x + 7, top + 80, x + 16, top + 96);
      ctx.closePath();
      ctx.fill();
    } else if (o.kind === 'pumpkin') {
      const x = o.x;
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y - 20, 24, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85a17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x - 8, GROUND_Y - 20, 8, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 8, GROUND_Y - 20, 8, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#5d7f2c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 38);
      ctx.quadraticCurveTo(x + 4, GROUND_Y - 48, x + 10, GROUND_Y - 46);
      ctx.stroke();
    } else if (o.kind === 'knife') {
      if (!o.stuck) {
        // Warning shadow on the ground where it will land.
        const t = Math.max(0, Math.min(1, (o.y + 140) / (GROUND_Y - o.h + 140)));
        ctx.fillStyle = `rgba(230, 57, 70, ${0.25 + t * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(o.x, GROUND_Y - 2, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e63946';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', o.x, GROUND_Y - 14);
      }
      // The carving knife itself: silver blade, dark handle.
      const x = o.x;
      const y = o.y;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.12);
      ctx.fillStyle = '#3a3a40';
      ctx.beginPath();
      ctx.roundRect(-6, -14, 12, 30, 4);
      ctx.fill();
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath();
      ctx.moveTo(-7, 14);
      ctx.lineTo(7, 14);
      ctx.lineTo(0, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-4, 20);
      ctx.lineTo(2, 20);
      ctx.lineTo(0, 80);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}
