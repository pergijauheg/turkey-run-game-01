// The autumn farm backdrop: sunset sky, sun, drifting clouds, parallax hills, a red
// barn, trees and a fence line — all drawn from code, no images. The scenery scrolls
// at different speeds so the run feels fast, and turns into forest green near the
// escape (the last 200 metres).
import { GROUND_Y, STAGE_W, STAGE_H, ESCAPE_DISTANCE, PALETTE } from './config.js';

function hill(ctx, baseY, amp, color, offset, scale) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, STAGE_H);
  for (let x = 0; x <= STAGE_W; x += 16) {
    const y = baseY + Math.sin((x + offset) * 0.004 * scale) * amp + Math.sin((x + offset) * 0.011 * scale) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, x, y, s, color) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 34 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x - 14 * s, y - 24 * s, 13 * s, 0, Math.PI * 2);
  ctx.arc(x + 14 * s, y - 24 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackground(ctx, distance, time) {
  const forestMix = Math.max(0, Math.min(1, (distance - (ESCAPE_DISTANCE - 200)) / 200));

  // Sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, GROUND_Y + 4);

  // Low sun.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1020, 170, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(1020, 170, 84, 0, Math.PI * 2);
  ctx.fill();

  // Clouds drifting slowly.
  ctx.fillStyle = 'rgba(255, 244, 224, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - distance * 6 + time * 8) % (STAGE_W + 320) + STAGE_W + 320) % (STAGE_W + 320) - 160;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 44, cy + 6, 40, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills, then nearer hills.
  hill(ctx, 470, 42, PALETTE.hillFar, distance * 18, 1);
  hill(ctx, 520, 34, PALETTE.hillNear, distance * 42, 1.4);

  // The red barn, sliding past slowly (parallax).
  const barnX = 900 - ((distance * 90) % 1900);
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(barnX, 420, 170, 150);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 424);
  ctx.lineTo(barnX + 85, 356);
  ctx.lineTo(barnX + 182, 424);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff7e6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(barnX + 85, 470);
  ctx.lineTo(barnX + 85, 570);
  ctx.moveTo(barnX + 35, 520);
  ctx.lineTo(barnX + 135, 520);
  ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARM', barnX + 85, 452);

  // Trees: orange in the farm, deep green as the forest nears.
  for (let i = 0; i < 7; i++) {
    const spacing = 260;
    const tx = ((i * spacing - distance * 130) % (STAGE_W + spacing) + STAGE_W + spacing) % (STAGE_W + spacing) - spacing / 2;
    const treeColor = forestMix > 0.5 ? '#2e6b34' : i % 2 === 0 ? '#d2691e' : '#c2571b';
    drawTree(ctx, tx, GROUND_Y, 1 + (i % 3) * 0.25, treeColor);
  }

  // Ground: dirt with a grassy top edge.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, STAGE_W, STAGE_H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, STAGE_W, 10);
  ctx.fillStyle = forestMix > 0.5 ? '#3f7d33' : PALETTE.grass;
  ctx.fillRect(0, GROUND_Y - 4, STAGE_W, 8);
  // Grass tufts scrolling by.
  ctx.strokeStyle = forestMix > 0.5 ? '#2e6b34' : PALETTE.grassDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const gx = ((i * 97 - distance * 330) % (STAGE_W + 100) + STAGE_W + 100) % (STAGE_W + 100) - 50;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y - 2);
    ctx.lineTo(gx - 4, GROUND_Y - 12);
    ctx.moveTo(gx + 4, GROUND_Y - 2);
    ctx.lineTo(gx + 8, GROUND_Y - 11);
    ctx.stroke();
  }
  // A white picket fence far behind the action.
  ctx.fillStyle = 'rgba(255, 247, 230, 0.9)';
  for (let i = 0; i < 16; i++) {
    const fx = ((i * 90 - distance * 200) % (STAGE_W + 90) + STAGE_W + 90) % (STAGE_W + 90) - 45;
    ctx.fillRect(fx, GROUND_Y - 34, 8, 34);
  }
  ctx.fillRect(0, GROUND_Y - 30, STAGE_W, 4);
}
