import { CONFIG } from "./config.js";

export function overlaps(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

export function resolvePlatformCollisions(player, platforms) {
  player.onGround = false;

  for (const platform of platforms) {
    if (!overlaps(player, platform)) continue;

    const previousBottom = player.previousY + player.height;
    const previousTop = player.previousY;
    const platformBottom = platform.y + platform.height;

    if (player.vy >= 0 && previousBottom <= platform.y + 4) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.onGround = true;
    } else if (player.vy < 0 && previousTop >= platformBottom - 4) {
      player.y = platformBottom;
      player.vy = 0;
    } else {
      const fromLeft = player.previousX + player.width <= platform.x + 4;
      const fromRight = player.previousX >= platform.x + platform.width - 4;
      if (fromLeft) {
        player.x = platform.x - player.width;
      } else if (fromRight) {
        player.x = platform.x + platform.width;
      } else {
        player.x = player.previousX;
      }
      player.vx = 0;
    }
  }
}

export function stepPlayer(player, input, dt) {
  player.previousX = player.x;
  player.previousY = player.y;
  player.coyoteTimer = player.onGround ? CONFIG.coyoteTime : Math.max(0, player.coyoteTimer - dt);

  if (input.consumeJump()) player.jumpBufferTimer = CONFIG.jumpBufferTime;
  else player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);

  const direction = Number(input.isDown("right")) - Number(input.isDown("left"));
  const acceleration = player.onGround ? CONFIG.moveAcceleration : CONFIG.airAcceleration;
  if (direction !== 0) {
    player.vx += direction * acceleration * dt;
    player.vx = Math.max(-CONFIG.maxRunSpeed, Math.min(CONFIG.maxRunSpeed, player.vx));
  } else {
    const resistance = player.onGround ? CONFIG.groundFriction : CONFIG.airResistance;
    player.vx *= Math.pow(resistance, dt * 60);
    if (Math.abs(player.vx) < 0.5) player.vx = 0;
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = -CONFIG.jumpSpeed;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
  }

  player.vy = Math.min(player.vy + CONFIG.gravity * dt, 1200);
  player.x += player.vx * dt;
  player.y += player.vy * dt;
}
