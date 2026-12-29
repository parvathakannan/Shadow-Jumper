import { CONFIG } from "./config.js";
import { Input } from "./input.js";
import { Game } from "./game.js";
import { MainMenu } from "./menu.js";
import { SoundEngine } from "./audio.js";

const canvas = document.querySelector("#game-canvas");
const statusElement = document.querySelector("#status");
const input = new Input();
const sound = new SoundEngine();
const game = new Game(canvas, input, statusElement, sound);

let isPlaying = false;

new MainMenu({
  sound,
  onPlay: (level = 1) => {
    isPlaying = true;
    sound.startMusic();
    game.loadLevel(level);
    canvas.focus();
  },
  onReturnToMenu: () => {
    isPlaying = false;
  },
});

document.querySelector("#restart-button").addEventListener("click", () => game.restart());
canvas.addEventListener("pointerdown", () => canvas.focus());

let previousTime = performance.now();
let accumulator = 0;

function frame(currentTime) {
  const elapsed = Math.min((currentTime - previousTime) / 1000, 0.1);
  previousTime = currentTime;
  accumulator += elapsed;

  while (accumulator >= CONFIG.fixedStep) {
    if (isPlaying) {
      game.update(CONFIG.fixedStep);
    }
    accumulator -= CONFIG.fixedStep;
  }

  game.draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
