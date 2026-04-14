import * as THREE from 'three';

export function createCharacter() {
  const characterGroup = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x3366ff,
    roughness: 0.6,
    metalness: 0.2
  });

  const headMaterial = new THREE.MeshStandardMaterial({
    color: 0xffdbac,
    roughness: 0.8,
    metalness: 0.1
  });

  const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1, 8, 16);
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 1;
  body.castShadow = true;
  characterGroup.add(body);

  const headGeometry = new THREE.SphereGeometry(0.35, 16, 16);
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 2;
  head.castShadow = true;
  characterGroup.add(head);

  const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8);
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.12, 2.05, 0.28);
  characterGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.12, 2.05, 0.28);
  characterGroup.add(rightEye);

  const armGeometry = new THREE.CapsuleGeometry(0.12, 0.6, 8, 8);
  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x3366ff,
    roughness: 0.6,
    metalness: 0.2
  });

  const leftArm = new THREE.Mesh(armGeometry, armMaterial);
  leftArm.position.set(-0.6, 1.2, 0);
  leftArm.castShadow = true;
  characterGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, armMaterial);
  rightArm.position.set(0.6, 1.2, 0);
  rightArm.castShadow = true;
  characterGroup.add(rightArm);

  const legGeometry = new THREE.CapsuleGeometry(0.15, 0.7, 8, 8);
  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    roughness: 0.8,
    metalness: 0.1
  });

  const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
  leftLeg.position.set(-0.2, 0.35, 0);
  leftLeg.castShadow = true;
  characterGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
  rightLeg.position.set(0.2, 0.35, 0);
  rightLeg.castShadow = true;
  characterGroup.add(rightLeg);

  characterGroup.userData.velocity = new THREE.Vector3();
  characterGroup.userData.health = 100;
  characterGroup.userData.isAttacking = false;

  return characterGroup;
}

export function updateCharacter(character, deltaTime, velocity) {
  if (!character.userData.velocity) {
    character.userData.velocity = new THREE.Vector3();
  }
}

export function checkGrounded(character) {
  const raycaster = new THREE.Raycaster(
    character.position.clone(),
    new THREE.Vector3(0, -1, 0),
    0,
    0.1
  );

  const groundObjects = [];
  scene.traverse((object) => {
    if (object.isMesh && object.material.color.getHex() === 0x3d5c3d) {
      groundObjects.push(object);
    }
  });

  const intersects = raycaster.intersectObjects(groundObjects);
  return intersects.length > 0;
}

export function performJump(character, velocity, jumpForce) {
  velocity.y = jumpForce;
  character.position.y += 0.1;
}

export function performAttack(character) {
  character.userData.isAttacking = true;

  setTimeout(() => {
    character.userData.isAttacking = false;
  }, 300);
}

export function takeDamage(character, amount) {
  character.userData.health -= amount;
  if (character.userData.health < 0) {
    character.userData.health = 0;
  }
  return character.userData.health;
}

export function healCharacter(character, amount) {
  character.userData.health += amount;
  if (character.userData.health > 100) {
    character.userData.health = 100;
  }
  return character.userData.health;
}

export function getCharacterSpeed(character) {
  if (!character.userData.velocity) return 0;
  return Math.sqrt(
    character.userData.velocity.x ** 2 +
    character.userData.velocity.z ** 2
  );
}