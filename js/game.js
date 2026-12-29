import { CONFIG } from "./config.js";
import { resolvePlatformCollisions, stepPlayer } from "./physics.js";
import { WorldRenderer } from "./graphics.js";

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
    this.player = {
      x: spawn.x,
      y: spawn.y,
      previousX: spawn.x,
      previousY: spawn.y,
      width: CONFIG.playerWidth,
      height: CONFIG.playerHeight,
      vx: 0,
      vy: 0,
      onGround: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
    };
    this.cameraX = 0;
    this.statusElement.textContent = "Reach the far platform";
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
    this.renderer.update(dt);
    if (this.input.consumeRestart()) this.restart();
    stepPlayer(this.player, this.input, dt);
    resolvePlatformCollisions(this.player, platforms);

    if (this.player.x < 0) {
      this.player.x = 0;
      this.player.vx = 0;
    }
    if (this.player.x + this.player.width > CONFIG.worldWidth) {
      this.player.x = CONFIG.worldWidth - this.player.width;
      this.player.vx = 0;
    }

    if (this.player.y > CONFIG.deathY) {
      this.deaths += 1;
      this.restart(false);
      this.statusElement.textContent = `Fell — attempt ${this.deaths + 1}`;
    }

    if (this.player.x > CONFIG.worldWidth - 260) {
      this.statusElement.textContent = "Phase 1 complete!";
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
    this.renderer.drawPlayer(ctx, this.player);
    ctx.restore();

    this.renderer.drawMist(ctx);
  }
}
