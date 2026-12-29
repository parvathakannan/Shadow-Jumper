import { overlaps } from "./physics.js";

/**
 * Phase 7: Interactive pressure switches, locked doors, and connected platforms
 * with glowing visual feedback and energy conduits.
 */
export class MechanismSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.switches = [
      {
        id: "sw-bridge",
        x: 1185,
        y: 368,
        width: 34,
        height: 22,
        latch: true,
        activated: false,
        targetId: "bridge-1",
      },
      {
        id: "sw-door",
        x: 840,
        y: 468,
        width: 34,
        height: 22,
        latch: false,
        activated: false,
        targetId: "door-1",
      },
      {
        id: "sw-aux",
        x: 1380,
        y: 543,
        width: 34,
        height: 22,
        latch: true,
        shadowOnly: true,
        activated: false,
        targetId: "door-2",
      },
      {
        id: "sw-sync-a",
        x: 450,
        y: 568,
        width: 34,
        height: 22,
        latch: false,
        syncGroup: "sync-1",
        activated: false,
        targetId: "door-1",
      },
    ];

    this.connectedPlatforms = [
      {
        id: "bridge-1",
        x: 1255,
        y: 565,
        width: 95,
        height: 22,
        active: false,
      },
    ];

    this.doors = [
      {
        id: "door-1",
        x: 1490,
        y: 435,
        width: 26,
        height: 130,
        open: false,
      },
      {
        id: "door-2",
        x: 1580,
        y: 435,
        width: 26,
        height: 130,
        open: false,
      },
    ];
  }

  update(entities) {
    for (const sw of this.switches) {
      const pressed = entities.some((entity) => {
        if (sw.shadowOnly && !entity.isShadow) return false;
        return overlaps(entity, sw);
      });
      if (sw.latch) {
        if (pressed) sw.activated = true;
      } else {
        sw.activated = pressed;
      }
    }

    for (const plat of this.connectedPlatforms) {
      plat.active = this.switches.some((sw) => sw.targetId === plat.id && sw.activated);
    }

    for (const door of this.doors) {
      door.open = this.switches.some((sw) => sw.targetId === door.id && sw.activated);
    }
  }

  getSolidSurfaces() {
    const solids = [];
    for (const plat of this.connectedPlatforms) {
      if (plat.active) solids.push(plat);
    }
    for (const door of this.doors) {
      if (!door.open) solids.push(door);
    }
    return solids;
  }

  draw(ctx, renderer) {
    // Draw glowing energy conduits from switches to their targets
    for (const sw of this.switches) {
      const target =
        this.connectedPlatforms.find((p) => p.id === sw.targetId) ||
        this.doors.find((d) => d.id === sw.targetId);
      if (!target) continue;

      ctx.save();
      ctx.strokeStyle = sw.activated ? "rgba(52, 211, 153, 0.55)" : "rgba(168, 85, 247, 0.25)";
      ctx.lineWidth = sw.activated ? 2.5 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sw.x + sw.width / 2, sw.y + sw.height / 2);
      ctx.lineTo(target.x + target.width / 2, target.y + target.height / 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw connected platforms
    for (const plat of this.connectedPlatforms) {
      if (plat.active) {
        renderer.drawPlatform(ctx, plat);
      } else {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
        ctx.restore();
      }
    }

    // Draw locked/unlocked doors
    for (const door of this.doors) {
      ctx.save();
      if (door.open) {
        ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(door.x, door.y, door.width, door.height);
      } else {
        ctx.fillStyle = "#1e1b4b";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 14;
        ctx.fillRect(door.x, door.y, door.width, door.height);
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2;
        ctx.strokeRect(door.x, door.y, door.width, door.height);
      }
      ctx.restore();
    }

    // Draw pressure switches
    for (const sw of this.switches) {
      ctx.save();
      const color = sw.activated ? "#34d399" : "#a855f7";
      const pressOffset = sw.activated ? 4 : 0;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(sw.x, sw.y + sw.height - 6, sw.width, 6);

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillRect(sw.x + 3, sw.y + pressOffset, sw.width - 6, sw.height - 6 - pressOffset);
      ctx.restore();
    }
  }
}
