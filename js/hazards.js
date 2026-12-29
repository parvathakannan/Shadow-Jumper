import { CONFIG } from "./config.js";
import { overlaps } from "./physics.js";

/**
 * Phase 13: Moving obstacles, disappearing platforms, timed doors,
 * falling hazards, and animated traps with warning effects.
 */
export class HazardSystem {
  constructor() {
    this.time = 0;
    this.reset();
  }

  reset() {
    this.movingObstacles = [
      { x: 520, y: 690, width: 28, height: 28, baseX: 560, range: 90, speed: 2.2 },
      { x: 1180, y: 510, width: 28, height: 28, baseX: 1180, range: 70, speed: 2.6 },
    ];

    this.disappearingPlatforms = [
      { x: 600, y: 600, width: 120, height: 20, cycle: 4.5, offset: 0, solid: true, warning: false },
    ];

    this.timedDoors = [
      { x: 1650, y: 435, width: 24, height: 130, cycle: 5.0, open: true, warning: false },
    ];

    this.fallingHazards = [
      { x: 900, y: 120, width: 26, height: 34, spawnY: 120, vy: 0, state: "idle", timer: 0 },
    ];
  }

  update(player, dt) {
    this.time += dt;

    for (const obs of this.movingObstacles) {
      obs.x = obs.baseX + Math.sin(this.time * obs.speed) * obs.range;
    }

    for (const dp of this.disappearingPlatforms) {
      const t = (this.time + dp.offset) % dp.cycle;
      dp.solid = t < dp.cycle * 0.65;
      dp.warning = t >= dp.cycle * 0.45 && t < dp.cycle * 0.65;
    }

    for (const td of this.timedDoors) {
      const t = this.time % td.cycle;
      td.open = t < td.cycle * 0.55;
      td.warning = t >= td.cycle * 0.4 && t < td.cycle * 0.55;
    }

    for (const fh of this.fallingHazards) {
      if (fh.state === "idle" && Math.abs(player.x - fh.x) < 95 && player.y > fh.y) {
        fh.state = "warning";
        fh.timer = 0.55;
      } else if (fh.state === "warning") {
        fh.timer -= dt;
        if (fh.timer <= 0) fh.state = "falling";
      } else if (fh.state === "falling") {
        fh.vy = Math.min(fh.vy + CONFIG.gravity * 0.85 * dt, 900);
        fh.y += fh.vy * dt;
        if (fh.y > CONFIG.deathY) {
          fh.y = fh.spawnY;
          fh.vy = 0;
          fh.state = "idle";
        }
      }
    }
  }

  getSolidSurfaces() {
    const solids = [];
    for (const dp of this.disappearingPlatforms) {
      if (dp.solid) solids.push(dp);
    }
    for (const td of this.timedDoors) {
      if (!td.open) solids.push(td);
    }
    return solids;
  }

  hitsPlayer(player) {
    return (
      this.movingObstacles.some((obs) => overlaps(player, obs)) ||
      this.fallingHazards.some((fh) => overlaps(player, fh))
    );
  }

  draw(ctx, renderer) {
    // Disappearing platforms with warning flicker
    for (const dp of this.disappearingPlatforms) {
      if (!dp.solid) continue;
      if (dp.warning && Math.floor(this.time * 14) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = "rgba(251, 191, 36, 0.75)";
        ctx.fillRect(dp.x, dp.y, dp.width, dp.height);
        ctx.restore();
      } else {
        renderer.drawPlatform(ctx, dp);
      }
    }

    // Timed doors with warning pulse
    for (const td of this.timedDoors) {
      ctx.save();
      if (td.open) {
        ctx.strokeStyle = td.warning ? "#fbbf24" : "rgba(52, 211, 153, 0.45)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(td.x, td.y, td.width, td.height);
      } else {
        ctx.fillStyle = "#31102f";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 14;
        ctx.fillRect(td.x, td.y, td.width, td.height);
        ctx.strokeStyle = "#fb7185";
        ctx.strokeRect(td.x, td.y, td.width, td.height);
      }
      ctx.restore();
    }

    // Moving obstacles (spinning shadow orbs)
    for (const obs of this.movingObstacles) {
      ctx.save();
      const cx = obs.x + obs.width / 2;
      const cy = obs.y + obs.height / 2;
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(cx, cy, obs.width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath();
      ctx.arc(cx, cy, obs.width / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Falling hazards with shake warning
    for (const fh of this.fallingHazards) {
      ctx.save();
      const shake = fh.state === "warning" ? Math.sin(this.time * 50) * 3 : 0;
      ctx.fillStyle = fh.state === "warning" ? "#fbbf24" : "#f43f5e";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(fh.x + shake, fh.y);
      ctx.lineTo(fh.x + fh.width + shake, fh.y);
      ctx.lineTo(fh.x + fh.width / 2 + shake, fh.y + fh.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}
