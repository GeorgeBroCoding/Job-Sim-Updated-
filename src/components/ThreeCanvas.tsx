import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Job } from '../game/state';
import { buildScene, disposeScene } from '../game/sceneBuilder';
import type { SceneConditions } from '../game/sceneConditions';

interface Props {
  job: Job;
  isPaused?: boolean;
  onNearbyChange?: (label: string | null) => void;
  activeCompanionId?: string | null;
  conditions?: SceneConditions;
}

const SPEED = 5;
const PITCH_LIMIT = 1.2;
const INDOOR_BOUND = 7.5;
const OUTDOOR_BOUND = 28;

const JOY_RADIUS = 35;

function buildCompanionMesh(companionId: string): THREE.Group {
  const group = new THREE.Group();

  switch (companionId) {
    case "dog": {
      const bodyGeo = new THREE.BoxGeometry(0.5, 0.35, 0.25);
      const mat = new THREE.MeshLambertMaterial({ color: 0xc8a050 });
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.3, 0.25, 0);
      group.add(head);
      break;
    }
    case "cat": {
      const bodyGeo = new THREE.BoxGeometry(0.4, 0.28, 0.2);
      const mat = new THREE.MeshLambertMaterial({ color: 0x888888 });
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.25, 0.2, 0);
      group.add(head);
      break;
    }
    case "parrot": {
      const bodyGeo = new THREE.ConeGeometry(0.15, 0.4, 8);
      const mat = new THREE.MeshLambertMaterial({ color: 0x40a040 });
      const body = new THREE.Mesh(bodyGeo, mat);
      body.rotation.x = Math.PI;
      body.position.y = 0.2;
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0, 0.55, 0);
      group.add(head);
      break;
    }
    case "ferret": {
      const bodyGeo = new THREE.BoxGeometry(0.7, 0.2, 0.2);
      const mat = new THREE.MeshLambertMaterial({ color: 0xd0b070 });
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.15, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.42, 0.1, 0);
      group.add(head);
      break;
    }
    case "hamster": {
      const mat = new THREE.MeshLambertMaterial({ color: 0xe0c080 });
      const bodyGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.2, 0.2, 0);
      group.add(head);
      break;
    }
    case "owl": {
      const bodyGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.35, 8);
      const mat = new THREE.MeshLambertMaterial({ color: 0x3a2010 });
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.175;
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0, 0.55, 0);
      group.add(head);
      break;
    }
    case "dragon_hatchling": {
      const mat = new THREE.MeshLambertMaterial({ color: 0x6a1a9a });
      const bodyGeo = new THREE.BoxGeometry(0.4, 0.3, 0.3);
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.3, 0.2, 0);
      group.add(head);
      const wingGeo = new THREE.BoxGeometry(0.25, 0.02, 0.35);
      const leftWing = new THREE.Mesh(wingGeo, mat);
      leftWing.position.set(0, 0.15, 0.3);
      leftWing.rotation.z = 0.4;
      group.add(leftWing);
      const rightWing = new THREE.Mesh(wingGeo, mat);
      rightWing.position.set(0, 0.15, -0.3);
      rightWing.rotation.z = -0.4;
      group.add(rightWing);
      break;
    }
    case "imp": {
      const mat = new THREE.MeshLambertMaterial({ color: 0x8a2020 });
      const bodyGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.3, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.15;
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0, 0.52, 0);
      group.add(head);
      const hornGeo = new THREE.ConeGeometry(0.04, 0.15, 6);
      const leftHorn = new THREE.Mesh(hornGeo, mat);
      leftHorn.position.set(-0.1, 0.78, 0);
      group.add(leftHorn);
      const rightHorn = new THREE.Mesh(hornGeo, mat);
      rightHorn.position.set(0.1, 0.78, 0);
      group.add(rightHorn);
      break;
    }
    case "pixie": {
      const mat = new THREE.MeshLambertMaterial({ color: 0xe060c0 });
      const bodyGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const wingMat = new THREE.MeshLambertMaterial({ color: 0xf0a0e0, transparent: true, opacity: 0.7 });
      const wingGeo = new THREE.BoxGeometry(0.3, 0.02, 0.2);
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.position.set(0, 0, 0.25);
      leftWing.rotation.y = 0.4;
      group.add(leftWing);
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.position.set(0, 0, -0.25);
      rightWing.rotation.y = -0.4;
      group.add(rightWing);
      break;
    }
    case "spectral_wolf": {
      const mat = new THREE.MeshLambertMaterial({ color: 0x2040c0, emissive: new THREE.Color(0x2040c0) });
      const bodyGeo = new THREE.BoxGeometry(0.5, 0.3, 0.2);
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      const headGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0.32, 0.2, 0);
      group.add(head);
      break;
    }
    case "slime": {
      const mat = new THREE.MeshLambertMaterial({ color: 0x40c040 });
      const bodyGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      body.scale.set(1, 0.6, 1);
      group.add(body);
      break;
    }
    default: {
      const mat = new THREE.MeshLambertMaterial({ color: 0xc07030 });
      const bodyGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const body = new THREE.Mesh(bodyGeo, mat);
      group.add(body);
      break;
    }
  }

  return group;
}

export default function ThreeCanvas({ job, isPaused = false, onNearbyChange, activeCompanionId, conditions }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animIdRef = useRef<number>(0);

  const yawRef = useRef(0);
  const pitchRef = useRef(0);

  const keysRef = useRef({ w: false, a: false, s: false, d: false });

  const moveVecRef = useRef(new THREE.Vector3());

  const lockedRef = useRef(false);

  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });

  const joyTouchIdRef = useRef<number | null>(null);
  const joyStartRef = useRef({ x: 0, y: 0 });
  const joyCurRef = useRef({ x: 0, y: 0 });
  const lookTouchIdRef = useRef<number | null>(null);
  const lookLastRef = useRef({ x: 0, y: 0 });

  const interactablesRef = useRef<THREE.Object3D[]>([]);

  const frameCountRef = useRef(0);
  const lastNearbyLabelRef = useRef<string | null>(null);
  const nearestInteractableRef = useRef<THREE.Object3D | null>(null);

  const onNearbyChangeRef = useRef(onNearbyChange);
  useEffect(() => {
    onNearbyChangeRef.current = onNearbyChange;
  }, [onNearbyChange]);

  const isPausedRef = useRef(isPaused);
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Companion ref
  const companionRef = useRef<THREE.Group | null>(null);

  // Weather particles ref
  const weatherParticlesRef = useRef<THREE.Mesh[]>([]);
  const weatherTypeRef = useRef<string>("clear");

  // Active companion ref for the render loop
  const activeCompanionIdRef = useRef(activeCompanionId);
  useEffect(() => {
    activeCompanionIdRef.current = activeCompanionId;
  }, [activeCompanionId]);

  // ── Main Three.js setup effect ───────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if ('ontouchstart' in window) {
      setIsTouchDevice(true);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(0, 1.6, 4);
    cameraRef.current = camera;

    const { scene, interactables, weatherParticles, weatherType } = buildScene(job, conditions);
    sceneRef.current = scene;
    interactablesRef.current = interactables;
    weatherParticlesRef.current = weatherParticles;
    weatherTypeRef.current = weatherType;

    // Add companion if active
    if (activeCompanionIdRef.current) {
      const companion = buildCompanionMesh(activeCompanionIdRef.current);
      companion.position.set(
        camera.position.x + 1.5,
        camera.position.y - 1,
        camera.position.z - 1.5
      );
      scene.add(companion);
      companionRef.current = companion;
    }

    yawRef.current = 0;
    pitchRef.current = 0;

    let lastTime = performance.now();

    function loop() {
      animIdRef.current = requestAnimationFrame(loop);

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const cam = cameraRef.current!;
      const paused = isPausedRef.current;

      if (!paused) {
        const { w, a, s, d } = keysRef.current;
        const mv = moveVecRef.current.set(0, 0, 0);

        if (w) mv.z -= 1;
        if (s) mv.z += 1;
        if (a) mv.x -= 1;
        if (d) mv.x += 1;

        const jx = joyCurRef.current.x;
        const jy = joyCurRef.current.y;
        if (jx !== 0 || jy !== 0) {
          mv.x += jx;
          mv.z += jy;
        }

        if (mv.lengthSq() > 0) {
          mv.normalize().multiplyScalar(SPEED * dt);
          const sinY = Math.sin(yawRef.current);
          const cosY = Math.cos(yawRef.current);
          const worldX = mv.x * cosY + mv.z * sinY;
          const worldZ = mv.x * -sinY + mv.z * cosY;
          cam.position.x += worldX;
          cam.position.z += worldZ;

          const isOutdoor = job.setPieces.includes('outdoor');
          const bound = isOutdoor ? OUTDOOR_BOUND : INDOOR_BOUND;
          cam.position.x = Math.max(-bound, Math.min(bound, cam.position.x));
          cam.position.z = Math.max(-bound, Math.min(bound, cam.position.z));
        }
      }

      cam.position.y = 1.6;
      cam.rotation.order = 'YXZ';
      cam.rotation.y = yawRef.current;
      cam.rotation.x = pitchRef.current;

      // ── Companion following ──────────────────────────────────────────────────
      const companion = companionRef.current;
      if (companion) {
        // Compute world-space target: camera position + local offset (1.5, -0.5, -1.5)
        const dir = new THREE.Vector3();
        cam.getWorldDirection(dir);
        const right = new THREE.Vector3();
        right.crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

        const targetPos = cam.position.clone()
          .addScaledVector(right, 1.5)
          .addScaledVector(new THREE.Vector3(0, 1, 0), -0.5)
          .addScaledVector(dir, -1.5);

        const lerpFactor = Math.min(1, 0.05 * dt * 60);
        companion.position.lerp(targetPos, lerpFactor);
        companion.position.y = Math.max(0, companion.position.y);
      }

      // ── Weather particle animation ───────────────────────────────────────────
      const particles = weatherParticlesRef.current;
      const wType = weatherTypeRef.current;
      if (particles.length > 0) {
        const fallSpeed = (wType === "rain" || wType === "storm") ? dt * 8 : dt * 2;
        for (const p of particles) {
          p.position.y -= fallSpeed;
          if (p.position.y < -1) {
            p.position.y = 10;
            p.position.x = (Math.random() - 0.5) * 40;
            p.position.z = (Math.random() - 0.5) * 40;
          }
        }
      }

      // ── Proximity detection (every 5 frames) ────────────────────────────────
      frameCountRef.current += 1;
      if (frameCountRef.current % 5 === 0) {
        const iacts = interactablesRef.current;
        let nearestDist = Infinity;
        let nearestObj: THREE.Object3D | null = null;
        const camPos = cam.position;
        const worldPos = new THREE.Vector3();

        for (const obj of iacts) {
          obj.getWorldPosition(worldPos);
          const dist = camPos.distanceTo(worldPos);
          const radius: number = (obj.userData.interactRadius as number) ?? 2.5;
          if (dist < radius && dist < nearestDist) {
            nearestDist = dist;
            nearestObj = obj;
          }
        }

        const newLabel: string | null = nearestObj
          ? (nearestObj.userData.label as string) ?? null
          : null;

        if (newLabel !== lastNearbyLabelRef.current) {
          lastNearbyLabelRef.current = newLabel;
          nearestInteractableRef.current = nearestObj;
          onNearbyChangeRef.current?.(newLabel);
        }
      }

      renderer.render(scene, cam);
    }

    loop();

    function onPointerLockChange() {
      lockedRef.current = document.pointerLockElement === renderer.domElement;
    }

    function onMouseMove(e: MouseEvent) {
      if (!lockedRef.current || isPausedRef.current) return;
      const sens = 0.002;
      yawRef.current -= e.movementX * sens;
      pitchRef.current -= e.movementY * sens;
      pitchRef.current = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitchRef.current));
    }

    function onCanvasClick() {
      renderer.domElement.requestPointerLock();
    }

    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onCanvasClick);

    function onKeyDown(e: KeyboardEvent) {
      if (isPausedRef.current) return;
      switch (e.code) {
        case 'KeyW': keysRef.current.w = true; break;
        case 'KeyA': keysRef.current.a = true; break;
        case 'KeyS': keysRef.current.s = true; break;
        case 'KeyD': keysRef.current.d = true; break;
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      switch (e.code) {
        case 'KeyW': keysRef.current.w = false; break;
        case 'KeyA': keysRef.current.a = false; break;
        case 'KeyS': keysRef.current.s = false; break;
        case 'KeyD': keysRef.current.d = false; break;
      }
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    function onResize() {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', onResize);

    function getJoyCenter() {
      return { cx: 20 + 40, cy: window.innerHeight - 100 - 40 };
    }

    function onTouchStart(e: TouchEvent) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const joyCenter = getJoyCenter();
        const dx = t.clientX - joyCenter.cx;
        const dy = t.clientY - joyCenter.cy;
        const distToJoy = Math.sqrt(dx * dx + dy * dy);

        if (distToJoy < 60 && joyTouchIdRef.current === null) {
          joyTouchIdRef.current = t.identifier;
          joyStartRef.current = { x: t.clientX, y: t.clientY };
          joyCurRef.current = { x: 0, y: 0 };
        } else if (t.clientX > window.innerWidth / 2 && lookTouchIdRef.current === null) {
          lookTouchIdRef.current = t.identifier;
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }
      }
    }

    function onTouchMove(e: TouchEvent) {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];

        if (t.identifier === joyTouchIdRef.current) {
          const dx = t.clientX - joyStartRef.current.x;
          const dy = t.clientY - joyStartRef.current.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          const clampedLen = Math.min(len, JOY_RADIUS);
          const nx = len > 0 ? (dx / len) * clampedLen : 0;
          const ny = len > 0 ? (dy / len) * clampedLen : 0;
          setJoyKnob({ x: nx, y: ny });
          joyCurRef.current = {
            x: nx / JOY_RADIUS,
            y: ny / JOY_RADIUS,
          };
        } else if (t.identifier === lookTouchIdRef.current && !isPausedRef.current) {
          const sens = 0.004;
          const ddx = t.clientX - lookLastRef.current.x;
          const ddy = t.clientY - lookLastRef.current.y;
          yawRef.current -= ddx * sens;
          pitchRef.current -= ddy * sens;
          pitchRef.current = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitchRef.current));
          lookLastRef.current = { x: t.clientX, y: t.clientY };
        }
      }
    }

    function onTouchEnd(e: TouchEvent) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joyTouchIdRef.current) {
          joyTouchIdRef.current = null;
          joyCurRef.current = { x: 0, y: 0 };
          setJoyKnob({ x: 0, y: 0 });
        } else if (t.identifier === lookTouchIdRef.current) {
          lookTouchIdRef.current = null;
        }
      }
    }

    const canvas = renderer.domElement;
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('touchcancel', onTouchEnd);

    return () => {
      cancelAnimationFrame(animIdRef.current);

      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);

      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);

      companionRef.current = null;
      weatherParticlesRef.current = [];

      if (sceneRef.current) {
        disposeScene(sceneRef.current);
        sceneRef.current = null;
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      cameraRef.current = null;
    };
  }, [job.id]); // Rebuild when job changes

  // ── Companion update when activeCompanionId changes ──────────────────────────
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!scene) return;

    // Remove old companion
    if (companionRef.current) {
      scene.remove(companionRef.current);
      companionRef.current = null;
    }

    // Add new companion
    if (activeCompanionId) {
      const companion = buildCompanionMesh(activeCompanionId);
      if (camera) {
        companion.position.set(
          camera.position.x + 1.5,
          camera.position.y - 1,
          camera.position.z - 1.5
        );
      } else {
        companion.position.set(1.5, 0.6, 2.5);
      }
      scene.add(companion);
      companionRef.current = companion;
    }
  }, [activeCompanionId]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, zIndex: 0 }}
    >
      {isTouchDevice && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            left: 20,
            width: 80,
            height: 80,
            borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.3)',
            background: 'rgba(0,0,0,0.3)',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.6)',
              top: '50%',
              left: '50%',
              transform: `translate(calc(-50% + ${joyKnob.x}px), calc(-50% + ${joyKnob.y}px))`,
              pointerEvents: 'none',
            }}
          />
        </div>
      )}
    </div>
  );
}
