// Gobble Dash — Turkey Run: keyboard and mouse input.
// Tracks held keys, edge-triggered presses (jump, pause, restart) and
// the mouse: a click on the canvas steers the turkey toward that spot,
// and clicks on title / end screens start and restart the game.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, down: false };

  function codeOf(event) {
    return event.code;
  }

  function onKeyDown(event) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function onMouseDown(event) {
    const point = canvasPoint(event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.down = true;
    mouse.clicked = true;
  }

  function onMouseUp() {
    mouse.down = false;
  }

  function onMouseMove(event) {
    const point = canvasPoint(event);
    mouse.x = point.x;
    mouse.y = point.y;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('mousemove', onMouseMove);

  function axis() {
    let move = 0;
    if (held.has('ArrowLeft') || held.has('KeyA')) move -= 1;
    if (held.has('ArrowRight') || held.has('KeyD')) move += 1;
    if (move === 0 && mouse.down) {
      // Steering with a held mouse button: run toward the pointer.
      const worldX = mouse.x + (input.cameraX || 0);
      if (worldX > input.turkeyX + 24) move = 1;
      else if (worldX < input.turkeyX - 24) move = -1;
    }
    return move;
  }

  const input = {
    cameraX: 0,
    turkeyX: 0,
    held,
    pressed,
    mouse,
    isDown(code) {
      return held.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    jumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW');
    },
    dashPressed() {
      return pressed.has('ShiftLeft') || pressed.has('ShiftRight') || pressed.has('KeyX');
    },
    crouching() {
      return held.has('ArrowDown') || held.has('KeyS');
    },
    moveAxis() {
      return axis();
    },
    consumeClick() {
      const clicked = mouse.clicked;
      mouse.clicked = false;
      return clicked;
    },
    endFrame() {
      pressed.clear();
    },
  };
  return input;
}
