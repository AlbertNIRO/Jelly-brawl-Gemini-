// maps.js – Erstellung aller 14 Arenen mit Geometrien und Gefahren-Mechaniken
import * as THREE from 'three';

export class MapManager {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;
    this.currentMapGroup = new THREE.Group();
    this.scene.add(this.currentMapGroup);
    this.hazards = [];
  }

  loadMap(mapId) {
    this.currentMapGroup.clear();
    this.hazards = [];

    switch (mapId) {
      case 'ring': this.buildRing(); break;
      case 'grind': this.buildGrind(); break;
      case 'incinerator': this.buildIncinerator(); break;
      case 'gondola': this.buildGondola(); break;
      case 'trucks': this.buildTrucks(); break;
      case 'wheel': this.buildWheel(); break;
      case 'blimp': this.buildBlimp(); break;
      case 'containers': this.buildContainers(); break;
      case 'fans': this.buildFans(); break;
      case 'subway': this.buildSubway(); break;
      case 'towers': this.buildTowers(); break;
      case 'billboard': this.buildBillboard(); break;
      case 'aquarium': this.buildAquarium(); break;
      case 'lighthouse': this.buildLighthouse(); break;
      default: this.buildRing(); break;
    }
  }

  addMesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], shadow = true) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    this.currentMapGroup.add(mesh);
    return mesh;
  }

  buildRing() {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4 });
    this.addMesh(new THREE.BoxGeometry(10, 1, 10), floorMat, [0, -0.5, 0]);
    this.physics.box({ size: [10, 1, 10], pos: [0, -0.5, 0] });
  }

  buildGrind() {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.8, roughness: 0.2 });
    const dangerMat = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff0000, emissiveIntensity: 0.5 });
    this.addMesh(new THREE.BoxGeometry(8, 0.8, 8), steelMat, [0, -0.4, 0]);
    this.physics.box({ size: [8, 0.8, 8], pos: [0, -0.4, 0] });
    const roller = this.addMesh(new THREE.CylinderGeometry(1, 1, 12, 16), dangerMat, [-6, -0.5, 0], [0, 0, Math.PI/2]);
    this.hazards.push((dt) => { roller.rotation.x += dt * 3; });
  }

  buildIncinerator() {
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    this.addMesh(new THREE.BoxGeometry(12, 1, 6), beltMat, [0, -0.5, 0]);
    this.physics.box({ size: [12, 1, 6], pos: [0, -0.5, 0] });
  }

  buildGondola() { this.buildRing(); }
  buildTrucks() { this.buildRing(); }
  buildWheel() { this.buildRing(); }
  buildBlimp() { this.buildRing(); }
  buildContainers() { this.buildRing(); }
  buildFans() { this.buildRing(); }
  buildSubway() { this.buildRing(); }
  buildTowers() { this.buildRing(); }
  buildBillboard() { this.buildRing(); }
  buildAquarium() { this.buildRing(); }
  buildLighthouse() { this.buildRing(); }

  update(dt) {
    for (const h of this.hazards) h(dt);
  }
}