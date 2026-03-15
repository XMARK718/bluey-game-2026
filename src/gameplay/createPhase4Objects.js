function createInvisibleProxyMaterial(scene, name) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.alpha = 0.001;
  mat.disableLighting = true;
  return mat;
}

function addBoxProxy(scene, root, name, width, height, depth, position) {
  const proxy = BABYLON.MeshBuilder.CreateBox(
    name,
    { width, height, depth },
    scene
  );
  proxy.parent = root;
  proxy.position.copyFrom(position);
  proxy.material = createInvisibleProxyMaterial(scene, `${name}Mat`);
  proxy.metadata = {
    interactionProxy: true,
  };
  proxy.isPickable = true;
  return proxy;
}

function addSphereProxy(scene, root, name, diameter, position) {
  const proxy = BABYLON.MeshBuilder.CreateSphere(
    name,
    { diameter, segments: 8 },
    scene
  );
  proxy.parent = root;
  proxy.position.copyFrom(position);
  proxy.material = createInvisibleProxyMaterial(scene, `${name}Mat`);
  proxy.metadata = {
    interactionProxy: true,
  };
  proxy.isPickable = true;
  return proxy;
}

function createKeyRoot(scene, idPrefix, color3) {
  const root = new BABYLON.TransformNode(`${idPrefix}Root`, scene);

  const mat = new BABYLON.StandardMaterial(`${idPrefix}Mat`, scene);
  mat.diffuseColor = color3;

  const ring = BABYLON.MeshBuilder.CreateTorus(
    `${idPrefix}Ring`,
    { diameter: 0.16, thickness: 0.03, tessellation: 18 },
    scene
  );
  ring.parent = root;
  ring.position.set(0, 0.08, 0);
  ring.rotation.x = Math.PI / 2;
  ring.material = mat;

  const shaft = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}Shaft`,
    { width: 0.035, height: 0.13, depth: 0.09 },
    scene
  );
  shaft.parent = root;
  shaft.position.set(0.10, 0.07, 0);
  shaft.material = mat;

  const toothA = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}ToothA`,
    { width: 0.025, height: 0.035, depth: 0.03 },
    scene
  );
  toothA.parent = root;
  toothA.position.set(0.13, 0.02, 0.02);
  toothA.material = mat;

  const toothB = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}ToothB`,
    { width: 0.025, height: 0.045, depth: 0.03 },
    scene
  );
  toothB.parent = root;
  toothB.position.set(0.13, 0.02, -0.02);
  toothB.material = mat;

  addBoxProxy(
    scene,
    root,
    `${idPrefix}Proxy`,
    0.38,
    0.20,
    0.20,
    new BABYLON.Vector3(0.07, 0.08, 0)
  );

  return root;
}

function createToyBoxRoot(scene, idPrefix, mainColor, accentColor) {
  const root = new BABYLON.TransformNode(`${idPrefix}Root`, scene);

  const boxMat = new BABYLON.StandardMaterial(`${idPrefix}BoxMat`, scene);
  boxMat.diffuseColor = mainColor;

  const accentMat = new BABYLON.StandardMaterial(`${idPrefix}AccentMat`, scene);
  accentMat.diffuseColor = accentColor;

  const toyMatA = new BABYLON.StandardMaterial(`${idPrefix}ToyMatA`, scene);
  toyMatA.diffuseColor = new BABYLON.Color3(0.98, 0.79, 0.29);

  const toyMatB = new BABYLON.StandardMaterial(`${idPrefix}ToyMatB`, scene);
  toyMatB.diffuseColor = new BABYLON.Color3(0.44, 0.70, 0.95);

  const toyMatC = new BABYLON.StandardMaterial(`${idPrefix}ToyMatC`, scene);
  toyMatC.diffuseColor = new BABYLON.Color3(0.95, 0.55, 0.40);

  const base = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}Base`,
    { width: 1.45, height: 0.72, depth: 0.95 },
    scene
  );
  base.parent = root;
  base.position.set(0, 0.36, 0);
  base.material = boxMat;

  const frontAccent = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}FrontAccent`,
    { width: 1.2, height: 0.16, depth: 0.05 },
    scene
  );
  frontAccent.parent = root;
  frontAccent.position.set(0, 0.46, 0.48);
  frontAccent.material = accentMat;

  const lockBadge = BABYLON.MeshBuilder.CreateCylinder(
    `${idPrefix}LockBadge`,
    { height: 0.07, diameter: 0.13, tessellation: 20 },
    scene
  );
  lockBadge.parent = root;
  lockBadge.position.set(0, 0.47, 0.51);
  lockBadge.rotation.x = Math.PI / 2;
  lockBadge.material = accentMat;

  const lidHinge = new BABYLON.TransformNode(`${idPrefix}LidHinge`, scene);
  lidHinge.parent = root;
  lidHinge.position.set(0, 0.72, -0.47);

  const lid = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}Lid`,
    { width: 1.50, height: 0.10, depth: 0.95 },
    scene
  );
  lid.parent = lidHinge;
  lid.position.set(0, 0, 0.47);
  lid.material = accentMat;

  const revealNode = new BABYLON.TransformNode(`${idPrefix}RevealNode`, scene);
  revealNode.parent = root;
  revealNode.position.set(0, 0.26, 0);

  const revealBall = BABYLON.MeshBuilder.CreateSphere(
    `${idPrefix}RevealBall`,
    { diameter: 0.22, segments: 14 },
    scene
  );
  revealBall.parent = revealNode;
  revealBall.position.set(-0.18, 0.02, 0);
  revealBall.material = toyMatA;

  const revealBlock = BABYLON.MeshBuilder.CreateBox(
    `${idPrefix}RevealBlock`,
    { width: 0.20, height: 0.20, depth: 0.20 },
    scene
  );
  revealBlock.parent = revealNode;
  revealBlock.position.set(0.10, 0.02, -0.05);
  revealBlock.material = toyMatB;

  const revealStar = BABYLON.MeshBuilder.CreateCylinder(
    `${idPrefix}RevealStar`,
    { height: 0.06, diameter: 0.22, tessellation: 5 },
    scene
  );
  revealStar.parent = revealNode;
  revealStar.position.set(0.0, 0.16, 0.10);
  revealStar.rotation.z = Math.PI / 2;
  revealStar.material = toyMatC;

  addBoxProxy(
    scene,
    root,
    `${idPrefix}Proxy`,
    1.65,
    0.95,
    1.10,
    new BABYLON.Vector3(0, 0.46, 0)
  );

  return {
    root,
    lidHinge,
    revealNode,
  };
}

function registerHiddenKey(scene, registry, keyInventory, toyBoxSystem, config) {
  keyInventory.registerKeyDefinition({
    id: config.id,
    label: config.label,
    shortLabel: config.shortLabel,
  });

  const root = createKeyRoot(scene, config.id, config.color);
  root.position.copyFrom(config.position);

  registry.register(root, {
    label: `${config.label} Key`,
    interactionType: "key",
    itemId: config.id,
    canPickup: false,
    canInspect: false,
    canPlace: false,
    canDrop: false,
    canKick: false,
    isDynamic: false,
    collectToInventory: true,
    getPrompt: () => `F collect ${config.label} Key`,
    onCollect: () => {
      const didCollect = keyInventory.collectKey(config.id);

      if (didCollect) {
        toyBoxSystem.showHint(`Collected ${config.label} Key`);
      }

      return didCollect;
    },
  });
}

function registerToyBox(scene, registry, toyBoxSystem, config) {
  const toyBox = createToyBoxRoot(scene, config.id, config.mainColor, config.accentColor);
  toyBox.root.position.copyFrom(config.position);

  toyBoxSystem.registerToyBox({
    id: config.id,
    label: config.label,
    requiredKeyIds: config.requiredKeyIds,
    lidHinge: toyBox.lidHinge,
    revealNode: toyBox.revealNode,
    openAngle: -1.1,
  });

  registry.register(toyBox.root, {
    label: config.label,
    interactionType: "toyBox",
    itemId: config.id,
    canPickup: false,
    canInspect: false,
    canPlace: false,
    canDrop: false,
    canKick: false,
    isDynamic: false,
    getPrompt: () => toyBoxSystem.getPrompt(config.id),
    onUse: () => {
      toyBoxSystem.useToyBox(config.id);
    },
  });
}

export function createPhase4Objects(
  scene,
  registry,
  worldData,
  keyInventory,
  toyBoxSystem
) {
  const keySpots = worldData.futureKeySpots || {};
  const boxSpots = worldData.futureToyBoxHooks || {};

  registerHiddenKey(scene, registry, keyInventory, toyBoxSystem, {
    id: "key-red",
    label: "Red",
    shortLabel: "Red",
    color: new BABYLON.Color3(0.94, 0.34, 0.30),
    position: keySpots.livingBehindSofa
      ? keySpots.livingBehindSofa.clone()
      : new BABYLON.Vector3(-11.6, 0, -5.8),
  });

  registerHiddenKey(scene, registry, keyInventory, toyBoxSystem, {
    id: "key-blue",
    label: "Blue",
    shortLabel: "Blue",
    color: new BABYLON.Color3(0.35, 0.60, 0.96),
    position: keySpots.bedroomBedside
      ? keySpots.bedroomBedside.clone()
      : new BABYLON.Vector3(-6.2, 0.53, 9.2),
  });

  registerHiddenKey(scene, registry, keyInventory, toyBoxSystem, {
    id: "key-green",
    label: "Green",
    shortLabel: "Green",
    color: new BABYLON.Color3(0.36, 0.82, 0.44),
    position: keySpots.bathroomVanityTop
      ? keySpots.bathroomVanityTop.clone()
      : new BABYLON.Vector3(1.1, 0.83, 10.5),
  });

  registerToyBox(scene, registry, toyBoxSystem, {
    id: "bedroom-toy-chest",
    label: "Bedroom Toy Chest",
    requiredKeyIds: ["key-red", "key-blue"],
    position: boxSpots.bedroomToyChestArea
      ? boxSpots.bedroomToyChestArea.clone()
      : new BABYLON.Vector3(-5.2, 0, 8.3),
    mainColor: new BABYLON.Color3(0.90, 0.63, 0.43),
    accentColor: new BABYLON.Color3(0.98, 0.87, 0.31),
  });

  const playroomBoxPosition = boxSpots.playroomMainToyBox
    ? boxSpots.playroomMainToyBox.clone().add(new BABYLON.Vector3(-1.9, 0, 0))
    : new BABYLON.Vector3(8.9, 0, 10.1);

  registerToyBox(scene, registry, toyBoxSystem, {
    id: "playroom-toy-box",
    label: "Playroom Toy Box",
    requiredKeyIds: ["key-green"],
    position: playroomBoxPosition,
    mainColor: new BABYLON.Color3(0.42, 0.70, 0.96),
    accentColor: new BABYLON.Color3(0.95, 0.42, 0.55),
  });
}