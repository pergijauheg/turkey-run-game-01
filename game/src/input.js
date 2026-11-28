// Keyboard + mouse input, shared by every screen.
// Keyboard: Space / ArrowUp / W = jump (twice for a double jump), ArrowDown / S = slide,
// Enter = confirm, M = mute, R = restart on an end screen, P = pause.
// Mouse: click = jump while playing, and clicks on the drawn buttons of each screen.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // keys pressed since the last consume (edge-triggered)
  const clicks = []; // {x, y} in logical stage coordinates, consumed by the screens
  let clickJump = false; // a click during play also jumps

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const ox = (rect.width - 1280 * scale) / 2;
    const oy = (rect.height - 720 * scale) / 2;
    return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => {
    keys.clear();
    pressed.clear();
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event.clientX, event.clientY);
    clicks.push(p);
    clickJump = true;
  });

  return {
    held(code) {
      return keys.has(code);
    },
    // True once per physical press; callers consume it so one press never fires twice.
    wasPressed(...codes) {
      for (const code of codes) {
        if (pressed.has(code)) {
          pressed.delete(code);
          return true;
        }
      }
      return false;
    },
    jumpPressed() {
      if (this.wasPressed('Space', 'ArrowUp', 'KeyW')) return true;
      if (clickJump) {
        clickJump = false;
        return true;
      }
      return false;
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    // Returns and clears all clicks since the last call.
    takeClicks() {
      const out = clicks.splice(0, clicks.length);
      clickJump = false;
      return out;
    },
    // A click anywhere (used by the title screen to start).
    anyClick() {
      if (clicks.length > 0) {
        clicks.length = 0;
        clickJump = false;
        return true;
      }
      return false;
    },
    clearTransient() {
      pressed.clear();
      clickJump = false;
    },
  };
}
