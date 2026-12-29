import { CONFIG } from "./config.js";

/**
 * Phase 3: Dark fantasy atmospheric renderer with glowing platforms,
 * mysterious ruins, floating particles, blue neon lights, and animated environments.
 */
export class WorldRenderer {
  constructor() {
    this.time = 0;
    this.theme = "ruins";
    this.stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * CONFIG.worldWidth,
      y: Math.random() * (CONFIG.viewHeight * 0.65),
      r: 0.8 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    }));

    this.particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * CONFIG.worldWidth,
      y: Math.random() * CONFIG.viewHeight,
      r: 1.5 + Math.random() * 2.8,
      speedY: 14 + Math.random() * 26,
      drift: (Math.random() - 0.5) * 18,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.35 ? "#38bdf8" : "#818cf8",
    }));

    this.ruins = [
      { x: 140, w: 64, h: 240, broken: true },
      { x: 380, w: 90, h: 310, arch: true },
      { x: 670, w: 54, h: 200, broken: true },
      { x: 930, w: 110, h: 350, arch: true },
      { x: 1240, w: 70, h: 270, broken: true },
      { x: 1520, w: 96, h: 320, arch: true },
    ];
  }

  update(dt) {
    this.time += dt;
    for (const p of this.particles) {
      p.y -= p.speedY * dt;
      p.x += Math.sin(this.time * 1.4 + p.phase) * p.drift * dt;
      if (p.y < -10) {
        p.y = CONFIG.viewHeight + 10;
        p.x = Math.random() * CONFIG.worldWidth;
      }
    }
  }

  drawSky(ctx, cameraX) {
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.viewHeight);
    if (this.theme === "temple") {
      grad.addColorStop(0, "#030a0c");
      grad.addColorStop(0.55, "#081c24");
      grad.addColorStop(1, "#0d2a33");
    } else if (this.theme === "crystal") {
      grad.addColorStop(0, "#020617");
      grad.addColorStop(0.55, "#0f172a");
      grad.addColorStop(1, "#1e1b4b");
    } else if (this.theme === "abyss") {
      grad.addColorStop(0, "#05020a");
      grad.addColorStop(0.55, "#180826");
      grad.addColorStop(1, "#2a0a1e");
    } else {
      grad.addColorStop(0, "#050814");
      grad.addColorStop(0.55, "#0c132b");
      grad.addColorStop(1, "#131b3a");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

    // Twinkling stars
    for (const s of this.stars) {
      const sx = (s.x - cameraX * 0.08 + CONFIG.worldWidth) % CONFIG.viewWidth;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 2 + s.phase));
      ctx.fillStyle = `rgba(199, 210, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing eclipse moon
    const moonX = 1120 - cameraX * 0.06;
    const moonY = 145;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 150);
    moonGlow.addColorStop(0, "rgba(186, 230, 253, 0.35)");
    moonGlow.addColorStop(0.45, "rgba(56, 189, 248, 0.12)");
    moonGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRuins(ctx, cameraX) {
    ctx.save();
    ctx.translate(-cameraX * 0.32, 0);

    for (const r of this.ruins) {
      const baseY = CONFIG.viewHeight;
      ctx.fillStyle = "rgba(14, 20, 42, 0.85)";
      ctx.fillRect(r.x, baseY - r.h, r.w, r.h);

      // Broken top edge
      if (r.broken) {
        ctx.fillStyle = "rgba(10, 15, 34, 0.95)";
        ctx.beginPath();
        ctx.moveTo(r.x, baseY - r.h);
        ctx.lineTo(r.x + r.w * 0.45, baseY - r.h - 24);
        ctx.lineTo(r.x + r.w, baseY - r.h + 8);
        ctx.closePath();
        ctx.fill();
      }

      // Gothic arch cutout
      if (r.arch) {
        ctx.fillStyle = "#080d1f";
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, baseY - r.h * 0.45, r.w * 0.28, Math.PI, 0);
        ctx.lineTo(r.x + r.w * 0.78, baseY);
        ctx.lineTo(r.x + r.w * 0.22, baseY);
        ctx.closePath();
        ctx.fill();
      }

      // Blue/emerald neon rune accent on ruin/temple pillar
      const pulse = 0.45 + 0.45 * Math.sin(this.time * 2.2 + r.x * 0.01);
      ctx.fillStyle = this.theme === "temple"
        ? `rgba(45, 212, 191, ${pulse.toFixed(2)})`
        : this.theme === "crystal"
          ? `rgba(96, 165, 250, ${pulse.toFixed(2)})`
          : this.theme === "abyss"
            ? `rgba(244, 63, 94, ${pulse.toFixed(2)})`
            : `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.fillRect(r.x + r.w * 0.46, baseY - r.h + 36, 4, 34);
    }

    ctx.restore();
  }

  drawMist(ctx) {
    const offset = Math.sin(this.time * 0.4) * 40;
    const mist = ctx.createLinearGradient(0, CONFIG.viewHeight - 180, 0, CONFIG.viewHeight);
    mist.addColorStop(0, "rgba(56, 189, 248, 0)");
    mist.addColorStop(1, "rgba(56, 189, 248, 0.12)");
    ctx.fillStyle = mist;
    ctx.fillRect(offset - 40, CONFIG.viewHeight - 180, CONFIG.viewWidth + 80, 180);
  }

  drawPlatform(ctx, platform) {
    // Obsidian stone body
    const bodyGrad = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
    bodyGrad.addColorStop(0, "#1c2541");
    bodyGrad.addColorStop(1, "#0b1021");
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

    // Subtle stone border
    ctx.strokeStyle = "rgba(96, 165, 250, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(platform.x + 0.5, platform.y + 0.5, platform.width - 1, platform.height - 1);

    // Blue neon top edge
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(platform.x, platform.y, platform.width, 4);
    ctx.restore();

    // Inner bright core line
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(platform.x + 4, platform.y + 1, Math.max(0, platform.width - 8), 1.5);
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.shadowColor = p.hue;
      ctx.shadowBlur = 10;
      ctx.fillStyle = p.hue;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawGoal(ctx) {
    const gx = CONFIG.worldWidth - 130;
    const gy = 485;
    const pulse = 1 + 0.08 * Math.sin(this.time * 3.5);

    ctx.save();
    // Outer arcane aura
    const aura = ctx.createRadialGradient(gx, gy, 10, gx, gy, 72 * pulse);
    aura.addColorStop(0, "rgba(56, 189, 248, 0.55)");
    aura.addColorStop(0.5, "rgba(45, 212, 191, 0.22)");
    aura.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(gx, gy, 72 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Portal ring
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 24 * pulse, 46 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner core
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(gx, gy, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPlayer(ctx, p) {
    ctx.save();
    // Shadow cloak aura
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(p.x, p.y, p.width, p.height);

    // Neon trim
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.width, p.height);
    ctx.restore();

    // Glowing eyes
    ctx.save();
    ctx.shadowColor = "#7dd3fc";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(p.x + 8, p.y + 14, 7, 7);
    ctx.fillRect(p.x + p.width - 15, p.y + 14, 7, 7);
    ctx.restore();
  }
}
