import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAtomScene, disposeBuiltScene, type BuiltAtomScene } from '../three/AtomSceneBuilder';
import type { AtomViewMode, ChemicalElement } from '../types/element';

interface IntroHeroCanvasProps {
  element: ChemicalElement;
  mode: AtomViewMode;
}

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

export function IntroHeroCanvas({ element, mode }: IntroHeroCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const builtRef = useRef<BuiltAtomScene | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);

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
    renderer.setSize(container.clientWidth || 600, container.clientHeight || 500);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07090E');
    scene.fog = new THREE.FogExp2('#07090E', 0.024);
    sceneRef.current = scene;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 600) / (container.clientHeight || 500),
      0.1,
      100
    );
    camera.position.set(6.4, 3.8, 7.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.1;
    controls.target.set(0, -0.25, 0);

    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.65);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
    key.position.set(6, 9, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x06b6d4, 1.35);
    rim.position.set(-6, 3, -6);
    scene.add(rim);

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

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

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
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += dt;

      const built = builtRef.current;
      if (built) {
        built.nucleusGroup.rotation.y += dt * 0.45;
        built.nucleusGroup.rotation.x += dt * 0.18;

        if (built.electronInstanced && built.electronItems.length > 0) {
          for (let i = 0; i < built.electronItems.length; i++) {
            const item = built.electronItems[i];
            const theta = item.angle + elapsed * item.speed;
            _vec3.set(Math.cos(theta) * item.radius, Math.sin(theta) * item.radius, 0);
            _euler.copy(item.tiltEuler);
            _vec3.applyEuler(_euler);
            _scale.setScalar(item.scale);
            _quat.identity();
            _mat4.compose(_vec3, _quat, _scale);
            built.electronInstanced.setMatrixAt(i, _mat4);
          }
          built.electronInstanced.instanceMatrix.needsUpdate = true;
        }
        if (built.quantumLobes) {
          built.quantumLobes.rotation.y += dt * 0.3;
        }
        if (built.quantumCloud) {
          built.quantumCloud.rotation.y -= dt * 0.2;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      if (builtRef.current) {
        scene.remove(builtRef.current.root);
        disposeBuiltScene(builtRef.current);
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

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
      true
    );
    builtRef.current = built;
    scene.add(built.root);

    if (!isSoftwareGlRef.current && cameraRef.current) {
      renderer.compile(scene, cameraRef.current);
    }
  }, [element, mode]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
