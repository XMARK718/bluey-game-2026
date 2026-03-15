export function createPhase1World(scene) {
  const hemiLight = new BABYLON.HemisphericLight(
    "hemiLight",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  hemiLight.intensity = 0.95;

  const dirLight = new BABYLON.DirectionalLight(
    "dirLight",
    new BABYLON.Vector3(-0.35, -1, 0.2),
    scene
  );
  dirLight.position = new BABYLON.Vector3(0, 8, -4);
  dirLight.intensity = 0.35;

  const floorMat = new BABYLON.StandardMaterial("floorMat", scene);
  floorMat.diffuseColor = new BABYLON.Color3(0.88, 0.80, 0.62);

  const wallMat = new BABYLON.StandardMaterial("wallMat", scene);
  wallMat.diffuseColor = new BABYLON.Color3(0.98, 0.95, 0.92);

  const ceilingMat = new BABYLON.StandardMaterial("ceilingMat", scene);
  ceilingMat.diffuseColor = new BABYLON.Color3(0.94, 0.97, 1.0);

  const trimMat = new BABYLON.StandardMaterial("trimMat", scene);
  trimMat.diffuseColor = new BABYLON.Color3(0.76, 0.86, 0.98);

  const propBlueMat = new BABYLON.StandardMaterial("propBlueMat", scene);
  propBlueMat.diffuseColor = new BABYLON.Color3(0.42, 0.63, 0.93);

  const propOrangeMat = new BABYLON.StandardMaterial("propOrangeMat", scene);
  propOrangeMat.diffuseColor = new BABYLON.Color3(0.96, 0.64, 0.38);

  const propGreenMat = new BABYLON.StandardMaterial("propGreenMat", scene);
  propGreenMat.diffuseColor = new BABYLON.Color3(0.53, 0.80, 0.58);

  const roomWidth = 24;
  const roomDepth = 18;
  const wallHeight = 4;
  const wallThickness = 0.3;

  const floor = BABYLON.MeshBuilder.CreateGround(
    "floor",
    { width: roomWidth, height: roomDepth },
    scene
  );
  floor.material = floorMat;
  floor.metadata = {
    isPlacementSurface: true,
    surfaceLabel: "Floor",
  };
  floor.isPickable = true;

  const ceiling = BABYLON.MeshBuilder.CreateBox(
    "ceiling",
    { width: roomWidth, height: 0.2, depth: roomDepth },
    scene
  );
  ceiling.position.y = wallHeight;
  ceiling.material = ceilingMat;

  const northWall = BABYLON.MeshBuilder.CreateBox(
    "northWall",
    { width: roomWidth, height: wallHeight, depth: wallThickness },
    scene
  );
  northWall.position.z = -roomDepth / 2;
  northWall.position.y = wallHeight / 2;
  northWall.material = wallMat;

  const southWall = BABYLON.MeshBuilder.CreateBox(
    "southWall",
    { width: roomWidth, height: wallHeight, depth: wallThickness },
    scene
  );
  southWall.position.z = roomDepth / 2;
  southWall.position.y = wallHeight / 2;
  southWall.material = wallMat;

  const westWall = BABYLON.MeshBuilder.CreateBox(
    "westWall",
    { width: wallThickness, height: wallHeight, depth: roomDepth },
    scene
  );
  westWall.position.x = -roomWidth / 2;
  westWall.position.y = wallHeight / 2;
  westWall.material = wallMat;

  const eastWall = BABYLON.MeshBuilder.CreateBox(
    "eastWall",
    { width: wallThickness, height: wallHeight, depth: roomDepth },
    scene
  );
  eastWall.position.x = roomWidth / 2;
  eastWall.position.y = wallHeight / 2;
  eastWall.material = wallMat;

  const trimHeight = 0.12;

  const trimNorth = BABYLON.MeshBuilder.CreateBox(
    "trimNorth",
    { width: roomWidth, height: trimHeight, depth: 0.12 },
    scene
  );
  trimNorth.position.set(0, trimHeight / 2, -roomDepth / 2 + 0.05);
  trimNorth.material = trimMat;

  const trimSouth = BABYLON.MeshBuilder.CreateBox(
    "trimSouth",
    { width: roomWidth, height: trimHeight, depth: 0.12 },
    scene
  );
  trimSouth.position.set(0, trimHeight / 2, roomDepth / 2 - 0.05);
  trimSouth.material = trimMat;

  const trimWest = BABYLON.MeshBuilder.CreateBox(
    "trimWest",
    { width: 0.12, height: trimHeight, depth: roomDepth },
    scene
  );
  trimWest.position.set(-roomWidth / 2 + 0.05, trimHeight / 2, 0);
  trimWest.material = trimMat;

  const trimEast = BABYLON.MeshBuilder.CreateBox(
    "trimEast",
    { width: 0.12, height: trimHeight, depth: roomDepth },
    scene
  );
  trimEast.position.set(roomWidth / 2 - 0.05, trimHeight / 2, 0);
  trimEast.material = trimMat;

  const sofaBase = BABYLON.MeshBuilder.CreateBox(
    "sofaBase",
    { width: 3.2, height: 0.8, depth: 1.4 },
    scene
  );
  sofaBase.position.set(-5.8, 0.4, -4.5);
  sofaBase.material = propBlueMat;

  const sofaBack = BABYLON.MeshBuilder.CreateBox(
    "sofaBack",
    { width: 3.2, height: 1.1, depth: 0.3 },
    scene
  );
  sofaBack.position.set(-5.8, 0.95, -5.0);
  sofaBack.material = propBlueMat;

  const table = BABYLON.MeshBuilder.CreateBox(
    "table",
    { width: 1.8, height: 0.65, depth: 1.2 },
    scene
  );
  table.position.set(0, 0.325, -1.2);
  table.material = propOrangeMat;

  const tablePlacementSurface = BABYLON.MeshBuilder.CreateGround(
    "tablePlacementSurface",
    { width: 1.55, height: 0.95 },
    scene
  );
  tablePlacementSurface.position.set(0, 0.651, -1.2);
  tablePlacementSurface.visibility = 0;
  tablePlacementSurface.isPickable = true;
  tablePlacementSurface.metadata = {
    isPlacementSurface: true,
    surfaceLabel: "Table",
  };

  const toyBox = BABYLON.MeshBuilder.CreateBox(
    "placeholderToyBox",
    { width: 1.4, height: 0.9, depth: 1.0 },
    scene
  );
  toyBox.position.set(5.6, 0.45, 3.5);
  toyBox.material = propGreenMat;

  const toyBoxPlacementSurface = BABYLON.MeshBuilder.CreateGround(
    "toyBoxPlacementSurface",
    { width: 1.15, height: 0.75 },
    scene
  );
  toyBoxPlacementSurface.position.set(5.6, 0.901, 3.5);
  toyBoxPlacementSurface.visibility = 0;
  toyBoxPlacementSurface.isPickable = true;
  toyBoxPlacementSurface.metadata = {
    isPlacementSurface: true,
    surfaceLabel: "Toy Box Top",
  };

  const crate = BABYLON.MeshBuilder.CreateBox(
    "crate",
    { width: 1, height: 1, depth: 1 },
    scene
  );
  crate.position.set(3.5, 0.5, -3.8);
  crate.material = propOrangeMat;

  const markerBall = BABYLON.MeshBuilder.CreateSphere(
    "markerBall",
    { diameter: 0.7, segments: 16 },
    scene
  );
  markerBall.position.set(-2.5, 0.35, 3.2);
  markerBall.material = propGreenMat;

  const spawnPosition = new BABYLON.Vector3(0, 0, -6);

  return {
    spawnPosition,
    roomBounds: {
      minX: -roomWidth / 2 + 0.8,
      maxX: roomWidth / 2 - 0.8,
      minZ: -roomDepth / 2 + 0.8,
      maxZ: roomDepth / 2 - 0.8,
    },
  };
}