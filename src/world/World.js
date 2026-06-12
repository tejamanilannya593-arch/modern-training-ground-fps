import * as THREE from 'three';
import { CollisionWorld } from './CollisionWorld.js';
import { MaterialFactory } from './MaterialFactory.js';
import { TrainingGround } from './TrainingGround.js';
import { QualityManager } from '../systems/QualityManager.js';

export class World {
  constructor(container) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x647178);
    this.scene.fog = new THREE.Fog(0x647178, 30, 76);
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 120);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.65;
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    container.append(this.renderer.domElement);
    this.quality = new QualityManager(this.renderer, 'medium');
    this.collision = new CollisionWorld({ minX: -31.5, maxX: 31.5, minZ: -19.5, maxZ: 19.5 });
    this.materials = new MaterialFactory();
    this.ground = new TrainingGround(this.scene, this.collision, this.materials);
    this.#lights();
    window.addEventListener('resize', () => this.resize());
  }

  #lights() {
    this.scene.add(new THREE.AmbientLight(0xdce3e1, 3.2));
    this.scene.add(new THREE.HemisphereLight(0xbac7ca, 0x56605b, 3.2));
    const sun = new THREE.DirectionalLight(0xe4e9e7, 4.5);
    sun.position.set(-20, 34, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -36;
    sun.shadow.camera.right = 36;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    this.scene.add(sun);
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
