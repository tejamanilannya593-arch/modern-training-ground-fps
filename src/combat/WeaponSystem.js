import * as THREE from 'three';
import { WEAPONS, WEAPON_ORDER } from '../config/weaponConfig.js';
import { RecoilModel } from './RecoilModel.js';
import { resolveDamage } from './HitResolver.js';
import { calculateShotSpread, isMovementInputActive } from './AccuracyModel.js';

export class WeaponSystem {
  constructor({ camera, scene, input, events, effects, audio }) {
    this.camera = camera;
    this.scene = scene;
    this.input = input;
    this.events = events;
    this.effects = effects;
    this.audio = audio;
    this.owned = new Set(['pistol', 'knife']);
    this.currentId = 'pistol';
    this.states = new Map();
    this.lastShotAt = -Infinity;
    this.reloadingUntil = 0;
    this.triggerHeld = false;
    this.scoped = false;
    this.raycaster = new THREE.Raycaster();
    this.recoil = new RecoilModel({ rise: 0.09, max: 1.7, recovery: 2.8 });
    this.viewModel = this.#createViewModel();
    this.camera.add(this.viewModel);
    for (const weapon of Object.values(WEAPONS)) {
      this.states.set(weapon.id, { magazine: weapon.magazine, reserve: weapon.reserve });
    }
    window.addEventListener('keydown', (event) => this.#onKey(event));
    window.addEventListener('mousedown', (event) => {
      if (event.button === 2 && this.currentId === 'sniper') this.setScoped(true);
    });
    window.addEventListener('mouseup', (event) => {
      if (event.button === 2) this.setScoped(false);
    });
    window.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  get current() {
    return WEAPONS[this.currentId];
  }

  get ammo() {
    return this.states.get(this.currentId);
  }

  buy(id) {
    if (!(id in WEAPONS)) return false;
    this.owned.add(id);
    this.select(id);
    return true;
  }

  select(id) {
    if (!this.owned.has(id)) return false;
    this.currentId = id;
    this.reloadingUntil = 0;
    this.setScoped(false);
    this.#updateViewModel();
    this.events.emit('weapon-changed', this.snapshot());
    return true;
  }

  update(time, deltaSeconds, targets) {
    this.recoil.update(deltaSeconds);
    const firing = this.input.buttons.has(0);
    if (firing && (this.current.automatic || !this.triggerHeld)) this.fire(time, targets);
    this.triggerHeld = firing;
    const bob = Math.sin(time * 7) * 0.008;
    this.viewModel.position.y = -0.22 + bob - this.recoil.value * 0.035;
    this.viewModel.rotation.x = -this.recoil.value * 0.07;
  }

  fire(time, targets) {
    const weapon = this.current;
    if (time < this.reloadingUntil || time - this.lastShotAt < 1 / weapon.fireRate) return;
    const ammo = this.ammo;
    if (ammo.magazine <= 0) {
      this.reload(time);
      return;
    }
    if (Number.isFinite(ammo.magazine)) ammo.magazine -= 1;
    this.lastShotAt = time;
    const recoilValue = this.recoil.fire();
    this.audio.gunshot(weapon.id);
    const muzzle = new THREE.Vector3();
    this.viewModel.getWorldPosition(muzzle);
    this.effects.muzzle(muzzle);

    const spread = calculateShotSpread({
      baseSpread: weapon.spread,
      moving: isMovementInputActive(this.input.keys),
      recoil: recoilValue
    });
    const direction = new THREE.Vector3(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      -1
    ).normalize().applyQuaternion(this.camera.quaternion);
    const origin = this.camera.position.clone();
    this.raycaster.set(origin, direction);
    this.raycaster.far = weapon.range;
    const intersections = this.raycaster.intersectObjects(targets, true);
    const endpoint = intersections[0]?.point.clone() ?? origin.clone().addScaledVector(direction, weapon.range);
    this.effects.tracer(muzzle.clone(), endpoint, Boolean(intersections[0]?.object.userData.bot));
    if (intersections.length > 0) this.#resolveHit(intersections[0], weapon);
    this.events.emit('weapon-fired', this.snapshot());
  }

  reload(time = performance.now() / 1000) {
    const weapon = this.current;
    const ammo = this.ammo;
    if (!Number.isFinite(ammo.magazine) || ammo.reserve <= 0 || ammo.magazine === weapon.magazine) return;
    this.reloadingUntil = time + weapon.reload;
    window.setTimeout(() => {
      const needed = weapon.magazine - ammo.magazine;
      const loaded = Math.min(needed, ammo.reserve);
      ammo.magazine += loaded;
      ammo.reserve -= loaded;
      this.events.emit('weapon-changed', this.snapshot());
    }, weapon.reload * 1000);
  }

  setScoped(scoped) {
    this.scoped = scoped && this.currentId === 'sniper';
    this.camera.fov = this.scoped ? 28 : 72;
    this.camera.updateProjectionMatrix();
    this.viewModel.visible = !this.scoped;
    this.events.emit('scope', this.scoped);
  }

  snapshot() {
    return { weapon: this.current, ammo: { ...this.ammo }, owned: [...this.owned], scoped: this.scoped };
  }

  #resolveHit(intersection, weapon) {
    const { bot, zone } = intersection.object.userData;
    if (bot?.alive) {
      const damage = resolveDamage({ baseDamage: weapon.damage, zone, headMultiplier: weapon.id === 'sniper' ? 2 : 4 });
      bot.damage(damage, zone === 'head');
      this.effects.impact(intersection.point, zone === 'head' ? 0xffd36a : 0xff4b3e);
      this.effects.hitMarker(zone === 'head');
      this.audio.hit();
    } else {
      this.effects.impact(intersection.point);
    }
  }

  #onKey(event) {
    if (event.code === 'KeyR') this.reload();
    if (!event.code.startsWith('Digit')) return;
    const index = Number(event.code.slice(5)) - 1;
    const id = WEAPON_ORDER[index];
    if (id) this.select(id);
  }

  #createViewModel() {
    const group = new THREE.Group();
    group.position.set(0.28, -0.22, -0.58);
    group.rotation.set(-0.08, -0.06, 0);
    this.scene.add(this.camera);
    this.#updateViewModel(group);
    return group;
  }

  #updateViewModel(target = this.viewModel) {
    if (!target) return;
    target.clear();
    const id = this.currentId;
    const metal = new THREE.MeshStandardMaterial({ color: id === 'knife' ? 0xa8b0ad : 0x242b2b, roughness: 0.38, metalness: 0.82 });
    const length = id === 'sniper' ? 0.78 : id === 'rifle' ? 0.62 : id === 'smg' ? 0.48 : id === 'knife' ? 0.5 : 0.34;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, length), metal);
    body.position.z = -length / 2;
    target.add(body);
    if (id !== 'knife') {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.1), metal);
      grip.position.set(0, -0.15, -0.12);
      grip.rotation.x = -0.25;
      target.add(grip);
    }
  }
}
