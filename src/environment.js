import * as THREE from 'three';

export function createGround(scene) {
  const groundGeometry = new THREE.PlaneGeometry(200, 200, 50, 50);
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d5c3d,
    roughness: 0.9,
    metalness: 0.1
  });

  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  for (let i = 0; i < 50; i++) {
    const tree = createTree();
    const x = (Math.random() - 0.5) * 180;
    const z = (Math.random() - 0.5) * 180;

    if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;

    tree.position.set(x, 0, z);
    scene.add(tree);
  }
}

function createTree() {
  const treeGroup = new THREE.Group();

  const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 3, 8);
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.9
  });
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  const leavesGeometry = new THREE.ConeGeometry(2.5, 5, 8);
  const leavesMaterial = new THREE.MeshStandardMaterial({
    color: 0x228b22,
    roughness: 0.8
  });
  const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
  leaves.position.y = 5.5;
  leaves.castShadow = true;
  treeGroup.add(leaves);

  return treeGroup;
}

export function createObstacles(scene) {
  const obstacles = [];

  const obstacle1 = createBoxObstacle(0x888888, 4, 3, 4);
  obstacle1.position.set(5, 1.5, 5);
  scene.add(obstacle1);
  obstacles.push(obstacle1);

  const obstacle2 = createBoxObstacle(0xaa6644, 6, 2, 3);
  obstacle2.position.set(-8, 1, -6);
  scene.add(obstacle2);
  obstacles.push(obstacle2);

  const obstacle3 = createBoxObstacle(0x556677, 3, 4, 3);
  obstacle3.position.set(10, 2, -8);
  scene.add(obstacle3);
  obstacles.push(obstacle3);

  const obstacle4 = createBoxObstacle(0x996633, 5, 2.5, 5);
  obstacle4.position.set(-5, 1.25, 10);
  scene.add(obstacle4);
  obstacles.push(obstacle4);

  const obstacle5 = createBoxObstacle(0x667788, 8, 3, 2);
  obstacle5.position.set(0, 1.5, -15);
  scene.add(obstacle5);
  obstacles.push(obstacle5);

  for (let i = 0; i < 8; i++) {
    const obstacle = createBoxObstacle(
      0x666666 + Math.random() * 0x222222,
      1 + Math.random() * 2,
      1 + Math.random() * 3,
      1 + Math.random() * 2
    );

    const x = (Math.random() - 0.5) * 60;
    const z = (Math.random() - 0.5) * 60;

    if (Math.abs(x) < 8 && Math.abs(z) < 8) continue;

    obstacle.position.set(x, obstacle.userData.height / 2, z);
    scene.add(obstacle);
    obstacles.push(obstacle);
  }

  return obstacles;
}

function createBoxObstacle(color, width, height, depth) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.7,
    metalness: 0.3
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  mesh.userData.width = width;
  mesh.userData.height = height;
  mesh.userData.depth = depth;

  return mesh;
}

export function createPlatform(scene, x, y, z, width, height, depth) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshStandardMaterial({
    color: 0x884422,
    roughness: 0.6,
    metalness: 0.4
  });

  const platform = new THREE.Mesh(geometry, material);
  platform.position.set(x, y, z);
  platform.castShadow = true;
  platform.receiveShadow = true;

  platform.userData.width = width;
  platform.userData.height = height;
  platform.userData.depth = depth;

  scene.add(platform);
  return platform;
}

export function createLadder(scene, x, y, z, height) {
  const ladderGroup = new THREE.Group();

  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b4513,
    roughness: 0.8
  });

  const leftRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, height, 8),
    railMaterial
  );
  leftRail.position.set(-0.4, height / 2, 0);
  ladderGroup.add(leftRail);

  const rightRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, height, 8),
    railMaterial
  );
  rightRail.position.set(0.4, height / 2, 0);
  ladderGroup.add(rightRail);

  const rungCount = Math.floor(height / 0.5);
  for (let i = 0; i < rungCount; i++) {
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8),
      railMaterial
    );
    rung.position.set(0, i * 0.5 + 0.25, 0);
    rung.rotation.z = Math.PI / 2;
    ladderGroup.add(rung);
  }

  ladderGroup.position.set(x, y, z);
  scene.add(ladderGroup);

  return ladderGroup;
}