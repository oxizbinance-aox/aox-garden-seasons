// Sunpatch — input: keyboard and mouse, one shared state both read from.
// Keys: WASD/arrows move, Space acts on a bed, 1–4 pick a seed, B shop,
// N end day, R restart, Enter confirm, M mute. Mouse: click a bed to act,
// click a seed in the HUD to pick it, click buttons on overlays.

export function createInput() {
  return {
    keys: {},
    pressed: {},
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };
}

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }
    if (!input.keys[key]) input.pressed[key] = true;
    input.keys[key] = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys[event.key.toLowerCase()] = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.clickX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.clickY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.clicked = true;
  });
}

/** True once for the frame the key went down. */
export function wasPressed(input, key) {
  return !!input.pressed[key.toLowerCase()];
}

/** True while the key is held. */
export function isHeld(input, key) {
  return !!input.keys[key.toLowerCase()];
}

/** Clear the once-per-press flags at the end of each frame. */
export function endFrame(input) {
  input.pressed = {};
  input.mouse.clicked = false;
}
