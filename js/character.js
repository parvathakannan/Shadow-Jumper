import { CONFIG } from "./config.js";
import { overlaps, resolvePlatformCollisions, stepPlayer } from "./physics.js";

/**
 * Detailed playable character with smooth animations, physics, and falling detection.
 */
export class Character {
  constructor(x, y) {
    this.width = CONFIG.playerWidth;
    this.height = CONFIG.playerHeight;
    this.reset(x, y);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.previousX = x;
    this.previousY = y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.facing = 1;
    this.animTime = 0;
    this.state = "idle";
    this.squashX = 1;
    this.squashY = 1;
  }

  update(input, platforms, dt) {
    const wasOnGround = this.onGround;
    stepPlayer(this, input, dt);
    resolvePlatformCollisions(this, platforms);

    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    }
    if (this.x + this.width > CONFIG.worldWidth) {
      this.x = CONFIG.worldWidth - this.width;
      this.vx = 0;
    }

    if (Math.abs(this.vx) > 12) {
      this.facing = this.vx > 0 ? 1 : -1;
    }

    // Squash and stretch on jump / landing
    if (!wasOnGround && this.onGround) {
      this.squashX = 1.22;
      this.squashY = 0.78;
    } else if (wasOnGround && !this.onGround && this.vy < 0) {
      this.squashX = 0.82;
      this.squashY = 1.18;
    }
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 12);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 12);

    if (!this.onGround) {
      this.state = this.vy < 0 ? "jump" : "fall";
    } else if (Math.abs(this.vx) > 25) {
      this.state = "run";
    } else {
      this.state = "idle";
    }

    this.animTime += dt * (this.state === "run" ? 11 : 3.5);
  }

  isFallen() {
    return this.y > CONFIG.deathY;
  }

  draw(ctx) {
    const cx = this.x + this.width / 2;
    const bottomY = this.y + this.height;
    const bob = this.state === "idle" ? Math.sin(this.animTime) * 1.5 : 0;
    const stride = this.state === "run" ? Math.sin(this.animTime) * 7 : 0;

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(this.facing * this.squashX, this.squashY);

    // Shadow aura
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 16;

    // Flowing scarf / cloak tail
    const cloakWave = Math.sin(this.animTime * 1.3) * 4;
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.moveTo(-6, -34 + bob);
    ctx.quadraticCurveTo(-18, -28 + cloakWave, -22, -16 + cloakWave);
    ctx.lineTo(-8, -20 + bob);
    ctx.closePath();
    ctx.fill();

    // Animated legs
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-10 + stride, -14, 7, 14);
    ctx.fillRect(3 - stride, -14, 7, 14);

    // Torso / tunic
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-12, -34 + bob, 24, 22);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-12, -34 + bob, 24, 22);

    // Hooded head
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-11, -50 + bob, 22, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.shadowColor = "#7dd3fc";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(1, -43 + bob, 5, 4);
    ctx.fillRect(7, -43 + bob, 3, 4);

    ctx.restore();
  }
}

/**
 * Separate shadow character with its own gravity, jumping, movement,
 * smooth animations, and sprite collision with the playable character.
 */
export class ShadowCharacter {
  constructor(x, y) {
    this.width = CONFIG.playerWidth;
    this.height = CONFIG.playerHeight;
    this.spawn = { x, y };
    this.reset();
  }

  reset() {
    this.x = this.spawn.x;
    this.y = this.spawn.y;
    this.previousX = this.spawn.x;
    this.previousY = this.spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.facing = -1;
    this.animTime = 0;
    this.jumpCooldown = 0;
  }

  updateControlled(input, platforms, dt) {
    stepPlayer(this, input, dt);
    resolvePlatformCollisions(this, platforms);

    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    }
    if (this.x + this.width > CONFIG.worldWidth) {
      this.x = CONFIG.worldWidth - this.width;
      this.vx = 0;
    }
    if (Math.abs(this.vx) > 12) {
      this.facing = this.vx > 0 ? 1 : -1;
    }
    if (this.y > CONFIG.deathY) {
      this.reset();
    }
    this.animTime += dt * (Math.abs(this.vx) > 20 ? 10 : 4);
  }

  update(target, platforms, dt) {
    this.previousX = this.x;
    this.previousY = this.y;
    this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);

    const dx = target.x - this.x;
    const desiredDir = Math.abs(dx) > 16 ? Math.sign(dx) : 0;
    if (desiredDir !== 0) this.facing = desiredDir;

    const maxSpeed = CONFIG.maxRunSpeed * 0.58;
    this.vx += (desiredDir * maxSpeed - this.vx) * Math.min(1, dt * 6);

    // Jump if target is higher or if approaching a gap
    if (this.onGround && this.jumpCooldown <= 0 && (target.y + 32 < this.y || Math.abs(dx) > 180)) {
      this.vy = -CONFIG.jumpSpeed * 0.92;
      this.onGround = false;
      this.jumpCooldown = 1.1;
    }

    this.vy = Math.min(this.vy + CONFIG.gravity * dt, 1200);
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    resolvePlatformCollisions(this, platforms);

    if (this.y > CONFIG.deathY) {
      this.reset();
    }

    this.animTime += dt * (Math.abs(this.vx) > 20 ? 10 : 4);
  }

  collidesWith(other) {
    return overlaps(this, other);
  }

  draw(ctx) {
    const cx = this.x + this.width / 2;
    const bottomY = this.y + this.height;
    const hover = Math.sin(this.animTime * 1.2) * 2.5;
    const stride = Math.sin(this.animTime) * 6;

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(this.facing, 1);

    // Eerie violet-crimson shadow aura
    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 18;

    // Shadow wisps
    ctx.fillStyle = "rgba(88, 28, 135, 0.75)";
    ctx.beginPath();
    ctx.moveTo(-12, -16 + hover);
    ctx.lineTo(-20, -4 + hover);
    ctx.lineTo(-6, -8 + hover);
    ctx.closePath();
    ctx.fill();

    // Limbs
    ctx.fillStyle = "#090514";
    ctx.fillRect(-9 + stride, -14, 6, 14);
    ctx.fillRect(3 - stride, -14, 6, 14);

    // Body
    ctx.fillStyle = "#160b2e";
    ctx.fillRect(-12, -35 + hover, 24, 22);
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-12, -35 + hover, 24, 22);

    // Head
    ctx.fillStyle = "#090514";
    ctx.beginPath();
    ctx.roundRect(-11, -50 + hover, 22, 17, 5);
    ctx.fill();
    ctx.stroke();

    // Glowing crimson eyes
    ctx.shadowColor = "#f43f5e";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(2, -43 + hover, 5, 4);
    ctx.fillRect(8, -43 + hover, 3, 4);

    ctx.restore();
  }
}
