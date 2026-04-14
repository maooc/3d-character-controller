import * as THREE from 'three';

export function applyGravity(velocity, gravity, deltaTime) {
  velocity.y += gravity * deltaTime;
}

export function checkCollisions(character, obstacles) {
  const collisions = [];

  for (const obstacle of obstacles) {
    const dx = character.position.x - obstacle.position.x;
    const dy = character.position.y - obstacle.position.y;
    const dz = character.position.z - obstacle.position.z;

    const halfWidth = obstacle.userData.width / 2;
    const halfHeight = obstacle.userData.height / 2;
    const halfDepth = obstacle.userData.depth / 2;

    if (Math.abs(dx) < halfWidth + 0.5 &&
        Math.abs(dy) < halfHeight + 0.5 &&
        Math.abs(dz) < halfDepth + 0.5) {

      const overlapX = halfWidth + 0.5 - Math.abs(dx);
      const overlapY = halfHeight + 0.5 - Math.abs(dy);
      const overlapZ = halfDepth + 0.5 - Math.abs(dz);

      let normal = new THREE.Vector3();
      let penetration = 0;

      if (overlapX < overlapY && overlapX < overlapZ) {
        penetration = overlapX;
        normal.set(Math.sign(dx), 0, 0);
      } else if (overlapY < overlapX && overlapY < overlapZ) {
        penetration = overlapY;
        normal.set(0, Math.sign(dy), 0);
      } else {
        penetration = overlapZ;
        normal.set(0, 0, Math.sign(dz));
      }

      collisions.push({
        obstacle,
        normal,
        penetration
      });
    }
  }

  return collisions;
}

export function resolveCollisions(character, collisions, velocity) {
  for (const collision of collisions) {
    character.position.add(
      collision.normal.clone().multiplyScalar(collision.penetration)
    );

    if (collision.normal.y !== 0) {
      velocity.y = 0;
    } else if (collision.normal.x !== 0) {
      velocity.x = 0;
    } else if (collision.normal.z !== 0) {
      velocity.z = 0;
    }
  }
}

export function applyFriction(velocity, friction) {
  velocity.x *= (1 - friction);
  velocity.z *= (1 - friction);

  if (Math.abs(velocity.x) < 0.01) velocity.x = 0;
  if (Math.abs(velocity.z) < 0.01) velocity.z = 0;
}

export function clampVelocity(velocity, maxSpeed) {
  const horizontalSpeed = Math.sqrt(velocity.x ** 2 + velocity.z ** 2);

  if (horizontalSpeed > maxSpeed) {
    const scale = maxSpeed / horizontalSpeed;
    velocity.x *= scale;
    velocity.z *= scale;
  }

  if (velocity.y > 20) velocity.y = 20;
  if (velocity.y < -30) velocity.y = -30;
}

export function calculateJumpVelocity(currentVelocity, jumpForce) {
  return currentVelocity + jumpForce;
}

export function isInAir(character) {
  return character.position.y > 0.1;
}