import * as THREE from 'three';
import { createGround, createObstacles } from './environment.js';
import { updateCharacter, createCharacter, checkGrounded, performJump, performAttack } from './character.js';
import { applyGravity, checkCollisions } from './physics.js';

let scene, camera, renderer;
let character;
let obstacles = [];
let keys = {};
let mouse = { x: 0, y: 0 };
let isPointerLocked = false;
let clock = new THREE.Clock();

const GRAVITY = -30;
const MOVE_SPEED = 8;
const JUMP_FORCE = 12;
const SPRINT_MULTIPLIER = 1.8;
const MOUSE_SENSITIVITY = 0.002;

let velocity = new THREE.Vector3();
let isGrounded = true;
let wasGrounded = true;
let canJump = true;
let health = 100;
let attackCooldown = 0;
let isAttacking = false;
let cameraTargetPosition = new THREE.Vector3();
let cameraTargetLookAt = new THREE.Vector3();
let targetCharacterRotationY = 0;
const CAMERA_SMOOTHNESS = 0.15;
const ROTATION_SMOOTHNESS = 0.12;

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 50, 200);

  camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(50, 100, 50);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = 500;
  directionalLight.shadow.camera.left = -100;
  directionalLight.shadow.camera.right = 100;
  directionalLight.shadow.camera.top = 100;
  directionalLight.shadow.camera.bottom = -100;
  scene.add(directionalLight);

  const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x3d5c3d, 0.4);
  scene.add(hemisphereLight);

  createGround(scene);
  obstacles = createObstacles(scene);
  character = createCharacter();
  scene.add(character);

  setupEventListeners();
  animate();
}

function setupEventListeners() {
  window.addEventListener('resize', onWindowResize);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mousedown', onMouseDown);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('click', () => {
    if (!isPointerLocked) {
      renderer.domElement.requestPointerLock();
    }
  });
}

function onPointerLockChange() {
  isPointerLocked = document.pointerLockElement === renderer.domElement;
}

function onKeyDown(event) {
  keys[event.code] = true;

  if (event.code === 'Space' && isGrounded && canJump) {
    performJump(character, velocity, JUMP_FORCE);
    canJump = false;
    isGrounded = false;
  }
}

function onKeyUp(event) {
  keys[event.code] = false;
}

function onMouseMove(event) {
  if (!isPointerLocked) return;

  mouse.x += event.movementX * MOUSE_SENSITIVITY;
  mouse.y += event.movementY * MOUSE_SENSITIVITY;

  mouse.y = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, mouse.y));

  targetCharacterRotationY -= event.movementX * MOUSE_SENSITIVITY;
}

function onMouseDown(event) {
  if (event.button === 0 && attackCooldown <= 0) {
    performAttack(character);
    attackCooldown = 0.5;
    showAttackEffect();
  }
}

function showAttackEffect() {
  const effect = document.getElementById('attack-effect');
  if (effect) {
    effect.classList.remove('active');
    void effect.offsetWidth;
    effect.classList.add('active');
  }
}

function updateMovement(deltaTime) {
  if (!isPointerLocked) return;

  const moveDirection = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();

  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

  let speed = MOVE_SPEED;
  if (keys['ShiftLeft'] || keys['ShiftRight']) {
    speed *= SPRINT_MULTIPLIER;
  }

  if (keys['KeyW']) moveDirection.add(forward);
  if (keys['KeyS']) moveDirection.sub(forward);
  if (keys['KeyD']) moveDirection.add(right);
  if (keys['KeyA']) moveDirection.sub(right);

  if (moveDirection.length() > 0) {
    moveDirection.normalize();
    velocity.x = moveDirection.x * speed;
    velocity.z = moveDirection.z * speed;
  } else {
    velocity.x *= 0.85;
    velocity.z *= 0.85;
  }

  document.getElementById('speed').textContent = Math.sqrt(velocity.x ** 2 + velocity.z ** 2).toFixed(1);
}

function updateCharacterRotation() {
  let diff = targetCharacterRotationY - character.rotation.y;
  
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  
  character.rotation.y += diff * ROTATION_SMOOTHNESS;
}

function updateCamera() {
  const cameraOffset = new THREE.Vector3(0, 3, 6);

  const offset = cameraOffset.clone();
  offset.applyAxisAngle(new THREE.Vector3(1, 0, 0), mouse.y);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), character.rotation.y);

  cameraTargetPosition.copy(character.position).add(offset);
  cameraTargetLookAt.copy(character.position).add(new THREE.Vector3(0, 2, 0));

  camera.position.lerp(cameraTargetPosition, CAMERA_SMOOTHNESS);
  
  const currentLookAt = new THREE.Vector3();
  camera.getWorldDirection(currentLookAt);
  currentLookAt.multiplyScalar(10).add(camera.position);
  currentLookAt.lerp(cameraTargetLookAt, CAMERA_SMOOTHNESS);
  camera.lookAt(currentLookAt);
}

function updatePhysics(deltaTime) {
  velocity.y += GRAVITY * deltaTime;

  character.position.x += velocity.x * deltaTime;
  character.position.y += velocity.y * deltaTime;
  character.position.z += velocity.z * deltaTime;

  wasGrounded = isGrounded;
  const groundHeight = 0;
  if (character.position.y < groundHeight) {
    character.position.y = groundHeight;
    velocity.y = 0;
    isGrounded = true;
    if (!wasGrounded) {
      canJump = true;
    }
  } else {
    isGrounded = false;
  }

  const characterRadius = 0.5;
  for (const obstacle of obstacles) {
    const dx = character.position.x - obstacle.position.x;
    const dy = character.position.y - obstacle.position.y;
    const dz = character.position.z - obstacle.position.z;

    if (Math.abs(dx) < obstacle.userData.width / 2 + characterRadius &&
        Math.abs(dy) < obstacle.userData.height / 2 + characterRadius &&
        Math.abs(dz) < obstacle.userData.depth / 2 + characterRadius) {

      const overlapX = obstacle.userData.width / 2 + characterRadius - Math.abs(dx);
      const overlapY = obstacle.userData.height / 2 + characterRadius - Math.abs(dy);
      const overlapZ = obstacle.userData.depth / 2 + characterRadius - Math.abs(dz);

      if (overlapX < overlapY && overlapX < overlapZ) {
        character.position.x += overlapX * Math.sign(dx);
        velocity.x = 0;
      } else if (overlapZ < overlapX && overlapZ < overlapY) {
        character.position.z += overlapZ * Math.sign(dz);
        velocity.z = 0;
      } else {
        character.position.y += overlapY * Math.sign(dy);
        if (velocity.y < 0) {
          velocity.y = 0;
          wasGrounded = isGrounded;
          isGrounded = true;
          if (!wasGrounded) {
            canJump = true;
          }
        }
      }
    }
  }

  character.position.x = Math.max(-50, Math.min(50, character.position.x));
  character.position.z = Math.max(-50, Math.min(50, character.position.z));
}

function updateAnimation() {
  if (Math.abs(velocity.x) > 0.1 || Math.abs(velocity.z) > 0.1) {
    const walkCycle = Math.sin(Date.now() * 0.01) * 0.1;
    character.children[0].rotation.x = walkCycle;
  }

  if (isAttacking) {
    character.children[0].rotation.z = Math.sin(Date.now() * 0.02) * 0.5;
  } else {
    character.children[0].rotation.z = 0;
  }
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = Math.min(clock.getDelta(), 0.1);

  updateMovement(deltaTime);
  updatePhysics(deltaTime);
  updateCharacterRotation();
  updateCamera();
  updateAnimation();

  if (attackCooldown > 0) {
    attackCooldown -= deltaTime;
  }

  renderer.render(scene, camera);
}

init();