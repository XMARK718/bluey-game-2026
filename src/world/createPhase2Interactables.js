function createInvisibleProxyMaterial(scene, name) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.alpha = 0.001;
  mat.disableLighting = true;
  return mat;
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

function resolveAnchor(worldData, key, fallback) {
  if (worldData && worldData.interactableAnchors && worldData.interactableAnchors[key]) {
    return worldData.interactableAnchors[key].clone();
  }
  return fallback.clone();
}

function createToyBlock(scene, position) {
  const root = new BABYLON.TransformNode("toyBlockRoot", scene);

  const mat = new BABYLON.StandardMaterial("toyBlockMat", scene);
  mat.diffuseColor = new BABYLON.Color3(0.93, 0.42, 0.36);

  const block = BABYLON.MeshBuilder.CreateBox(
    "toyBlockMesh",
    { width: 0.26, height: 0.26, depth: 0.26 },
    scene
  );
  block.parent = root;
  block.position.y = 0.13;
  block.material = mat;

  addBoxProxy(scene, root, "toyBlockProxy", 0.38, 0.38, 0.38, new BABYLON.Vector3(0, 0.19, 0));

  root.position.copyFrom(position);

  return {
    root,
    config: {
      label: "Toy Block",
      interactionType: "toy",
      canPickup: true,
      canInspect: true,
      canPlace: true,
      canDrop: true,
      canKick: true,
      isDynamic: true,
      itemId: "toyBlockA",
      holdOffset: new BABYLON.Vector3(0.22, -0.18, 0.66),
      holdRotation: new BABYLON.Vector3(0.2, 0.3, 0),
      placeRotation: new BABYLON.Vector3(0, 0, 0),
      baseScale: new BABYLON.Vector3(1, 1, 1),
      supportOffsetY: 0,
      kickStrength: 2.8,
    },
  };
}

function createToyBall(scene, position) {
  const root = new BABYLON.TransformNode("toyBallRoot", scene);

  const mat = new BABYLON.StandardMaterial("toyBallMat", scene);
  mat.diffuseColor = new BABYLON.Color3(0.35, 0.68, 0.95);

  const ball = BABYLON.MeshBuilder.CreateSphere(
    "toyBallMesh",
    { diameter: 0.24, segments: 18 },
    scene
  );
  ball.parent = root;
  ball.position.y = 0.12;
  ball.material = mat;

  addSphereProxy(scene, root, "toyBallProxy", 0.42, new BABYLON.Vector3(0, 0.16, 0));

  root.position.copyFrom(position);

  return {
    root,
    config: {
      label: "Blue Ball",
      interactionType: "toy",
      canPickup: true,
      canInspect: true,
      canPlace: true,
      canDrop: true,
      canKick: true,
      isDynamic: true,
      itemId: "blueBall",
      holdOffset: new BABYLON.Vector3(0.24, -0.18, 0.64),
      holdRotation: new BABYLON.Vector3(0, 0, 0),
      placeRotation: new BABYLON.Vector3(0, 0, 0),
      baseScale: new BABYLON.Vector3(1, 1, 1),
      supportOffsetY: 0,
      kickStrength: 3.2,
    },
  };
}

function createFlashlight(scene, position) {
  const root = new BABYLON.TransformNode("flashlightRoot", scene);

  const bodyMat = new BABYLON.StandardMaterial("flashlightBodyMat", scene);
  bodyMat.diffuseColor = new BABYLON.Color3(0.32, 0.36, 0.45);

  const headMat = new BABYLON.StandardMaterial("flashlightHeadMat", scene);
  headMat.diffuseColor = new BABYLON.Color3(0.92, 0.93, 0.96);

  const handle = BABYLON.MeshBuilder.CreateCylinder(
    "flashlightHandle",
    { height: 0.32, diameter: 0.08, tessellation: 20 },
    scene
  );
  handle.parent = root;
  handle.position.set(0, 0.09, 0);
  handle.rotation.z = Math.PI / 2;
  handle.material = bodyMat;

  const head = BABYLON.MeshBuilder.CreateCylinder(
    "flashlightHead",
    { height: 0.08, diameterTop: 0.12, diameterBottom: 0.10, tessellation: 20 },
    scene
  );
  head.parent = root;
  head.position.set(0.18, 0.09, 0);
  head.rotation.z = Math.PI / 2;
  head.material = headMat;

  addBoxProxy(scene, root, "flashlightProxy", 0.46, 0.18, 0.18, new BABYLON.Vector3(0.09, 0.10, 0));

  root.position.copyFrom(position);

  return {
    root,
    config: {
      label: "Flashlight",
      interactionType: "flashlight",
      itemId: "flashlight-01",
      canPickup: true,
      canInspect: true,
      canPlace: true,
      canDrop: true,
      canKick: true,
      isDynamic: true,
      holdOffset: new BABYLON.Vector3(0.24, -0.16, 0.66),
      holdRotation: new BABYLON.Vector3(0.1, 1.1, 0.1),
      placeRotation: new BABYLON.Vector3(0, 0, 0),
      baseScale: new BABYLON.Vector3(1, 1, 1),
      supportOffsetY: 0.04,
      kickStrength: 2.4,
    },
  };
}

function createGardenGnome(scene, position) {
  const root = new BABYLON.TransformNode("gardenGnomeRoot", scene);

  const redMat = new BABYLON.StandardMaterial("gnomeRedMat", scene);
  redMat.diffuseColor = new BABYLON.Color3(0.92, 0.28, 0.25);

  const blueMat = new BABYLON.StandardMaterial("gnomeBlueMat", scene);
  blueMat.diffuseColor = new BABYLON.Color3(0.34, 0.55, 0.90);

  const skinMat = new BABYLON.StandardMaterial("gnomeSkinMat", scene);
  skinMat.diffuseColor = new BABYLON.Color3(0.96, 0.82, 0.68);

  const beardMat = new BABYLON.StandardMaterial("gnomeBeardMat", scene);
  beardMat.diffuseColor = new BABYLON.Color3(0.95, 0.95, 0.97);

  const body = BABYLON.MeshBuilder.CreateCylinder(
    "gnomeBody",
    { height: 0.26, diameterTop: 0.16, diameterBottom: 0.22, tessellation: 20 },
    scene
  );
  body.parent = root;
  body.position.set(0, 0.13, 0);
  body.material = blueMat;

  const beard = BABYLON.MeshBuilder.CreateCylinder(
    "gnomeBeard",
    { height: 0.18, diameterTop: 0.02, diameterBottom: 0.16, tessellation: 18 },
    scene
  );
  beard.parent = root;
  beard.position.set(0, 0.21, 0.05);
  beard.material = beardMat;

  const nose = BABYLON.MeshBuilder.CreateSphere(
    "gnomeNose",
    { diameter: 0.055, segments: 12 },
    scene
  );
  nose.parent = root;
  nose.position.set(0, 0.27, 0.075);
  nose.material = skinMat;

  const hat = BABYLON.MeshBuilder.CreateCylinder(
    "gnomeHat",
    { height: 0.22, diameterTop: 0.02, diameterBottom: 0.18, tessellation: 18 },
    scene
  );
  hat.parent = root;
  hat.position.set(0, 0.39, 0);
  hat.material = redMat;

  addBoxProxy(scene, root, "gnomeProxy", 0.34, 0.62, 0.34, new BABYLON.Vector3(0, 0.31, 0));

  root.position.copyFrom(position);

  return {
    root,
    config: {
      label: "Garden Gnome",
      interactionType: "prop",
      itemId: "garden-gnome",
      canPickup: true,
      canInspect: true,
      canPlace: true,
      canDrop: true,
      canKick: true,
      isDynamic: true,
      holdOffset: new BABYLON.Vector3(0.24, -0.22, 0.74),
      holdRotation: new BABYLON.Vector3(0.1, 0.7, 0),
      placeRotation: new BABYLON.Vector3(0, 0, 0),
      baseScale: new BABYLON.Vector3(1, 1, 1),
      supportOffsetY: 0,
      kickStrength: 2.0,
    },
  };
}

function createToyCar(scene, position) {
  const root = new BABYLON.TransformNode("toyCarRoot", scene);

  const bodyMat = new BABYLON.StandardMaterial("toyCarBodyMat", scene);
  bodyMat.diffuseColor = new BABYLON.Color3(0.98, 0.52, 0.24);

  const wheelMat = new BABYLON.StandardMaterial("toyCarWheelMat", scene);
  wheelMat.diffuseColor = new BABYLON.Color3(0.18, 0.20, 0.24);

  const body = BABYLON.MeshBuilder.CreateBox(
    "toyCarBody",
    { width: 0.28, height: 0.08, depth: 0.16 },
    scene
  );
  body.parent = root;
  body.position.set(0, 0.06, 0);
  body.material = bodyMat;

  const cab = BABYLON.MeshBuilder.CreateBox(
    "toyCarCab",
    { width: 0.14, height: 0.07, depth: 0.14 },
    scene
  );
  cab.parent = root;
  cab.position.set(-0.03, 0.13, 0);
  cab.material = bodyMat;

  const wheelPositions = [
    [-0.09, 0.03, -0.08],
    [0.09, 0.03, -0.08],
    [-0.09, 0.03, 0.08],
    [0.09, 0.03, 0.08],
  ];

  wheelPositions.forEach((pos, index) => {
    const wheel = BABYLON.MeshBuilder.CreateCylinder(
      `toyCarWheel${index}`,
      { height: 0.03, diameter: 0.06, tessellation: 16 },
      scene
    );
    wheel.parent = root;
    wheel.position.set(pos[0], pos[1], pos[2]);
    wheel.rotation.z = Math.PI / 2;
    wheel.material = wheelMat;
  });

  addBoxProxy(scene, root, "toyCarProxy", 0.42, 0.22, 0.28, new BABYLON.Vector3(0, 0.11, 0));

  root.position.copyFrom(position);

  return {
    root,
    config: {
      label: "Toy Car",
      interactionType: "toy",
      itemId: "toy-car",
      canPickup: true,
      canInspect: true,
      canPlace: true,
      canDrop: true,
      canKick: true,
      isDynamic: true,
      holdOffset: new BABYLON.Vector3(0.22, -0.16, 0.62),
      holdRotation: new BABYLON.Vector3(0.2, 0.6, 0),
      placeRotation: new BABYLON.Vector3(0, 0, 0),
      baseScale: new BABYLON.Vector3(1, 1, 1),
      supportOffsetY: 0,
      kickStrength: 3.2,
    },
  };
}

export function createPhase2Interactables(scene, registry, worldData = null) {
  const blueprints = [
    createToyBlock(scene, resolveAnchor(worldData, "toyBlockA", new BABYLON.Vector3(8.3, 0, 9.1))),
    createToyBall(scene, resolveAnchor(worldData, "blueBall", new BABYLON.Vector3(-6.2, 0, -3.4))),
    createFlashlight(scene, resolveAnchor(worldData, "flashlight", new BABYLON.Vector3(-6.9, 0, 8.4))),
    createGardenGnome(scene, resolveAnchor(worldData, "gardenGnome", new BABYLON.Vector3(-9.1, 0, -2.8))),
    createToyCar(scene, resolveAnchor(worldData, "toyCar", new BABYLON.Vector3(9.8, 0, 8.5))),
  ];

  for (const blueprint of blueprints) {
    registry.register(blueprint.root, blueprint.config);
  }

  return blueprints;
}