import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { buildAtomScene, disposeBuiltScene, type BuiltAtomScene } from '../three/AtomSceneBuilder';
import type { AtomViewMode, CameraPreset, ChemicalElement } from '../types/element';

interface AtomStudioCanvasProps {
  element: ChemicalElement;
  mode: AtomViewMode;
  onModeChange: (mode: AtomViewMode) => void;
  onSelectElementNumber: (num: number) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, THREE.Vector3> = {
  isometric: new THREE.Vector3(6.6, 4.4, 7.6),
  front: new THREE.Vector3(0, 0.4, 9.8),
  top: new THREE.Vector3(0, 10.2, 0.01),
};

const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _euler = new THREE.Euler();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function AtomStudioCanvas({
  element,
  mode,
  onModeChange,
  onSelectElementNumber,
}: AtomStudioCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [hoveredPart, setHoveredPart] = useState<{ title: string; detail: string } | null>(null);

  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const builtRef = useRef<BuiltAtomScene | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);
  const cameraTargetPosRef = useRef<THREE.Vector3 | null>(null);

  // Keyboard shortcut 'H' for Zen/Cinema mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'ArrowLeft') {
        onSelectElementNumber(element.number > 1 ? element.number - 1 : 118);
      } else if (e.key === 'ArrowRight') {
        onSelectElementNumber(element.number < 118 ? element.number + 1 : 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [element.number, onSelectElementNumber]);

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    isSoftwareGlRef.current = isSoftwareGl;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07090E');
    scene.fog = new THREE.FogExp2('#07090E', 0.022);
    sceneRef.current = scene;

    // Studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 800) / (container.clientHeight || 600),
      0.1,
      120
    );
    camera.position.copy(CAMERA_PRESETS.isometric);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 18;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.target.set(0, -0.2, 0);
    controlsRef.current = controls;

    // Cancel camera preset damping if user grabs the viewport
    const onControlStart = () => {
      cameraTargetPosRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // 3-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(7, 10, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-7, 4, -8);
    scene.add(rimLight);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Raycaster hover inspection (throttled)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastHoverCheck = 0;

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;

      const built = builtRef.current;
      if (!built) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.inspectables, false);
      if (hits.length > 0 && hits[0].object.userData?.inspectTitle) {
        renderer.domElement.style.cursor = 'crosshair';
        setHoveredPart({
          title: hits[0].object.userData.inspectTitle,
          detail: hits[0].object.userData.inspectDetail,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredPart(null);
      }
    };

    const onPointerLeave = () => {
      setHoveredPart(null);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp responsiveness
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDelta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const simDelta = rawDelta * speedRef.current;
      elapsedTotal += simDelta;

      const built = builtRef.current;
      if (built) {
        // Gentle nucleus precession
        built.nucleusGroup.rotation.y += simDelta * 0.35;
        built.nucleusGroup.rotation.x += simDelta * 0.14;

        // Bohr / Exploded electron orbital kinematics
        if (built.electronInstanced && built.electronItems.length > 0) {
          const items = built.electronItems;
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const theta = item.angle + elapsedTotal * item.speed;
            _vec3.set(
              Math.cos(theta) * item.radius,
              Math.sin(theta) * item.radius,
              0
            );
            _euler.copy(item.tiltEuler);
            _vec3.applyEuler(_euler);

            // Include exploded shell Z offset if present
            const layer = built.explodableLayers[item.shellIndex];
            if (layer) {
              _vec3.z += layer.object.position.z;
            }

            _scale.setScalar(item.scale);
            _quat.identity();
            _mat4.compose(_vec3, _quat, _scale);
            built.electronInstanced.setMatrixAt(i, _mat4);
          }
          built.electronInstanced.instanceMatrix.needsUpdate = true;
        }

        // Smooth damping for exploded-view Z separations
        for (let i = 0; i < built.explodableLayers.length; i++) {
          const layer = built.explodableLayers[i];
          layer.object.position.z = THREE.MathUtils.damp(
            layer.object.position.z,
            layer.targetZ,
            5.5,
            rawDelta
          );
        }

        // Quantum orbital subtle breathing & rotation
        if (built.quantumLobes) {
          built.quantumLobes.rotation.y += simDelta * 0.28;
          const pulse = 1 + Math.sin(elapsedTotal * 1.6) * 0.025;
          built.quantumLobes.scale.setScalar(pulse);
        }
        if (built.quantumCloud) {
          built.quantumCloud.rotation.y -= simDelta * 0.18;
        }

        // Gas ampoule floating molecules
        if (built.gasMolecules) {
          built.gasMolecules.rotation.y += simDelta * 0.5;
          built.gasMolecules.children.forEach((child, idx) => {
            child.position.y += Math.sin(elapsedTotal * 2 + idx) * 0.0018 * speedRef.current;
          });
        }
      }

      // Smooth camera preset transitions
      if (cameraTargetPosRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraTargetPosRef.current.x, 5.5, rawDelta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraTargetPosRef.current.y, 5.5, rawDelta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraTargetPosRef.current.z, 5.5, rawDelta);
        if (camera.position.distanceTo(cameraTargetPosRef.current) < 0.04) {
          camera.position.copy(cameraTargetPosRef.current);
          cameraTargetPosRef.current = null;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current && speedRef.current > 0;
      controls.update();

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      if (builtRef.current) {
        scene.remove(builtRef.current.root);
        disposeBuiltScene(builtRef.current);
        builtRef.current = null;
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild 3D model when element, mode, or showOrbits changes
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    if (builtRef.current) {
      scene.remove(builtRef.current.root);
      disposeBuiltScene(builtRef.current);
      builtRef.current = null;
    }

    const built = buildAtomScene(
      element,
      mode,
      isSoftwareGlRef.current,
      renderer.capabilities.getMaxAnisotropy(),
      showOrbits
    );
    builtRef.current = built;
    scene.add(built.root);

    if (!isSoftwareGlRef.current && cameraRef.current) {
      renderer.compile(scene, cameraRef.current);
    }
  }, [element, mode, showOrbits]);

  const handlePresetClick = (preset: CameraPreset) => {
    setCameraPreset(preset);
    cameraTargetPosRef.current = CAMERA_PRESETS[preset].clone();
  };

  const handleResetView = () => {
    setCameraPreset('isometric');
    cameraTargetPosRef.current = CAMERA_PRESETS.isometric.clone();
    if (controlsRef.current) {
      controlsRef.current.target.set(0, -0.2, 0);
    }
  };

  const handleCapturePng = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${element.number}-${element.symbol.toLowerCase()}-${mode}.png`;
    link.click();
  };

  const modeOptions: Array<{ id: AtomViewMode; label: string }> = [
    { id: 'bohr', label: 'Modelo Bohr 3D' },
    { id: 'quantum', label: 'Orbitales Cuánticos' },
    { id: 'crystal', label: 'Cristal y Muestra' },
    { id: 'exploded', label: 'Capas Explosionadas' },
  ];

  return (
    <div className="relative w-full h-full min-h-[540px] lg:min-h-[680px] bg-[#07090E] overflow-hidden select-none">
      {/* Dedicated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Context loss fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#07090E] p-6 text-center">
          <p className="font-display text-xl font-semibold text-slate-100">
            Contexto WebGL pausado
          </p>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            El navegador suspendió temporalmente la aceleración gráfica 3D. Puedes reiniciar la vista para restaurar el modelo atómico.
          </p>
        </div>
      )}

      {/* Top-left Element Identity Readout (clean, unboxed typographic telemetry) */}
      <div className="pointer-events-none absolute top-5 left-5 z-10 flex flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-sm font-semibold tabular-nums text-cyan-400">
            Z = {String(element.number).padStart(3, '0')}
          </span>
          <span className="text-slate-500">/</span>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {element.atomicMass.toFixed(3)} u
          </span>
          <span className="text-slate-500">·</span>
          <span className="font-mono text-xs text-slate-400">
            Bloque {element.block.toUpperCase()}
          </span>
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
          {element.name} <span className="font-normal text-slate-400">({element.symbol})</span>
        </h3>
        <p className="font-mono text-xs text-slate-400 tabular-nums">
          Capas: {element.shells.join(' – ')} · {element.electronConfig}
        </p>
      </div>

      {/* Top-right Element Stepper (Quick Z-1 / Z+1 navigation) */}
      <div className="absolute top-5 right-5 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectElementNumber(element.number > 1 ? element.number - 1 : 118)}
          aria-label="Elemento anterior"
          className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0B101B]/95 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline font-mono tabular-nums">Z−1</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectElementNumber(element.number < 118 ? element.number + 1 : 1)}
          aria-label="Elemento siguiente"
          className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0B101B]/95 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline font-mono tabular-nums">Z+1</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Raycaster Inspection Readout (Bottom-left above dock when hovering 3D parts) */}
      {hoveredPart && !dockCollapsed && (
        <div className="pointer-events-none absolute top-28 left-5 z-10 max-w-xs border border-slate-800 bg-[#0B101B]/95 px-3.5 py-2.5 rounded-lg">
          <p className="text-xs font-semibold text-cyan-300">{hoveredPart.title}</p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
            {hoveredPart.detail}
          </p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`absolute left-1/2 bottom-4 z-10 w-[min(920px,95vw)] -translate-x-1/2 transition-transform duration-200 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex h-9 items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-800 bg-[#0B101B]/95 px-4 text-xs font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Mostrar Controles (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Ocultar Controles (H)</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B101B]/95 p-3 shadow-2xl">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* 3D Representation Mode Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#07090E] p-1 border border-slate-800/80">
              {modeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    mode === opt.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Playback, Orbits & Camera Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#07090E] p-1 border border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setSpeedMultiplier((s) => (s === 0 ? 1 : 0))}
                  aria-label={speedMultiplier === 0 ? 'Reanudar animación' : 'Pausar animación'}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  {speedMultiplier === 0 ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                {[0.5, 1, 2].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeedMultiplier(sp)}
                    className={`h-8 rounded-md px-2 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                      speedMultiplier === sp
                        ? 'bg-slate-800 text-cyan-300 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>

              {(mode === 'bohr' || mode === 'exploded') && (
                <button
                  type="button"
                  onClick={() => setShowOrbits((v) => !v)}
                  className={`flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showOrbits
                      ? 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-[#07090E] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {showOrbits ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>Órbitas</span>
                </button>
              )}

              <div className="flex items-center gap-1 rounded-lg bg-[#07090E] p-1 border border-slate-800/80">
                {(
                  [
                    { id: 'isometric', label: 'Iso' },
                    { id: 'front', label: 'Frente' },
                    { id: 'top', label: 'Cenital' },
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => handlePresetClick(cam.id)}
                    className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      cameraPreset === cam.id
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`h-10 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoRotate
                    ? 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200'
                    : 'border-slate-800 bg-[#07090E] text-slate-400 hover:text-slate-200'
                }`}
              >
                Auto-giro
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Restablecer cámara"
                title="Restablecer cámara"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#07090E] text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleCapturePng}
                aria-label="Exportar imagen PNG"
                title="Exportar captura 3D (PNG)"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#07090E] text-slate-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
