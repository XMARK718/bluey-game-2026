import { InputController } from "./player/InputController.js";
import { PlayerController } from "./player/PlayerController.js";
import { InteractableRegistry } from "./interactions/InteractableRegistry.js";
import { InteractionController } from "./interactions/InteractionController.js";
import { KeyInventory } from "./gameplay/KeyInventory.js";
import { ToyBoxSystem } from "./gameplay/ToyBoxSystem.js";
import { createPhase3House } from "./world/createPhase3House.js";
import { createPhase2Interactables } from "./world/createPhase2Interactables.js";
import { createPhase4Objects } from "./gameplay/createPhase4Objects.js";

export class BlueyGame {
  constructor(options) {
    this.canvasId = options.canvasId;
    this.statusTextId = options.statusTextId;
    this.lockHintId = options.lockHintId;
    this.interactionPromptId = options.interactionPromptId;

    this.keyStatusId = options.keyStatusId || "keyStatusText";
    this.gameplayHintId = options.gameplayHintId || "gameplayHintText";

    this.canvas = null;
    this.engine = null;
    this.scene = null;

    this.input = null;
    this.player = null;
    this.registry = null;
    this.interaction = null;
    this.keyInventory = null;
    this.toyBoxSystem = null;

    this.statusTextEl = null;
    this.lockHintEl = null;
    this.interactionPromptEl = null;
    this.keyStatusEl = null;
    this.gameplayHintEl = null;

    this._handleResize = null;
    this._started = false;
  }

  start() {
    if (this._started) {
      return;
    }

    this.canvas = document.getElementById(this.canvasId);
    this.statusTextEl = document.getElementById(this.statusTextId);
    this.lockHintEl = document.getElementById(this.lockHintId);
    this.interactionPromptEl = document.getElementById(this.interactionPromptId);
    this.keyStatusEl = document.getElementById(this.keyStatusId);
    this.gameplayHintEl = document.getElementById(this.gameplayHintId);

    if (!this.canvas) {
      throw new Error(`Could not find canvas with id "${this.canvasId}"`);
    }

    this.engine = new BABYLON.Engine(this.canvas, true);
    this.scene = this._createScene();

    this.engine.runRenderLoop(() => {
      if (!this.scene || !this.player || !this.input || !this.interaction) {
        return;
      }

      const dt = Math.min(this.engine.getDeltaTime() / 1000, 0.05);

      this.player.update(dt);

      if (this.toyBoxSystem) {
        this.toyBoxSystem.update(dt);
      }

      this.interaction.update(dt);
      this._updateHud();

      this.input.endFrame();
      this.scene.render();
    });

    this._handleResize = () => {
      if (this.engine) {
        this.engine.resize();
      }
    };

    window.addEventListener("resize", this._handleResize);

    this._updateHud();
    this._started = true;
  }

  _createScene() {
    const scene = new BABYLON.Scene(this.engine);
    scene.collisionsEnabled = true;
    scene.clearColor = new BABYLON.Color4(0.86, 0.93, 1.0, 1.0);

    const worldData = createPhase3House(scene);

    this.input = new InputController(this.canvas);

    this.player = new PlayerController(scene, this.input);
    this.player.setSpawn(worldData.spawnPosition);
    this.player.setRoomBounds(worldData.roomBounds);

    this.registry = new InteractableRegistry(scene);

    this.keyInventory = new KeyInventory({
      statusEl: this.keyStatusEl,
    });

    this.toyBoxSystem = new ToyBoxSystem(scene, this.keyInventory, {
      hintEl: this.gameplayHintEl,
      defaultHintText: "Find hidden keys and unlock toy boxes",
    });

    // Keep general props from Phase 2.
    createPhase2Interactables(scene, this.registry, worldData);

    // Add keys and toy boxes for Phase 4.
    createPhase4Objects(
      scene,
      this.registry,
      worldData,
      this.keyInventory,
      this.toyBoxSystem
    );

    this.interaction = new InteractionController(scene, this.player, this.input, this.registry, {
      promptEl: this.interactionPromptEl,
      roomBounds: worldData.roomBounds,
    });

    this.input.setLockChangeCallback(() => {
      this._updateHud();
      if (this.interaction) {
        this.interaction.refreshPrompt();
      }
    });

    this.input.setPointerLockErrorCallback(() => {
      if (this.lockHintEl) {
        this.lockHintEl.textContent =
          "Pointer lock failed. Click the scene again, or try another browser.";
      }
    });

    scene.activeCamera = this.player.camera;

    return scene;
  }

  _updateHud() {
    if (this.statusTextEl && this.input) {
      this.statusTextEl.textContent = this.input.isPointerLocked
        ? "Pointer: locked"
        : "Pointer: unlocked";
    }

    if (this.lockHintEl && this.input) {
      this.lockHintEl.textContent = this.input.isPointerLocked
        ? "Mouse look active. Press Esc to unlock."
        : "Click inside the scene to lock the mouse";
    }
  }

  destroy() {
    if (!this._started) {
      return;
    }

    if (this._handleResize) {
      window.removeEventListener("resize", this._handleResize);
      this._handleResize = null;
    }

    if (this.interaction) {
      this.interaction.destroy();
      this.interaction = null;
    }

    if (this.input) {
      this.input.destroy();
      this.input = null;
    }

    if (this.player) {
      this.player.destroy();
      this.player = null;
    }

    this.keyInventory = null;
    this.toyBoxSystem = null;

    if (this.scene) {
      this.scene.dispose();
      this.scene = null;
    }

    if (this.engine) {
      this.engine.dispose();
      this.engine = null;
    }

    this.canvas = null;
    this.statusTextEl = null;
    this.lockHintEl = null;
    this.interactionPromptEl = null;
    this.keyStatusEl = null;
    this.gameplayHintEl = null;
    this._started = false;
  }
}