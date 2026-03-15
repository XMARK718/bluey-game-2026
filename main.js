import { BlueyGame } from "./src/game.js";

const game = new BlueyGame({
  canvasId: "renderCanvas",
  statusTextId: "statusText",
  lockHintId: "lockHint",
  interactionPromptId: "interactionPrompt",
});

game.start();

window.blueyGame = game;

window.addEventListener(
  "beforeunload",
  () => {
    game.destroy();
  },
  { once: true }
);