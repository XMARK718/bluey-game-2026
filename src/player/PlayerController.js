export class PlayerController {
  constructor(scene, input) {
    this.scene = scene;
    this.input = input;

    this.settings = {
      standEyeHeight: 1.25,
      crouchEyeHeight: 0.95,
      proneEyeHeight: 0.55,

      walkSpeed: 3.8,
      runSpeed: 6.2,
      crouchSpeed: 2.4,
      proneSpeed: 1.3,

      acceleration: 14.0,
      deceleration: 12.0,
      airControlMultiplier: 0.35,

      gravity: -14.0,
      jumpVelocity: 5.0,

      lookSensitivity: 0.0022,
      arrowTurnSpeed: 1.9,
      arrowLookSpeed: 1.55,

      maxLookUp: 1.0,
      maxLookDown: 1.18,

      leanAngle: 0.12,
      leanOffset: 0.10,
      leanSmooth: 12.0,

      stanceSmooth: 10.0,

      headBobEnabled: true,
      headBobSpeed: 9.0,
      headBobAmount: 0.010,
      headBobSideAmount: 0.004,
    };

    this.roomBounds = {
      minX: -11,
      maxX: 11,
      minZ: -8,
      maxZ: 8,
    };

    this.currentStance = "stand";
    this.currentEyeHeight = this.settings.standEyeHeight;

    this.horizontalVelocity = new BABYLON.Vector3(0, 0, 0);
    this.verticalVelocity = 0;
    this.isGrounded = true;

    this.yaw = 0;
    this.pitch = 0;
    this.headBobTime = 0;

    this._createRig();
    this._createEmbodimentMeshes();
  }

  _createRig() {
    this.playerCollider = BABYLON.MeshBuilder.CreateBox(
      "playerCollider",
      {
        width: 0.2,
        height: 0.2,
        depth: 0.2,
      },
      this.scene
    );
    this.playerCollider.isVisible = false;
    this.playerCollider.isPickable = false;

    this.playerCollider.ellipsoid = new BABYLON.Vector3(0.32, 0.72, 0.32);
    this.playerCollider.ellipsoidOffset = new BABYLON.Vector3(0, 0.72, 0);

    this.playerRoot = new BABYLON.TransformNode("playerRoot", this.scene);
    this.playerRoot.parent = this.playerCollider;

    this.yawNode = new BABYLON.TransformNode("yawNode", this.scene);
    this.pitchNode = new BABYLON.TransformNode("pitchNode", this.scene);
    this.leanNode = new BABYLON.TransformNode("leanNode", this.scene);
    this.bodyVisualNode = new BABYLON.TransformNode("bodyVisualNode", this.scene);

    this.yawNode.parent = this.playerRoot;
    this.pitchNode.parent = this.yawNode;
    this.leanNode.parent = this.pitchNode;
    this.bodyVisualNode.parent = this.yawNode;

    this.camera = new BABYLON.UniversalCamera(
      "playerCamera",
      new BABYLON.Vector3(0, 0, 0),
      this.scene
    );

    this.camera.parent = this.leanNode;
    this.camera.position = new BABYLON.Vector3(0, this.settings.standEyeHeight, 0);
    this.camera.rotation = BABYLON.Vector3.Zero();
    this.camera.fov = 0.95;
    this.camera.minZ = 0.1;
    this.camera.maxZ = 1000;
    this.camera.inputs.clear();

    this.holdPoint = new BABYLON.TransformNode("holdPoint", this.scene);
    this.holdPoint.parent = this.camera;
    this.holdPoint.position = new BABYLON.Vector3(0, -0.08, 1.05);
  }

  _createEmbodimentMeshes() {
    const noseMat = new BABYLON.StandardMaterial("noseMat", this.scene);
    noseMat.diffuseColor = new BABYLON.Color3(0.04, 0.05, 0.08);
    noseMat.specularColor = new BABYLON.Color3(0.24, 0.24, 0.24);

    const footMat = new BABYLON.StandardMaterial("footMat", this.scene);
    footMat.diffuseColor = new BABYLON.Color3(0.62, 0.79, 0.97);
    footMat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);

    this.nose = BABYLON.MeshBuilder.CreateSphere(
      "blueyNose",
      { diameter: 0.22, segments: 18 },
      this.scene
    );
    this.nose.parent = this.camera;
    this.nose.scaling = new BABYLON.Vector3(1.65, 0.78, 0.95);
    this.nose.position = new BABYLON.Vector3(0, -0.30, 0.38);
    this.nose.material = noseMat;
    this.nose.isPickable = false;

    this.leftFoot = BABYLON.MeshBuilder.CreateBox(
      "leftFoot",
      { width: 0.16, height: 0.08, depth: 0.34 },
      this.scene
    );
    this.leftFoot.parent = this.bodyVisualNode;
    this.leftFoot.material = footMat;
    this.leftFoot.isPickable = false;

    this.rightFoot = BABYLON.MeshBuilder.CreateBox(
      "rightFoot",
      { width: 0.16, height: 0.08, depth: 0.34 },
      this.scene
    );
    this.rightFoot.parent = this.bodyVisualNode;
    this.rightFoot.material = footMat;
    this.rightFoot.isPickable = false;

    this._updateEmbodimentVisuals();
  }

  setSpawn(position) {
    this.playerCollider.position.copyFrom(position);
  }

  setRoomBounds(bounds) {
    this.roomBounds = { ...bounds };
  }

  update(dt) {
    this._updateLook(dt);
    this._updateStance();
    this._updateMovement(dt);
    this._updateLean(dt);
    this._updateCameraHeightAndBob(dt);
    this._updateEmbodimentVisuals();
  }

  _updateLook(dt) {
    const look = this.input.consumeLookDeltas();

    const arrowLook = this.input.getArrowLookAxes
      ? this.input.getArrowLookAxes()
      : { yaw: 0, pitch: 0 };

    this.yaw += look.x * this.settings.lookSensitivity;
    this.pitch += look.y * this.settings.lookSensitivity;

    // Time-based keyboard look so turning speed is consistent across frame rates.
    this.yaw += arrowLook.yaw * this.settings.arrowTurnSpeed * dt;
    this.pitch += arrowLook.pitch * this.settings.arrowLookSpeed * dt;

    this.pitch = BABYLON.Scalar.Clamp(
      this.pitch,
      -this.settings.maxLookUp,
      this.settings.maxLookDown
    );

    this.yawNode.rotation.y = this.yaw;
    this.pitchNode.rotation.x = this.pitch;
  }

  _updateStance() {
    if (this.input.consumePress("KeyC")) {
      if (this.currentStance === "stand") {
        this.currentStance = "crouch";
      } else if (this.currentStance === "crouch") {
        this.currentStance = "stand";
      } else if (this.currentStance === "prone") {
        this.currentStance = "crouch";
      }
    }

    if (this.input.consumePress("KeyZ")) {
      if (this.currentStance === "prone") {
        this.currentStance = "stand";
      } else {
        this.currentStance = "prone";
      }
    }
  }

  _getTargetEyeHeight() {
    if (this.currentStance === "crouch") {
      return this.settings.crouchEyeHeight;
    }

    if (this.currentStance === "prone") {
      return this.settings.proneEyeHeight;
    }

    return this.settings.standEyeHeight;
  }

  _getTargetSpeed() {
    if (this.currentStance === "prone") {
      return this.settings.proneSpeed;
    }

    if (this.currentStance === "crouch") {
      return this.settings.crouchSpeed;
    }

    if (this.input.isRunning()) {
      return this.settings.runSpeed;
    }

    return this.settings.walkSpeed;
  }

  _updateMovement(dt) {
    const moveAxes = this.input.getMoveAxes();
    let inputVector = new BABYLON.Vector3(moveAxes.x, 0, moveAxes.z);

    if (inputVector.lengthSquared() > 1) {
      inputVector.normalize();
    }

    const forward = new BABYLON.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const right = new BABYLON.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    let desiredDirection = right.scale(inputVector.x).add(forward.scale(inputVector.z));

    if (desiredDirection.lengthSquared() > 0.0001) {
      desiredDirection.normalize();
    }

    const targetSpeed = this._getTargetSpeed();
    const desiredHorizontalVelocity = desiredDirection.scale(targetSpeed);

    const hasInput = inputVector.lengthSquared() > 0;
    const baseBlendSpeed = hasInput ? this.settings.acceleration : this.settings.deceleration;
    const blendSpeed = this.isGrounded
      ? baseBlendSpeed
      : baseBlendSpeed * this.settings.airControlMultiplier;

    const blend = Math.min(1, dt * blendSpeed);

    this.horizontalVelocity = BABYLON.Vector3.Lerp(
      this.horizontalVelocity,
      desiredHorizontalVelocity,
      blend
    );

    if (this.input.consumePress("Space") && this.isGrounded && this.currentStance !== "prone") {
      this.verticalVelocity = this.settings.jumpVelocity;
      this.isGrounded = false;
    }

    this.verticalVelocity += this.settings.gravity * dt;

    const displacement = this.horizontalVelocity
      .scale(dt)
      .add(new BABYLON.Vector3(0, this.verticalVelocity * dt, 0));

    const previousPosition = this.playerCollider.position.clone();

    this.playerCollider.moveWithCollisions(displacement);

    this.playerCollider.position.x = BABYLON.Scalar.Clamp(
      this.playerCollider.position.x,
      this.roomBounds.minX,
      this.roomBounds.maxX
    );

    this.playerCollider.position.z = BABYLON.Scalar.Clamp(
      this.playerCollider.position.z,
      this.roomBounds.minZ,
      this.roomBounds.maxZ
    );

    const actualDelta = this.playerCollider.position.subtract(previousPosition);

    const downwardBlocked =
      displacement.y < -0.0001 &&
      actualDelta.y > displacement.y + 0.0001;

    const upwardBlocked =
      displacement.y > 0.0001 &&
      actualDelta.y < displacement.y - 0.0001;

    if (upwardBlocked && this.verticalVelocity > 0) {
      this.verticalVelocity = 0;
    }

    if (downwardBlocked) {
      this.isGrounded = true;
      if (this.verticalVelocity < 0) {
        this.verticalVelocity = 0;
      }
    } else {
      this.isGrounded = false;
    }
  }

  _updateLean(dt) {
    const leanAxis = this.input.getLeanAxis();

    const targetLeanRotation = leanAxis * this.settings.leanAngle;
    const targetLeanOffset = leanAxis * this.settings.leanOffset;
    const lerpAmount = Math.min(1, dt * this.settings.leanSmooth);

    this.leanNode.rotation.z = BABYLON.Scalar.Lerp(
      this.leanNode.rotation.z,
      targetLeanRotation,
      lerpAmount
    );

    this.leanNode.position.x = BABYLON.Scalar.Lerp(
      this.leanNode.position.x,
      targetLeanOffset,
      lerpAmount
    );
  }

  _updateCameraHeightAndBob(dt) {
    const targetEyeHeight = this._getTargetEyeHeight();

    this.currentEyeHeight = BABYLON.Scalar.Lerp(
      this.currentEyeHeight,
      targetEyeHeight,
      Math.min(1, dt * this.settings.stanceSmooth)
    );

    const horizontalSpeed = Math.sqrt(
      this.horizontalVelocity.x * this.horizontalVelocity.x +
      this.horizontalVelocity.z * this.horizontalVelocity.z
    );

    const isMoving = horizontalSpeed > 0.1 && this.isGrounded;

    let bobX = 0;
    let bobY = 0;

    if (this.settings.headBobEnabled && isMoving) {
      const speedRatio = BABYLON.Scalar.Clamp(
        horizontalSpeed / this.settings.runSpeed,
        0,
        1.2
      );

      let stanceMultiplier = 1.0;
      if (this.currentStance === "crouch") {
        stanceMultiplier = 0.45;
      } else if (this.currentStance === "prone") {
        stanceMultiplier = 0.15;
      }

      this.headBobTime += dt * this.settings.headBobSpeed * (0.65 + speedRatio * 0.75);

      bobY =
        Math.abs(Math.sin(this.headBobTime * 2.0)) *
        this.settings.headBobAmount *
        speedRatio *
        stanceMultiplier;

      bobX =
        Math.sin(this.headBobTime) *
        this.settings.headBobSideAmount *
        speedRatio *
        stanceMultiplier;
    }

    this.camera.position.x = bobX;
    this.camera.position.y = this.currentEyeHeight + bobY;
    this.camera.position.z = 0;
  }

  _updateEmbodimentVisuals() {
    const footY = 0.04;
    const footSpread = 0.12;

    let footForward = 0.62;
    if (this.currentStance === "crouch") {
      footForward = 0.58;
    } else if (this.currentStance === "prone") {
      footForward = 0.75;
    }

    const horizontalSpeed = Math.sqrt(
      this.horizontalVelocity.x * this.horizontalVelocity.x +
      this.horizontalVelocity.z * this.horizontalVelocity.z
    );

    const moving = horizontalSpeed > 0.1 && this.isGrounded;
    let swing = 0;

    if (moving) {
      const speedRatio = BABYLON.Scalar.Clamp(
        horizontalSpeed / this.settings.runSpeed,
        0,
        1.2
      );
      swing = Math.sin(this.headBobTime * 2.0) * 0.04 * speedRatio;
    }

    this.leftFoot.position.x = -footSpread;
    this.leftFoot.position.y = footY;
    this.leftFoot.position.z = footForward + swing;

    this.rightFoot.position.x = footSpread;
    this.rightFoot.position.y = footY;
    this.rightFoot.position.z = footForward - swing;

    let footPitch = 0.08;
    if (this.currentStance === "crouch") {
      footPitch = 0.16;
    } else if (this.currentStance === "prone") {
      footPitch = 0.4;
    }

    this.leftFoot.rotation.x = footPitch;
    this.rightFoot.rotation.x = footPitch;

    this.nose.position.x = 0;
    this.nose.position.y = this.currentStance === "prone" ? -0.22 : -0.30;
    this.nose.position.z = 0.38;
  }

  destroy() {}
}