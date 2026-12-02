// Keyboard and mouse input: WASD/arrows move, mouse aims, click/Space claws, Shift dashes.
export function createInputState() {
  return { keys: new Set(), mouseX: 640, mouseY: 420, mouseDown: false, rightDown: false,
    pressed: new Set(), clickedThisFrame: false };
}
export function attachInputListeners(input, canvas) {
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  });
  addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) { input.mouseDown = true; input.clickedThisFrame = true; }
    if (e.button === 2) input.rightDown = true;
  });
  addEventListener('mouseup', (e) => {
    if (e.button === 0) input.mouseDown = false;
    if (e.button === 2) input.rightDown = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
export function readMoveVector(input) {
  let x = 0, y = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
}
export function wasPressed(input, key) { return input.pressed.has(key); }
export function clearPressedKeys(input) { input.pressed.clear(); input.clickedThisFrame = false; }
export function wantsClawAttack(input) { return input.mouseDown || input.keys.has(' '); }
export function wantsDash(input) { return input.keys.has('shift') || input.rightDown; }
