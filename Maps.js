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

    // Jede Map erhält mindestens einen festen Arena-Boden
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(12, 1, 12), floorMat);
    mesh.position.y = -0.5;
    mesh.receiveShadow = true;
    this.currentMapGroup.add(mesh);
    this.physics.box({ size: [12, 1, 12], pos: [0, -0.5, 0] });

    if (mapId === 'grind') {
      const dangerMat = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff0000, emissiveIntensity: 0.5 });
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 12, 16), dangerMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(-6, -0.5, 0);
      this.currentMapGroup.add(roller);
      this.hazards.push((dt) => { roller.rotation.x += dt * 3; });
    }
  }

  update(dt) {
    for (const h of this.hazards) h(dt);
  }
}
