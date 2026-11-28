// The farmer: he runs in from the left and never stops. The gap between him and the
// turkey is the real health bar — every stumble lets him close in, clean running
// slowly opens the gap again. At zero gap he grabs the turkey and the run ends.
import { FARMER_START_GAP, FARMER_CATCH_GAP, FARMER_MAX_GAP, GROUND_Y, PLAYER_X } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_START_GAP, // px behind the turkey
    runPhase: 0,
    shoutTimer: 0,
  };
}

export function updateFarmer(f, dt, running) {
  f.runPhase += dt * 12;
  if (f.shoutTimer > 0) f.shoutTimer -= dt;
  if (!running) return;
  // The farmer gains a little whenever the turkey is airborne too long (showboating),
  // and the main gap changes are driven by hits and clean running in main.js.
}

export function farmerCaught(f) {
  return f.gap <= FARMER_CATCH_GAP;
}

export function drawFarmer(ctx, f, time) {
  const x = PLAYER_X - f.gap;
  if (x < -160) return; // fully off-screen to the left: nothing to draw
  const y = GROUND_Y;
  const swing = Math.sin(f.runPhase) * 0.6;

  ctx.save();
  ctx.translate(x, y);

  // Legs: blue overalls, pumping.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 5, -34);
    ctx.lineTo(s * 5 + Math.sin(f.runPhase + (s > 0 ? 0 : Math.PI)) * 18, -2);
    ctx.stroke();
  }
  // Boots.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-14 + Math.sin(f.runPhase) * 10, -8, 16, 8);
  ctx.fillRect(2 + Math.sin(f.runPhase + Math.PI) * 10, -8, 16, 8);

  // Body: red plaid shirt under denim overalls.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(-20, -78, 40, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-20, -62, 40, 32);
  ctx.fillStyle = '#d8c25a';
  ctx.fillRect(-3, -62, 6, 32); // overall straps
  ctx.fillRect(-20, -62, 40, 5);

  // Arms reaching forward, grabbing at the turkey.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(12, -70);
  ctx.lineTo(38 + Math.sin(f.runPhase * 2) * 6, -58 + Math.sin(f.runPhase) * 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -62);
  ctx.lineTo(36 + Math.cos(f.runPhase * 2) * 6, -44);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(40 + Math.sin(f.runPhase * 2) * 6, -58, 6, 0, Math.PI * 2);
  ctx.arc(38 + Math.cos(f.runPhase * 2) * 6, -44, 6, 0, Math.PI * 2);
  ctx.fill();

  // Head: angry, moustached, straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(2, -92, 15, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(2, -102, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -106, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry brows + moustache.
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -98);
  ctx.lineTo(2, -95);
  ctx.moveTo(12, -98);
  ctx.lineTo(5, -95);
  ctx.stroke();
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(-4, -84, 14, 4);
  // Shout lines when he is close.
  if (f.gap < 150) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GET BACK HERE!', 6, -128 - Math.sin(time * 6) * 3);
  }

  ctx.restore();
}
