import { CONFIG } from "./config.js";
import { WorldRenderer } from "./graphics.js";
import { Character, ShadowCharacter } from "./character.js";

const platforms = [
  { x: 0, y: 810, width: 520, height: 90 },
  { x: 610, y: 745, width: 280, height: 155 },
  { x: 980, y: 650, width: 280, height: 250 },
  { x: 1340, y: 565, width: 460, height: 335 },
  { x: 410, y: 590, width: 150, height: 24 },
  { x: 790, y: 490, width: 160, height: 24 },
  { x: 1130, y: 390, width: 150, height: 24 },
];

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
    this.shadowActiveTimer = 0;
    this.shadowCooldown = 0;
    this.statusElement.textContent = "Reach the far platform — avoid the Shadow!";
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

    this.shadowActiveTimer = Math.max(0, this.shadowActiveTimer - dt);
    this.shadowCooldown = Math.max(0, this.shadowCooldown - dt);
    if (this.input.consumeShadow() && this.shadowCooldown <= 0) {
      this.shadowActiveTimer = 1.6;
      this.shadowCooldown = 3.5;
      this.statusElement.textContent = "Shadow Phase Active!";
    }

    this.player.update(this.input, platforms, dt);
    this.shadow.update(this.player, platforms, dt);

    if (this.player.isFallen()) {
      this.deaths += 1;
      this.restart(false);
      this.statusElement.textContent = `Fell — attempt ${this.deaths + 1}`;
    } else if (this.shadowActiveTimer <= 0 && this.shadow.collidesWith(this.player)) {
      this.deaths += 1;
      this.restart(false);
      this.statusElement.textContent = `Caught by Shadow — attempt ${this.deaths + 1}`;
    }

    if (this.player.x > CONFIG.worldWidth - 260) {
      this.statusElement.textContent = "Level complete!";
    }

    const targetCamera = Math.max(0, Math.min(
      CONFIG.worldWidth - CONFIG.viewWidth,
      this.player.x - CONFIG.viewWidth * 0.38,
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
    this.renderer.drawParticles(ctx);
    this.renderer.drawGoal(ctx);
    this.shadow.draw(ctx);
    this.player.draw(ctx);
    ctx.restore();

    this.renderer.drawMist(ctx);
  }
}
