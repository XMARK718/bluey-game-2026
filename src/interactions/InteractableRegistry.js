export class InteractableRegistry {
  constructor(scene) {
    this.scene = scene;
    this.entries = [];
    this.meshToEntry = new Map();
    this.nextId = 1;
  }

  register(root, config = {}) {
    const entry = {
      id: this.nextId++,
      root,
      pickMeshes: [],
      highlightMeshes: [],
      config: {
        label: "Object",
        interactionType: "prop",
        itemId: null,
        canPickup: true,
        canInspect: true,
        canPlace: true,
        canDrop: true,
        canKick: true,
        isDynamic: true,
        kickStrength: 2.8,
        holdOffset: new BABYLON.Vector3(0.24, -0.16, 0.68),
        holdRotation: new BABYLON.Vector3(0, 0, 0),
        placeRotation: new BABYLON.Vector3(0, 0, 0),
        baseScale: new BABYLON.Vector3(1, 1, 1),
        supportOffsetY: 0,
        onUse: null,
        ...config,
      },
      dynamic: {
        velocity: new BABYLON.Vector3(0, 0, 0),
        angularVelocity: new BABYLON.Vector3(0, 0, 0),
        isHeld: false,
        supportSurface: null,
      },
    };

    const allMeshes = this._collectMeshes(root);

    entry.pickMeshes = allMeshes;

    entry.highlightMeshes = allMeshes.filter((mesh) => {
      return !(mesh.metadata && mesh.metadata.interactionProxy === true);
    });

    root.metadata = {
      ...(root.metadata || {}),
      interactableId: entry.id,
      interactionType: entry.config.interactionType,
      itemId: entry.config.itemId,
      interactionLabel: entry.config.label,
    };

    for (const mesh of entry.pickMeshes) {
      mesh.metadata = {
        ...(mesh.metadata || {}),
        interactableId: entry.id,
        interactionType: entry.config.interactionType,
        itemId: entry.config.itemId,
        interactionLabel: entry.config.label,
      };

      mesh.isPickable = true;
      this.meshToEntry.set(mesh, entry);
    }

    this.entries.push(entry);
    return entry;
  }

  getEntries() {
    return this.entries;
  }

  findEntryFromMesh(mesh) {
    let current = mesh;

    while (current) {
      if (this.meshToEntry.has(current)) {
        return this.meshToEntry.get(current);
      }
      current = current.parent;
    }

    return null;
  }

  _collectMeshes(root) {
    const meshes = [];

    if (root instanceof BABYLON.AbstractMesh) {
      meshes.push(root);
    }

    if (typeof root.getChildMeshes === "function") {
      const children = root.getChildMeshes(false);
      for (const child of children) {
        if (!meshes.includes(child)) {
          meshes.push(child);
        }
      }
    }

    return meshes;
  }
}