import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  Maximize2,
  Minimize2,
  Navigation,
} from 'lucide-react';
import { buildCafeScene, CafeSceneRig } from '../scene3d/cafeBuilder';
import { GamePhase } from '../types/game';

type CameraPreset = 'auto' | 'overview' | 'kitchen' | 'dining';

interface Cafe3DViewportProps {
  phase: GamePhase;
  level1Matched: number;
  level2Placed: number;
  level3Solved: number;
  level3CurrentIndex: number;
  autoWalkSignal: number;
  onArrivalChange?: (arrived: boolean) => void;
  hideWalkPad?: boolean;
  expanded?: boolean;
  onToggleExpand?: () => void;
  heightClass?: string;
}

const CAMERA_PRESETS: Record<
  Exclude<CameraPreset, 'auto'>,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [10.6, 9.0, 11.4], target: [-0.4, 1.0, -0.4] },
  kitchen: { pos: [0.6, 5.4, 3.8], target: [-4.4, 1.0, -2.6] },
  dining: { pos: [8.6, 5.6, 8.2], target: [1.8, 1.0, 1.2] },
};

// Visit sequence across all 3 tables for Level 1 (2 ingredients per visit = 8 total)
const LEVEL_1_CUSTOMER_ORDER = [0, 2, 4, 1];

const CUSTOMER_SHORT_LABELS = [
  'Pelanggan 1 (Meja 01)',
  'Pelanggan 2 (Meja 01)',
  'Pelanggan 3 (Meja 02)',
  'Pelanggan 4 (Meja 02)',
  'Pelanggan 5 (Meja 03)',
  'Pelanggan 6 (Meja 03)',
];

function getChefActionLabel(
  phase: GamePhase,
  level1Matched: number,
  level2Placed: number,
  level3CurrentIndex: number,
  arrived: boolean,
): string {
  switch (phase) {
    case 'TAHAP_1': {
      const visitIdx = Math.min(Math.floor(level1Matched / 2), 3);
      const custIdx = LEVEL_1_CUSTOMER_ORDER[visitIdx];
      return arrived
        ? `Cef sedang mengambil pesanan ${CUSTOMER_SHORT_LABELS[custIdx]}`
        : `Gerakkan cef ke ${CUSTOMER_SHORT_LABELS[custIdx]} untuk buka soalan`;
    }
    case 'BABAK_1':
      return 'Cef sedang mengambil pesanan lengkap daripada pelanggan';
    case 'TAHAP_2': {
      if (level2Placed < 4) {
        return arrived
          ? 'Fasa 1/3: Cef mengambil bahan di rak'
          : 'Gerakkan cef ke Stesen 1 (Rak Ambil Bahan)';
      }
      if (level2Placed < 8) {
        return arrived
          ? 'Fasa 2/3: Cef memotong bahan di papan pemotong'
          : 'Gerakkan cef ke Stesen 2 (Papan Pemotong)';
      }
      return arrived
        ? 'Fasa 3/3: Cef memasak di dapur'
        : 'Gerakkan cef ke Stesen 3 (Dapur Memasak)';
    }
    case 'BABAK_2':
      return 'Cef sedang menyiapkan masakan panas di dapur';
    case 'TAHAP_3': {
      const idx = Math.min(level3CurrentIndex, 5);
      return arrived
        ? `Cef menunggu jawapan untuk ${CUSTOMER_SHORT_LABELS[idx]}`
        : `Gerakkan cef ke ${CUSTOMER_SHORT_LABELS[idx]} untuk memunculkan soalan`;
    }
    case 'BABAK_3':
      return 'Semua pesanan berjaya dihantar! Pelanggan menikmati hidangan';
    case 'UTAMA':
    default:
      return 'Seret untuk putar 360° · Guna WASD / Anak Panah / Klik Lantai untuk gerakkan cef';
  }
}

function getAutoCamera(
  phase: GamePhase,
  level1Matched: number,
  level2Placed: number,
): { pos: [number, number, number]; target: [number, number, number] } {
  if (phase === 'BABAK_1') {
    return { pos: [7.6, 4.6, 6.4], target: [2.4, 1.2, 1.6] };
  }
  if (phase === 'BABAK_2') {
    return { pos: [-0.8, 4.6, 1.2], target: [-5.4, 1.2, -4.4] };
  }
  if (phase === 'BABAK_3') {
    return { pos: [8.4, 5.4, 8.2], target: [1.8, 1.0, 1.2] };
  }
  if (phase === 'TAHAP_2') {
    if (level2Placed < 4) return { pos: [-0.2, 6.2, 5.8], target: [-4.8, 0.8, -0.5] };
    if (level2Placed < 8) return { pos: [1.4, 5.8, 2.2], target: [-3.4, 0.8, -3.5] };
    return { pos: [-0.6, 5.6, 2.4], target: [-5.2, 0.9, -3.6] };
  }
  if (phase === 'TAHAP_1' || phase === 'TAHAP_3') {
    return { pos: [9.5, 8.8, 10.6], target: [-0.3, 0.8, 0.4] };
  }
  return CAMERA_PRESETS.overview;
}

// Pre-allocated math helpers outside animation loop
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _rayMouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export function Cafe3DViewport({
  phase,
  level1Matched,
  level2Placed,
  level3Solved,
  level3CurrentIndex,
  autoWalkSignal,
  onArrivalChange,
  hideWalkPad = false,
  expanded = false,
  onToggleExpand,
  heightClass = 'h-full',
}: Cafe3DViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [preset, setPreset] = useState<CameraPreset>('auto');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [arrivedLocal, setArrivedLocal] = useState(false);

  const onArrivalRef = useRef(onArrivalChange);
  useEffect(() => {
    onArrivalRef.current = onArrivalChange;
  }, [onArrivalChange]);

  const keysRef = useRef<Record<string, boolean>>({});
  const dpadRef = useRef({ up: false, down: false, left: false, right: false });
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const lastReportedArrivedRef = useRef<boolean | null>(null);
  const rigRef = useRef<CafeSceneRig | null>(null);

  const stateRef = useRef({
    phase,
    level1Matched,
    level2Placed,
    level3Solved,
    level3CurrentIndex,
    preset,
    cameraTransitionActive: true,
  });

  // Reset camera smoothly when phase changes
  useEffect(() => {
    stateRef.current.phase = phase;
    stateRef.current.preset = 'auto';
    stateRef.current.cameraTransitionActive = true;
    setPreset('auto');
    walkTargetRef.current = null;
  }, [phase]);

  // Sync progress props
  useEffect(() => {
    stateRef.current.level1Matched = level1Matched;
    stateRef.current.level2Placed = level2Placed;
    stateRef.current.level3Solved = level3Solved;
    stateRef.current.level3CurrentIndex = level3CurrentIndex;
  }, [level1Matched, level2Placed, level3Solved, level3CurrentIndex]);

  // Compute current objective helper
  const getCurrentObjective = (
    rig: CafeSceneRig,
    ph: GamePhase,
    l1m: number,
    l2p: number,
    l3idx: number,
  ): { pos: THREE.Vector3; rotY: number; customerIdx: number } | null => {
    if (ph === 'TAHAP_1') {
      const visitIdx = Math.min(Math.floor(l1m / 2), 3);
      const custIdx = LEVEL_1_CUSTOMER_ORDER[visitIdx];
      const spot = rig.customerSpots[custIdx];
      return { pos: spot.chefStandPos, rotY: spot.chefFacingRotY, customerIdx: custIdx };
    }
    if (ph === 'TAHAP_2') {
      if (l2p < 4) {
        return {
          pos: rig.kitchenStations.pick.pos,
          rotY: rig.kitchenStations.pick.rotY,
          customerIdx: -1,
        };
      }
      if (l2p < 8) {
        return {
          pos: rig.kitchenStations.chop.pos,
          rotY: rig.kitchenStations.chop.rotY,
          customerIdx: -1,
        };
      }
      return {
        pos: rig.kitchenStations.cook.pos,
        rotY: rig.kitchenStations.cook.rotY,
        customerIdx: -1,
      };
    }
    if (ph === 'TAHAP_3') {
      const custIdx = Math.min(l3idx, 5);
      const spot = rig.customerSpots[custIdx];
      return { pos: spot.chefStandPos, rotY: spot.chefFacingRotY, customerIdx: custIdx };
    }
    return null;
  };

  // Trigger auto-walk when parent increments autoWalkSignal
  useEffect(() => {
    if (autoWalkSignal === 0 || !rigRef.current) return;
    const obj = getCurrentObjective(
      rigRef.current,
      stateRef.current.phase,
      stateRef.current.level1Matched,
      stateRef.current.level2Placed,
      stateRef.current.level3CurrentIndex,
    );
    if (obj) {
      walkTargetRef.current = obj.pos.clone();
    }
  }, [autoWalkSignal]);

  const handleSelectPreset = (next: CameraPreset) => {
    setPreset(next);
    stateRef.current.preset = next;
    stateRef.current.cameraTransitionActive = true;
  };

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(mountEl.clientWidth, 320);
    const height = Math.max(mountEl.clientHeight, 240);

    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    mountEl.innerHTML = '';
    mountEl.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdcf2f9);
    scene.fog = new THREE.Fog(0xdcf2f9, 30, 65);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const initialCam = CAMERA_PRESETS.overview;
    camera.position.set(...initialCam.pos);

    // Full 360-degree camera orbit + pan + zoom across all angles!
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI / 2.04;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minDistance = 4.2;
    controls.maxDistance = 26;
    controls.enablePan = true;
    controls.enableZoom = true;

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitionActive = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.28);
    keyLight.position.set(10, 15, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 38;
    const d = 12;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.55);
    rimLight.position.set(-10, 8, -10);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const rig: CafeSceneRig = buildCafeScene(scene, maxAnisotropy, isSoftwareGl);
    rigRef.current = rig;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Keyboard listeners (WASD + Arrows; ignore while typing in input fields)
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code,
        )
      ) {
        if (e.code.startsWith('Arrow')) {
          e.preventDefault();
        }
        keysRef.current[e.code] = true;
        walkTargetRef.current = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Click/Tap-to-Walk on Floor (only if not dragging to orbit camera)
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const distMoved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (distMoved > 6) return;

      const rect = canvas.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_rayMouse, camera);
      const hits = _raycaster.intersectObject(rig.floorHitMesh, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const clampedX = THREE.MathUtils.clamp(pt.x, -6.7, 6.7);
        const clampedZ = THREE.MathUtils.clamp(pt.z, -5.2, 7.2);
        walkTargetRef.current = new THREE.Vector3(clampedX, 0.05, clampedZ);
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const resizeObserver = new ResizeObserver(() => {
      if (!mountEl || disposed) return;
      const w = Math.max(mountEl.clientWidth, 1);
      const h = Math.max(mountEl.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mountEl);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateSceneAnimation(dt: number, elapsed: number) {
      const st = stateRef.current;

      // 1. Camera Preset Smooth Damping (yields immediately when user orbits)
      if (st.cameraTransitionActive) {
        const camGoal =
          st.preset === 'auto'
            ? getAutoCamera(st.phase, st.level1Matched, st.level2Placed)
            : CAMERA_PRESETS[st.preset];
        _desiredCamPos.set(...camGoal.pos);
        _desiredTarget.set(...camGoal.target);

        const dampFactor = isSoftwareGl ? 6.5 : 4.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, dampFactor, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, dampFactor, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, dampFactor, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, dampFactor, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, dampFactor, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, dampFactor, dt);

        if (
          camera.position.distanceTo(_desiredCamPos) < 0.05 &&
          controls.target.distanceTo(_desiredTarget) < 0.05
        ) {
          st.cameraTransitionActive = false;
        }
      }

      // 2. Player-Controlled Chef Movement (WASD / Arrows / D-Pad / Click-to-Walk)
      const keys = keysRef.current;
      const dpad = dpadRef.current;
      const inputForward =
        (keys['KeyW'] || keys['ArrowUp'] || dpad.up ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] || dpad.down ? 1 : 0);
      const inputRight =
        (keys['KeyD'] || keys['ArrowRight'] || dpad.right ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] || dpad.left ? 1 : 0);

      let isMoving = false;
      const walkSpeed = 4.6;

      if (inputForward !== 0 || inputRight !== 0) {
        // Camera-relative horizontal movement across all 360-degree viewing angles
        camera.getWorldDirection(_camForward);
        _camForward.y = 0;
        if (_camForward.lengthSq() < 0.001) _camForward.set(0, 0, -1);
        _camForward.normalize();
        _camRight.crossVectors(_camForward, _upAxis).normalize();

        _moveVec
          .set(0, 0, 0)
          .addScaledVector(_camForward, inputForward)
          .addScaledVector(_camRight, inputRight);
        if (_moveVec.lengthSq() > 0.001) {
          _moveVec.normalize();
          rig.chef.root.position.x = THREE.MathUtils.clamp(
            rig.chef.root.position.x + _moveVec.x * walkSpeed * dt,
            -6.7,
            6.7,
          );
          rig.chef.root.position.z = THREE.MathUtils.clamp(
            rig.chef.root.position.z + _moveVec.z * walkSpeed * dt,
            -5.2,
            7.2,
          );
          const targetRot = Math.atan2(_moveVec.x, _moveVec.z);
          let diff = targetRot - rig.chef.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.chef.root.rotation.y += diff * Math.min(1, dt * 10);
          isMoving = true;
        }
      } else if (walkTargetRef.current) {
        const dx = walkTargetRef.current.x - rig.chef.root.position.x;
        const dz = walkTargetRef.current.z - rig.chef.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          const step = Math.min(dist, walkSpeed * dt);
          rig.chef.root.position.x += (dx / dist) * step;
          rig.chef.root.position.z += (dz / dist) * step;
          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - rig.chef.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.chef.root.rotation.y += diff * Math.min(1, dt * 10);
          isMoving = true;
        } else {
          walkTargetRef.current = null;
        }
      }

      // Show click-to-walk destination ring when walking via click
      if (walkTargetRef.current) {
        rig.walkRing.visible = true;
        rig.walkRing.position.set(walkTargetRef.current.x, 0.04, walkTargetRef.current.z);
        rig.walkRing.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.08);
      } else {
        rig.walkRing.visible = false;
      }

      // 3. Objective & Arrival Detection (Questions appear when Chef reaches objective!)
      const obj = getCurrentObjective(
        rig,
        st.phase,
        st.level1Matched,
        st.level2Placed,
        st.level3CurrentIndex,
      );

      let arrivedNow = false;
      let activeCustomerIdx = -1;

      if (obj) {
        activeCustomerIdx = obj.customerIdx;
        rig.stationRing.visible = true;
        rig.stationRing.position.set(obj.pos.x, 0.045, obj.pos.z);
        rig.stationRing.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.09);

        const distToObj = Math.hypot(
          obj.pos.x - rig.chef.root.position.x,
          obj.pos.z - rig.chef.root.position.z,
        );
        arrivedNow = distToObj <= 1.0;

        if (arrivedNow && !isMoving) {
          // Turn chef smoothly toward customer or kitchen station
          let diff = obj.rotY - rig.chef.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rig.chef.root.rotation.y += diff * Math.min(1, dt * 7);
        }
      } else {
        rig.stationRing.visible = false;
      }

      if (lastReportedArrivedRef.current !== arrivedNow) {
        lastReportedArrivedRef.current = arrivedNow;
        setArrivedLocal(arrivedNow);
        onArrivalRef.current?.(arrivedNow);
      }

      // Milestone scenes automatically walk Chef to the milestone spot
      if (st.phase === 'BABAK_1' || st.phase === 'BABAK_2' || st.phase === 'BABAK_3') {
        let mX = -2.2;
        let mZ = -2.6;
        let mRot = 0;
        if (st.phase === 'BABAK_1' || st.phase === 'BABAK_3') {
          mX = rig.customerSpots[0].chefStandPos.x;
          mZ = rig.customerSpots[0].chefStandPos.z;
          mRot = rig.customerSpots[0].chefFacingRotY;
        } else if (st.phase === 'BABAK_2') {
          mX = rig.kitchenStations.cook.pos.x;
          mZ = rig.kitchenStations.cook.pos.z;
          mRot = rig.kitchenStations.cook.rotY;
        }
        const md = Math.hypot(mX - rig.chef.root.position.x, mZ - rig.chef.root.position.z);
        if (md > 0.12) {
          rig.chef.root.position.x = THREE.MathUtils.damp(rig.chef.root.position.x, mX, 3.8, dt);
          rig.chef.root.position.z = THREE.MathUtils.damp(rig.chef.root.position.z, mZ, 3.8, dt);
          isMoving = true;
        }
        let diff = mRot - rig.chef.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rig.chef.root.rotation.y += diff * Math.min(1, dt * 6);
      }

      // 4. Chef Props & Limb Animation
      rig.chef.notepad.visible = false;
      rig.chef.knife.visible = false;
      rig.chef.ladle.visible = false;
      rig.chef.tray.visible = false;
      rig.chef.basketProp.visible = false;

      if (isMoving) {
        const walkPhase = elapsed * 11;
        rig.chef.leftLeg.rotation.x = Math.sin(walkPhase) * 0.48;
        rig.chef.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.48;
        rig.chef.leftArm.rotation.x = -Math.sin(walkPhase) * 0.35;
        rig.chef.rightArm.rotation.x = Math.sin(walkPhase) * 0.35;
        rig.chef.rightArm.rotation.z = 0;
        rig.chef.leftArm.rotation.z = 0;
        rig.chef.body.position.y = 0.62 + Math.abs(Math.sin(walkPhase)) * 0.05;
        if (st.phase === 'TAHAP_3') {
          rig.chef.tray.visible = true;
          rig.chef.rightArm.rotation.x = -0.8;
          rig.chef.leftArm.rotation.x = -0.8;
        }
      } else {
        rig.chef.leftLeg.rotation.x = THREE.MathUtils.damp(rig.chef.leftLeg.rotation.x, 0, 8, dt);
        rig.chef.rightLeg.rotation.x = THREE.MathUtils.damp(rig.chef.rightLeg.rotation.x, 0, 8, dt);

        if ((st.phase === 'TAHAP_1' && arrivedNow) || st.phase === 'BABAK_1') {
          rig.chef.notepad.visible = true;
          rig.chef.rightArm.rotation.x = -0.9 + Math.sin(elapsed * 6) * 0.14;
          rig.chef.leftArm.rotation.x = -0.35;
          rig.chef.rightArm.rotation.z = 0;
          rig.chef.leftArm.rotation.z = 0;
          rig.chef.head.rotation.x = Math.sin(elapsed * 3) * 0.08;
        } else if (st.phase === 'TAHAP_2' && arrivedNow && st.level2Placed < 4) {
          rig.chef.basketProp.visible = true;
          rig.chef.rightArm.rotation.x = -0.75 + Math.sin(elapsed * 4.5) * 0.2;
          rig.chef.leftArm.rotation.x = -0.75;
          rig.chef.rightArm.rotation.z = 0;
          rig.chef.leftArm.rotation.z = 0;
        } else if (st.phase === 'TAHAP_2' && arrivedNow && st.level2Placed < 8) {
          rig.chef.knife.visible = true;
          rig.chef.rightArm.rotation.x = -1.05 + Math.sin(elapsed * 14) * 0.35;
          rig.chef.leftArm.rotation.x = -0.7;
          rig.chef.rightArm.rotation.z = 0;
          rig.chef.leftArm.rotation.z = 0;
          rig.chef.head.rotation.x = 0.16;
          rig.choppedVeggies.rotation.y += dt * 0.8;
        } else if (
          (st.phase === 'TAHAP_2' && arrivedNow && st.level2Placed >= 8) ||
          st.phase === 'BABAK_2'
        ) {
          rig.chef.ladle.visible = true;
          rig.chef.rightArm.rotation.x = -1.1 + Math.sin(elapsed * 5) * 0.25;
          rig.chef.rightArm.rotation.z = Math.cos(elapsed * 5) * 0.2;
          rig.chef.leftArm.rotation.x = -0.5;
          rig.chef.leftArm.rotation.z = 0;
          rig.chef.head.rotation.x = 0.1;
        } else if (st.phase === 'TAHAP_3') {
          rig.chef.tray.visible = true;
          rig.chef.rightArm.rotation.x = -0.85;
          rig.chef.leftArm.rotation.x = -0.85;
          rig.chef.rightArm.rotation.z = 0;
          rig.chef.leftArm.rotation.z = 0;
        } else if (st.phase === 'BABAK_3') {
          rig.chef.rightArm.rotation.x = 0;
          rig.chef.leftArm.rotation.x = 0;
          rig.chef.rightArm.rotation.z = 2.4 + Math.sin(elapsed * 6) * 0.25;
          rig.chef.leftArm.rotation.z = -2.4 - Math.sin(elapsed * 6) * 0.25;
          rig.chef.body.position.y = 0.62 + Math.abs(Math.sin(elapsed * 5)) * 0.06;
        } else {
          rig.chef.rightArm.rotation.x = 0;
          rig.chef.leftArm.rotation.x = 0;
          rig.chef.rightArm.rotation.z =
            st.phase === 'UTAMA' ? 2.2 + Math.sin(elapsed * 4) * 0.25 : 0.1;
          rig.chef.leftArm.rotation.z = -0.1;
          rig.chef.body.position.y = 0.62 + Math.sin(elapsed * 2.2) * 0.015;
          rig.chef.head.rotation.x = Math.sin(elapsed * 1.5) * 0.04;
        }
      }

      // 5. Ingredient Bowls & Basket Tokens
      const bowlsVisibleCount =
        st.phase === 'UTAMA' ? 3 : st.phase === 'TAHAP_1' ? st.level1Matched : 8;
      rig.ingredientBowls.forEach((bowl, idx) => {
        const targetScale = idx < bowlsVisibleCount ? 1 : 0.001;
        const s = THREE.MathUtils.damp(bowl.scale.x, targetScale, 8, dt);
        bowl.scale.setScalar(s);
      });

      const tokensVisibleCount =
        st.phase === 'UTAMA' || st.phase === 'TAHAP_1' || st.phase === 'BABAK_1'
          ? 0
          : st.phase === 'TAHAP_2'
            ? st.level2Placed
            : 12;
      rig.basketTokens.forEach((tok, idx) => {
        const targetScale = idx < tokensVisibleCount ? 1 : 0.001;
        const s = THREE.MathUtils.damp(tok.scale.x, targetScale, 8, dt);
        tok.scale.setScalar(s);
        if (s > 0.1) tok.rotation.y += dt * 1.5;
      });

      // 6. Active Customer Floating Marker
      if (activeCustomerIdx >= 0 && rig.customerSpots[activeCustomerIdx]) {
        const targetSeat = rig.customerSpots[activeCustomerIdx].seatPos;
        rig.activeCustomerMarker.position.x = THREE.MathUtils.damp(
          rig.activeCustomerMarker.position.x,
          targetSeat.x,
          7,
          dt,
        );
        rig.activeCustomerMarker.position.z = THREE.MathUtils.damp(
          rig.activeCustomerMarker.position.z,
          targetSeat.z,
          7,
          dt,
        );
        rig.activeCustomerMarker.position.y = 2.25 + Math.sin(elapsed * 4) * 0.1;
        rig.activeCustomerMarker.rotation.y += dt * 2.4;
        const ms = THREE.MathUtils.damp(rig.activeCustomerMarker.scale.x, 1, 8, dt);
        rig.activeCustomerMarker.scale.setScalar(ms);
      } else {
        const ms = THREE.MathUtils.damp(rig.activeCustomerMarker.scale.x, 0.001, 8, dt);
        rig.activeCustomerMarker.scale.setScalar(ms);
      }

      // 7. Order Bubble & Individual Customer Dishes
      const bubbleScaleGoal = st.phase === 'BABAK_1' ? 1 : 0.001;
      const bScale = THREE.MathUtils.damp(rig.orderSpeechBubble.scale.x, bubbleScaleGoal, 8, dt);
      rig.orderSpeechBubble.scale.setScalar(bScale);
      rig.orderSpeechBubble.position.y = 2.4 + Math.sin(elapsed * 3) * 0.08;
      rig.orderSpeechBubble.rotation.y = Math.sin(elapsed * 1.5) * 0.25;

      const servedCount =
        st.phase === 'BABAK_3' ? 6 : st.phase === 'TAHAP_3' ? st.level3Solved : 0;

      rig.customerSpots.forEach((spot, idx) => {
        const isServed = idx < servedCount;
        const dishGoal = isServed ? 1.08 : 0.001;
        const ds = THREE.MathUtils.damp(spot.dishMesh.scale.x, dishGoal, 8, dt);
        spot.dishMesh.scale.setScalar(ds);

        spot.rig.head.rotation.y = Math.sin(elapsed * 1.4 + idx * 1.5) * 0.16;

        if (st.phase === 'BABAK_3' || (st.phase === 'TAHAP_3' && isServed)) {
          spot.rig.rightArm.rotation.z = 2.1 + Math.sin(elapsed * 5.2 + idx) * 0.25;
          spot.rig.root.position.y =
            spot.rig.baseY + Math.abs(Math.sin(elapsed * 4.5 + idx)) * 0.035;
        } else if (idx === activeCustomerIdx) {
          spot.rig.rightArm.rotation.z = 1.4 + Math.sin(elapsed * 3.5) * 0.18;
          spot.rig.root.position.y = spot.rig.baseY;
        } else {
          spot.rig.rightArm.rotation.z = THREE.MathUtils.damp(
            spot.rig.rightArm.rotation.z,
            0.15,
            6,
            dt,
          );
          spot.rig.root.position.y = spot.rig.baseY;
        }
      });

      // 8. Stove Burners & Steam
      const isCookingNow =
        st.phase === 'BABAK_2' || (st.phase === 'TAHAP_2' && arrivedNow && st.level2Placed >= 8);
      const cookingIntensity = isCookingNow ? 1.45 : 0.4;
      rig.burnerGlowMats.forEach((m) => {
        m.emissiveIntensity = cookingIntensity + Math.sin(elapsed * 6) * 0.15;
      });
      rig.potLid.position.y =
        0.34 + (isCookingNow ? Math.abs(Math.sin(elapsed * 11)) * 0.035 : 0);

      rig.steamParticles.forEach((puff, idx) => {
        const speed = isCookingNow ? 1.15 : 0.45;
        const cycle = (elapsed * speed + idx * 0.18) % 1;
        puff.position.y = 1.48 + cycle * 1.25;
        puff.position.x = -6.15 + Math.sin(elapsed * 2 + idx) * 0.12;
        const scale = 0.6 + cycle * 0.9;
        puff.scale.setScalar(scale);
      });
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      updateSceneAnimation(dt, elapsed);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      rig.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50 to-slate-100 flex flex-col items-center justify-center p-6 text-center`}
      >
        <p className="text-base font-bold text-slate-900">Paparan 3D Kafe Dapur Kata</p>
        <p className="text-sm text-slate-600 mt-1 max-w-md">
          Peranti anda tidak menyokong WebGL pada masa ini, namun semua permainan kata
          adjektif berfungsi seperti biasa.
        </p>
      </div>
    );
  }

  const chefStatusLine = getChefActionLabel(
    phase,
    level1Matched,
    level2Placed,
    level3CurrentIndex,
    arrivedLocal,
  );

  const showWalkPad =
    !hideWalkPad &&
    (phase === 'UTAMA' || phase === 'TAHAP_1' || phase === 'TAHAP_2' || phase === 'TAHAP_3');

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden bg-[#e6f2f5]`}
    >
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Live Chef Action Label */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[calc(100%-24px)] md:max-w-[calc(100%-530px)] bg-white/95 border border-slate-200 rounded-lg px-3 py-1.5 shadow-xs">
        <p className="text-xs font-semibold text-slate-900 truncate">{chefStatusLine}</p>
      </div>

      {onToggleExpand && (
        <button
          type="button"
          onClick={onToggleExpand}
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white/95 hover:bg-white border border-slate-200 rounded-lg shadow-xs transition-colors"
        >
          {expanded ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kecilkan 3D</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Besarkan 3D</span>
            </>
          )}
        </button>
      )}

      {/* Bottom-Right On-Screen D-Pad for Touch & Mouse Chef Control */}
      {showWalkPad && (
        <div
          aria-label="Kawalan arah gerak cef"
          className="absolute bottom-3 right-3 z-10 grid grid-cols-3 gap-1 bg-white/95 border border-slate-200 rounded-xl p-1.5 shadow-sm"
        >
          <div />
          <button
            type="button"
            aria-label="Gerak ke hadapan"
            onPointerDown={() => {
              walkTargetRef.current = null;
              dpadRef.current.up = true;
            }}
            onPointerUp={() => {
              dpadRef.current.up = false;
            }}
            onPointerLeave={() => {
              dpadRef.current.up = false;
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-emerald-100 active:bg-emerald-700 active:text-white text-slate-800 transition-colors"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
          <div />

          <button
            type="button"
            aria-label="Gerak ke kiri"
            onPointerDown={() => {
              walkTargetRef.current = null;
              dpadRef.current.left = true;
            }}
            onPointerUp={() => {
              dpadRef.current.left = false;
            }}
            onPointerLeave={() => {
              dpadRef.current.left = false;
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-emerald-100 active:bg-emerald-700 active:text-white text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Gerak ke belakang"
            onPointerDown={() => {
              walkTargetRef.current = null;
              dpadRef.current.down = true;
            }}
            onPointerUp={() => {
              dpadRef.current.down = false;
            }}
            onPointerLeave={() => {
              dpadRef.current.down = false;
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-emerald-100 active:bg-emerald-700 active:text-white text-slate-800 transition-colors"
          >
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Gerak ke kanan"
            onPointerDown={() => {
              walkTargetRef.current = null;
              dpadRef.current.right = true;
            }}
            onPointerUp={() => {
              dpadRef.current.right = false;
            }}
            onPointerLeave={() => {
              dpadRef.current.right = false;
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-emerald-100 active:bg-emerald-700 active:text-white text-slate-800 transition-colors"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Collapsible Bottom-Left Camera Dock */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-col items-start max-w-[calc(100%-140px)] sm:max-w-[70%]">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-slate-700 bg-white/95 hover:bg-white border border-slate-200 rounded-t-lg shadow-xs transition-colors whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tunjuk Kamera 3D</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sembunyi Kawalan</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex items-center gap-1.5 p-1.5 bg-white/95 border border-slate-200 rounded-xl shadow-sm overflow-x-auto max-w-full">
            <Eye className="w-4 h-4 text-emerald-700 ml-1.5 shrink-0" aria-hidden="true" />
            {(
              [
                { id: 'auto', label: 'Pandangan Asal' },
                { id: 'overview', label: '360° Kafe' },
                { id: 'kitchen', label: 'Dapur' },
                { id: 'dining', label: 'Meja Pelanggan' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectPreset(btn.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  preset === btn.id
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            ))}

            {(phase === 'TAHAP_1' || phase === 'TAHAP_2' || phase === 'TAHAP_3') &&
              !arrivedLocal && (
                <button
                  type="button"
                  onClick={() => {
                    if (!rigRef.current) return;
                    const obj = getCurrentObjective(
                      rigRef.current,
                      stateRef.current.phase,
                      stateRef.current.level1Matched,
                      stateRef.current.level2Placed,
                      stateRef.current.level3CurrentIndex,
                    );
                    if (obj) {
                      walkTargetRef.current = obj.pos.clone();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pergi ke Sasaran</span>
                </button>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
