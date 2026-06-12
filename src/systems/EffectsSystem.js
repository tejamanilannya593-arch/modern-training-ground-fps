import * as THREE from 'three';

export class EffectsSystem {
  constructor(scene, events) {
    this.scene = scene;
    this.events = events;
    this.effects = [];
  }

  muzzle(position) {
    const light = new THREE.PointLight(0xffb35c, 5, 7, 2);
    light.position.copy(position);
    this.scene.add(light);
    this.effects.push({ object: light, life: 0.055 });
  }

  impact(position, color = 0xffd48c) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 6, 6),
      new THREE.MeshBasicMaterial({ color })
    );
    mesh.position.copy(position);
    this.scene.add(mesh);
    this.effects.push({ object: mesh, life: 0.18 });
  }

  tracer(start, end, hitEnemy = false) {
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const line = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({
        color: hitEnemy ? 0xff6b57 : 0xffd48c,
        transparent: true,
        opacity: 0.82
      })
    );
    this.scene.add(line);
    this.effects.push({ object: line, life: 0.075 });
  }

  hitMarker(headshot) {
    this.events.emit('hit-marker', { headshot });
  }

  update(deltaSeconds) {
    for (const effect of this.effects) effect.life -= deltaSeconds;
    const expired = this.effects.filter((effect) => effect.life <= 0);
    for (const effect of expired) {
      this.scene.remove(effect.object);
      effect.object.geometry?.dispose();
      effect.object.material?.dispose();
    }
    this.effects = this.effects.filter((effect) => effect.life > 0);
  }
}
