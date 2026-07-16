import Phaser from "phaser";
import "./style.css";
import { saveManager } from "./data/SaveManager";
import { LAYER_INFO, type IslandLocation } from "./data/islandData";
import type { Layer } from "./data/types";
import { eventBus } from "./eventBus";
import { gameState } from "./gameState";
import { setupTouchControls } from "./touchInput";
import { IslandScene } from "./scenes/IslandScene";

const AVATAR_COLORS = ["#e05353", "#e0a53d", "#f0d84c", "#4ba85c", "#3f9ed0", "#7a63d6", "#d666b3"];

let gameInstance: Phaser.Game | null = null;

function $(id: string) {
  return document.getElementById(id) as HTMLElement;
}

function startGame() {
  setupTouchControls();

  gameInstance = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game-root",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#0d3a5c",
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: "arcade",
      arcade: { debug: false },
    },
    scene: [IslandScene],
  });

  $("journal-toggle").classList.remove("hidden");
}

function getScene(): IslandScene | undefined {
  return gameInstance?.scene.getScene("island") as IslandScene | undefined;
}

// ---------- Avatar creation ----------

function setupAvatarCreation() {
  const overlay = $("avatar-overlay");
  const nameInput = $("avatar-name") as HTMLInputElement;
  const submitBtn = $("avatar-submit") as HTMLButtonElement;
  const swatchContainer = $("color-swatches");

  let selectedColor: string | null = null;

  AVATAR_COLORS.forEach((hex, i) => {
    const btn = document.createElement("button");
    btn.className = "swatch";
    btn.style.background = hex;
    btn.type = "button";
    btn.setAttribute("aria-label", `Color ${i + 1}`);
    btn.addEventListener("click", () => {
      selectedColor = hex;
      swatchContainer.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
      btn.classList.add("selected");
      validate();
    });
    swatchContainer.appendChild(btn);
  });

  function validate() {
    submitBtn.disabled = !(nameInput.value.trim().length > 0 && selectedColor);
  }

  nameInput.addEventListener("input", validate);

  submitBtn.addEventListener("click", () => {
    if (!selectedColor || !nameInput.value.trim()) return;
    saveManager.setAvatar(nameInput.value.trim(), selectedColor);
    overlay.classList.add("hidden");
    gameState.inputLocked = false;
    startGame();
  });

  if (!saveManager.hasAvatar()) {
    overlay.classList.remove("hidden");
    gameState.inputLocked = true;
  } else {
    startGame();
  }
}

// ---------- Reflection prompt ----------

function layerTag(el: HTMLElement, layer: Layer) {
  const info = LAYER_INFO[layer];
  el.textContent = `${info.percent} · ${info.label}`;
  el.style.background = `#${info.color.toString(16).padStart(6, "0")}`;
}

function setupPromptFlow() {
  const promptOverlay = $("prompt-overlay");
  const revisitOverlay = $("revisit-overlay");
  const interactBtn = $("interact-btn");

  let activeLocation: IslandLocation | null = null;

  eventBus.on("location:near", (loc) => {
    (interactBtn as HTMLButtonElement).style.opacity = loc ? "1" : "0.55";
    (interactBtn as HTMLButtonElement).style.transform = loc ? "scale(1.08)" : "scale(1)";
  });

  eventBus.on("location:interact", (loc) => {
    activeLocation = loc;
    const existing = saveManager.getProfile().journal.filter((j) => j.locationId === loc.id);

    if (existing.length > 0) {
      const latest = existing[existing.length - 1];
      layerTag($("revisit-layer-tag"), loc.layer);
      $("revisit-location-name").textContent = loc.name;
      $("revisit-question").textContent = loc.prompt;
      $("revisit-answer").textContent = latest.answer;
      revisitOverlay.classList.remove("hidden");
    } else {
      layerTag($("prompt-layer-tag"), loc.layer);
      $("prompt-location-name").textContent = loc.name;
      $("prompt-flavor").textContent = loc.flavorText;
      $("prompt-question").textContent = loc.prompt;
      (document.getElementById("prompt-answer") as HTMLTextAreaElement).value = "";
      (document.getElementById("prompt-submit") as HTMLButtonElement).disabled = true;
      promptOverlay.classList.remove("hidden");
    }
    gameState.inputLocked = true;
  });

  const answerBox = document.getElementById("prompt-answer") as HTMLTextAreaElement;
  const submitBtn = document.getElementById("prompt-submit") as HTMLButtonElement;

  answerBox.addEventListener("input", () => {
    submitBtn.disabled = answerBox.value.trim().length === 0;
  });

  submitBtn.addEventListener("click", () => {
    if (!activeLocation || !answerBox.value.trim()) return;
    saveManager.addJournalEntry({
      locationId: activeLocation.id,
      layer: activeLocation.layer,
      prompt: activeLocation.prompt,
      answer: answerBox.value.trim(),
    });
    getScene()?.refreshMarker(activeLocation.id);
    promptOverlay.classList.add("hidden");
    gameState.inputLocked = false;
    activeLocation = null;
  });

  document.getElementById("prompt-skip")?.addEventListener("click", () => {
    promptOverlay.classList.add("hidden");
    gameState.inputLocked = false;
    activeLocation = null;
  });

  document.getElementById("revisit-close")?.addEventListener("click", () => {
    revisitOverlay.classList.add("hidden");
    gameState.inputLocked = false;
    activeLocation = null;
  });
}

// ---------- Journal / character sheet ----------

function setupJournal() {
  const overlay = $("journal-overlay");

  function render() {
    const profile = saveManager.getProfile();
    $("journal-avatar-name").textContent = profile.avatar ? `${profile.avatar.name}'s Journal` : "Journal";

    const container = $("journal-layers");
    container.innerHTML = "";

    const layers: Layer[] = ["environment", "action", "identity"];
    let anyEntries = false;

    for (const layer of layers) {
      const info = LAYER_INFO[layer];
      const entries = profile.journal.filter((j) => j.layer === layer);
      if (entries.length > 0) anyEntries = true;

      const block = document.createElement("div");
      block.className = "journal-layer-block";

      const title = document.createElement("div");
      title.className = "journal-layer-title";
      title.innerHTML = `<span class="pct" style="color:#${info.color.toString(16).padStart(6, "0")}">${info.percent}</span><strong>${info.label}</strong>`;
      block.appendChild(title);

      const desc = document.createElement("div");
      desc.className = "journal-layer-desc";
      desc.textContent = info.description;
      block.appendChild(desc);

      if (entries.length === 0) {
        const empty = document.createElement("div");
        empty.className = "journal-empty";
        empty.style.padding = "0 0 8px";
        empty.textContent = "Nothing discovered here yet — explore the island to find out.";
        block.appendChild(empty);
      } else {
        for (const entry of entries) {
          const card = document.createElement("div");
          card.className = "journal-entry";
          const locationLabel = entry.locationId.replace(/-/g, " ");
          const locEl = document.createElement("div");
          locEl.className = "entry-location";
          locEl.textContent = locationLabel;
          const promptEl = document.createElement("div");
          promptEl.className = "entry-prompt";
          promptEl.textContent = entry.prompt;
          const answerEl = document.createElement("div");
          answerEl.className = "entry-answer";
          answerEl.textContent = entry.answer;
          card.append(locEl, promptEl, answerEl);
          block.appendChild(card);
        }
      }

      container.appendChild(block);
    }

    if (!anyEntries) {
      const empty = document.createElement("div");
      empty.className = "journal-empty";
      empty.textContent = "Your character sheet is empty so far. Walk into a glowing location to begin.";
      container.prepend(empty);
    }
  }

  eventBus.on("journal:open", render);

  $("journal-toggle").addEventListener("click", () => {
    render();
    overlay.classList.remove("hidden");
    gameState.inputLocked = true;
  });

  $("journal-close").addEventListener("click", () => {
    overlay.classList.add("hidden");
    gameState.inputLocked = false;
  });
}

setupAvatarCreation();
setupPromptFlow();
setupJournal();
