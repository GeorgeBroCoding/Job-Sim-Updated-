import * as THREE from 'three';
import type { Job } from './state';
import { buildSetPiece } from './setPieces';
import type { SceneConditions, WeatherType } from './sceneConditions';

export interface BuildSceneResult {
  scene: THREE.Scene;
  interactables: THREE.Object3D[];
  weatherParticles: THREE.Mesh[];
  weatherType: WeatherType;
}

export function buildScene(job: Job, conditions?: SceneConditions): BuildSceneResult {
  const scene = new THREE.Scene();

  const pieces = job.setPieces;
  const isOutdoor = pieces.includes('outdoor');
  const hasLightPiece = pieces.includes('light');

  const timeOfDay = conditions?.timeOfDay ?? "day";
  const weather = conditions?.weather ?? "clear";

  // ── Environment setup ────────────────────────────────────────────────────────
  if (!isOutdoor) {
    // Indoor
    let bgColor = 0x10131a;
    let ambientIntensity = hasLightPiece ? 0.25 : 0.4;
    let dirLightColor = 0xffffff;
    let dirLightIntensity = 0.6;
    let dirPos: [number, number, number] = [5, 8, 3];

    if (timeOfDay === "dawn") {
      bgColor = 0x1a0f0a;
      ambientIntensity = 0.3;
      dirLightColor = 0xff9060;
      dirPos = [-5, 3, 5];
    } else if (timeOfDay === "dusk") {
      bgColor = 0x200f08;
      ambientIntensity = 0.3;
      dirLightColor = 0xff7040;
      dirPos = [5, 3, -5];
    } else if (timeOfDay === "night") {
      bgColor = 0x050810;
      ambientIntensity = 0.15;
      dirLightColor = 0x6080c0;
      dirLightIntensity = 0.3;
    }

    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 8, 25);

    const ambient = new THREE.AmbientLight(0xffffff, ambientIntensity);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(dirLightColor, dirLightIntensity);
    dirLight.position.set(...dirPos);
    scene.add(dirLight);

    // Four walls (16×16 room, walls 16×3×0.3)
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x2a2a3a });
    const wallGeo = new THREE.BoxGeometry(16, 3, 0.3);

    const north = new THREE.Mesh(wallGeo, wallMat);
    north.position.set(0, 1.5, -8);
    scene.add(north);

    const south = new THREE.Mesh(wallGeo, wallMat);
    south.position.set(0, 1.5, 8);
    scene.add(south);

    const east = new THREE.Mesh(wallGeo, wallMat);
    east.rotation.y = Math.PI / 2;
    east.position.set(8, 1.5, 0);
    scene.add(east);

    const west = new THREE.Mesh(wallGeo, wallMat);
    west.rotation.y = Math.PI / 2;
    west.position.set(-8, 1.5, 0);
    scene.add(west);

    const floorGeo = new THREE.PlaneGeometry(16, 16);
    const floorMat = new THREE.MeshLambertMaterial({ color: 0x1a1a2e });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);
  } else {
    // Outdoor
    let bgColor = 0x1a2a38;
    let ambientIntensity = hasLightPiece ? 0.55 : 0.7;
    let dirLightColor = 0xfff8e0;
    let dirLightIntensity = 1.0;
    let dirPos: [number, number, number] = [10, 15, 5];

    if (timeOfDay === "dawn") {
      bgColor = 0x1a0f0a;
      ambientIntensity = 0.3;
      dirLightColor = 0xff9060;
      dirPos = [-5, 3, 5];
    } else if (timeOfDay === "dusk") {
      bgColor = 0x200f08;
      ambientIntensity = 0.3;
      dirLightColor = 0xff7040;
      dirPos = [5, 3, -5];
    } else if (timeOfDay === "night") {
      bgColor = 0x050810;
      ambientIntensity = 0.15;
      dirLightColor = 0x6080c0;
      dirLightIntensity = 0.3;
    }

    scene.background = new THREE.Color(bgColor);

    if (weather === "fog" || weather === "storm") {
      scene.fog = new THREE.FogExp2(bgColor, 0.06);
    } else {
      scene.fog = new THREE.Fog(bgColor, 15, 60);
    }

    const ambient = new THREE.AmbientLight(0xffffff, ambientIntensity);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(dirLightColor, dirLightIntensity);
    dirLight.position.set(...dirPos);
    scene.add(dirLight);

    const groundGeo = new THREE.PlaneGeometry(60, 60);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x1e3a1e });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    scene.add(ground);
  }

  // ── Place set pieces in a ring ───────────────────────────────────────────────
  const radius = isOutdoor ? 7 : 5;
  const nonFlagPieces = pieces.filter(
    (p) => p !== 'indoor' && p !== 'outdoor'
  );

  const interactables: THREE.Object3D[] = [];
  const instanceCounts: Record<string, number> = {};

  nonFlagPieces.forEach((kind, i) => {
    const pieceIndex = instanceCounts[kind] ?? 0;
    instanceCounts[kind] = pieceIndex + 1;

    const group = buildSetPiece(kind, pieceIndex);

    const angle = (i / nonFlagPieces.length) * Math.PI * 2;
    const x = radius * Math.sin(angle);
    const z = -radius * Math.cos(angle);
    group.position.set(x, 0, z);

    group.rotation.y = angle;

    scene.add(group);

    if (group.userData.label) {
      interactables.push(group);
    }
  });

  // ── Weather particles ────────────────────────────────────────────────────────
  const weatherParticles: THREE.Mesh[] = [];

  if (isOutdoor && (weather === "rain" || weather === "storm")) {
    const rainGeo = new THREE.BoxGeometry(0.02, 0.3, 0.02);
    const rainMat = new THREE.MeshLambertMaterial({ color: 0x9090b0 });
    for (let i = 0; i < 200; i++) {
      const drop = new THREE.Mesh(rainGeo, rainMat);
      drop.position.set(
        (Math.random() - 0.5) * 40,
        Math.random() * 12,
        (Math.random() - 0.5) * 40,
      );
      scene.add(drop);
      weatherParticles.push(drop);
    }
  } else if (isOutdoor && weather === "snow") {
    const snowGeo = new THREE.SphereGeometry(0.06, 4, 4);
    const snowMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    for (let i = 0; i < 150; i++) {
      const flake = new THREE.Mesh(snowGeo, snowMat);
      flake.position.set(
        (Math.random() - 0.5) * 40,
        Math.random() * 12,
        (Math.random() - 0.5) * 40,
      );
      scene.add(flake);
      weatherParticles.push(flake);
    }
  }

  return { scene, interactables, weatherParticles, weatherType: weather };
}

export function disposeScene(scene: THREE.Scene): void {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}
