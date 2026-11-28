// Everything drawn on top of the world: the HUD during a run, the title screen and
// the two end screens. Buttons are plain rectangles with labels; main.js asks
// `buttonsAt(state)` for the clickable rects of the current screen.
import { STAGE_W, STAGE_H, ESCAPE_DISTANCE, PALETTE } from './config.js';

function panel(ctx, x, y, w, h, alpha = 0.92) {
  ctx.fillStyle = `rgba(30, 18, 8, ${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#f2b134';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function button(ctx, b, hover) {
  ctx.fillStyle = hover ? '#ffcf5c' : '#f2b134';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawHUD(ctx, state) {
  const { score, distance, lives, farmerGap, muted, level } = state;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Top-left: score.
  panel(ctx, 18, 14, 250, 64, 0.78);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SCORE', 34, 38);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(score).padStart(5, '0'), 34, 66);

  // Top-centre: distance to the forest, as a progress bar.
  const barX = 300;
  const barW = 560;
  panel(ctx, barX, 14, barW, 64, 0.78);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`DISTANCE  ${Math.floor(distance)}m / ${ESCAPE_DISTANCE}m  —  FOREST`, barX + 16, 38);
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.roundRect(barX + 16, 48, barW - 32, 14, 7);
  ctx.fill();
  const p = Math.min(1, distance / ESCAPE_DISTANCE);
  ctx.fillStyle = p > 0.85 ? '#7da23c' : '#f2b134';
  ctx.beginPath();
  ctx.roundRect(barX + 16, 48, (barW - 32) * p, 14, 7);
  ctx.fill();
  // Little turkey marker on the bar: a gold dot with a beak.
  const mx = barX + 16 + (barW - 32) * p;
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.arc(mx, 55, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(mx + 6, 53);
  ctx.lineTo(mx + 12, 55);
  ctx.lineTo(mx + 6, 57);
  ctx.closePath();
  ctx.fill();

  // Top-right: lives as hearts + speed + mute state.
  panel(ctx, STAGE_W - 268, 14, 250, 64, 0.78);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', STAGE_W - 252, 38);
  for (let i = 0; i < 3; i++) {
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = i < lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♥', STAGE_W - 252 + i * 34, 68);
  }
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`LEVEL ${level}`, STAGE_W - 34, 38);
  ctx.fillText(muted ? 'MUTED  (M)' : 'SOUND  (M)', STAGE_W - 34, 62);
  ctx.textAlign = 'left';

  // Farmer proximity warning.
  if (farmerGap < 170) {
    const blink = Math.floor(state.time * 6) % 2 === 0;
    ctx.fillStyle = blink ? '#e63946' : '#ff8c42';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', STAGE_W / 2, 118);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, state, hoverButton) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  panel(ctx, STAGE_W / 2 - 430, 78, 860, 420, 0.94);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2b134';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', STAGE_W / 2, 178);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('🦃  A TURKEY ESCAPE  🦃', STAGE_W / 2, 224);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Thanksgiving is coming. The farmer wants you for dinner.', STAGE_W / 2, 262);
  ctx.fillText('Outrun him, dodge the oven and the carving knife,', STAGE_W / 2, 292);
  ctx.fillText('and reach the forest 1200m away to escape!', STAGE_W / 2, 322);

  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('SPACE / CLICK — jump (twice = double jump)      ↓ — slide', STAGE_W / 2, 372);
  ctx.fillText('🌽 corn +50      🪶 golden feather +100      ♥ 3 lives', STAGE_W / 2, 402);

  button(ctx, { x: STAGE_W / 2 - 140, y: 424, w: 280, h: 56, label: '▶  START RUN' }, hoverButton === 'start');
  ctx.textAlign = 'left';
  if (state.best > 0) {
    ctx.fillStyle = '#f2b134';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Best score: ${state.best}`, STAGE_W / 2, 540);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(255,247,230,0.75)';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('An original game — no network, no downloads, just you and the farm.', STAGE_W / 2, 682);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state, hoverButton) {
  const escaped = state.endKind === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(10, 40, 16, 0.5)' : 'rgba(40, 8, 4, 0.55)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  panel(ctx, STAGE_W / 2 - 400, 110, 800, 420, 0.95);

  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7ddb6a' : '#ff6b6b';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', STAGE_W / 2, 208);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'You made it to the forest — no Thanksgiving dinner this year!'
      : 'The farmer got you… dinner is served. Gobble one last time.',
    STAGE_W / 2,
    256,
  );

  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#f2b134';
  ctx.fillText(
    `SCORE  ${state.score}     DISTANCE  ${Math.floor(state.distance)}m     CORN  ${state.corn}     BEST  ${Math.max(state.best, state.score)}`,
    STAGE_W / 2,
    316,
  );
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(
    escaped ? 'The forest is yours. Run again for a bigger score?' : 'Tip: slide under the falling knife, double-jump the oven.',
    STAGE_W / 2,
    356,
  );

  button(ctx, { x: STAGE_W / 2 - 140, y: 396, w: 280, h: 56, label: '↻  RUN AGAIN' }, hoverButton === 'restart');
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,230,0.75)';
  ctx.fillText('Press R or click the button to run again', STAGE_W / 2, 492);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', STAGE_W / 2, STAGE_H / 2 - 10);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', STAGE_W / 2, STAGE_H / 2 + 34);
  ctx.textAlign = 'left';
}

// Clickable buttons for the current screen, in stage coordinates.
export function buttonsFor(screen) {
  if (screen === 'title') return [{ id: 'start', x: STAGE_W / 2 - 140, y: 424, w: 280, h: 56 }];
  if (screen === 'caught' || screen === 'escaped') {
    return [{ id: 'restart', x: STAGE_W / 2 - 140, y: 396, w: 280, h: 56 }];
  }
  return [];
}
