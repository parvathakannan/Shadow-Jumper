const KEY_CONTROLS = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
  ShiftLeft: "shadow",
  ShiftRight: "shadow",
  KeyE: "shadow",
  KeyP: "pause",
  Escape: "pause",
};

export class Input {
  constructor() {
    this.active = new Set();
    this.pressed = new Set();
    this.jumpQueued = false;
    this.shadowQueued = false;
    this.pauseQueued = false;
    this.restartQueued = false;

    window.addEventListener("keydown", (event) => {
      const control = KEY_CONTROLS[event.code];
      if (control) {
        event.preventDefault();
        if (!this.active.has(control)) {
          this.pressed.add(control);
          if (control === "jump") this.jumpQueued = true;
          if (control === "shadow") this.shadowQueued = true;
          if (control === "pause") this.pauseQueued = true;
        }
        this.active.add(control);
      }
      if (event.code === "KeyR" && !event.repeat) this.restartQueued = true;
    });

    window.addEventListener("keyup", (event) => {
      const control = KEY_CONTROLS[event.code];
      if (control) {
        event.preventDefault();
        this.active.delete(control);
      }
    });

    window.addEventListener("blur", () => {
      this.active.clear();
      this.pressed.clear();
    });

    document.querySelectorAll("[data-control]").forEach((button) => {
      const control = button.dataset.control;
      const start = (event) => {
        event.preventDefault();
        if (!this.active.has(control)) {
          this.pressed.add(control);
          if (control === "jump") this.jumpQueued = true;
          if (control === "shadow") this.shadowQueued = true;
          if (control === "pause") this.pauseQueued = true;
        }
        this.active.add(control);
        button.classList.add("active");
      };
      const stop = (event) => {
        event.preventDefault();
        this.active.delete(control);
        button.classList.remove("active");
      };
      button.addEventListener("pointerdown", start);
      button.addEventListener("pointerup", stop);
      button.addEventListener("pointercancel", stop);
      button.addEventListener("pointerleave", stop);
    });
  }

  isDown(control) {
    return this.active.has(control);
  }

  consumeJump() {
    const queued = this.jumpQueued;
    this.jumpQueued = false;
    return queued;
  }

  consumeShadow() {
    const queued = this.shadowQueued;
    this.shadowQueued = false;
    return queued;
  }

  consumePause() {
    const queued = this.pauseQueued;
    this.pauseQueued = false;
    return queued;
  }

  consumeRestart() {
    const queued = this.restartQueued;
    this.restartQueued = false;
    return queued;
  }

  endFrame() {
    this.pressed.clear();
  }
}
