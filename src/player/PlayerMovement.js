import * as THREE from 'three';
import { LookController } from './LookController.js';

export const PLAYER_MOVEMENT = Object.freeze({
  walkSpeed: 5.2,
  silentSpeed: 2.7,
  knifeSpeed: 5.8,
  jumpVelocity: 5.4,
  gravity: 16,
  radius: 0.38,
  eyeHeight: 1.65
});

export class PlayerMovement {
  constructor(camera, input, collision) {
    this.camera = camera;
    this.input = input;
    this.collision = collision;
    this.velocityY = 0;
    this.yaw = -Math.PI / 2;
    this.pitch = 0;
    this.grounded = true;
    this.position = new THREE.Vector3(-27, PLAYER_MOVEMENT.eyeHeight, -14);
    this.look = new LookController({ sensitivity: 1, maxFrameDelta: 80, smoothing: 18 });
  }

  update(deltaSeconds, speedMultiplier = 1) {
    const look = this.look.update(this.input.consumeLook(), deltaSeconds);
    this.yaw -= look.x * 0.0021;
    this.pitch = THREE.MathUtils.clamp(this.pitch - look.y * 0.0021, -1.48, 1.48);

    const forward = Number(this.input.isDown('KeyW')) - Number(this.input.isDown('KeyS'));
    const strafe = Number(this.input.isDown('KeyD')) - Number(this.input.isDown('KeyA'));
    const speed = (this.input.isDown('ShiftLeft') ? PLAYER_MOVEMENT.silentSpeed : PLAYER_MOVEMENT.walkSpeed) * speedMultiplier;
    const local = new THREE.Vector3(strafe, 0, -forward);
    if (local.lengthSq() > 0) local.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    const desired = {
      x: this.position.x + local.x * speed * deltaSeconds,
      z: this.position.z + local.z * speed * deltaSeconds
    };
    const resolved = this.collision.resolve(desired, PLAYER_MOVEMENT.radius);
    this.position.x = resolved.x;
    this.position.z = resolved.z;

    if (this.input.isDown('Space') && this.grounded) {
      this.velocityY = PLAYER_MOVEMENT.jumpVelocity;
      this.grounded = false;
    }
    this.velocityY -= PLAYER_MOVEMENT.gravity * deltaSeconds;
    this.position.y += this.velocityY * deltaSeconds;
    if (this.position.y <= PLAYER_MOVEMENT.eyeHeight) {
      this.position.y = PLAYER_MOVEMENT.eyeHeight;
      this.velocityY = 0;
      this.grounded = true;
    }

    this.camera.position.copy(this.position);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    return local.lengthSq() > 0;
  }

  teleport(x, z) {
    this.position.set(x, PLAYER_MOVEMENT.eyeHeight, z);
    this.velocityY = 0;
  }

  setSensitivity(value) {
    this.look.setSensitivity(value);
  }
}
