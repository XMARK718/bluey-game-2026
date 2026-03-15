function createCartoonMaterial(scene, name, color3, emissiveStrength = 0.08) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = color3;
  mat.specularColor = new BABYLON.Color3(0, 0, 0);
  mat.emissiveColor = color3.scale(emissiveStrength);
  mat.ambientColor = color3.scale(0.35);
  return mat;
}

function createInvisibleCollisionMaterial(scene, name) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.alpha = 0.0;
  return mat;
}

function applyFlatCartoon(mesh) {
  if (mesh && typeof mesh.convertToFlatShadedMesh === "function") {
    mesh.convertToFlatShadedMesh();
  }
  return mesh;
}

function markCollisionBlocker(mesh) {
  mesh.checkCollisions = true;
  mesh.metadata = {
    ...(mesh.metadata || {}),
    isCollisionBlocker: true,
  };
}

function createFloor(parent, scene, name, width, depth, x, z, material) {
  const floor = BABYLON.MeshBuilder.CreateGround(
    name,
    { width, height: depth, subdivisions: 1 },
    scene
  );
  floor.parent = parent;
  floor.position.set(x, 0, z);
  floor.material = material;
  floor.isPickable = true;
  floor.checkCollisions = false;
  floor.metadata = {
    isPlacementSurface: true,
    surfaceLabel: name,
  };
  return floor;
}

function createCeiling(parent, scene, name, width, depth, x, z, y, material) {
  const ceiling = BABYLON.MeshBuilder.CreateBox(
    name,
    { width, height: 0.12, depth },
    scene
  );
  ceiling.parent = parent;
  ceiling.position.set(x, y, z);
  ceiling.material = material;
  ceiling.isPickable = false;
  markCollisionBlocker(ceiling);
  return ceiling;
}

function createWallX(
  parent,
  scene,
  name,
  length,
  x,
  z,
  height,
  thickness,
  material,
  isBlocker = true
) {
  const wall = BABYLON.MeshBuilder.CreateBox(
    name,
    { width: length, height, depth: thickness },
    scene
  );
  wall.parent = parent;
  wall.position.set(x, height * 0.5, z);
  wall.material = material;
  wall.isPickable = false;

  if (isBlocker) {
    markCollisionBlocker(wall);
  }

  return wall;
}

function createWallZ(
  parent,
  scene,
  name,
  depth,
  x,
  z,
  height,
  thickness,
  material,
  isBlocker = true
) {
  const wall = BABYLON.MeshBuilder.CreateBox(
    name,
    { width: thickness, height, depth },
    scene
  );
  wall.parent = parent;
  wall.position.set(x, height * 0.5, z);
  wall.material = material;
  wall.isPickable = false;

  if (isBlocker) {
    markCollisionBlocker(wall);
  }

  return wall;
}

function createBoxProp(
  parent,
  scene,
  name,
  width,
  height,
  depth,
  x,
  y,
  z,
  material,
  isBlocker = true,
  flatShade = false
) {
  const mesh = BABYLON.MeshBuilder.CreateBox(
    name,
    { width, height, depth },
    scene
  );
  mesh.parent = parent;
  mesh.position.set(x, y, z);
  mesh.material = material;
  mesh.isPickable = false;

  if (flatShade) {
    applyFlatCartoon(mesh);
  }

  if (isBlocker) {
    markCollisionBlocker(mesh);
  }

  return mesh;
}

function createCylinderProp(
  parent,
  scene,
  name,
  height,
  diameter,
  x,
  y,
  z,
  material,
  isBlocker = true,
  flatShade = false
) {
  const mesh = BABYLON.MeshBuilder.CreateCylinder(
    name,
    { height, diameter, tessellation: 24 },
    scene
  );
  mesh.parent = parent;
  mesh.position.set(x, y, z);
  mesh.material = material;
  mesh.isPickable = false;

  if (flatShade) {
    applyFlatCartoon(mesh);
  }

  if (isBlocker) {
    markCollisionBlocker(mesh);
  }

  return mesh;
}

function createPlacementSurface(parent, scene, name, width, depth, x, y, z) {
  const surface = BABYLON.MeshBuilder.CreateGround(
    name,
    { width, height: depth },
    scene
  );
  surface.parent = parent;
  surface.position.set(x, y, z);
  surface.visibility = 0;
  surface.isPickable = true;
  surface.checkCollisions = false;
  surface.metadata = {
    isPlacementSurface: true,
    surfaceLabel: name,
  };
  return surface;
}

function createRoomNode(scene, houseRoot, name) {
  const node = new BABYLON.TransformNode(name, scene);
  node.parent = houseRoot;
  return node;
}

function createOutdoorViewPanel(parent, scene, name, width, height, x, y, z) {
  const panelRoot = new BABYLON.TransformNode(`${name}Root`, scene);
  panelRoot.parent = parent;
  panelRoot.position.set(x, y, z);

  const skyMat = createCartoonMaterial(scene, `${name}SkyMat`, new BABYLON.Color3(0.80, 0.92, 1.0), 0.10);
  const hedgeMat = createCartoonMaterial(scene, `${name}HedgeMat`, new BABYLON.Color3(0.73, 0.93, 0.69), 0.08);
  const fenceMat = createCartoonMaterial(scene, `${name}FenceMat`, new BABYLON.Color3(0.97, 0.98, 0.98), 0.02);
  const treeMat = createCartoonMaterial(scene, `${name}TreeMat`, new BABYLON.Color3(0.61, 0.87, 0.65), 0.08);
  const trunkMat = createCartoonMaterial(scene, `${name}TrunkMat`, new BABYLON.Color3(0.69, 0.47, 0.30), 0.03);

  // Push the whole outdoor stack clearly behind the frame pieces.
  const skyZ = -0.20;
  const hedgeZ = -0.26;
  const fenceZ = -0.30;
  const trunkZ = -0.36;
  const leafZ = -0.40;

  const sky = BABYLON.MeshBuilder.CreatePlane(
    `${name}Sky`,
    { width, height },
    scene
  );
  sky.parent = panelRoot;
  sky.position.set(0, 0, skyZ);
  sky.material = skyMat;
  sky.isPickable = false;

  const hedge = BABYLON.MeshBuilder.CreatePlane(
    `${name}Hedge`,
    { width: width * 0.96, height: height * 0.18 },
    scene
  );
  hedge.parent = panelRoot;
  hedge.position.set(0, -height * 0.22, hedgeZ);
  hedge.material = hedgeMat;
  hedge.isPickable = false;

  const fence = BABYLON.MeshBuilder.CreatePlane(
    `${name}Fence`,
    { width: width * 0.66, height: height * 0.15 },
    scene
  );
  fence.parent = panelRoot;
  fence.position.set(0, -height * 0.13, fenceZ);
  fence.material = fenceMat;
  fence.isPickable = false;

  const treeA = BABYLON.MeshBuilder.CreateCylinder(
    `${name}TreeA`,
    { height: height * 0.42, diameterTop: width * 0.05, diameterBottom: width * 0.07, tessellation: 12 },
    scene
  );
  treeA.parent = panelRoot;
  treeA.position.set(-width * 0.30, height * 0.04, trunkZ);
  treeA.material = trunkMat;
  treeA.isPickable = false;
  applyFlatCartoon(treeA);

  const treeALeaf = BABYLON.MeshBuilder.CreateSphere(
    `${name}TreeALeaf`,
    { diameter: width * 0.22, segments: 12 },
    scene
  );
  treeALeaf.parent = panelRoot;
  treeALeaf.position.set(-width * 0.30, height * 0.23, leafZ);
  treeALeaf.material = treeMat;
  treeALeaf.isPickable = false;
  applyFlatCartoon(treeALeaf);

  const treeB = BABYLON.MeshBuilder.CreateCylinder(
    `${name}TreeB`,
    { height: height * 0.34, diameterTop: width * 0.04, diameterBottom: width * 0.06, tessellation: 12 },
    scene
  );
  treeB.parent = panelRoot;
  treeB.position.set(width * 0.28, height * 0.10, trunkZ);
  treeB.material = trunkMat;
  treeB.isPickable = false;
  applyFlatCartoon(treeB);

  const treeBLeaf = BABYLON.MeshBuilder.CreateSphere(
    `${name}TreeBLeaf`,
    { diameter: width * 0.16, segments: 12 },
    scene
  );
  treeBLeaf.parent = panelRoot;
  treeBLeaf.position.set(width * 0.28, height * 0.26, leafZ);
  treeBLeaf.material = treeMat;
  treeBLeaf.isPickable = false;
  applyFlatCartoon(treeBLeaf);

  return panelRoot;
}

function createPlayroomWindowAssembly(parent, scene, name, x, y, z, width, height, frameMat) {
  const root = new BABYLON.TransformNode(`${name}Root`, scene);
  root.parent = parent;
  root.position.set(x, y, z);

  const outerWidth = width;
  const outerHeight = height;
  const frameThickness = 0.18;
  const mullionThickness = 0.10;

  createBoxProp(root, scene, `${name}Top`, outerWidth, frameThickness, 0.18, 0, outerHeight * 0.5, 0, frameMat, false);
  createBoxProp(root, scene, `${name}Bottom`, outerWidth, frameThickness, 0.18, 0, -outerHeight * 0.5, 0, frameMat, false);
  createBoxProp(root, scene, `${name}Left`, frameThickness, outerHeight, 0.18, -outerWidth * 0.5, 0, 0, frameMat, false);
  createBoxProp(root, scene, `${name}Right`, frameThickness, outerHeight, 0.18, outerWidth * 0.5, 0, 0, frameMat, false);

  // Keep mullions comfortably in front of the outdoor planes.
  createBoxProp(root, scene, `${name}CenterMullion`, mullionThickness, outerHeight * 0.88, 0.16, 0, 0, 0.02, frameMat, false);
  createBoxProp(root, scene, `${name}CrossMullion`, outerWidth * 0.88, mullionThickness, 0.16, 0, 0, 0.02, frameMat, false);

  createBoxProp(root, scene, `${name}Sill`, outerWidth + 0.24, 0.12, 0.30, 0, -outerHeight * 0.5 - 0.10, 0.10, frameMat, false);

  // Put the outdoor scene farther back so nothing is co-planar with the frame.
  createOutdoorViewPanel(root, scene, `${name}Outdoor`, outerWidth * 0.82, outerHeight * 0.78, 0, 0.04, -0.28);

  return root;
}

function createPaperDrawing(parent, scene, name, x, z, rotY, palette = "crown") {
  const root = new BABYLON.TransformNode(name, scene);
  root.parent = parent;
  root.position.set(x, 0.02, z);
  root.rotation.y = rotY;

  const paperMat = createCartoonMaterial(scene, `${name}PaperMat`, new BABYLON.Color3(0.98, 0.95, 0.75), 0.01);
  const purpleMat = createCartoonMaterial(scene, `${name}PurpleMat`, new BABYLON.Color3(0.72, 0.58, 0.92), 0.05);
  const yellowMat = createCartoonMaterial(scene, `${name}YellowMat`, new BABYLON.Color3(0.98, 0.84, 0.37), 0.05);
  const tealMat = createCartoonMaterial(scene, `${name}TealMat`, new BABYLON.Color3(0.43, 0.82, 0.78), 0.05);
  const pinkMat = createCartoonMaterial(scene, `${name}PinkMat`, new BABYLON.Color3(0.96, 0.63, 0.72), 0.05);
  const blueMat = createCartoonMaterial(scene, `${name}BlueMat`, new BABYLON.Color3(0.45, 0.72, 0.96), 0.05);

  const paper = BABYLON.MeshBuilder.CreateBox(
    `${name}Paper`,
    { width: 1.05, height: 0.01, depth: 0.72 },
    scene
  );
  paper.parent = root;
  paper.position.set(0, 0, 0);
  paper.material = paperMat;
  paper.isPickable = false;

  function scribbleBox(id, w, d, px, pz, mat, ry = 0) {
    const s = BABYLON.MeshBuilder.CreateBox(
      `${name}${id}`,
      { width: w, height: 0.018, depth: d },
      scene
    );
    s.parent = root;
    s.position.set(px, 0.016, pz);
    s.rotation.y = ry;
    s.material = mat;
    s.isPickable = false;
    return s;
  }

  function scribbleCylinder(id, dia, px, pz, mat) {
    const s = BABYLON.MeshBuilder.CreateCylinder(
      `${name}${id}`,
      { height: 0.018, diameter: dia, tessellation: 20 },
      scene
    );
    s.parent = root;
    s.position.set(px, 0.016, pz);
    s.rotation.x = Math.PI / 2;
    s.material = mat;
    s.isPickable = false;
    return s;
  }

  if (palette === "crown") {
    scribbleBox("A", 0.58, 0.05, 0.02, 0.06, yellowMat, 0);
    scribbleBox("B", 0.16, 0.05, -0.20, 0.12, yellowMat, -0.55);
    scribbleBox("C", 0.16, 0.05, 0.00, 0.16, yellowMat, 0);
    scribbleBox("D", 0.16, 0.05, 0.22, 0.11, yellowMat, 0.55);
    scribbleCylinder("Face", 0.16, 0.03, -0.06, pinkMat);
    scribbleBox("EyeL", 0.04, 0.04, -0.02, -0.01, purpleMat, 0);
    scribbleBox("EyeR", 0.04, 0.04, 0.08, -0.01, purpleMat, 0);
  } else if (palette === "flower") {
    scribbleCylinder("Center", 0.12, 0.00, 0.00, yellowMat);
    scribbleCylinder("PetalA", 0.12, -0.12, 0.02, pinkMat);
    scribbleCylinder("PetalB", 0.12, 0.12, 0.02, pinkMat);
    scribbleCylinder("PetalC", 0.12, 0.00, 0.12, purpleMat);
    scribbleCylinder("PetalD", 0.12, 0.00, -0.12, purpleMat);
    scribbleBox("Stem", 0.05, 0.30, 0.00, -0.22, tealMat, 0);
  } else {
    scribbleBox("LineA", 0.44, 0.05, -0.04, 0.08, tealMat, 0.35);
    scribbleBox("LineB", 0.30, 0.05, 0.10, -0.04, blueMat, -0.55);
    scribbleCylinder("DotA", 0.10, -0.20, -0.08, pinkMat);
    scribbleCylinder("DotB", 0.08, 0.18, 0.14, yellowMat);
  }

  return root;
}

function createBlockTower(parent, scene, name, x, z) {
  const root = new BABYLON.TransformNode(name, scene);
  root.parent = parent;
  root.position.set(x, 0, z);

  const redMat = createCartoonMaterial(scene, `${name}RedMat`, new BABYLON.Color3(0.97, 0.51, 0.44), 0.06);
  const yellowMat = createCartoonMaterial(scene, `${name}YellowMat`, new BABYLON.Color3(0.97, 0.88, 0.45), 0.06);
  const greenMat = createCartoonMaterial(scene, `${name}GreenMat`, new BABYLON.Color3(0.72, 0.92, 0.66), 0.06);
  const blueMat = createCartoonMaterial(scene, `${name}BlueMat`, new BABYLON.Color3(0.52, 0.74, 0.98), 0.06);

  const pieces = [];

  pieces.push(createBoxProp(root, scene, `${name}BaseA`, 0.90, 0.14, 0.18, 0.00, 0.07, 0.00, greenMat, false, true));
  pieces.push(createBoxProp(root, scene, `${name}BaseB`, 0.18, 0.60, 0.18, -0.26, 0.30, 0.00, yellowMat, false, true));
  pieces.push(createBoxProp(root, scene, `${name}BaseC`, 0.18, 0.60, 0.18, 0.26, 0.30, 0.00, yellowMat, false, true));
  pieces.push(createBoxProp(root, scene, `${name}MidA`, 0.78, 0.14, 0.18, 0.02, 0.63, 0.00, redMat, false, true));
  pieces.push(createBoxProp(root, scene, `${name}MidB`, 0.18, 0.52, 0.18, 0.00, 0.96, 0.00, blueMat, false, true));
  pieces.push(createBoxProp(root, scene, `${name}TopA`, 0.64, 0.14, 0.18, 0.12, 1.25, 0.00, greenMat, false, true));

  const ball = BABYLON.MeshBuilder.CreateSphere(
    `${name}Ball`,
    { diameter: 0.34, segments: 16 },
    scene
  );
  ball.parent = root;
  ball.position.set(0.12, 1.52, 0.00);
  ball.material = redMat;
  ball.isPickable = false;
  ball.checkCollisions = false;
  applyFlatCartoon(ball);

  return root;
}

function createToyCarDecor(parent, scene, name, x, z) {
  const root = new BABYLON.TransformNode(name, scene);
  root.parent = parent;
  root.position.set(x, 0, z);

  const bodyMat = createCartoonMaterial(scene, `${name}BodyMat`, new BABYLON.Color3(0.96, 0.45, 0.34), 0.05);
  const windowMat = createCartoonMaterial(scene, `${name}WindowMat`, new BABYLON.Color3(0.81, 0.93, 1.0), 0.03);
  const wheelMat = createCartoonMaterial(scene, `${name}WheelMat`, new BABYLON.Color3(0.20, 0.22, 0.28), 0.01);

  createBoxProp(root, scene, `${name}Body`, 0.56, 0.20, 0.30, 0, 0.10, 0, bodyMat, false, true);
  createBoxProp(root, scene, `${name}Cab`, 0.28, 0.18, 0.24, -0.06, 0.25, 0, bodyMat, false, true);
  createBoxProp(root, scene, `${name}WindowA`, 0.10, 0.10, 0.02, -0.14, 0.27, 0.16, windowMat, false, false);
  createBoxProp(root, scene, `${name}WindowB`, 0.10, 0.10, 0.02, 0.00, 0.27, 0.16, windowMat, false, false);

  const wheelPositions = [
    [-0.18, 0.05, -0.14],
    [0.18, 0.05, -0.14],
    [-0.18, 0.05, 0.14],
    [0.18, 0.05, 0.14],
  ];

  wheelPositions.forEach((pos, index) => {
    const wheel = BABYLON.MeshBuilder.CreateCylinder(
      `${name}Wheel${index}`,
      { height: 0.06, diameter: 0.12, tessellation: 16 },
      scene
    );
    wheel.parent = root;
    wheel.position.set(pos[0], pos[1], pos[2]);
    wheel.rotation.z = Math.PI / 2;
    wheel.material = wheelMat;
    wheel.isPickable = false;
    wheel.checkCollisions = false;
    applyFlatCartoon(wheel);
  });

  return root;
}

function createTeaSetDecor(parent, scene, name, x, z) {
  const root = new BABYLON.TransformNode(name, scene);
  root.parent = parent;
  root.position.set(x, 0, z);

  const trayMat = createCartoonMaterial(scene, `${name}TrayMat`, new BABYLON.Color3(0.99, 0.74, 0.70), 0.04);
  const cupMat = createCartoonMaterial(scene, `${name}CupMat`, new BABYLON.Color3(0.98, 0.94, 0.78), 0.02);
  const accentMat = createCartoonMaterial(scene, `${name}AccentMat`, new BABYLON.Color3(0.76, 0.60, 0.93), 0.04);

  const tray = BABYLON.MeshBuilder.CreateCylinder(
    `${name}Tray`,
    { height: 0.04, diameter: 0.75, tessellation: 24 },
    scene
  );
  tray.parent = root;
  tray.position.set(0, 0.02, 0);
  tray.material = trayMat;
  tray.isPickable = false;
  tray.checkCollisions = false;
  applyFlatCartoon(tray);

  const cupPositions = [
    [-0.16, 0.05, -0.05],
    [0.10, 0.05, -0.02],
    [0.02, 0.05, 0.16],
  ];

  cupPositions.forEach((pos, index) => {
    const cup = BABYLON.MeshBuilder.CreateCylinder(
      `${name}Cup${index}`,
      { height: 0.12, diameterTop: 0.10, diameterBottom: 0.08, tessellation: 18 },
      scene
    );
    cup.parent = root;
    cup.position.set(pos[0], pos[1], pos[2]);
    cup.material = cupMat;
    cup.isPickable = false;
    cup.checkCollisions = false;
    applyFlatCartoon(cup);
  });

  const teapotBody = BABYLON.MeshBuilder.CreateSphere(
    `${name}PotBody`,
    { diameter: 0.16, segments: 12 },
    scene
  );
  teapotBody.parent = root;
  teapotBody.position.set(-0.02, 0.10, 0.00);
  teapotBody.material = accentMat;
  teapotBody.isPickable = false;
  teapotBody.checkCollisions = false;
  applyFlatCartoon(teapotBody);

  const teapotTop = BABYLON.MeshBuilder.CreateCylinder(
    `${name}PotTop`,
    { height: 0.06, diameter: 0.06, tessellation: 14 },
    scene
  );
  teapotTop.parent = root;
  teapotTop.position.set(-0.02, 0.18, 0.00);
  teapotTop.material = cupMat;
  teapotTop.isPickable = false;
  teapotTop.checkCollisions = false;
  applyFlatCartoon(teapotTop);

  return root;
}

export function createPhase3House(scene) {
  const houseRoot = new BABYLON.TransformNode("phase3HouseRoot", scene);

  const wallHeight = 3.2;
  const wallThickness = 0.28;
  const ceilingY = wallHeight;

  const floorMatA = createCartoonMaterial(scene, "floorMatA", new BABYLON.Color3(0.92, 0.69, 0.47), 0.03);
  const floorMatB = createCartoonMaterial(scene, "floorMatB", new BABYLON.Color3(0.90, 0.66, 0.43), 0.03);
  const wallMat = createCartoonMaterial(scene, "wallMat", new BABYLON.Color3(0.98, 0.95, 0.86), 0.02);
  const ceilingMat = createCartoonMaterial(scene, "ceilingMat", new BABYLON.Color3(0.99, 0.98, 0.94), 0.01);
  const trimMat = createCartoonMaterial(scene, "trimMat", new BABYLON.Color3(0.93, 0.55, 0.34), 0.04);
  const woodFrameMat = createCartoonMaterial(scene, "woodFrameMat", new BABYLON.Color3(0.86, 0.52, 0.31), 0.04);
  const sofaMat = createCartoonMaterial(scene, "sofaMat", new BABYLON.Color3(0.78, 0.86, 0.96), 0.04);
  const tableMat = createCartoonMaterial(scene, "tableMat", new BABYLON.Color3(0.77, 0.50, 0.30), 0.03);
  const kitchenMat = createCartoonMaterial(scene, "kitchenMat", new BABYLON.Color3(0.77, 0.91, 0.74), 0.04);
  const bedMat = createCartoonMaterial(scene, "bedMat", new BABYLON.Color3(0.98, 0.79, 0.58), 0.04);
  const bathMat = createCartoonMaterial(scene, "bathMat", new BABYLON.Color3(0.73, 0.90, 0.96), 0.04);
  const toyMat = createCartoonMaterial(scene, "toyMat", new BABYLON.Color3(0.98, 0.57, 0.45), 0.05);
  const rugLivingMat = createCartoonMaterial(scene, "rugLivingMat", new BABYLON.Color3(0.80, 0.94, 0.52), 0.03);
  const rugPlayMat = createCartoonMaterial(scene, "rugPlayMat", new BABYLON.Color3(0.81, 0.95, 0.59), 0.03);
  const rugHallMat = createCartoonMaterial(scene, "rugHallMat", new BABYLON.Color3(0.96, 0.84, 0.60), 0.03);
  const invisibleCollisionMat = createInvisibleCollisionMaterial(scene, "invisibleCollisionMat");

  const hemi = new BABYLON.HemisphericLight(
    "phase3Hemi",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  hemi.intensity = 1.0;
  hemi.groundColor = new BABYLON.Color3(0.90, 0.82, 0.72);

  const sun = new BABYLON.DirectionalLight(
    "phase3Sun",
    new BABYLON.Vector3(-0.20, -1.0, 0.18),
    scene
  );
  sun.position = new BABYLON.Vector3(0, 12, -2);
  sun.intensity = 0.24;

  const fillLiving = new BABYLON.PointLight(
    "fillLiving",
    new BABYLON.Vector3(-8, 2.2, -3.5),
    scene
  );
  fillLiving.intensity = 0.23;

  const fillPlayroom = new BABYLON.PointLight(
    "fillPlayroom",
    new BABYLON.Vector3(8.2, 2.3, 9.2),
    scene
  );
  fillPlayroom.intensity = 0.20;

  const livingRoom = createRoomNode(scene, houseRoot, "livingRoomNode");
  const kitchen = createRoomNode(scene, houseRoot, "kitchenNode");
  const hallway = createRoomNode(scene, houseRoot, "hallwayNode");
  const bedroom = createRoomNode(scene, houseRoot, "bedroomNode");
  const bathroom = createRoomNode(scene, houseRoot, "bathroomNode");
  const playroom = createRoomNode(scene, houseRoot, "playroomNode");
  const structure = createRoomNode(scene, houseRoot, "structureNode");
  const collisionNode = createRoomNode(scene, houseRoot, "collisionNode");
  const decoNode = createRoomNode(scene, houseRoot, "decoNode");

  const collisionFloor = BABYLON.MeshBuilder.CreateBox(
    "houseCollisionFloor",
    { width: 27.2, height: 0.6, depth: 20.8 },
    scene
  );
  collisionFloor.parent = collisionNode;
  collisionFloor.position.set(0, -0.3, 1.0);
  collisionFloor.material = invisibleCollisionMat;
  collisionFloor.isPickable = false;
  markCollisionBlocker(collisionFloor);

  createFloor(livingRoom, scene, "livingRoomFloor", 10, 8, -8, -4, floorMatA);
  createFloor(kitchen, scene, "kitchenFloor", 10, 8, 8, -4, floorMatA);
  createFloor(hallway, scene, "hallSpineFloor", 6, 12.5, 0, -1.75, floorMatB);
  createFloor(hallway, scene, "upperHallFloor", 22, 2.75, 0, 5.875, floorMatB);
  createFloor(bedroom, scene, "bedroomFloor", 10, 4.5, -8, 9.5, floorMatA);
  createFloor(bathroom, scene, "bathroomFloor", 6.5, 4.5, 0.75, 9.5, floorMatB);
  createFloor(playroom, scene, "playroomFloor", 9, 4.5, 8.5, 9.5, floorMatA);

  createCeiling(livingRoom, scene, "livingRoomCeiling", 10, 8, -8, -4, ceilingY, ceilingMat);
  createCeiling(kitchen, scene, "kitchenCeiling", 10, 8, 8, -4, ceilingY, ceilingMat);
  createCeiling(hallway, scene, "hallSpineCeiling", 6, 12.5, 0, -1.75, ceilingY, ceilingMat);
  createCeiling(hallway, scene, "upperHallCeiling", 22, 2.75, 0, 5.875, ceilingY, ceilingMat);
  createCeiling(bedroom, scene, "bedroomCeiling", 10, 4.5, -8, 9.5, ceilingY, ceilingMat);
  createCeiling(bathroom, scene, "bathroomCeiling", 6.5, 4.5, 0.75, 9.5, ceilingY, ceilingMat);
  createCeiling(playroom, scene, "playroomCeiling", 9, 4.5, 8.5, 9.5, ceilingY, ceilingMat);

  createWallX(structure, scene, "northOuterWall", 28, 0, -10, wallHeight, wallThickness, wallMat);
  createWallX(structure, scene, "southOuterWall", 28, 0, 12, wallHeight, wallThickness, wallMat);
  createWallZ(structure, scene, "westOuterWall", 22, -14, 1, wallHeight, wallThickness, wallMat);
  createWallZ(structure, scene, "eastOuterWall", 22, 14, 1, wallHeight, wallThickness, wallMat);

  createWallZ(structure, scene, "livingHallWallTop", 8.1, -3.0, -6.0, wallHeight, wallThickness, wallMat);
  createWallZ(structure, scene, "livingHallWallBottom", 2.0, -3.0, 3.0, wallHeight, wallThickness, wallMat);

  createWallZ(structure, scene, "hallKitchenWallTop", 8.1, 3.0, -6.0, wallHeight, wallThickness, wallMat);
  createWallZ(structure, scene, "hallKitchenWallBottom", 2.0, 3.0, 3.0, wallHeight, wallThickness, wallMat);

  createWallX(structure, scene, "bedroomFrontWallLeft", 3.8, -10.1, 7.25, wallHeight, wallThickness, wallMat);
  createWallX(structure, scene, "bedroomFrontWallRight", 4.2, -4.4, 7.25, wallHeight, wallThickness, wallMat);

  createWallX(structure, scene, "bathroomFrontWallLeft", 1.8, -1.55, 7.25, wallHeight, wallThickness, wallMat);
  createWallX(structure, scene, "bathroomFrontWallRight", 2.5, 2.75, 7.25, wallHeight, wallThickness, wallMat);

  createWallX(structure, scene, "playroomFrontWallLeft", 2.0, 5.8, 7.25, wallHeight, wallThickness, wallMat);
  createWallX(structure, scene, "playroomFrontWallRight", 3.2, 11.2, 7.25, wallHeight, wallThickness, wallMat);

  createWallZ(structure, scene, "bedBathDivider", 4.5, -2.5, 9.5, wallHeight, wallThickness, wallMat);
  createWallZ(structure, scene, "bathPlayDivider", 4.5, 4.0, 9.5, wallHeight, wallThickness, wallMat);

  createWallX(structure, scene, "northTrim", 28, 0, -9.86, 0.12, 0.12, trimMat, false);
  createWallX(structure, scene, "southTrim", 28, 0, 11.86, 0.12, 0.12, trimMat, false);
  createWallZ(structure, scene, "westTrim", 22, -13.86, 1, 0.12, 0.12, trimMat, false);
  createWallZ(structure, scene, "eastTrim", 22, 13.86, 1, 0.12, 0.12, trimMat, false);

  createBoxProp(decoNode, scene, "livingWindowFrameTop", 8.6, 0.22, 0.22, -8.0, 2.45, -9.55, woodFrameMat, false);
  createBoxProp(decoNode, scene, "livingWindowFrameLeft", 0.22, 2.4, 0.22, -12.2, 1.25, -9.55, woodFrameMat, false);
  createBoxProp(decoNode, scene, "livingWindowFrameRight", 0.22, 2.4, 0.22, -3.8, 1.25, -9.55, woodFrameMat, false);
  createOutdoorViewPanel(decoNode, scene, "livingOutdoorView", 7.8, 2.2, -8.0, 1.25, -9.42);

  // Playroom specific polish
  createPlayroomWindowAssembly(decoNode, scene, "playroomWindow", 9.2, 1.20, 11.42, 5.8, 2.15, woodFrameMat);
	
  createBoxProp(livingRoom, scene, "livingRug", 6.2, 0.02, 4.6, -7.7, 0.01, -4.1, rugLivingMat, false);
  createBoxProp(hallway, scene, "hallRug", 1.9, 0.02, 6.4, 0.0, 0.01, -1.0, rugHallMat, false);
  createBoxProp(playroom, scene, "playRug", 6.0, 0.02, 4.1, 8.8, 0.01, 9.4, rugPlayMat, false);

  createBoxProp(livingRoom, scene, "livingSofaBase", 4.0, 0.72, 1.65, -11.0, 0.36, -4.7, sofaMat);
  createBoxProp(livingRoom, scene, "livingSofaBack", 4.0, 0.92, 0.28, -11.0, 0.90, -5.35, sofaMat);
  createBoxProp(livingRoom, scene, "coffeeTable", 2.0, 0.42, 1.18, -7.1, 0.21, -4.0, tableMat);
  createPlacementSurface(livingRoom, scene, "coffeeTableSurface", 1.75, 0.95, -7.1, 0.43, -4.0);
  createBoxProp(livingRoom, scene, "livingShelf", 1.3, 1.15, 0.42, -12.8, 0.575, -1.4, kitchenMat);

  createBoxProp(kitchen, scene, "kitchenRearCounter", 5.1, 0.92, 0.82, 8.5, 0.46, -7.8, kitchenMat);
  createPlacementSurface(kitchen, scene, "kitchenRearCounterSurface", 4.6, 0.64, 8.5, 0.93, -7.8);
  createBoxProp(kitchen, scene, "kitchenIsland", 2.55, 0.86, 1.18, 8.1, 0.43, -3.7, tableMat);
  createPlacementSurface(kitchen, scene, "kitchenIslandSurface", 2.20, 0.95, 8.1, 0.87, -3.7);
  createCylinderProp(kitchen, scene, "kitchenStoolA", 0.52, 0.46, 6.7, 0.26, -2.45, bathMat, false);
  createCylinderProp(kitchen, scene, "kitchenStoolB", 0.52, 0.46, 9.55, 0.26, -2.45, bathMat, false);

  createBoxProp(hallway, scene, "hallConsole", 1.95, 0.66, 0.46, 0.0, 0.33, 1.8, tableMat);
  createPlacementSurface(hallway, scene, "hallConsoleSurface", 1.65, 0.30, 0.0, 0.67, 1.8);
  createCylinderProp(hallway, scene, "hallPlantPot", 0.48, 0.46, 1.85, 0.24, 3.0, toyMat);
  createCylinderProp(hallway, scene, "hallPlantLeaf", 1.02, 0.92, 1.85, 1.02, 3.0, kitchenMat, false);

  createBoxProp(bedroom, scene, "bedBase", 3.6, 0.52, 2.0, -10.0, 0.26, 9.2, bedMat);
  createBoxProp(bedroom, scene, "bedHeadboard", 3.6, 1.0, 0.18, -10.0, 0.82, 10.15, bedMat);
  createBoxProp(bedroom, scene, "bedsideTable", 0.72, 0.48, 0.56, -6.2, 0.24, 9.2, tableMat);
  createPlacementSurface(bedroom, scene, "bedsideSurface", 0.50, 0.38, -6.2, 0.49, 9.2);
  createBoxProp(bedroom, scene, "wardrobe", 1.25, 1.8, 0.84, -4.1, 0.90, 10.25, kitchenMat);

  createBoxProp(bathroom, scene, "bathVanity", 1.95, 0.78, 0.64, 1.1, 0.39, 10.5, bathMat);
  createPlacementSurface(bathroom, scene, "bathVanitySurface", 1.55, 0.40, 1.1, 0.79, 10.5);
  createBoxProp(bathroom, scene, "bathtub", 2.35, 0.58, 1.05, -0.7, 0.29, 8.9, bathMat);

  // Playroom furniture stays simple, but add cleaner shapes and better decor.
  createBoxProp(playroom, scene, "playToyBox", 1.7, 0.88, 1.14, 10.8, 0.44, 10.2, toyMat);
  createPlacementSurface(playroom, scene, "playToyBoxSurface", 1.30, 0.88, 10.8, 0.90, 10.2);

  createBoxProp(playroom, scene, "playShelf", 2.2, 1.15, 0.44, 5.2, 0.575, 10.7, kitchenMat);
  createBoxProp(playroom, scene, "playTable", 1.7, 0.48, 1.05, 7.6, 0.24, 8.7, tableMat);
  createPlacementSurface(playroom, scene, "playTableSurface", 1.35, 0.80, 7.6, 0.49, 8.7);

  // Dedicated playroom polish pass
  createBlockTower(playroom, scene, "playTowerMain", 9.7, 9.0);
  createToyCarDecor(playroom, scene, "playDecorCarA", 6.1, 8.6);
  createToyCarDecor(playroom, scene, "playDecorCarB", 10.8, 8.2);
  createTeaSetDecor(playroom, scene, "playTeaSet", 8.1, 9.9);

  createPaperDrawing(playroom, scene, "playPaperA", 11.7, 8.7, 0.10, "flower");
  createPaperDrawing(playroom, scene, "playPaperB", 6.8, 10.1, -0.18, "crown");
  createPaperDrawing(playroom, scene, "playPaperC", 8.9, 7.9, 0.24, "scribble");

  const interactableAnchors = {
    blueBall: new BABYLON.Vector3(-6.2, 0, -3.5),
    gardenGnome: new BABYLON.Vector3(-9.2, 0, -2.9),
    flashlight: new BABYLON.Vector3(-6.9, 0, 8.4),
    redKey: new BABYLON.Vector3(0.6, 0, 2.7),
    toyBlockA: new BABYLON.Vector3(8.3, 0, 9.15),
    toyCar: new BABYLON.Vector3(9.7, 0, 8.45),
  };

  const futureKeySpots = {
    livingBehindSofa: new BABYLON.Vector3(-11.7, 0, -5.9),
    kitchenIslandBase: new BABYLON.Vector3(8.1, 0, -2.85),
    bedroomBedside: new BABYLON.Vector3(-6.2, 0.49, 9.2),
    bathroomVanityTop: new BABYLON.Vector3(1.1, 0.79, 10.5),
    playroomToyBoxTop: new BABYLON.Vector3(10.8, 0.90, 10.2),
  };

  const futureToyBoxHooks = {
    playroomMainToyBox: new BABYLON.Vector3(10.8, 0.44, 10.2),
    bedroomToyChestArea: new BABYLON.Vector3(-5.2, 0, 8.3),
  };

  const ambientAudioAnchors = {
    livingRoomTone: new BABYLON.Vector3(-8.0, 1.6, -4.0),
    kitchenHum: new BABYLON.Vector3(8.5, 1.8, -7.5),
    hallwayTone: new BABYLON.Vector3(0.0, 1.8, 1.8),
    bedroomTone: new BABYLON.Vector3(-8.0, 1.8, 9.4),
    bathroomVent: new BABYLON.Vector3(1.1, 2.0, 10.0),
    playroomTone: new BABYLON.Vector3(8.5, 1.8, 9.2),
  };

  return {
    spawnPosition: new BABYLON.Vector3(0, 0.02, -6),
    roomBounds: {
      minX: -13.3,
      maxX: 13.3,
      minZ: -9.3,
      maxZ: 11.3,
    },
    interactableAnchors,
    futureKeySpots,
    futureToyBoxHooks,
    ambientAudioAnchors,
    roomNodes: {
      livingRoom,
      kitchen,
      hallway,
      bedroom,
      bathroom,
      playroom,
    },
  };
}