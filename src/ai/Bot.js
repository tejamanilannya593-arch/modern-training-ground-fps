import * as THREE from 'three';
import { BotBrain } from './BotBrain.js';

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
      this.group.lookAt(playerPosition.x, 1, playerPosition.z);
      if (this.fireCooldown <= 0) {
        this.fireCooldown = parameters.fireInterval + Math.random() * 0.16;
        const accuracy = Math.max(0.12, 1 - parameters.aimError * distance);
        if (Math.random() < accuracy) {
          const killed = player.damage(8 + Math.random() * 9);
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
    return false;
  }

  #createMesh() {
    const group = new THREE.Group();
    const uniform = new THREE.MeshStandardMaterial({ color: 0x514d47, roughness: 0.78, metalness: 0.08 });
    const vest = new THREE.MeshStandardMaterial({ color: 0x242a28, roughness: 0.9, metalness: 0.12 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xa5846b, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.72, 4, 8), uniform);
    body.position.y = 0.9;
    body.castShadow = true;
    body.userData = { bot: this, zone: 'body' };
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.32), vest);
    chest.position.set(0, 1.05, -0.02);
    chest.userData = { bot: this, zone: 'body' };
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skin);
    head.position.y = 1.62;
    head.castShadow = true;
    head.userData = { bot: this, zone: 'head' };
    group.add(body, chest, head);
    return group;
  }

  #flash() {
    for (const child of this.group.children) {
      const original = child.material.emissive?.getHex() ?? 0;
      child.material.emissive?.setHex(0x551111);
      window.setTimeout(() => child.material.emissive?.setHex(original), 80);
    }
  }
}

