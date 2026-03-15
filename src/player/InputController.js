export class InputController {
  constructor(canvas) {
    this.canvas = canvas;

    this.keysDown = new Set();
    this.pressedThisFrame = new Set();

    this.lookDeltaX = 0;
    this.lookDeltaY = 0;

    this.isPointerLocked = false;

    this.onLockChange = null;
    this.onPointerLockError = null;

    this._boundKeyDown = null;
    this._boundKeyUp = null;
    this._boundBlur = null;
    this._boundVisibilityChange = null;
    this._boundCanvasClick = null;
    this._boundPointerLockChange = null;
    this._boundPointerLockError = null;
    this._boundMouseMove = null;

    this._bindEvents();
  }

  _isNavigationKey(code) {
    return (
      code === "Space" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight"
    );
  }

  _clearTransientState() {
    this.keysDown.clear();
    this.pressedThisFrame.clear();
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
  }

  _bindEvents() {
    this._boundKeyDown = (event) => {
      if (this._isNavigationKey(event.code)) {
        event.preventDefault();
      }

      if (!this.keysDown.has(event.code)) {
        this.pressedThisFrame.add(event.code);
      }

      this.keysDown.add(event.code);
    };

    this._boundKeyUp = (event) => {
      if (this._isNavigationKey(event.code)) {
        event.preventDefault();
      }

      this.keysDown.delete(event.code);
    };

    this._boundBlur = () => {
      this._clearTransientState();
    };

    this._boundVisibilityChange = () => {
      if (document.hidden) {
        this._clearTransientState();
      }
    };

    this._boundCanvasClick = () => {
      if (document.pointerLockElement === this.canvas) {
        return;
      }

      if (typeof this.canvas.requestPointerLock === "function") {
        this.canvas.requestPointerLock();
      } else if (typeof this.onPointerLockError === "function") {
        this.onPointerLockError();
      }
    };

    this._boundPointerLockChange = () => {
      this.isPointerLocked = document.pointerLockElement === this.canvas;

      if (!this.isPointerLocked) {
        this._clearTransientState();
      }

      if (typeof this.onLockChange === "function") {
        this.onLockChange(this.isPointerLocked);
      }
    };

    this._boundPointerLockError = () => {
      if (typeof this.onPointerLockError === "function") {
        this.onPointerLockError();
      }
    };

    this._boundMouseMove = (event) => {
      if (!this.isPointerLocked) {
        return;
      }

      this.lookDeltaX += event.movementX || 0;
      this.lookDeltaY += event.movementY || 0;
    };

    window.addEventListener("keydown", this._boundKeyDown);
    window.addEventListener("keyup", this._boundKeyUp);
    window.addEventListener("blur", this._boundBlur);
    document.addEventListener("visibilitychange", this._boundVisibilityChange);
    this.canvas.addEventListener("click", this._boundCanvasClick);
    document.addEventListener("pointerlockchange", this._boundPointerLockChange);
    document.addEventListener("pointerlockerror", this._boundPointerLockError);
    document.addEventListener("mousemove", this._boundMouseMove);
  }

  setLockChangeCallback(callback) {
    this.onLockChange = callback;
  }

  setPointerLockErrorCallback(callback) {
    this.onPointerLockError = callback;
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  consumePress(code) {
    if (this.pressedThisFrame.has(code)) {
      this.pressedThisFrame.delete(code);
      return true;
    }

    return false;
  }

  consumeLookDeltas() {
    const deltas = {
      x: this.lookDeltaX,
      y: this.lookDeltaY,
    };

    this.lookDeltaX = 0;
    this.lookDeltaY = 0;

    return deltas;
  }

  getMoveAxes() {
    const shiftHeld = this.isDown("ShiftLeft") || this.isDown("ShiftRight");

    if (!shiftHeld) {
      const left = this.isDown("ArrowLeft") ? 1 : 0;
      const right = this.isDown("ArrowRight") ? 1 : 0;
      const forward = this.isDown("ArrowUp") ? 1 : 0;
      const backward = this.isDown("ArrowDown") ? 1 : 0;

      return {
        x: right - left,
        z: forward - backward,
      };
    }

    return {
      x: 0,
      z: 0,
    };
  }

  getArrowLookAxes() {
    const shiftHeld = this.isDown("ShiftLeft") || this.isDown("ShiftRight");

    if (!shiftHeld) {
      return {
        yaw: 0,
        pitch: 0,
      };
    }

    const turnLeft = this.isDown("ArrowLeft") ? 1 : 0;
    const turnRight = this.isDown("ArrowRight") ? 1 : 0;
    const lookUp = this.isDown("ArrowUp") ? 1 : 0;
    const lookDown = this.isDown("ArrowDown") ? 1 : 0;

    return {
      yaw: turnRight - turnLeft,
      pitch: lookDown - lookUp,
    };
  }

  getLeanAxis() {
    const leanLeft = this.isDown("KeyQ") ? 1 : 0;
    const leanRight = this.isDown("KeyE") ? 1 : 0;

    return leanRight - leanLeft;
  }

  getInspectRotateAxes() {
    const pitchUp = this.isDown("KeyI") ? 1 : 0;
    const pitchDown = this.isDown("KeyK") ? 1 : 0;
    const yawLeft = this.isDown("KeyJ") ? 1 : 0;
    const yawRight = this.isDown("KeyL") ? 1 : 0;
    const rollLeft = this.isDown("KeyU") ? 1 : 0;
    const rollRight = this.isDown("KeyO") ? 1 : 0;

    return {
      pitch: pitchUp - pitchDown,
      yaw: yawRight - yawLeft,
      roll: rollRight - rollLeft,
    };
  }

  isRunning() {
    return false;
  }

  endFrame() {
    this.pressedThisFrame.clear();
  }

  destroy() {
    if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
      document.exitPointerLock();
    }

    window.removeEventListener("keydown", this._boundKeyDown);
    window.removeEventListener("keyup", this._boundKeyUp);
    window.removeEventListener("blur", this._boundBlur);
    document.removeEventListener("visibilitychange", this._boundVisibilityChange);
    this.canvas.removeEventListener("click", this._boundCanvasClick);
    document.removeEventListener("pointerlockchange", this._boundPointerLockChange);
    document.removeEventListener("pointerlockerror", this._boundPointerLockError);
    document.removeEventListener("mousemove", this._boundMouseMove);

    this._clearTransientState();
    this.isPointerLocked = false;
    this.onLockChange = null;
    this.onPointerLockError = null;
  }
}