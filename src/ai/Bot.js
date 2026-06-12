import * as THREE from 'three';
import { BotBrain } from './BotBrain.js';
import { calculateBotAccuracy, calculateBotDamage } from './AimModel.js';

export class Bot {
  constructor({ id, scene, collision, navPoints, spawn, events }) {
    this.id = id;
    this.scene = scene;
    this.collision = collision;
    this.navPoints = navPoints;
    this.events = events;
    this.health = 100;
    this.alive = true;
    this.brain = new BotBrain();
    this.fireCooldown = Math.random();
    this.navIndex = Math.floor(Math.random() * navPoints.length);
    this.walkTime = Math.random() * Math.PI * 2;
    this.group = this.#createMesh();
    this.group.position.set(spawn.x, 0, spawn.z);
    this.scene.add(this.group);
  }

  get position() {
    return this.group.position;
  }

  get hitTargets() {
    return this.group.children;
  }

  update(deltaSeconds, player, parameters) {
    if (!this.alive) return;
    const playerPosition = player.movement.position;
    const dx = playerPosition.x - this.position.x;
    const dz = playerPosition.z - this.position.z;
    const distance = Math.hypot(dx, dz);
    const canSeePlayer = player.alive && distance < 28 && this.collision.hasLineOfSight(this.position, playerPosition);
    const state = this.brain.decide({ canSeePlayer, distance, reactionSeconds: parameters.reactionSeconds, attackRange: 18 });
    this.fireCooldown -= deltaSeconds;

    if (state === 'attack') {
      this.#animateBody(deltaSeconds, false);
      this.group.lookAt(playerPosition.x, 1, playerPosition.z);
      if (this.fireCooldown <= 0) {
        this.fireCooldown = parameters.fireInterval + Math.random() * 0.16;
        const accuracy = calculateBotAccuracy({ distance, pressure: parameters.pressure });
        if (Math.random() < accuracy) {
          const killed = player.damage(calculateBotDamage());
          this.events.emit('player-damaged', { health: player.health });
          if (killed) this.events.emit('player-killed', { bot: this });
        }
      }
      return;
    }

    const target = state === 'chase' && canSeePlayer
      ? playerPosition
      : this.navPoints[this.navIndex];
    if (this.#moveToward(target, deltaSeconds, 2.3 + parameters.aggression * 1.3)) {
      this.navIndex = Math.floor(Math.random() * this.navPoints.length);
    }
  }

  damage(amount, headshot) {
    if (!this.alive) return;
    this.health = Math.max(0, this.health - amount);
    this.#flash();
    if (this.health === 0) {
      this.alive = false;
      this.group.visible = false;
      this.events.emit('bot-killed', { bot: this, headshot });
    }
  }

  respawn(spawn) {
    this.health = 100;
    this.alive = true;
    this.group.visible = true;
    this.group.position.set(spawn.x, 0, spawn.z);
  }

  #moveToward(target, deltaSeconds, speed) {
    const dx = target.x - this.position.x;
    const dz = target.z - this.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 1) return true;
    const desired = {
      x: this.position.x + dx / distance * speed * deltaSeconds,
      z: this.position.z + dz / distance * speed * deltaSeconds
    };
    const resolved = this.collision.resolve(desired, 0.42);
    this.position.x = resolved.x;
    this.position.z = resolved.z;
    this.group.lookAt(target.x, 1, target.z);
    this.#animateBody(deltaSeconds, true);
    return false;
  }

  #createMesh() {
    const group = new THREE.Group();
    const uniform = material(0x4e5148, 0.82, 0.05);
    const fabricDark = material(0x242a28, 0.94, 0.04);
    const armor = material(0x303a35, 0.72, 0.24);
    const skin = material(0xa5846b, 0.82, 0);
    const metal = material(0x151b1b, 0.38, 0.82);
    const glass = material(0x172b2b, 0.18, 0.65, 0x234e51);

    const torso = part(new THREE.BoxGeometry(0.56, 0.72, 0.3), uniform, 0, 1.08, 0, this, 'body');
    const chest = part(new THREE.BoxGeometry(0.68, 0.54, 0.36), armor, 0, 1.1, -0.03, this, 'body');
    const chestPlate = part(new THREE.BoxGeometry(0.5, 0.34, 0.07), fabricDark, 0, 1.15, -0.23, this, 'body');
    const belt = part(new THREE.BoxGeometry(0.62, 0.14, 0.34), fabricDark, 0, 0.7, 0, this, 'body');
    const backpack = part(new THREE.BoxGeometry(0.45, 0.5, 0.2), armor, 0, 1.08, 0.24, this, 'body');

    const neck = part(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 8), skin, 0, 1.5, 0, this, 'body');
    const head = part(new THREE.SphereGeometry(0.22, 16, 12), skin, 0, 1.69, 0, this, 'head');
    const helmet = part(new THREE.SphereGeometry(0.255, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.64), armor, 0, 1.77, 0, this, 'head');
    const goggles = part(new THREE.BoxGeometry(0.34, 0.09, 0.055), glass, 0, 1.71, -0.205, this, 'head');
    const mask = part(new THREE.BoxGeometry(0.3, 0.13, 0.045), fabricDark, 0, 1.59, -0.2, this, 'head');
    const headsetLeft = part(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), metal, -0.245, 1.7, 0, this, 'head');
    headsetLeft.rotation.z = Math.PI / 2;
    const headsetRight = part(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), metal, 0.245, 1.7, 0, this, 'head');
    headsetRight.rotation.z = Math.PI / 2;

    this.leftArm = limb(-0.38, 1.22, uniform, armor, this);
    this.rightArm = limb(0.38, 1.22, uniform, armor, this);
    this.leftLeg = leg(-0.17, 0.55, uniform, fabricDark, this);
    this.rightLeg = leg(0.17, 0.55, uniform, fabricDark, this);

    const rifle = new THREE.Group();
    rifle.position.set(0.28, 1.12, -0.35);
    rifle.rotation.set(-0.2, 0, -0.08);
    rifle.add(part(new THREE.BoxGeometry(0.12, 0.13, 0.72), metal, 0, 0, -0.25, this, 'body'));
    rifle.add(part(new THREE.BoxGeometry(0.07, 0.2, 0.12), metal, 0, -0.15, -0.02, this, 'body'));
    rifle.add(part(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), metal, 0, 0, -0.75, this, 'body'));
    rifle.children[2].rotation.x = Math.PI / 2;

    group.add(torso, chest, chestPlate, belt, backpack, neck, head, helmet, goggles, mask, headsetLeft, headsetRight);
    group.add(this.leftArm, this.rightArm, this.leftLeg, this.rightLeg, rifle);
    return group;
  }

  #animateBody(deltaSeconds, moving) {
    const target = moving ? 1 : 0;
    this.walkTime += deltaSeconds * (moving ? 8 : 3);
    const swing = Math.sin(this.walkTime) * 0.42 * target;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -0.65 - swing * 0.28;
    this.rightArm.rotation.x = -0.75 + swing * 0.2;
    this.group.position.y = moving ? Math.abs(Math.sin(this.walkTime * 2)) * 0.025 : 0;
  }

  #flash() {
    const originals = new Map();
    this.group.traverse((child) => {
      if (!child.material?.emissive || originals.has(child.material)) return;
      originals.set(child.material, {
        color: child.material.emissive.getHex(),
        intensity: child.material.emissiveIntensity
      });
      child.material.emissive.setHex(0xff2418);
      child.material.emissiveIntensity = 1.8;
    });
    window.setTimeout(() => {
      for (const [partMaterial, original] of originals) {
        partMaterial.emissive.setHex(original.color);
        partMaterial.emissiveIntensity = original.intensity;
      }
    }, 145);
  }
}

function material(color, roughness, metalness, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: 0.2 });
}

function part(geometry, partMaterial, x, y, z, bot, zone) {
  const mesh = new THREE.Mesh(geometry, partMaterial);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { bot, zone };
  return mesh;
}

function limb(x, y, uniform, armor, bot) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const upper = part(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), uniform, 0, -0.2, 0, bot, 'body');
  const shoulder = part(new THREE.SphereGeometry(0.145, 10, 8), armor, 0, 0.03, 0, bot, 'body');
  const glove = part(new THREE.SphereGeometry(0.11, 10, 8), armor, 0, -0.47, -0.02, bot, 'body');
  pivot.add(upper, shoulder, glove);
  pivot.rotation.x = -0.65;
  return pivot;
}

function leg(x, y, uniform, fabricDark, bot) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const legMesh = part(new THREE.CapsuleGeometry(0.135, 0.48, 4, 8), uniform, 0, -0.25, 0, bot, 'body');
  const boot = part(new THREE.BoxGeometry(0.24, 0.17, 0.38), fabricDark, 0, -0.57, -0.08, bot, 'body');
  pivot.add(legMesh, boot);
  return pivot;
}
