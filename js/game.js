import { CONFIG } from "./config.js";
import { resolvePlatformCollisions, stepPlayer } from "./physics.js";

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
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.viewHeight);
    gradient.addColorStop(0, "#151b38");
    gradient.addColorStop(1, "#090b14");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

    ctx.save();
    ctx.translate(-this.cameraX, 0);
    this.drawBackdrop(ctx);
    for (const platform of platforms) this.drawPlatform(ctx, platform);
    this.drawGoal(ctx);
    this.drawPlayer(ctx);
    ctx.restore();
  }

  drawBackdrop(ctx) {
    ctx.fillStyle = "rgba(96, 111, 184, 0.08)";
    for (let x = 0; x < CONFIG.worldWidth; x += 180) {
      const height = 100 + ((x / 180) % 4) * 55;
      ctx.fillRect(x, CONFIG.viewHeight - height, 90, height);
    }
    ctx.fillStyle = "rgba(147, 160, 255, 0.12)";
    ctx.beginPath();
    ctx.arc(1450 - this.cameraX * 0.08, 150, 70, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlatform(ctx, platform) {
    ctx.fillStyle = "#25304c";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = "#6575bd";
    ctx.fillRect(platform.x, platform.y, platform.width, 5);
  }

  drawGoal(ctx) {
    ctx.fillStyle = "rgba(119, 255, 210, 0.18)";
    ctx.fillRect(CONFIG.worldWidth - 170, 350, 80, 215);
    ctx.fillStyle = "#77ffd2";
    ctx.fillRect(CONFIG.worldWidth - 135, 420, 10, 145);
    ctx.beginPath();
    ctx.arc(CONFIG.worldWidth - 130, 410, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlayer(ctx) {
    const p = this.player;
    ctx.shadowColor = "#7c8cff";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#d9dfff";
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#111525";
    ctx.fillRect(p.x + 8, p.y + 14, 7, 7);
    ctx.fillRect(p.x + p.width - 15, p.y + 14, 7, 7);
  }
}
