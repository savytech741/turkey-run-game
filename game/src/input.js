// Keyboard + mouse, read by the world step as one plain object.
// Keys: Space / Up / W jump, Down / S slide, Right / D sprint, Left / A
// slow down, P or Esc pause, R restart, M mute, Enter start. Mouse:
// clicking the canvas jumps; clicking a button presses it.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered, consumed by the world step
  let mouseX = 0;
  let mouseY = 0;
  let clicked = false;
  let clickX = 0;
  let clickY = 0;
  let pointerDown = false;

  const JUMP_CODES = new Set(['Space', 'ArrowUp', 'KeyW']);
  const SLIDE_CODES = new Set(['ArrowDown', 'KeyS']);
  const SPRINT_CODES = new Set(['ArrowRight', 'KeyD']);
  const SLOW_CODES = new Set(['ArrowLeft', 'KeyA']);

  function codeOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      keys.add(e.code);
      pressed.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    keys.clear();
    pointerDown = false;
  });

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    mouseX = p.x;
    mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e);
    mouseX = p.x;
    mouseY = p.y;
    pointerDown = true;
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = canvasPos(e);
    mouseX = p.x;
    mouseY = p.y;
    pointerDown = false;
    clicked = true;
    clickX = p.x;
    clickY = p.y;
  });

  function has(set) {
    for (const c of set) if (keys.has(c)) return true;
    return false;
  }
  function wasPressed(set) {
    for (const c of set) if (pressed.has(c)) return true;
    return false;
  }

  return {
    /** Snapshot for one world step; call once per step. */
    snapshot() {
      const snap = {
        jump: has(JUMP_CODES),
        jumpPressed: wasPressed(JUMP_CODES),
        slide: has(SLIDE_CODES),
        slidePressed: wasPressed(SLIDE_CODES),
        sprint: has(SPRINT_CODES),
        slow: has(SLOW_CODES),
        pausePressed: pressed.has('KeyP') || pressed.has('Escape'),
        restartPressed: pressed.has('KeyR'),
        mutePressed: pressed.has('KeyM'),
        confirmPressed:
          pressed.has('Enter') || pressed.has('NumpadEnter') || pressed.has('Space'),
        mouseX,
        mouseY,
        clicked,
        clickX,
        clickY,
        pointerDown,
      };
      pressed.clear();
      clicked = false;
      return snap;
    },
  };
}
