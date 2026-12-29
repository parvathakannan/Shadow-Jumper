import { CONFIG } from "./config.js";
import { WorldRenderer } from "./graphics.js";
import { Character, ShadowCharacter } from "./character.js";
import { overlaps } from "./physics.js";

const platforms = [
  { x: 0, y: 810, width: 520, height: 90 },
  { x: 610, y: 745, width: 280, height: 155 },
  { x: 980, y: 650, width: 280, height: 250 },
  { x: 1340, y: 565, width: 460, height: 335 },
  { x: 410, y: 590, width: 150, height: 24 },
  { x: 790, y: 490, width: 160, height: 24 },
  { x: 1130, y: 390, width: 150, height: 24 },
];

const bridgePlatform = { x: 1255, y: 565, width: 95, height: 22 };
const spawn = { x: 80, y: 690 };

export class Game {
  constructor(canvas, input, statusElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.statusElement = statusElement;
    this.cameraX = 0;
    this.renderer = new WorldRenderer();
    this.restart();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  restart(resetDeaths = true) {
    if (resetDeaths) this.deaths = 0;
    if (!this.player) {
      this.player = new Character(spawn.x, spawn.y);
      this.shadow = new ShadowCharacter(700, 620);
    } else {
      this.player.reset(spawn.x, spawn.y);
      this.shadow.reset();
    }
    this.cameraX = 0;
    this.paused = false;
    this.controllingShadow = false;
    this.switches = [
      { x: 1185, y: 366, width: 32, height: 24, activated: false },
    ];
    this.statusElement.textContent = "Press E / Shadow to send your Shadow to the high switch!";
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

  update(dt) {
    if (this.input.consumePause()) {
      this.paused = !this.paused;
      this.statusElement.textContent = this.paused ? "Paused" : "Resumed";
    }
    if (this.paused) return;

    this.renderer.update(dt);
    if (this.input.consumeRestart()) this.restart();

    if (this.input.consumeShadow()) {
      this.controllingShadow = !this.controllingShadow;
      this.statusElement.textContent = this.controllingShadow
        ? "Controlling Shadow — activate the distant switch!"
        : "Controlling Jumper — cross the bridge!";
    }

    const bridgeActive = this.switches.every((sw) => sw.activated);
    const activePlatforms = bridgeActive ? [...platforms, bridgePlatform] : platforms;

    if (this.controllingShadow) {
      this.shadow.updateControlled(this.input, activePlatforms, dt);
    } else {
      this.player.update(this.input, activePlatforms, dt);
    }

    for (const sw of this.switches) {
      if (!sw.activated && overlaps(this.shadow, sw)) {
        sw.activated = true;
        this.statusElement.textContent = "Switch activated! Shadow Bridge unlocked!";
      }
    }

    if (this.player.isFallen()) {
      this.deaths += 1;
      this.restart(false);
      this.statusElement.textContent = `Fell — attempt ${this.deaths + 1}`;
    }

    if (this.player.x > CONFIG.worldWidth - 260) {
      this.statusElement.textContent = "Level complete!";
    }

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
    for (const platform of platforms) this.renderer.drawPlatform(ctx, platform);
    this.drawBridge(ctx);
    this.drawSwitches(ctx);
    this.renderer.drawParticles(ctx);
    this.renderer.drawGoal(ctx);
    this.shadow.draw(ctx);
    this.player.draw(ctx);
    ctx.restore();

    this.renderer.drawMist(ctx);
  }

  drawBridge(ctx) {
    const active = this.switches.every((sw) => sw.activated);
    if (active) {
      this.renderer.drawPlatform(ctx, bridgePlatform);
    } else {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.strokeRect(bridgePlatform.x, bridgePlatform.y, bridgePlatform.width, bridgePlatform.height);
      ctx.restore();
    }
  }

  drawSwitches(ctx) {
    for (const sw of this.switches) {
      ctx.save();
      ctx.fillStyle = sw.activated ? "#34d399" : "#a855f7";
      ctx.shadowColor = sw.activated ? "#34d399" : "#a855f7";
      ctx.shadowBlur = 14;
      ctx.fillRect(sw.x, sw.y, sw.width, sw.height);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(sw.x + 6, sw.y + 4, sw.width - 12, 6);
      ctx.restore();
    }
  }
}
