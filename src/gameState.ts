// Simple mutable flag: true while a DOM overlay (modal/form) is open,
// so the Phaser scene knows to stop reading movement input.
export const gameState = {
  inputLocked: false,
};
