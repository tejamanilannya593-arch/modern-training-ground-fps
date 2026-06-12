import * as THREE from 'three';

export class TrainingGround {
  constructor(scene, collisionWorld, materials) {
    this.scene = scene;
    this.collisionWorld = collisionWorld;
    this.materials = materials;
    this.shotBlockers = [];
    this.navPoints = [
      { x: -24, z: -14 }, { x: -10, z: -14 }, { x: 4, z: -14 }, { x: 20, z: -14 },
      { x: -24, z: 0 }, { x: -10, z: 0 }, { x: 10, z: 0 }, { x: 24, z: 0 },
      { x: -20, z: 14 }, { x: -4, z: 14 }, { x: 10, z: 14 }, { x: 24, z: 14 }
    ];
    this.spawnPoints = [
      { id: 'blue-a', x: -27, z: -14, team: 'player' },
      { id: 'blue-b', x: -27, z: 0, team: 'player' },
      { id: 'blue-c', x: -27, z: 14, team: 'player' },
      { id: 'red-a', x: 27, z: -14, team: 'bots' },
      { id: 'red-b', x: 27, z: 0, team: 'bots' },
      { id: 'red-c', x: 27, z: 14, team: 'bots' }
    ];
    this.#build();
  }

  #build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(64, 42),
      this.materials.get('darkConcrete')
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.#box(0, 3, -20, 64, 6, 1, 'concrete', false);
    this.#box(0, 3, 20, 64, 6, 1, 'concrete', false);
    this.#box(-32, 3, 0, 1, 6, 42, 'concrete', false);
    this.#box(32, 3, 0, 1, 6, 42, 'concrete', false);

    this.#box(0, 2.8, 0, 11, 5.6, 10, 'metal');
    this.#box(-14, 2.2, -8, 8, 4.4, 5, 'concrete');
    this.#box(15, 2.2, 8, 8, 4.4, 5, 'concrete');
    this.#box(-14, 1.4, 10, 5, 2.8, 3, 'wood');
    this.#box(15, 1.4, -10, 5, 2.8, 3, 'wood');
    this.#box(-2, 1.3, -14, 7, 2.6, 2.8, 'rust');
    this.#box(3, 1.3, 14, 7, 2.6, 2.8, 'rust');
    this.#box(-22, 1.2, 1, 3, 2.4, 7, 'rubber');
    this.#box(23, 1.2, -1, 3, 2.4, 7, 'rubber');

    for (const x of [-26, -18, 18, 26]) {
      this.#box(x, 0.55, -18, 3, 1.1, 0.8, 'warning');
      this.#box(x, 0.55, 18, 3, 1.1, 0.8, 'warning');
    }

    const stripeMaterial = this.materials.get('warning');
    for (let x = -28; x <= 28; x += 7) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.12), stripeMaterial);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.012, 0);
      this.scene.add(stripe);
    }
  }

  #box(x, y, z, width, height, depth, materialName, castsShadow = true) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      this.materials.get(materialName)
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = castsShadow;
    mesh.receiveShadow = true;
    mesh.userData.blocksShots = true;
    this.scene.add(mesh);
    this.shotBlockers.push(mesh);
    this.collisionWorld.addBox({
      minX: x - width / 2,
      maxX: x + width / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2
    });
    return mesh;
  }
}
