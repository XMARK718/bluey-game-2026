export class ToyBoxSystem {
  constructor(scene, keyInventory, options = {}) {
    this.scene = scene;
    this.keyInventory = keyInventory;
    this.hintEl = options.hintEl || null;
    this.defaultHintText = options.defaultHintText || "Find hidden keys and unlock toy boxes";

    this.boxes = new Map();

    this.currentHintText = this.defaultHintText;
    this.hintUntilMs = 0;

    this._refreshHintUi();
  }

  registerToyBox(config) {
    const boxState = {
      id: config.id,
      label: config.label,
      requiredKeyIds: [...config.requiredKeyIds],
      lidHinge: config.lidHinge,
      revealNode: config.revealNode || null,
      currentLidAngle: 0,
      targetLidAngle: 0,
      openAngle: config.openAngle ?? -1.1,
      closedAngle: 0,
      revealScale: 0.001,
      revealBobTime: 0,
      isUnlocked: false,
      isOpen: false,
    };

    if (boxState.revealNode) {
      boxState.revealNode.setEnabled(false);
      boxState.revealNode.scaling.set(0.001, 0.001, 0.001);
    }

    this.boxes.set(boxState.id, boxState);
    return boxState;
  }

  showHint(text, durationSeconds = 2.0) {
    this.currentHintText = text;
    this.hintUntilMs = performance.now() + durationSeconds * 1000;
    this._refreshHintUi();
  }

  getPrompt(boxId) {
    const box = this.boxes.get(boxId);

    if (!box) {
      return "F use toy box";
    }

    if (!box.isUnlocked) {
      const missingLabels = this.keyInventory.getMissingLabels(box.requiredKeyIds);

      if (missingLabels.length === 0) {
        return `F unlock ${box.label}`;
      }

      return `F unlock ${box.label} (needs ${missingLabels.join(" + ")})`;
    }

    if (!box.isOpen) {
      return `F open ${box.label}`;
    }

    return `${box.label} is open`;
  }

  useToyBox(boxId) {
    const box = this.boxes.get(boxId);

    if (!box) {
      return;
    }

    if (!box.isUnlocked) {
      if (this.keyInventory.hasKeys(box.requiredKeyIds)) {
        box.isUnlocked = true;
        this.showHint(`${box.label} unlocked`);
      } else {
        const missingLabels = this.keyInventory.getMissingLabels(box.requiredKeyIds);
        this.showHint(`Need ${missingLabels.join(" + ")}`);
        return;
      }
    }

    if (!box.isOpen) {
      box.isOpen = true;
      box.targetLidAngle = box.openAngle;
      this.showHint(`${box.label} opened`);
    } else {
      this.showHint(`${box.label} is already open`, 1.3);
    }
  }

  update(dt) {
    for (const box of this.boxes.values()) {
      const targetAngle = box.isOpen ? box.openAngle : box.closedAngle;

      box.currentLidAngle = BABYLON.Scalar.Lerp(
        box.currentLidAngle,
        targetAngle,
        Math.min(1, dt * 5.5)
      );

      if (box.lidHinge) {
        box.lidHinge.rotation.x = box.currentLidAngle;
      }

      if (box.revealNode) {
        if (box.isOpen) {
          if (!box.revealNode.isEnabled()) {
            box.revealNode.setEnabled(true);
          }

          box.revealScale = BABYLON.Scalar.Lerp(
            box.revealScale,
            1.0,
            Math.min(1, dt * 5.0)
          );

          box.revealNode.scaling.set(box.revealScale, box.revealScale, box.revealScale);

          box.revealBobTime += dt * 3.0;
          box.revealNode.position.y = 0.26 + Math.sin(box.revealBobTime) * 0.03;
        } else {
          box.revealScale = BABYLON.Scalar.Lerp(
            box.revealScale,
            0.001,
            Math.min(1, dt * 5.0)
          );

          box.revealNode.scaling.set(box.revealScale, box.revealScale, box.revealScale);

          if (box.revealScale < 0.01 && box.revealNode.isEnabled()) {
            box.revealNode.setEnabled(false);
          }
        }
      }
    }

    if (performance.now() > this.hintUntilMs) {
      this.currentHintText = this.defaultHintText;
    }

    this._refreshHintUi();
  }

  _refreshHintUi() {
    if (!this.hintEl) {
      return;
    }

    this.hintEl.textContent = this.currentHintText;
  }
}