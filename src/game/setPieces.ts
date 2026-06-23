import * as THREE from 'three';
import type { SetPieceKind } from './state';

export function buildSetPiece(kind: SetPieceKind, index: number): THREE.Group {
  const group = new THREE.Group();

  switch (kind) {
    case 'counter': {
      const geo = new THREE.BoxGeometry(3, 0.9, 0.6);
      const mat = new THREE.MeshLambertMaterial({ color: 0x4a2e1a });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.45;
      group.add(mesh);
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Service Counter';
      break;
    }

    case 'table': {
      // Tabletop
      const topGeo = new THREE.BoxGeometry(1.5, 0.05, 1);
      const mat = new THREE.MeshLambertMaterial({ color: 0xc8a96e });
      const top = new THREE.Mesh(topGeo, mat);
      top.position.y = 0.75;
      group.add(top);
      // Four legs
      const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6);
      const legPositions: [number, number][] = [
        [0.65, 0.4], [-0.65, 0.4], [0.65, -0.4], [-0.65, -0.4],
      ];
      for (const [lx, lz] of legPositions) {
        const leg = new THREE.Mesh(legGeo, mat);
        leg.position.set(lx, 0.375, lz);
        group.add(leg);
      }
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Work Table';
      break;
    }

    case 'npc': {
      const colors = [0x5580aa, 0xc47a3a, 0x888888];
      const color = colors[index % 3];
      const mat = new THREE.MeshLambertMaterial({ color });
      // Torso
      const torsoGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 8);
      const torso = new THREE.Mesh(torsoGeo, mat);
      torso.position.y = 0.6;
      group.add(torso);
      // Head
      const headGeo = new THREE.SphereGeometry(0.25, 8, 6);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.y = 1.45;
      group.add(head);
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Character';
      break;
    }

    case 'door': {
      const geo = new THREE.BoxGeometry(0.8, 2, 0.1);
      const mat = new THREE.MeshLambertMaterial({ color: 0x5c3d1e });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 1;
      group.add(mesh);
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Door';
      break;
    }

    case 'window': {
      const geo = new THREE.PlaneGeometry(1.5, 1.2);
      const mat = new THREE.MeshLambertMaterial({
        color: 0xa8d8f0,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 1.5;
      group.add(mesh);
      // No userData (ambient)
      break;
    }

    case 'terrain': {
      const geo = new THREE.PlaneGeometry(6, 6);
      // Vary color slightly by index
      const terrainColors = [0x2e5a1c, 0x3a5022, 0x4a3a1e];
      const mat = new THREE.MeshLambertMaterial({ color: terrainColors[index % 3] });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      group.add(mesh);
      // No userData (ambient)
      break;
    }

    case 'crate': {
      const geo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      // Slightly vary the wood tone
      const crateColors = [0x7a5c2e, 0x6e5228, 0x866432];
      const mat = new THREE.MeshLambertMaterial({ color: crateColors[index % 3] });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.4;
      group.add(mesh);
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Crate';
      break;
    }

    case 'rock': {
      const geo = new THREE.DodecahedronGeometry(0.6, 0);
      const mat = new THREE.MeshLambertMaterial({ color: 0x888080 });
      const mesh = new THREE.Mesh(geo, mat);
      // Non-uniform scale for visual variety
      const scaleVariants: [number, number, number][] = [
        [1.0, 0.8, 1.1],
        [1.2, 0.7, 0.9],
        [0.9, 1.0, 1.2],
      ];
      const sv = scaleVariants[index % 3];
      mesh.scale.set(sv[0], sv[1], sv[2]);
      mesh.position.y = 0.4;
      group.add(mesh);
      // No userData (ambient)
      break;
    }

    case 'light': {
      const geo = new THREE.SphereGeometry(0.15, 6, 4);
      const mat = new THREE.MeshLambertMaterial({
        color: 0xffffaa,
        emissive: 0xffffaa,
        emissiveIntensity: 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 2.5;
      group.add(mesh);
      // Point light child
      const pointLight = new THREE.PointLight(0xffffaa, 1, 8);
      pointLight.position.y = 2.5;
      group.add(pointLight);
      // No userData (ambient lighting)
      break;
    }

    case 'creature': {
      const mat = new THREE.MeshLambertMaterial({ color: 0x4a1a6e });
      // Body
      const bodyGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.6;
      group.add(body);
      // Head
      const headGeo = new THREE.SphereGeometry(0.35, 8, 6);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.y = 1.55;
      group.add(head);
      // Two horns
      const hornGeo = new THREE.ConeGeometry(0.1, 0.4, 6);
      const horn1 = new THREE.Mesh(hornGeo, mat);
      horn1.position.set(0.18, 1.95, 0);
      horn1.rotation.z = -0.2;
      group.add(horn1);
      const horn2 = new THREE.Mesh(hornGeo, mat);
      horn2.position.set(-0.18, 1.95, 0);
      horn2.rotation.z = 0.2;
      group.add(horn2);
      group.userData.interactRadius = 2.5;
      group.userData.label = 'Creature';
      break;
    }

    default:
      break;
  }

  return group;
}
