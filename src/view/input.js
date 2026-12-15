// Keyboard and mouse into game calls. `aim` is the crosshair in normalised device coordinates.

const LEFT = new Set(['KeyA', 'ArrowLeft']);
const RIGHT = new Set(['KeyD', 'ArrowRight']);
const WEAPON_KEYS = { Digit1: 'popper', Digit2: 'scattergun', Digit3: 'launcher', Digit4: 'gatling' };

// M turns the sound off and on, on every screen, so it is bound before the stage loads.
export function bindMute(win, game, hud) {
  win.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyM' || e.repeat) return;
    game.toggleSound();
    hud.render();
  });
}

export function bindInput(win, game, hud) {
  const aim = { x: 0, y: 0 };
  const held = new Set();
  const steer = () => game.setMove((held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0));

  win.addEventListener('keydown', (e) => {
    if (LEFT.has(e.code)) held.add('left');
    else if (RIGHT.has(e.code)) held.add('right');
    else if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) game.dodge();
      return;
    } else if (WEAPON_KEYS[e.code]) {
      game.selectWeapon(WEAPON_KEYS[e.code]);
      return;
    } else if (e.code === 'KeyR') {
      game.reloadMagazine();
      return;
    } else if (e.code === 'Escape') {
      if (!e.repeat) game.pressEsc();
      follow();
      return;
    } else return;
    e.preventDefault();
    steer();
  });
  win.addEventListener('keyup', (e) => {
    if (LEFT.has(e.code)) held.delete('left');
    else if (RIGHT.has(e.code)) held.delete('right');
    else return;
    steer();
  });
  win.addEventListener('blur', () => {
    held.clear();
    steer();
    game.pointerUp();
  });

  // The pointer is always tracked; while paused the crosshair and the aim hold still, and catch up on resume.
  const pointer = { x: win.innerWidth / 2, y: win.innerHeight / 2 };
  const follow = () => {
    if (game.screen === 'paused') return;
    aim.x = (pointer.x / win.innerWidth) * 2 - 1;
    aim.y = -(pointer.y / win.innerHeight) * 2 + 1;
    hud.crosshairAt(pointer.x, pointer.y);
  };
  const track = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    follow();
  };
  follow();

  win.addEventListener('mousemove', track);
  // A press or the wheel on the about note (index.html) is for reading it, not for the game.
  const onNote = (e) => e.target.closest?.('#about');
  win.addEventListener('mousedown', (e) => {
    track(e);
    if (e.button === 0 && e.target.tagName !== 'BUTTON' && !onNote(e)) game.pointerDown();
  });
  win.addEventListener('mouseup', (e) => {
    if (e.button === 0) game.pointerUp();
  });
  win.addEventListener('wheel', (e) => {
    if (e.deltaY && !onNote(e)) game.cycleWeapon(e.deltaY);
  });
  win.addEventListener('contextmenu', (e) => e.preventDefault());

  return aim;
}
