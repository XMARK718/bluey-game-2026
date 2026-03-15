export class InteractionController {
  constructor(scene, player, input, registry, options = {}) {
    this.scene = scene;
    this.player = player;
    this.input = input;
    this.registry = registry;

    this.promptEl = options.promptEl || null;
    this.roomBounds = options.roomBounds || {
      minX: -10,
      maxX: 10,
      minZ: -10,
      maxZ: 10,
    };

    this.targetEntry = null;
    this.targetDistance = Infinity;
    this.highlightedEntry = null;

    this.heldEntry = null;
    this.inspectMode = false;
    this.inspectRotation = new BABYLON.Vector3(0, 0, 0);

    this.targetMaxDistance = 4.5;
    this.placeMaxDistance = 4.5;
    this.kickMaxDistance = 3.0;

    this.assistMaxAngleDeg = 4.5;
    this.assistOverrideMarginDeg = 0.85;

    this.gravity = -12.5;
    this.groundBounce = 0.16;
    this.floorDrag = 0.86;
    this.airAngularDrag = 0.985;

    this.highlightLayer = new BABYLON.HighlightLayer("interactionHighlightLayer", this.scene);
    this.highlightLayer.innerGlow = false;
    this.highlightColor = new BABYLON.Color3(0.72, 0.92, 1.0);

    this.heldPivot = new BABYLON.TransformNode("heldPivot", this.scene);
    this.heldPivot.parent = this.player.holdPoint;
    this.heldPivot.position = BABYLON.Vector3.Zero();
    this.heldPivot.rotation = BABYLON.Vector3.Zero();

    this._initializeDynamicProps();
    this.refreshPrompt();
  }

  update(dt) {
    this._updateTargeting();
    this._handleInputs(dt);
    this._updateHeldObject(dt);
    this._updateDynamicProps(dt);
    this.refreshPrompt();
  }

  _buildContext() {
    return {
      scene: this.scene,
      player: this.player,
      input: this.input,
      interaction: this,
      registry: this.registry,
    };
  }

  refreshPrompt() {
    if (!this.promptEl) {
      return;
    }

    if (!this.input.isPointerLocked) {
      this.promptEl.textContent = "Click the scene to lock the mouse";
      return;
    }

    if (this.heldEntry) {
      const label = this.heldEntry.config.label;

      if (this.heldEntry.config.canInspect) {
        if (this.inspectMode) {
          this.promptEl.textContent =
            `Holding ${label} | F place | G drop | T exit inspect | I/J/K/L/U/O rotate`;
        } else {
          this.promptEl.textContent =
            `Holding ${label} | F place | G drop | T inspect`;
        }
      } else {
        this.promptEl.textContent = `Holding ${label} | F place | G drop`;
      }

      return;
    }

    if (this.targetEntry && this.targetDistance <= this.targetMaxDistance) {
      if (typeof this.targetEntry.config.getPrompt === "function") {
        const customPrompt = this.targetEntry.config.getPrompt(
          this._buildContext(),
          this.targetEntry
        );

        if (customPrompt) {
          this.promptEl.textContent = customPrompt;
          return;
        }
      }

      const label = this.targetEntry.config.label;
      const pickupText = this.targetEntry.config.canPickup ? "F pick up" : "F use";
      const kickText = this.targetEntry.config.canKick ? " | V kick lightly" : "";
      this.promptEl.textContent = `${pickupText} ${label}${kickText}`;
      return;
    }

    this.promptEl.textContent = "Look at a toy or prop to interact";
  }

  _updateTargeting() {
    if (this.heldEntry) {
      this._setHighlightedEntry(null);
      this.targetEntry = null;
      this.targetDistance = Infinity;
      return;
    }

    const engine = this.scene.getEngine();
    const centerX = engine.getRenderWidth() * 0.5;
    const centerY = engine.getRenderHeight() * 0.5;

    const forwardRay = this.player.camera.getForwardRay(1);
    const cameraOrigin = forwardRay.origin.clone();
    const cameraForward = forwardRay.direction.clone().normalize();

    let exactResult = null;

    const pickInfo = this.scene.pick(
      centerX,
      centerY,
      (mesh) => {
        if (!mesh || !mesh.isPickable) {
          return false;
        }

        const entry = this.registry.findEntryFromMesh(mesh);
        return Boolean(entry && this._entryCanBeTargeted(entry));
      },
      false,
      this.player.camera
    );

    if (pickInfo && pickInfo.hit && pickInfo.pickedMesh) {
      const entry = this.registry.findEntryFromMesh(pickInfo.pickedMesh);

      if (entry && this._entryCanBeTargeted(entry) && pickInfo.distance <= this.targetMaxDistance) {
        const aimInfo = this._getEntryAimInfo(entry, cameraOrigin, cameraForward);

        exactResult = {
          entry,
          distance: pickInfo.distance,
          angleDeg: aimInfo ? aimInfo.angleDeg : 999,
        };
      }
    }

    const assistResult = this._findAssistTarget(cameraOrigin, cameraForward);

    let chosen = null;

    if (exactResult) {
      chosen = exactResult;
    }

    if (assistResult) {
      if (!chosen) {
        chosen = assistResult;
      } else if (assistResult.angleDeg + this.assistOverrideMarginDeg < chosen.angleDeg) {
        chosen = assistResult;
      }
    }

    if (chosen) {
      this.targetEntry = chosen.entry;
      this.targetDistance = chosen.distance;
      this._setHighlightedEntry(chosen.entry);
      return;
    }

    this.targetEntry = null;
    this.targetDistance = Infinity;
    this._setHighlightedEntry(null);
  }

  _findAssistTarget(cameraOrigin, cameraForward) {
    let best = null;

    for (const entry of this.registry.getEntries()) {
      if (!this._entryCanBeTargeted(entry)) {
        continue;
      }

      const aimInfo = this._getEntryAimInfo(entry, cameraOrigin, cameraForward);
      if (!aimInfo) {
        continue;
      }

      if (aimInfo.distance > this.targetMaxDistance) {
        continue;
      }

      if (aimInfo.angleDeg > this.assistMaxAngleDeg) {
        continue;
      }

      const score = aimInfo.angleDeg * 4 + aimInfo.distance * 0.35;

      if (!best || score < best.score) {
        best = {
          entry,
          distance: aimInfo.distance,
          angleDeg: aimInfo.angleDeg,
          score,
        };
      }
    }

    return best;
  }

  _entryCanBeTargeted(entry) {
    if (!entry || !entry.root) {
      return false;
    }

    if (typeof entry.root.isEnabled === "function" && !entry.root.isEnabled()) {
      return false;
    }

    if (entry.state && entry.state.collected) {
      return false;
    }

    return Boolean(
      entry.config.collectToInventory ||
      entry.config.canPickup ||
      entry.config.canKick ||
      typeof entry.config.onUse === "function"
    );
  }

  _getEntryAimInfo(entry, cameraOrigin, cameraForward) {
    const center = this._getEntryTargetCenter(entry);
    if (!center) {
      return null;
    }

    const toTarget = center.subtract(cameraOrigin);
    const distance = toTarget.length();

    if (distance <= 0.0001) {
      return null;
    }

    const direction = toTarget.scale(1 / distance);
    const dot = BABYLON.Scalar.Clamp(
      BABYLON.Vector3.Dot(cameraForward, direction),
      -1,
      1
    );

    const angleDeg = BABYLON.Tools.ToDegrees(Math.acos(dot));

    return {
      center,
      distance,
      angleDeg,
    };
  }

  _getEntryTargetCenter(entry) {
    const meshes =
      entry.highlightMeshes && entry.highlightMeshes.length > 0
        ? entry.highlightMeshes
        : entry.pickMeshes && entry.pickMeshes.length > 0
          ? entry.pickMeshes
          : [];

    if (meshes.length === 0) {
      return entry.root ? entry.root.getAbsolutePosition().clone() : null;
    }

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const mesh of meshes) {
      if (!mesh || typeof mesh.getBoundingInfo !== "function") {
        continue;
      }

      mesh.computeWorldMatrix(true);

      const box = mesh.getBoundingInfo().boundingBox;
      const min = box.minimumWorld;
      const max = box.maximumWorld;

      minX = Math.min(minX, min.x);
      minY = Math.min(minY, min.y);
      minZ = Math.min(minZ, min.z);

      maxX = Math.max(maxX, max.x);
      maxY = Math.max(maxY, max.y);
      maxZ = Math.max(maxZ, max.z);
    }

    if (!isFinite(minX) || !isFinite(maxX)) {
      return entry.root ? entry.root.getAbsolutePosition().clone() : null;
    }

    return new BABYLON.Vector3(
      (minX + maxX) * 0.5,
      (minY + maxY) * 0.5,
      (minZ + maxZ) * 0.5
    );
  }

  _setHighlightedEntry(entry) {
    if (this.highlightedEntry === entry) {
      return;
    }

    if (this.highlightedEntry) {
      for (const mesh of this.highlightedEntry.highlightMeshes) {
        this.highlightLayer.removeMesh(mesh);
      }
    }

    this.highlightedEntry = entry || null;

    if (this.highlightedEntry) {
      for (const mesh of this.highlightedEntry.highlightMeshes) {
        this.highlightLayer.addMesh(mesh, this.highlightColor);
      }
    }
  }

  _handleInputs(dt) {
    if (this.heldEntry) {
      if (this.heldEntry.config.canInspect && this.input.consumePress("KeyT")) {
        this.inspectMode = !this.inspectMode;
      }

      if (this.input.consumePress("KeyF")) {
        const placed = this._tryPlaceHeldObject();
        if (!placed) {
          this._dropHeldObject(true);
        }
      }

      if (this.input.consumePress("KeyG")) {
        this._dropHeldObject(false);
      }

      if (this.inspectMode && this.heldEntry.config.canInspect) {
        const rotateAxes = this.input.getInspectRotateAxes();
        const rotateSpeed = 1.7;

        this.inspectRotation.x += rotateAxes.pitch * rotateSpeed * dt;
        this.inspectRotation.y += rotateAxes.yaw * rotateSpeed * dt;
        this.inspectRotation.z += rotateAxes.roll * rotateSpeed * dt;
      }

      return;
    }

    if (this.input.consumePress("KeyF")) {
      if (this.targetEntry && this.targetDistance <= this.targetMaxDistance) {
        if (this.targetEntry.config.collectToInventory) {
          this._collectEntry(this.targetEntry);
        } else if (this.targetEntry.config.canPickup) {
          this._pickupEntry(this.targetEntry);
        } else if (typeof this.targetEntry.config.onUse === "function") {
          this.targetEntry.config.onUse(this.targetEntry, this._buildContext());
        }
      }
    }

    if (this.input.consumePress("KeyV")) {
      if (
        this.targetEntry &&
        this.targetEntry.config.canKick &&
        this.targetDistance <= this.kickMaxDistance
      ) {
        this._kickEntry(this.targetEntry);
      }
    }
  }

  _collectEntry(entry) {
    if (!entry) {
      return;
    }

    entry.state = entry.state || {};

    if (entry.state.collected) {
      return;
    }

    let shouldHideEntry = true;
    let didCollect = true;

    if (typeof entry.config.onCollect === "function") {
      const result = entry.config.onCollect(entry, this._buildContext());
      if (result === false) {
        didCollect = false;
        shouldHideEntry = false;
      }
    }

    if (!didCollect) {
      return;
    }

    entry.state.collected = true;

    if (shouldHideEntry && entry.root && typeof entry.root.setEnabled === "function") {
      entry.root.setEnabled(false);
    }

    this.targetEntry = null;
    this.targetDistance = Infinity;
    this._setHighlightedEntry(null);
  }

  _pickupEntry(entry) {
    entry.dynamic.isHeld = true;
    entry.dynamic.velocity.set(0, 0, 0);
    entry.dynamic.angularVelocity.set(0, 0, 0);
    entry.dynamic.supportSurface = null;

    entry.root.parent = this.heldPivot;
    entry.root.position.copyFrom(entry.config.holdOffset);
    entry.root.rotationQuaternion = null;
    entry.root.rotation.copyFrom(entry.config.holdRotation);
    entry.root.scaling.copyFrom(entry.config.baseScale);

    this.inspectMode = false;
    this.inspectRotation.set(0, 0, 0);
    this.heldPivot.rotation.copyFrom(this.inspectRotation);

    this.heldEntry = entry;
    this.targetEntry = null;
    this.targetDistance = Infinity;
    this._setHighlightedEntry(null);
  }

  _updateHeldObject(dt) {
    if (!this.heldEntry) {
      this.inspectRotation = BABYLON.Vector3.Lerp(
        this.inspectRotation,
        BABYLON.Vector3.Zero(),
        Math.min(1, dt * 10)
      );
      this.heldPivot.rotation.copyFrom(this.inspectRotation);
      return;
    }

    if (!this.inspectMode) {
      this.inspectRotation = BABYLON.Vector3.Lerp(
        this.inspectRotation,
        BABYLON.Vector3.Zero(),
        Math.min(1, dt * 8)
      );
    }

    this.heldPivot.rotation.copyFrom(this.inspectRotation);
  }

  _tryPlaceHeldObject() {
    if (!this.heldEntry) {
      return false;
    }

    const ray = this.player.camera.getForwardRay(this.placeMaxDistance);

    const pickInfo = this.scene.pickWithRay(ray, (mesh) => {
      return Boolean(mesh && mesh.metadata && mesh.metadata.isPlacementSurface === true);
    });

    if (!pickInfo || !pickInfo.hit || !pickInfo.pickedPoint || !pickInfo.pickedMesh) {
      return false;
    }

    const entry = this.heldEntry;
    const supportSurface = pickInfo.pickedMesh;
    const placePosition = pickInfo.pickedPoint.clone();

    const yawRotation = new BABYLON.Vector3(0, this.player.yaw, 0);

    entry.root.parent = null;
    entry.root.position.copyFrom(placePosition);
    entry.root.rotationQuaternion = null;
    entry.root.rotation.copyFrom(yawRotation.add(entry.config.placeRotation));
    entry.root.scaling.copyFrom(entry.config.baseScale);
    entry.root.position.y = this._getRestingHeightForSurface(
      entry,
      supportSurface.absolutePosition.y
    );

    entry.dynamic.isHeld = false;
    entry.dynamic.velocity.set(0, 0, 0);
    entry.dynamic.angularVelocity.set(0, 0, 0);
    entry.dynamic.supportSurface = supportSurface;

    this.heldEntry = null;
    this.inspectMode = false;
    this.inspectRotation.set(0, 0, 0);
    this.heldPivot.rotation.copyFrom(this.inspectRotation);

    return true;
  }

  _dropHeldObject(softDrop) {
    if (!this.heldEntry) {
      return;
    }

    const entry = this.heldEntry;
    const ray = this.player.camera.getForwardRay(1);
    const forward = ray.direction.clone().normalize();
    const dropPosition = ray.origin.add(forward.scale(0.95));

    const supportSurface = this._findPlacementSurfaceBelowPosition(dropPosition);
    dropPosition.y = Math.max(dropPosition.y - 0.55, 0.18);

    entry.root.parent = null;
    entry.root.position.copyFrom(dropPosition);
    entry.root.rotationQuaternion = null;
    entry.root.rotation.copyFrom(new BABYLON.Vector3(0, this.player.yaw, 0));
    entry.root.scaling.copyFrom(entry.config.baseScale);
    entry.root.position.y = supportSurface
      ? this._getRestingHeightForSurface(entry, supportSurface.absolutePosition.y)
      : Math.max(dropPosition.y, this._getRestingHeightForSurface(entry, 0));

    entry.dynamic.isHeld = false;
    entry.dynamic.supportSurface = supportSurface;

    const push = softDrop ? 1.1 : 2.0;
    entry.dynamic.velocity.copyFrom(forward.scale(push));
    entry.dynamic.velocity.y = softDrop ? 0.45 : 0.95;
    entry.dynamic.angularVelocity.set(
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2
    );

    this.heldEntry = null;
    this.inspectMode = false;
    this.inspectRotation.set(0, 0, 0);
    this.heldPivot.rotation.copyFrom(this.inspectRotation);
  }

  _kickEntry(entry) {
    if (!entry.config.isDynamic || entry.dynamic.isHeld) {
      return;
    }

    const forward = this.player.camera.getForwardRay(1).direction.clone().normalize();
    forward.y = 0;
    forward.normalize();

    entry.dynamic.supportSurface = this._findPlacementSurfaceBelowPosition(entry.root.position);
    entry.dynamic.velocity.addInPlace(forward.scale(entry.config.kickStrength));
    entry.dynamic.velocity.y = Math.max(entry.dynamic.velocity.y, 0.95);

    entry.dynamic.angularVelocity.addInPlace(
      new BABYLON.Vector3(
        (Math.random() - 0.5) * 2.0,
        (Math.random() - 0.5) * 2.6,
        (Math.random() - 0.5) * 2.0
      )
    );
  }

  _updateDynamicProps(dt) {
    for (const entry of this.registry.getEntries()) {
      if (!entry.config.isDynamic || entry.dynamic.isHeld) {
        continue;
      }

      const previousBounds = this._getEntryWorldBounds(entry);
      const supportY = this._getSupportY(entry);
      const previousPosition = entry.root.position.clone();

      entry.dynamic.velocity.y += this.gravity * dt;
      entry.root.position.addInPlace(entry.dynamic.velocity.scale(dt));

      this._resolveDynamicHorizontalBlockers(
        entry,
        previousPosition,
        previousBounds,
        supportY
      );

      entry.root.rotation.x += entry.dynamic.angularVelocity.x * dt;
      entry.root.rotation.y += entry.dynamic.angularVelocity.y * dt;
      entry.root.rotation.z += entry.dynamic.angularVelocity.z * dt;

      entry.dynamic.angularVelocity.scaleInPlace(Math.pow(this.airAngularDrag, dt * 60));

      if (entry.root.position.y < supportY) {
        entry.root.position.y = supportY;

        if (Math.abs(entry.dynamic.velocity.y) > 1.0) {
          entry.dynamic.velocity.y = -entry.dynamic.velocity.y * this.groundBounce;
        } else {
          entry.dynamic.velocity.y = 0;
        }

        entry.dynamic.velocity.x *= this.floorDrag;
        entry.dynamic.velocity.z *= this.floorDrag;
      }

      if (Math.abs(entry.dynamic.velocity.x) < 0.02) {
        entry.dynamic.velocity.x = 0;
      }

      if (Math.abs(entry.dynamic.velocity.z) < 0.02) {
        entry.dynamic.velocity.z = 0;
      }

      if (entry.root.position.x < this.roomBounds.minX) {
        entry.root.position.x = this.roomBounds.minX;
        entry.dynamic.velocity.x *= -0.25;
      } else if (entry.root.position.x > this.roomBounds.maxX) {
        entry.root.position.x = this.roomBounds.maxX;
        entry.dynamic.velocity.x *= -0.25;
      }

      if (entry.root.position.z < this.roomBounds.minZ) {
        entry.root.position.z = this.roomBounds.minZ;
        entry.dynamic.velocity.z *= -0.25;
      } else if (entry.root.position.z > this.roomBounds.maxZ) {
        entry.root.position.z = this.roomBounds.maxZ;
        entry.dynamic.velocity.z *= -0.25;
      }
    }
  }

  _initializeDynamicProps() {
    for (const entry of this.registry.getEntries()) {
      if (!entry.config.isDynamic || !entry.root) {
        continue;
      }

      entry.dynamic.supportSurface = this._findPlacementSurfaceBelowPosition(entry.root.position);

      const supportY = this._getSupportY(entry);
      if (entry.root.position.y < supportY) {
        entry.root.position.y = supportY;
      }

      this._resolveInitialDynamicOverlap(entry, supportY);
    }
  }

  _resolveInitialDynamicOverlap(entry, supportY) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const entryBounds = this._getEntryWorldBounds(entry);
      if (!entryBounds) {
        return;
      }

      const blocker = this._findOverlappingHorizontalBlocker(entry, entryBounds, supportY);
      if (!blocker) {
        return;
      }

      const blockerBounds = blocker.getBoundingInfo().boundingBox;
      const resolve = this._computeHorizontalSeparation(entryBounds, blockerBounds);

      if (!resolve) {
        return;
      }

      entry.root.position.x += resolve.x;
      entry.root.position.z += resolve.z;
      entry.dynamic.supportSurface = this._findPlacementSurfaceBelowPosition(entry.root.position);
      entry.root.position.y = this._getSupportY(entry);
    }
  }

  _resolveDynamicHorizontalBlockers(entry, previousPosition, previousBounds, supportY) {
    const currentBounds = this._getEntryWorldBounds(entry);
    if (!currentBounds) {
      return;
    }

    for (const mesh of this.scene.meshes) {
      const blockerBounds = this._getHorizontalBlockerBounds(mesh, entry, supportY);
      if (!blockerBounds) {
        continue;
      }

      if (!this._boundsIntersect(currentBounds, blockerBounds)) {
        continue;
      }

      if (previousBounds && this._boundsIntersect(previousBounds, blockerBounds)) {
        continue;
      }

      entry.root.position.x = previousPosition.x;
      entry.root.position.z = previousPosition.z;
      entry.dynamic.velocity.x = 0;
      entry.dynamic.velocity.z = 0;
      return;
    }
  }

  _findOverlappingHorizontalBlocker(entry, entryBounds, supportY) {
    for (const mesh of this.scene.meshes) {
      const blockerBounds = this._getHorizontalBlockerBounds(mesh, entry, supportY);
      if (!blockerBounds) {
        continue;
      }

      if (this._boundsIntersect(entryBounds, blockerBounds)) {
        return mesh;
      }
    }

    return null;
  }

  _getHorizontalBlockerBounds(mesh, entry, supportY) {
    if (!mesh || mesh === entry.root) {
      return null;
    }

    if (!(mesh.metadata && mesh.metadata.isCollisionBlocker === true)) {
      return null;
    }

    if (typeof mesh.isEnabled === "function" && !mesh.isEnabled()) {
      return null;
    }

    if (typeof mesh.isDisposed === "function" && mesh.isDisposed()) {
      return null;
    }

    mesh.computeWorldMatrix(true);
    const bounds = mesh.getBoundingInfo().boundingBox;

    if (bounds.maximumWorld.y <= supportY + 0.4) {
      return null;
    }

    return bounds;
  }

  _computeHorizontalSeparation(entryBounds, blockerBounds) {
    const pushLeft = blockerBounds.minimumWorld.x - entryBounds.maximumWorld.x;
    const pushRight = blockerBounds.maximumWorld.x - entryBounds.minimumWorld.x;
    const pushBack = blockerBounds.minimumWorld.z - entryBounds.maximumWorld.z;
    const pushForward = blockerBounds.maximumWorld.z - entryBounds.minimumWorld.z;

    const options = [
      { axis: "x", amount: pushLeft },
      { axis: "x", amount: pushRight },
      { axis: "z", amount: pushBack },
      { axis: "z", amount: pushForward },
    ].filter((option) => Math.abs(option.amount) > 0);

    if (options.length === 0) {
      return null;
    }

    options.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));

    const best = options[0];
    return {
      x: best.axis === "x" ? best.amount : 0,
      z: best.axis === "z" ? best.amount : 0,
    };
  }

  _getEntryWorldBounds(entry) {
    const meshes =
      entry.highlightMeshes && entry.highlightMeshes.length > 0
        ? entry.highlightMeshes
        : entry.pickMeshes && entry.pickMeshes.length > 0
          ? entry.pickMeshes
          : [];

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const mesh of meshes) {
      if (!mesh || typeof mesh.getBoundingInfo !== "function") {
        continue;
      }

      mesh.computeWorldMatrix(true);

      const box = mesh.getBoundingInfo().boundingBox;
      const min = box.minimumWorld;
      const max = box.maximumWorld;

      minX = Math.min(minX, min.x);
      minY = Math.min(minY, min.y);
      minZ = Math.min(minZ, min.z);
      maxX = Math.max(maxX, max.x);
      maxY = Math.max(maxY, max.y);
      maxZ = Math.max(maxZ, max.z);
    }

    if (!isFinite(minX) || !isFinite(maxX)) {
      return null;
    }

    return {
      minimumWorld: new BABYLON.Vector3(minX, minY, minZ),
      maximumWorld: new BABYLON.Vector3(maxX, maxY, maxZ),
    };
  }

  _boundsIntersect(boundsA, boundsB) {
    return !(
      boundsA.maximumWorld.x < boundsB.minimumWorld.x ||
      boundsA.minimumWorld.x > boundsB.maximumWorld.x ||
      boundsA.maximumWorld.y < boundsB.minimumWorld.y ||
      boundsA.minimumWorld.y > boundsB.maximumWorld.y ||
      boundsA.maximumWorld.z < boundsB.minimumWorld.z ||
      boundsA.minimumWorld.z > boundsB.maximumWorld.z
    );
  }

  _getSupportY(entry) {
    const supportSurface = entry.dynamic.supportSurface;

    if (supportSurface && !supportSurface.isDisposed()) {
      if (this._isPointWithinSurfaceXZ(entry.root.position, supportSurface, 0.04)) {
        return this._getRestingHeightForSurface(entry, supportSurface.absolutePosition.y);
      }

      entry.dynamic.supportSurface = null;
    }

    return this._getRestingHeightForSurface(entry, 0);
  }

  _getRestingHeightForSurface(entry, surfaceY) {
    return surfaceY + entry.config.supportOffsetY - this._getEntryBottomOffset(entry);
  }

  _getEntryBottomOffset(entry) {
    entry.dynamic = entry.dynamic || {};

    if (typeof entry.dynamic.restBottomOffset === "number") {
      return entry.dynamic.restBottomOffset;
    }

    const bounds = this._getEntryWorldBounds(entry);

    if (!bounds || !entry.root || !entry.root.position) {
      return 0;
    }

    entry.dynamic.restBottomOffset = bounds.minimumWorld.y - entry.root.position.y;
    return entry.dynamic.restBottomOffset;
  }

  _findPlacementSurfaceBelowPosition(position) {
    let bestSurface = null;
    let bestY = -Infinity;

    for (const mesh of this.scene.meshes) {
      if (!(mesh.metadata && mesh.metadata.isPlacementSurface === true)) {
        continue;
      }

      if (!this._isPointWithinSurfaceXZ(position, mesh, 0)) {
        continue;
      }

      const surfaceY = mesh.absolutePosition.y;

      if (surfaceY <= position.y + 0.001 && surfaceY > bestY) {
        bestY = surfaceY;
        bestSurface = mesh;
      }
    }

    return bestSurface;
  }

  _isPointWithinSurfaceXZ(point, surface, padding = 0) {
    surface.computeWorldMatrix(true);

    const boundingBox = surface.getBoundingInfo().boundingBox;
    const min = boundingBox.minimumWorld;
    const max = boundingBox.maximumWorld;

    return (
      point.x >= min.x - padding &&
      point.x <= max.x + padding &&
      point.z >= min.z - padding &&
      point.z <= max.z + padding
    );
  }

  destroy() {
    this._setHighlightedEntry(null);

    if (this.highlightLayer) {
      this.highlightLayer.dispose();
      this.highlightLayer = null;
    }

    if (this.heldPivot) {
      this.heldPivot.dispose();
      this.heldPivot = null;
    }

    this.promptEl = null;
  }
}
