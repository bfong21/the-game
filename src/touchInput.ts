// Shared input state so the Phaser scene reads one source of truth
// regardless of whether movement came from a keyboard or the on-screen d-pad.
export const touchState = {
  up: false,
  down: false,
  left: false,
  right: false,
};

function bindHold(el: HTMLElement | null, key: keyof typeof touchState) {
  if (!el) return;
  const start = (e: Event) => {
    e.preventDefault();
    touchState[key] = true;
  };
  const end = (e: Event) => {
    e.preventDefault();
    touchState[key] = false;
  };
  el.addEventListener("pointerdown", start);
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  el.addEventListener("pointerleave", end);
}

export function setupTouchControls() {
  const isTouch = matchMedia("(pointer: coarse)").matches;
  const controls = document.getElementById("touch-controls");
  if (isTouch && controls) controls.classList.remove("hidden");

  bindHold(document.getElementById("dpad-up"), "up");
  bindHold(document.getElementById("dpad-down"), "down");
  bindHold(document.getElementById("dpad-left"), "left");
  bindHold(document.getElementById("dpad-right"), "right");

  return isTouch;
}
