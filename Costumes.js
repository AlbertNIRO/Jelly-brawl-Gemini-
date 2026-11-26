// costumes.js – 3D-Kostüme und Hüte für die Ragdolls
import * as THREE from 'three';

const hatMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.8, roughness: 0.2 });
const redMat = new THREE.MeshStandardMaterial({ color: 0xff3b6b, roughness: 0.3 });
const blueMat = new THREE.MeshStandardMaterial({ color: 0x3d6bff, roughness: 0.3 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x8892b0, metalness: 0.9, roughness: 0.1 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });

export function applyCostume(ragdoll, costumeId) {
  const head = ragdoll.parts.head.mesh;
  const chest = ragdoll.parts.chest.mesh;
  
  const old = head.getObjectByName('costume_mesh');
  if (old) old.removeFromParent();
  const oldChest = chest.getObjectByName('costume_mesh');
  if (oldChest) oldChest.removeFromParent();

  if (!costumeId || costumeId === 'none') return;

  switch (costumeId) {
    case 'tophat': {
      const g = new THREE.Group();
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16), hatMat);
      brim.position.y = 0.25;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16), hatMat);
      cyl.position.y = 0.45;
      g.add(brim, cyl);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'viking': {
      const g = new THREE.Group();
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), metalMat);
      helm.position.y = 0.1;
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), whiteMat);
      hornL.rotation.z = -0.5; hornL.position.set(0.25, 0.3, 0);
      const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), whiteMat);
      hornR.rotation.z = 0.5; hornR.position.set(-0.25, 0.3, 0);
      g.add(helm, hornL, hornR);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'ninja': {
      const g = new THREE.Group();
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.58), redMat);
      band.position.y = 0.15;
      g.add(band);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'shark': {
      const g = new THREE.Group();
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0x5a6b8c }));
      fin.rotation.x = 0.3;
      fin.position.set(0, 0.4, -0.1);
      g.add(fin);
      g.name = 'costume_mesh';
      chest.add(g);
      break;
    }
    case 'knight': {
      const g = new THREE.Group();
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), redMat);
      plume.position.y = 0.45;
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), metalMat);
      helm.position.y = 0.1;
      g.add(helm, plume);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'builder': {
      const g = new THREE.Group();
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.15, 12), goldMat);
      hat.position.y = 0.3;
      g.add(hat);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'hero': {
      const g = new THREE.Group();
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.8), redMat);
      cape.position.set(0, -0.2, -0.2);
      cape.rotation.x = -0.2;
      g.add(cape);
      g.name = 'costume_mesh';
      chest.add(g);
      break;
    }
    case 'boxer': {
      const g = new THREE.Group();
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.2), goldMat);
      belt.position.y = -0.1;
      g.add(belt);
      g.name = 'costume_mesh';
      chest.add(g);
      break;
    }
    case 'pirate': {
      const g = new THREE.Group();
      const hat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), hatMat);
      hat.position.y = 0.3;
      g.add(hat);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'astronaut': {
      const g = new THREE.Group();
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshPhysicalMaterial({ color: 0x34c8ff, transparent: true, opacity: 0.6, roughness: 0.1 }));
      glass.position.y = 0.1;
      g.add(glass);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'police': {
      const g = new THREE.Group();
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 12), blueMat);
      hat.position.y = 0.3;
      g.add(hat);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
    case 'chef': {
      const g = new THREE.Group();
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.35, 12), whiteMat);
      hat.position.y = 0.35;
      g.add(hat);
      g.name = 'costume_mesh';
      head.add(g);
      break;
    }
  }
}