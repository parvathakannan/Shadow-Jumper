import { CONFIG } from "./config.js";
import { WorldRenderer } from "./graphics.js";
import { Character, ShadowCharacter } from "./character.js";
import { MechanismSystem } from "./mechanisms.js";
import { HazardSystem } from "./hazards.js";

const LEVEL_DATA = {
  1: {
    theme: "ruins",
    platforms: [
      { x: 0, y: 810, width: 520, height: 90 },
      { x: 610, y: 745, width: 280, height: 155 },
      { x: 980, y: 650, width: 280, height: 250 },
      { x: 1340, y: 565, width: 460, height: 335 },
      { x: 410, y: 590, width: 150, height: 24 },
      { x: 790, y: 490, width: 160, height: 24 },
      { x: 1130, y: 390, width: 150, height: 24 },
    ],
    movingPlatforms: [],
    hazards: [
      { x: 690, y: 727, width: 44, height: 18 },
      { x: 1050, y: 632, width: 44, height: 18 },
    ],
    prompt: "Step 1: Move with A/D & Space. Press E to control your Shadow!",
  },
  2: {
    theme: "temple",
    platforms: [
      { x: 0, y: 800, width: 340, height: 100 },
      { x: 740, y: 670, width: 220, height: 230 },
      { x: 1340, y: 565, width: 460, height: 335 },
      { x: 790, y: 490, width: 160, height: 24 },
      { x: 1130, y: 390, width: 150, height: 24 },
    ],
    movingPlatforms: [
      { x: 420, y: 730, width: 150, height: 24, axis: "x", base: 490, range: 110, speed: 1.6 },
      { x: 1020, y: 580, width: 140, height: 24, axis: "y", base: 560, range: 85, speed: 1.9 },
    ],
    hazards: [
      { x: 810, y: 652, width: 44, height: 18 },
      { x: 1410, y: 547, width: 44, height: 18 },
    ],
    prompt: "Level 2: Abandoned Shadow Temple — ride moving platforms & unlock the gate!",
  },
  3: {
    theme: "temple",
    platforms: [
      { x: 0, y: 810, width: 260, height: 90 },
      { x: 420, y: 700, width: 130, height: 22 },
      { x: 740, y: 610, width: 160, height: 22 },
      { x: 1120, y: 400, width: 140, height: 22 },
      { x: 1350, y: 565, width: 450, height: 335 },
      { x: 800, y: 470, width: 130, height: 22 },
    ],
    movingPlatforms: [
      { x: 270, y: 750, width: 120, height: 20, axis: "y", base: 720, range: 70, speed: 2.2 },
      { x: 560, y: 640, width: 120, height: 20, axis: "x", base: 610, range: 85, speed: 2.4 },
      { x: 960, y: 510, width: 120, height: 20, axis: "y", base: 490, range: 95, speed: 2.5 },
    ],
    hazards: [
      { x: 770, y: 592, width: 44, height: 18 },
      { x: 1400, y: 547, width: 44, height: 18 },
      { x: 1520, y: 547, width: 44, height: 18 },
    ],
    prompt: "Level 3: Eclipse Citadel — master moving platforms & shadow puzzles!",
  },
  4: {
    theme: "crystal",
    platforms: [
      { x: 0, y: 810, width: 240, height: 90 },
      { x: 350, y: 690, width: 140, height: 22 },
      { x: 650, y: 560, width: 140, height: 22 },
      { x: 1080, y: 420, width: 160, height: 22 },
      { x: 1360, y: 565, width: 440, height: 335 },
      { x: 820, y: 480, width: 130, height: 22 },
    ],
    movingPlatforms: [
      { x: 500, y: 620, width: 110, height: 20, axis: "y", base: 600, range: 70, speed: 2.3 },
      { x: 960, y: 460, width: 110, height: 20, axis: "x", base: 990, range: 75, speed: 2.5 },
    ],
    hazards: [
      { x: 690, y: 542, width: 44, height: 18 },
      { x: 1420, y: 547, width: 44, height: 18 },
    ],
    portals: [
      { x: 410, y: 635, width: 32, height: 52, targetX: 680, targetY: 500 },
    ],
    prompt: "Level 4: Dark Crystal Fortress — use mysterious portals & floating crystals!",
  },
  5: {
    theme: "abyss",
    platforms: [
      { x: 0, y: 810, width: 220, height: 90 },
      { x: 340, y: 690, width: 120, height: 22 },
      { x: 650, y: 570, width: 130, height: 22 },
      { x: 1080, y: 400, width: 140, height: 22 },
      { x: 1350, y: 565, width: 450, height: 335 },
      { x: 820, y: 470, width: 120, height: 22 },
    ],
    movingPlatforms: [
      { x: 480, y: 620, width: 105, height: 20, axis: "y", base: 600, range: 85, speed: 2.6 },
      { x: 940, y: 450, width: 105, height: 20, axis: "x", base: 980, range: 85, speed: 2.8 },
    ],
    hazards: [
      { x: 675, y: 552, width: 44, height: 18 },
      { x: 1410, y: 547, width: 44, height: 18 },
      { x: 1530, y: 547, width: 44, height: 18 },
    ],
    portals: [
      { x: 385, y: 635, width: 32, height: 52, targetX: 675, targetY: 510 },
      { x: 860, y: 415, width: 32, height: 52, targetX: 1120, targetY: 340 },
    ],
    prompt: "Final Level 5: The Abyssal Core — conquer the Shadow World!",
  },
};

const spawn = { x: 80, y: 690 };

export class Game {
  constructor(canvas, input, statusElement, sound = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.statusElement = statusElement;
    this.sound = sound;
    this.hudScore = document.querySelector("#hud-score");
    this.hudEnergy = document.querySelector("#hud-energy");
    this.hudTimer = document.querySelector("#hud-timer");
    this.hudProgress = document.querySelector("#hud-progress");
    this.resultOverlay = document.querySelector("#result-overlay");
    this.resultTitle = document.querySelector("#result-title");
    this.resultSummary = document.querySelector("#result-summary");
    this.pauseOverlay = document.querySelector("#pause-overlay");
    document.querySelector("#pause-resume")?.addEventListener("click", () => this.setPaused(false));
    document.querySelector("#pause-restart")?.addEventListener("click", () => this.restart());
    document.querySelector("#pause-menu")?.addEventListener("click", () => {
      this.restart();
      document.querySelector("#menu-button")?.click();
    });
    document.querySelector("#result-restart")?.addEventListener("click", () => this.restart());
    document.querySelector("#result-menu")?.addEventListener("click", () => {
      this.restart();
      document.querySelector("#menu-button")?.click();
    });
    this.cameraX = 0;
    this.currentLevel = 1;
    this.renderer = new WorldRenderer();
    this.mechanisms = new MechanismSystem();
    this.hazards = new HazardSystem();
    this.restart();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  loadLevel(levelNumber) {
    this.currentLevel = LEVEL_DATA[levelNumber] ? levelNumber : 1;
    this.restart(true);
  }

  restart(resetDeaths = true) {
    if (resetDeaths) {
      this.deaths = 0;
      this.checkpoint = { ...spawn };
      this.checkpointReached = false;
      this.score = 0;
      this.scoredSwitches = new Set();
      this.elapsedTime = 0;
    }
    const respawnPos = this.checkpoint || spawn;
    if (!this.player) {
      this.player = new Character(respawnPos.x, respawnPos.y);
      this.shadow = new ShadowCharacter(700, 620);
    } else {
      this.player.reset(respawnPos.x, respawnPos.y);
      this.shadow.reset();
    }
    this.cameraX = 0;
    this.paused = false;
    this.controllingShadow = false;
    this.shadowEnergy = 100;
    this.levelComplete = false;
    this.gameOver = false;
    if (this.resultOverlay) this.resultOverlay.hidden = true;
    if (this.pauseOverlay) this.pauseOverlay.hidden = true;
    this.mechanisms.reset();
    this.hazards.reset();
    const level = LEVEL_DATA[this.currentLevel];
    this.renderer.theme = level.theme;
    this.movingPlatforms = level.movingPlatforms.map((mp) => ({ ...mp }));
    this.statusElement.textContent = level.prompt;
    this.updateHud();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(
      this.canvas.width / CONFIG.viewWidth,
      0,
      0,
      this.canvas.height / CONFIG.viewHeight,
      0,
      0,
    );
  }

  setPaused(paused) {
    this.paused = paused;
    if (this.pauseOverlay) this.pauseOverlay.hidden = !paused;
    this.statusElement.textContent = paused ? "Paused" : "Resumed";
  }

  update(dt) {
    if (this.input.consumePause()) {
      this.setPaused(!this.paused);
    }
    if (this.paused || this.levelComplete || this.gameOver) return;

    this.renderer.update(dt);
    if (this.input.consumeRestart()) this.restart();
    if (!this.levelComplete) this.elapsedTime += dt;

    if (this.input.consumeShadow()) {
      if (!this.controllingShadow && this.shadowEnergy < 10) {
        this.statusElement.textContent = "Low Shadow Energy — wait to recharge!";
      } else {
        this.controllingShadow = !this.controllingShadow;
        this.statusElement.textContent = this.controllingShadow
          ? "Controlling Shadow — watch your Shadow Energy!"
          : "Controlling Jumper — Shadow Energy recharging";
      }
    }

    if (this.controllingShadow) {
      this.shadowEnergy = Math.max(0, this.shadowEnergy - 22 * dt);
      if (this.shadowEnergy <= 0) {
        this.controllingShadow = false;
        this.statusElement.textContent = "Shadow Energy depleted! Returned to Jumper.";
      }
    } else {
      this.shadowEnergy = Math.min(100, this.shadowEnergy + 16 * dt);
    }

    const level = LEVEL_DATA[this.currentLevel];
    for (const mp of this.movingPlatforms) {
      const offset = Math.sin(this.renderer.time * mp.speed) * mp.range;
      if (mp.axis === "x") mp.x = mp.base + offset;
      else mp.y = mp.base + offset;
    }

    this.hazards.update(this.player, dt);

    const activePlatforms = [
      ...level.platforms,
      ...this.movingPlatforms,
      ...this.mechanisms.getSolidSurfaces(),
      ...this.hazards.getSolidSurfaces(),
    ];

    const wasOnGround = this.player.onGround;
    if (this.controllingShadow) {
      this.shadow.updateControlled(this.input, activePlatforms, dt);
    } else {
      this.player.update(this.input, activePlatforms, dt);
      if (wasOnGround && !this.player.onGround && this.player.vy < 0) {
        this.sound?.playJump();
      }
    }

    this.shadow.isShadow = true;
    this.mechanisms.update([this.player, this.shadow]);

    for (const sw of this.mechanisms.switches) {
      if (sw.activated && !this.scoredSwitches.has(sw.id)) {
        this.scoredSwitches.add(sw.id);
        this.score += 100;
      }
    }

    if (this.player.isFallen() || this.hazards.hitsPlayer(this.player) || level.hazards.some((h) => this.player.x < h.x + h.width && this.player.x + this.player.width > h.x && this.player.y < h.y + h.height && this.player.y + this.player.height > h.y)) {
      this.deaths += 1;
      this.sound?.playHazard();
      if (this.deaths >= 3) {
        this.gameOver = true;
        this.showResult("Defeated", `You lost all 3 lives. Score: ${this.score}`);
      } else {
        this.restart(false);
        this.statusElement.textContent = `Lives left: ${3 - this.deaths}`;
      }
    }

    if (level.portals) {
      for (const portal of level.portals) {
        if (this.player.x + this.player.width > portal.x && this.player.x < portal.x + portal.width && this.player.y + this.player.height > portal.y && this.player.y < portal.y + portal.height) {
          this.player.x = portal.targetX;
          this.player.y = portal.targetY;
          this.statusElement.textContent = "Warped through Crystal Portal!";
        }
      }
    }

    // Checkpoint tracking
    const cp = { x: 760, y: 615, width: 26, height: 55 };
    if (!this.checkpointReached && this.player.x + this.player.width > cp.x && this.player.x < cp.x + cp.width && this.player.y + this.player.height > cp.y) {
      this.checkpointReached = true;
      this.checkpoint = { x: cp.x, y: cp.y - 10 };
      this.score += 50;
      this.statusElement.textContent = "Checkpoint reached! (+50 pts)";
    }

    if (this.player.x > CONFIG.worldWidth - 260 && !this.levelComplete) {
      this.levelComplete = true;
      this.sound?.playVictory();
      this.score += Math.max(100, 500 - Math.floor(this.elapsedTime * 5) - this.deaths * 50);
      if (this.currentLevel === 1) {
        localStorage.setItem("shadowJumper_level2Unlocked", "true");
        window.dispatchEvent(new CustomEvent("levelUnlocked"));
        this.statusElement.textContent = "Level 1 Complete! Level 2 Unlocked!";
        this.showResult("Level 1 Complete!", `Final Score: ${this.score} · Level 2 (Obsidian Spire) Unlocked!`);
      } else if (this.currentLevel === 2) {
        localStorage.setItem("shadowJumper_level3Unlocked", "true");
        window.dispatchEvent(new CustomEvent("levelUnlocked"));
        this.statusElement.textContent = "Level 2 Victory! Level 3 Unlocked!";
        this.showResult("Level 2 Victory!", `Final Score: ${this.score} · Level 3 (Eclipse Citadel) Unlocked!`);
      } else if (this.currentLevel === 3) {
        localStorage.setItem("shadowJumper_level4Unlocked", "true");
        window.dispatchEvent(new CustomEvent("levelUnlocked"));
        this.statusElement.textContent = "Level 3 Victory! Level 4 Unlocked!";
        this.showResult("Eclipse Citadel Conquered!", `Final Score: ${this.score} · Level 4 (Dark Crystal Fortress) Unlocked!`);
      } else if (this.currentLevel === 4) {
        localStorage.setItem("shadowJumper_level5Unlocked", "true");
        window.dispatchEvent(new CustomEvent("levelUnlocked"));
        this.statusElement.textContent = "Fortress Conquered! Final Level 5 Unlocked!";
        this.showResult("Fortress Conquered!", `Final Score: ${this.score} · Final Level 5 (The Abyssal Core) Unlocked!`);
      } else {
        const stars = this.deaths === 0 ? "★★★" : this.deaths === 1 ? "★★☆" : "★☆☆";
        const bestKey = "shadowJumper_bestScore";
        const prevBest = Number(localStorage.getItem(bestKey) || 0);
        if (this.score > prevBest) localStorage.setItem(bestKey, String(this.score));
        localStorage.setItem("shadowJumper_gameCompleted", "true");
        this.statusElement.textContent = `Grand Victory! All 5 Levels Conquered! ${stars}`;
        this.showResult("Grand Victory!", `Final Score: ${this.score} (${stars}) · Best: ${Math.max(this.score, prevBest)} · All 5 Levels Mastered!`);
      }
    }

    this.updateHud();

    const focusTarget = this.controllingShadow ? this.shadow : this.player;
    const targetCamera = Math.max(0, Math.min(
      CONFIG.worldWidth - CONFIG.viewWidth,
      focusTarget.x - CONFIG.viewWidth * 0.38,
    ));
    this.cameraX += (targetCamera - this.cameraX) * Math.min(1, dt * 5);
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

    this.renderer.drawSky(ctx, this.cameraX);
    this.renderer.drawRuins(ctx, this.cameraX);

    ctx.save();
    ctx.translate(-this.cameraX, 0);
    const level = LEVEL_DATA[this.currentLevel];
    for (const platform of level.platforms) this.renderer.drawPlatform(ctx, platform);
    for (const mp of this.movingPlatforms) this.renderer.drawPlatform(ctx, mp);
    this.drawHazards(ctx, level.hazards);
    this.mechanisms.draw(ctx, this.renderer);
    this.hazards.draw(ctx, this.renderer);
    this.drawCheckpoint(ctx);
    if (level.portals) this.drawPortals(ctx, level.portals);
    this.renderer.drawParticles(ctx);
    this.renderer.drawGoal(ctx);
    this.shadow.draw(ctx);
    this.player.draw(ctx);
    ctx.restore();

    this.renderer.drawMist(ctx);
  }

  showResult(title, summary) {
    if (this.resultTitle) this.resultTitle.textContent = title;
    if (this.resultSummary) this.resultSummary.textContent = summary;
    if (this.resultOverlay) this.resultOverlay.hidden = false;
  }

  updateHud() {
    if (this.hudScore) this.hudScore.textContent = `Score: ${this.score}`;
    if (this.hudEnergy) this.hudEnergy.textContent = `Energy: ${Math.round(this.shadowEnergy)}%`;
    if (this.hudTimer) {
      const total = Math.floor(this.elapsedTime);
      const mins = String(Math.floor(total / 60)).padStart(2, "0");
      const secs = String(total % 60).padStart(2, "0");
      this.hudTimer.textContent = `Time: ${mins}:${secs}`;
    }
    if (this.hudProgress) {
      const pct = Math.min(100, Math.max(0, Math.round((this.player.x / (CONFIG.worldWidth - 260)) * 100)));
      this.hudProgress.textContent = `Progress: ${pct}%`;
    }
  }

  drawPortals(ctx, portals) {
    for (const p of portals) {
      ctx.save();
      ctx.strokeStyle = "#60a5fa";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(p.x + p.width / 2, p.y + p.height / 2, p.width / 2, p.height / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fill();
      ctx.restore();
    }
  }

  drawCheckpoint(ctx) {
    ctx.save();
    const color = this.checkpointReached ? "#34d399" : "#38bdf8";
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillRect(768, 615, 6, 55);
    ctx.beginPath();
    ctx.moveTo(774, 617);
    ctx.lineTo(796, 627);
    ctx.lineTo(774, 637);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawHazards(ctx, hazards) {
    for (const h of hazards) {
      ctx.save();
      ctx.fillStyle = "#f43f5e";
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 12;
      const spikes = 3;
      const sw = h.width / spikes;
      for (let i = 0; i < spikes; i += 1) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * sw, h.y + h.height);
        ctx.lineTo(h.x + i * sw + sw / 2, h.y);
        ctx.lineTo(h.x + (i + 1) * sw, h.y + h.height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
