/**
 * Manages the Phase 2 animated main menu, sub-panels, and sound toggle.
 */
export class MainMenu {
  constructor({ onPlay, onReturnToMenu, sound }) {
    this.onPlay = onPlay;
    this.onReturnToMenu = onReturnToMenu;
    this.sound = sound;
    this.soundEnabled = true;
    this.audioCtx = null;

    this.root = document.querySelector("#main-menu");
    this.home = document.querySelector("#menu-home");
    this.menuButton = document.querySelector("#menu-button");
    this.musicButton = document.querySelector("#btn-music");
    this.sfxButton = document.querySelector("#btn-sfx");
    this.particlesContainer = document.querySelector("#menu-particles");

    this.panels = {
      levels: document.querySelector("#panel-levels"),
      instructions: document.querySelector("#panel-instructions"),
      exit: document.querySelector("#panel-exit"),
    };

    this.#spawnParticles(22);
    this.#bindEvents();
    this.#syncUnlockedLevels();
    window.addEventListener("levelUnlocked", () => this.#syncUnlockedLevels());
  }

  #syncUnlockedLevels() {
    const unlocks = [
      { key: "shadowJumper_level2Unlocked", index: 2 },
      { key: "shadowJumper_level3Unlocked", index: 3 },
      { key: "shadowJumper_level4Unlocked", index: 4 },
      { key: "shadowJumper_level5Unlocked", index: 5 },
    ];
    for (const { key, index } of unlocks) {
      if (localStorage.getItem(key) !== "true") continue;
      const card = this.root.querySelector(`.level-card:nth-child(${index})`);
      if (!card) continue;
      card.disabled = false;
      card.classList.remove("level-locked");
      card.classList.add("level-unlocked");
      card.dataset.level = String(index);
      const tag = card.querySelector(".level-tag");
      if (tag) tag.textContent = "Unlocked";
    }
  }

  #spawnParticles(count) {
    if (!this.particlesContainer) return;
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement("span");
      dot.className = "menu-particle";
      const size = 2 + Math.random() * 4;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${6 + Math.random() * 9}s`;
      dot.style.animationDelay = `${-Math.random() * 10}s`;
      this.particlesContainer.appendChild(dot);
    }
  }

  #playClick() {
    if (!this.soundEnabled) return;
    try {
      this.audioCtx = this.audioCtx || new AudioContext();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(260, this.audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.06);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy.
    }
  }

  #showPanel(name) {
    this.#playClick();
    this.home.hidden = Boolean(name);
    for (const [key, panel] of Object.entries(this.panels)) {
      panel.hidden = key !== name;
    }
  }

  #startGame(level = 1) {
    this.#playClick();
    this.root.classList.add("is-hidden");
    this.menuButton.hidden = false;
    this.onPlay(level);
  }

  show() {
    this.#playClick();
    this.#showPanel(null);
    this.root.classList.remove("is-hidden");
    this.menuButton.hidden = true;
    this.onReturnToMenu();
  }

  #bindEvents() {
    document.querySelector("#btn-play").addEventListener("click", () => this.#startGame());
    document.querySelector("#btn-levels").addEventListener("click", () => this.#showPanel("levels"));
    document.querySelector("#btn-instructions").addEventListener("click", () => this.#showPanel("instructions"));
    document.querySelector("#btn-exit").addEventListener("click", () => this.#showPanel("exit"));

    this.musicButton?.addEventListener("click", () => {
      const next = !this.sound.musicEnabled;
      this.sound.setMusic(next);
      this.musicButton.textContent = `Music: ${next ? "ON" : "OFF"}`;
      this.musicButton.setAttribute("aria-pressed", String(next));
      this.#playClick();
    });

    this.sfxButton?.addEventListener("click", () => {
      const next = !this.sound.sfxEnabled;
      this.sound.setSfx(next);
      this.soundEnabled = next;
      this.sfxButton.textContent = `SFX: ${next ? "ON" : "OFF"}`;
      this.sfxButton.setAttribute("aria-pressed", String(next));
      this.#playClick();
    });

    this.root.querySelectorAll("[data-back]").forEach((btn) => {
      btn.addEventListener("click", () => this.#showPanel(null));
    });

    this.root.querySelectorAll(".level-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (card.disabled) return;
        this.#startGame(Number(card.dataset.level) || 1);
      });
    });

    this.menuButton.addEventListener("click", () => this.show());
  }
}
