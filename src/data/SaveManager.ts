import { createEmptyProfile, type JournalEntry, type PlayerProfile } from "./types";

const STORAGE_KEY = "curiosity-island-save";

// Thin wrapper around localStorage. Swapping this for a fetch()-backed
// implementation (cloud save) later means changing this file only —
// callers just await load()/save().
class SaveManager {
  private profile: PlayerProfile;

  constructor() {
    this.profile = this.load();
  }

  private load(): PlayerProfile {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProfile();
    try {
      const parsed = JSON.parse(raw) as PlayerProfile;
      if (parsed.schemaVersion !== 1) return createEmptyProfile();
      return parsed;
    } catch {
      return createEmptyProfile();
    }
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
  }

  getProfile(): PlayerProfile {
    return this.profile;
  }

  hasAvatar(): boolean {
    return this.profile.avatar !== null;
  }

  setAvatar(name: string, colorHex: string) {
    this.profile.avatar = { name, colorHex, createdAt: new Date().toISOString() };
    this.persist();
  }

  addJournalEntry(entry: Omit<JournalEntry, "id" | "createdAt">) {
    const full: JournalEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.profile.journal.push(full);
    if (!this.profile.visitedLocationIds.includes(entry.locationId)) {
      this.profile.visitedLocationIds.push(entry.locationId);
    }
    this.persist();
    return full;
  }

  isVisited(locationId: string): boolean {
    return this.profile.visitedLocationIds.includes(locationId);
  }

  resetAll() {
    this.profile = createEmptyProfile();
    this.persist();
  }
}

export const saveManager = new SaveManager();
