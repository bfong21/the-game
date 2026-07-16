import type { IslandLocation } from "./data/islandData";

// Minimal typed pub/sub so the Phaser scene (canvas) and the DOM overlays
// (forms, modals) can talk without reaching into each other's internals.
type Events = {
  "location:near": IslandLocation | null;
  "location:interact": IslandLocation;
  "journal:open": void;
};

class EventBus extends EventTarget {
  emit<K extends keyof Events>(type: K, detail: Events[K]) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }

  on<K extends keyof Events>(type: K, handler: (detail: Events[K]) => void) {
    const listener = (e: Event) => handler((e as CustomEvent<Events[K]>).detail);
    this.addEventListener(type, listener);
    return () => this.removeEventListener(type, listener);
  }
}

export const eventBus = new EventBus();
