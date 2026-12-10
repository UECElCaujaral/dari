import * as THREE from 'three';
import type { AtomViewMode, ChemicalElement, CrystalStructure } from '../types/element';

export interface ElectronOrbitItem {
  shellIndex: number;
  radius: number;
  angle: number;
  speed: number;
  tiltEuler: THREE.Euler;
  isValence: boolean;
  scale: number;
}

export interface ExplodableLayer {
  object: THREE.Object3D;
  baseZ: number;
  targetZ: number;
}

export interface BuiltAtomScene {
  root: THREE.Group;
  nucleusGroup: THREE.Group;
  electronInstanced: THREE.InstancedMesh | null;
  electronItems: ElectronOrbitItem[];
  quantumCloud: THREE.InstancedMesh | null;
  quantumLobes: THREE.Group | null;
  gasMolecules: THREE.Group | null;
  explodableLayers: ExplodableLayer[];
  inspectables: THREE.Object3D[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

const _dummy = new THREE.Object3D();
const _mat4 = new THREE.Matrix4();
const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();

function fibonacciSpherePoints(count: number, radiusScale: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  if (count <= 1) {
    pts.push(new THREE.Vector3(0, 0, 0));
    return pts;
  }
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    // Pack inside multiple concentric shells for dense nuclei (up to 294 nucleons)
    const layerRatio = Math.cbrt((i + 0.5) / count);
    const r = radiusScale * layerRatio;
    const y = 1 - (i / (count - 1)) * 2;
    const radial = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push(
      new THREE.Vector3(
        Math.cos(theta) * radial * r,
        y * r,
        Math.sin(theta) * radial * r
      )
    );
  }
  return pts;
}

function createPlaqueTexture(element: ChemicalElement, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B101B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle calibration ticks
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  for (let x = 32; x < canvas.width - 32; x += 24) {
    const tall = x % 96 === 32;
    ctx.beginPath();
    ctx.moveTo(x, tall ? 18 : 26);
    ctx.lineTo(x, 42);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, canvas.height - 42);
    ctx.lineTo(x, canvas.height - (tall ? 18 : 26));
    ctx.stroke();
  }

  // Accent bar
  ctx.fillStyle = element.cpkHex;
  ctx.fillRect(48, 66, 10, 124);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 74px "Outfit", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${element.number}  ${element.symbol}`, 82, 104);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 34px "JetBrains Mono", monospace';
  ctx.fillText(
    `${element.name.toUpperCase()}  ·  ${element.atomicMass.toFixed(3)} u`,
    82,
    172
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function getLatticeNodes(crystal: CrystalStructure, symbol: string): { positions: THREE.Vector3[]; maxBondDist: number } {
  const s = 1.15;
  const pts: THREE.Vector3[] = [];

  if (crystal === 'bcc') {
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          pts.push(new THREE.Vector3(x * s, y * s, z * s));
        }
      }
    }
    pts.push(new THREE.Vector3(0, 0, 0));
    return { positions: pts, maxBondDist: s * 1.85 };
  }

  if (crystal === 'fcc') {
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          pts.push(new THREE.Vector3(x * s, y * s, z * s));
        }
      }
    }
    const faces = [
      [s, 0, 0], [-s, 0, 0],
      [0, s, 0], [0, -s, 0],
      [0, 0, s], [0, 0, -s],
    ];
    for (const [fx, fy, fz] of faces) {
      pts.push(new THREE.Vector3(fx, fy, fz));
    }
    return { positions: pts, maxBondDist: s * 1.52 };
  }

  if (crystal === 'hcp') {
    const r = 1.25;
    const h = 1.35;
    for (const y of [-h, h]) {
      pts.push(new THREE.Vector3(0, y, 0));
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
    }
    // Mid-plane 3 interstitial atoms
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 6;
      pts.push(new THREE.Vector3(Math.cos(a) * r * 0.58, 0, Math.sin(a) * r * 0.58));
    }
    return { positions: pts, maxBondDist: r * 1.35 };
  }

  if (crystal === 'diamond') {
    // Diamond cubic tetrahedral unit
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          pts.push(new THREE.Vector3(x * s, y * s, z * s));
        }
      }
    }
    const faces = [
      [s, 0, 0], [-s, 0, 0],
      [0, s, 0], [0, -s, 0],
      [0, 0, s], [0, 0, -s],
    ];
    for (const [fx, fy, fz] of faces) pts.push(new THREE.Vector3(fx, fy, fz));
    const t = s * 0.5;
    pts.push(new THREE.Vector3(t, t, t));
    pts.push(new THREE.Vector3(-t, -t, t));
    pts.push(new THREE.Vector3(-t, t, -t));
    pts.push(new THREE.Vector3(t, -t, -t));
    return { positions: pts, maxBondDist: s * 1.05 };
  }

  if (crystal === 'molecular') {
    // Diatomic or polyatomic cluster (H2, N2, O2, Br2)
    if (symbol === 'P') {
      // P4 tetrahedron
      const d = 0.85;
      pts.push(
        new THREE.Vector3(d, d, d),
        new THREE.Vector3(-d, -d, d),
        new THREE.Vector3(-d, d, -d),
        new THREE.Vector3(d, -d, -d)
      );
      return { positions: pts, maxBondDist: 2.5 };
    }
    if (symbol === 'S') {
      // S8 crown ring
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        pts.push(new THREE.Vector3(Math.cos(a) * 1.3, (i % 2 === 0 ? 0.35 : -0.35), Math.sin(a) * 1.3));
      }
      return { positions: pts, maxBondDist: 1.35 };
    }
    // Diatomic pairs floating in lattice
    pts.push(new THREE.Vector3(-0.52, 0.25, 0.2), new THREE.Vector3(0.52, 0.25, 0.2));
    pts.push(new THREE.Vector3(-0.35, -0.55, -0.45), new THREE.Vector3(0.35, -0.55, -0.45));
    return { positions: pts, maxBondDist: 1.15 };
  }

  if (crystal === 'tetragonal' || crystal === 'orthorhombic') {
    const sx = crystal === 'orthorhombic' ? 1.25 : 1.0;
    const sy = 1.45;
    const sz = crystal === 'orthorhombic' ? 0.88 : 1.0;
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          pts.push(new THREE.Vector3(x * sx, y * sy, z * sz));
        }
      }
    }
    pts.push(new THREE.Vector3(0, 0, 0));
    return { positions: pts, maxBondDist: 2.4 };
  }

  // Simple cubic / rhombohedral / monoclinic fallback
  const skew = crystal === 'rhombohedral' || crystal === 'monoclinic' ? 0.28 : 0;
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        pts.push(new THREE.Vector3(x * s + y * skew, y * s, z * s));
      }
    }
  }
  return { positions: pts, maxBondDist: s * 2.15 };
}

function buildHarmonicLobeGeometry(
  block: ChemicalElement['block'],
  lobeKind: 'px' | 'py' | 'pz' | 'd1' | 'd2' | 'f' | 's'
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 48, 36);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();
    const x = dir.x;
    const y = dir.y;
    const z = dir.z;
    let r = 1;

    if (lobeKind === 's' || block === 's') {
      r = 1.95;
    } else if (lobeKind === 'px') {
      r = Math.abs(x) * 2.55 + 0.12;
    } else if (lobeKind === 'py') {
      r = Math.abs(y) * 2.55 + 0.12;
    } else if (lobeKind === 'pz') {
      r = Math.abs(z) * 2.55 + 0.12;
    } else if (lobeKind === 'd1') {
      // d_xy cloverleaf
      r = Math.abs(2.3 * x * y) * 1.45 + 0.12;
    } else if (lobeKind === 'd2') {
      // d_z2: 3z^2 - 1
      r = Math.abs(1.65 * (3 * y * y - 1)) * 0.85 + 0.12;
    } else {
      // f_xyz 8-lobe cubic rosette
      r = Math.abs(4.2 * x * y * z) * 1.65 + 0.12;
    }

    pos.setXYZ(i, dir.x * r, dir.y * r, dir.z * r);
  }

  geo.computeVertexNormals();
  return geo;
}

function createGroundCalibrationTexture(accentHex: string, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  ctx.clearRect(0, 0, 1024, 1024);

  // Outer concentric rings
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
  for (const r of [180, 310, 440, 488]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle crosshairs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 488, cy);
  ctx.lineTo(cx + 488, cy);
  ctx.moveTo(cx, cy - 488);
  ctx.lineTo(cx, cy + 488);
  ctx.stroke();

  // Radial degree ticks around outer perimeter
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const rInner = isMajor ? 454 : isMid ? 466 : 476;
    const rOuter = 488;
    ctx.strokeStyle = isMajor ? accentHex : 'rgba(148, 163, 184, 0.28)';
    ctx.globalAlpha = isMajor ? 0.55 : 1;
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildAtomScene(
  element: ChemicalElement,
  mode: AtomViewMode,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
  showOrbits: boolean
): BuiltAtomScene {
  const root = new THREE.Group();
  const nucleusGroup = new THREE.Group();
  root.add(nucleusGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const electronItems: ElectronOrbitItem[] = [];
  const explodableLayers: ExplodableLayer[] = [];
  const inspectables: THREE.Object3D[] = [];

  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const regTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Calibrated Reference Floor Disc (grounds all 3D models) ---
  const calTex = regTex(createGroundCalibrationTexture(element.cpkHex, maxAnisotropy));
  const baseDialGeo = regGeo(new THREE.PlaneGeometry(8.4, 8.4));
  baseDialGeo.rotateX(-Math.PI / 2);
  const baseDialMat = regMat(
    new THREE.MeshBasicMaterial({
      map: calTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const baseDialMesh = new THREE.Mesh(baseDialGeo, baseDialMat);
  baseDialMesh.position.y = -3.35;
  root.add(baseDialMesh);

  // Subtle radial contact shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 256, 256);
  const shadowTex = regTex(new THREE.CanvasTexture(shadowCanvas));
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  const shadowPlane = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(7.8, 7.8)),
    regMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -3.36;
  root.add(shadowPlane);

  // ============================================================================
  // MODE: CRYSTAL SPECIMEN & LATTICE
  // ============================================================================
  if (mode === 'crystal') {
    const specimenGroup = new THREE.Group();
    specimenGroup.position.y = -0.35;
    root.add(specimenGroup);

    // 1. Museum Display Pedestal (LatheGeometry stepped cylinder)
    const lathePts = [
      new THREE.Vector2(0, -3.0),
      new THREE.Vector2(2.45, -3.0),
      new THREE.Vector2(2.45, -2.72),
      new THREE.Vector2(2.25, -2.62),
      new THREE.Vector2(2.25, -2.18),
      new THREE.Vector2(1.95, -2.06),
      new THREE.Vector2(1.95, -1.92),
      new THREE.Vector2(0, -1.92),
    ];
    const plinthGeo = regGeo(new THREE.LatheGeometry(lathePts, 64));
    const plinthMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.85,
        roughness: 0.34,
      })
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.castShadow = !isSoftwareGl;
    plinth.receiveShadow = !isSoftwareGl;
    plinth.userData = {
      inspectTitle: `Base de Calibración · ${element.symbol}`,
      inspectDetail: `Estructura cristalina: ${element.crystal.toUpperCase()} · Densidad ${element.density ?? 'N/D'} g/cm³`,
    };
    inspectables.push(plinth);
    specimenGroup.add(plinth);

    // Engraved nameplate collar around pedestal
    const plaqueTex = regTex(createPlaqueTexture(element, maxAnisotropy));
    const collarGeo = regGeo(new THREE.CylinderGeometry(2.27, 2.27, 0.42, 64, 1, true));
    const collarMat = regMat(
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        metalness: 0.45,
        roughness: 0.35,
      })
    );
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.y = -2.4;
    specimenGroup.add(collar);

    // Accent trim ring on pedestal top
    const trimGeo = regGeo(new THREE.TorusGeometry(1.94, 0.035, 16, 64));
    trimGeo.rotateX(Math.PI / 2);
    const trimMat = regMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(element.cpkHex),
        emissive: new THREE.Color(element.cpkHex),
        emissiveIntensity: 0.4,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    const trimRing = new THREE.Mesh(trimGeo, trimMat);
    trimRing.position.y = -1.92;
    specimenGroup.add(trimRing);

    // 2. Specimen Crystal Lattice OR Gas Ampoule
    if (element.crystal === 'gas-plasma') {
      // Borosilicate sealed gas capsule with titanium end-caps & glowing ionized plasma core
      const capsuleGroup = new THREE.Group();
      capsuleGroup.position.y = 0.05;
      specimenGroup.add(capsuleGroup);

      const glassMat = regMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe2e8f0,
          metalness: 0,
          roughness: 0.05,
          transmission: isSoftwareGl ? 0 : 0.9,
          transparent: true,
          opacity: isSoftwareGl ? 0.32 : 1,
          ior: 1.52,
          thickness: 0.6,
          clearcoat: 1.0,
          depthWrite: false,
        })
      );

      const glassTube = new THREE.Mesh(
        regGeo(new THREE.CapsuleGeometry(0.95, 1.9, 16, 48)),
        glassMat
      );
      glassTube.renderOrder = 4;
      glassTube.userData = {
        inspectTitle: `Ampolla de Gas Noble / Halógeno · ${element.name}`,
        inspectDetail: `Estado estándar: ${element.phase} · Punto de ebullición: ${element.boilingPoint ? element.boilingPoint + ' K' : 'N/D'}`,
      };
      inspectables.push(glassTube);
      capsuleGroup.add(glassTube);

      const capMat = regMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x94a3b8,
          metalness: 0.95,
          roughness: 0.18,
          anisotropy: 0.75,
        })
      );
      for (const cy of [-1.42, 1.42]) {
        const cap = new THREE.Mesh(
          regGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 36)),
          capMat
        );
        cap.position.y = cy;
        capsuleGroup.add(cap);
      }

      // Ionized plasma core & floating gas atoms inside capsule
      const gasAtoms = new THREE.Group();
      const atomMat = regMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(element.specimenColor),
          emissive: new THREE.Color(element.specimenColor),
          emissiveIntensity: 1.3,
          roughness: 0.2,
          metalness: 0.1,
        })
      );
      const atomGeo = regGeo(new THREE.SphereGeometry(0.16, 20, 20));
      for (let i = 0; i < 14; i++) {
        const a = i * 1.9;
        const m = new THREE.Mesh(atomGeo, atomMat);
        m.position.set(
          Math.cos(a) * 0.45 * ((i % 3) * 0.35 + 0.35),
          ((i / 13) - 0.5) * 1.9,
          Math.sin(a * 1.3) * 0.45
        );
        gasAtoms.add(m);
      }
      capsuleGroup.add(gasAtoms);

      return {
        root,
        nucleusGroup,
        electronInstanced: null,
        electronItems,
        quantumCloud: null,
        quantumLobes: null,
        gasMolecules: gasAtoms,
        explodableLayers,
        inspectables,
        disposables: { geometries, materials, textures },
      };
    }

    // Solid Crystal Lattice Unit Cell
    const latticeGroup = new THREE.Group();
    latticeGroup.position.y = 0.05;
    specimenGroup.add(latticeGroup);

    const { positions, maxBondDist } = getLatticeNodes(element.crystal, element.symbol);

    const atomMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(element.specimenColor),
        metalness: element.metalness,
        roughness: element.roughness,
        anisotropy: element.metalness > 0.7 ? 0.75 : 0,
        clearcoat: element.transmissive ? 1.0 : 0.2,
        transmission: element.transmissive && !isSoftwareGl ? 0.82 : 0,
        transparent: Boolean(element.transmissive && isSoftwareGl),
        opacity: element.transmissive && isSoftwareGl ? 0.55 : 1,
        ior: element.symbol === 'C' ? 2.41 : 1.65,
        emissive: element.emissiveGlow ? new THREE.Color(element.emissiveGlow) : new THREE.Color(0x000000),
        emissiveIntensity: element.emissiveGlow ? 0.45 : 0,
      })
    );

    const nodeRadius = element.crystal === 'molecular' ? 0.36 : 0.31;
    const nodeGeo = regGeo(new THREE.SphereGeometry(nodeRadius, 32, 32));
    const nodeMesh = new THREE.InstancedMesh(nodeGeo, atomMat, positions.length);
    nodeMesh.castShadow = !isSoftwareGl;
    nodeMesh.receiveShadow = !isSoftwareGl;
    positions.forEach((p, idx) => {
      _dummy.position.copy(p);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      nodeMesh.setMatrixAt(idx, _dummy.matrix);
    });
    nodeMesh.instanceMatrix.needsUpdate = true;
    nodeMesh.computeBoundingSphere();
    nodeMesh.userData = {
      inspectTitle: `Red Cristalina de ${element.name} (${element.symbol})`,
      inspectDetail: `${positions.length} nodos atómicos por celda unidad · ${element.crystal.toUpperCase()}`,
    };
    inspectables.push(nodeMesh);
    latticeGroup.add(nodeMesh);

    // Chemical / Metallic bond struts
    const bondPairs: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const d = positions[i].distanceTo(positions[j]);
        if (d <= maxBondDist && d > 0.1) {
          bondPairs.push([positions[i], positions[j]]);
        }
      }
    }

    if (bondPairs.length > 0) {
      const bondGeo = regGeo(new THREE.CylinderGeometry(0.045, 0.045, 1, 12));
      const bondMat = regMat(
        new THREE.MeshStandardMaterial({
          color: 0x64748b,
          metalness: 0.75,
          roughness: 0.32,
        })
      );
      const bondMesh = new THREE.InstancedMesh(bondGeo, bondMat, bondPairs.length);
      const up = new THREE.Vector3(0, 1, 0);
      bondPairs.forEach(([a, b], idx) => {
        const mid = _vec3.copy(a).add(b).multiplyScalar(0.5);
        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        _quat.setFromUnitVectors(up, dir.normalize());
        _mat4.compose(mid, _quat, new THREE.Vector3(1, len, 1));
        bondMesh.setMatrixAt(idx, _mat4);
      });
      bondMesh.instanceMatrix.needsUpdate = true;
      bondMesh.computeBoundingSphere();
      latticeGroup.add(bondMesh);
    }

    // Wireframe unit-cell bounding cage for structural clarity
    const cageGeo = regGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.55, 2.55, 2.55)));
    const cageMat = regMat(
      new THREE.LineBasicMaterial({
        color: new THREE.Color(element.cpkHex),
        transparent: true,
        opacity: 0.3,
      })
    );
    latticeGroup.add(new THREE.LineSegments(cageGeo, cageMat));

    return {
      root,
      nucleusGroup,
      electronInstanced: null,
      electronItems,
      quantumCloud: null,
      quantumLobes: null,
      gasMolecules: null,
      explodableLayers,
      inspectables,
      disposables: { geometries, materials, textures },
    };
  }

  // ============================================================================
  // SHARED 3D NUCLEUS (Protons + Neutrons via InstancedMesh)
  // ============================================================================
  const totalNucleons = element.number + element.neutrons;
  const nucleonRadius = Math.max(0.085, Math.min(0.24, 0.34 / Math.cbrt(Math.max(1, totalNucleons))));
  const clusterRadius = Math.min(0.95, 0.22 + Math.cbrt(totalNucleons) * 0.115);
  const nucleonPts = fibonacciSpherePoints(totalNucleons, clusterRadius);

  const nucleonGeo = regGeo(new THREE.SphereGeometry(nucleonRadius, 18, 18));
  const protonMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0x9f1239,
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.28,
    })
  );
  const neutronMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.72,
      roughness: 0.34,
    })
  );

  // Interleave protons and neutrons evenly throughout the sphere
  const protonPts: THREE.Vector3[] = [];
  const neutronPts: THREE.Vector3[] = [];
  for (let i = 0; i < totalNucleons; i++) {
    const shouldBeProton =
      protonPts.length < element.number &&
      (neutronPts.length >= element.neutrons || i % 2 === 0);
    if (shouldBeProton) protonPts.push(nucleonPts[i]);
    else neutronPts.push(nucleonPts[i]);
  }

  if (protonPts.length > 0) {
    const protonMesh = new THREE.InstancedMesh(nucleonGeo, protonMat, protonPts.length);
    protonPts.forEach((p, idx) => {
      _dummy.position.copy(p);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      protonMesh.setMatrixAt(idx, _dummy.matrix);
    });
    protonMesh.instanceMatrix.needsUpdate = true;
    protonMesh.computeBoundingSphere();
    protonMesh.userData = {
      inspectTitle: `Núcleo Atómico · ${element.name}`,
      inspectDetail: `${element.number} Protones (+) · ${element.neutrons} Neutrones (0) · Masa ${element.atomicMass.toFixed(3)} u`,
    };
    inspectables.push(protonMesh);
    nucleusGroup.add(protonMesh);
  }

  if (neutronPts.length > 0) {
    const neutronMesh = new THREE.InstancedMesh(nucleonGeo, neutronMat, neutronPts.length);
    neutronPts.forEach((p, idx) => {
      _dummy.position.copy(p);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      neutronMesh.setMatrixAt(idx, _dummy.matrix);
    });
    neutronMesh.instanceMatrix.needsUpdate = true;
    neutronMesh.computeBoundingSphere();
    neutronMesh.userData = {
      inspectTitle: `Núcleo Atómico · Neutrones`,
      inspectDetail: `${element.neutrons} Neutrones estabilizando ${element.number} Protones`,
    };
    inspectables.push(neutronMesh);
    nucleusGroup.add(neutronMesh);
  }

  // Translucent nuclear force halo
  const haloGeo = regGeo(new THREE.SphereGeometry(clusterRadius + nucleonRadius * 1.4, 32, 32));
  const haloMat = regMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(element.cpkHex),
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    })
  );
  nucleusGroup.add(new THREE.Mesh(haloGeo, haloMat));

  // ============================================================================
  // MODE: QUANTUM ORBITALS (s, p, d, f Spherical Harmonics + Probability Cloud)
  // ============================================================================
  if (mode === 'quantum') {
    const lobesGroup = new THREE.Group();
    root.add(lobesGroup);

    // Slender Cartesian reference axes (X, Y, Z) for spherical harmonic orientation
    const axisLen = 6.2;
    const axisMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.65,
      })
    );
    const axisX = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.012, axisLen, 8)), axisMat);
    axisX.rotation.z = Math.PI / 2;
    const axisY = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.012, axisLen, 8)), axisMat);
    const axisZ = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.012, axisLen, 8)), axisMat);
    axisZ.rotation.x = Math.PI / 2;
    root.add(axisX, axisY, axisZ);

    const posPhaseMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(element.cpkHex),
        emissive: new THREE.Color(element.cpkHex),
        emissiveIntensity: 0.25,
        roughness: 0.14,
        metalness: 0.1,
        transmission: isSoftwareGl ? 0 : 0.65,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 0.72,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    const negPhaseMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.2,
        roughness: 0.18,
        metalness: 0.1,
        transmission: isSoftwareGl ? 0 : 0.6,
        transparent: true,
        opacity: isSoftwareGl ? 0.3 : 0.62,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );

    const wireMat = regMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(element.cpkHex),
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      })
    );

    const lobeKinds: Array<'s' | 'px' | 'py' | 'pz' | 'd1' | 'd2' | 'f'> =
      element.block === 's'
        ? ['s']
        : element.block === 'p'
        ? ['px', 'py', 'pz']
        : element.block === 'd'
        ? ['d1', 'd2']
        : ['f', 'd2'];

    lobeKinds.forEach((kind, idx) => {
      const geo = regGeo(buildHarmonicLobeGeometry(element.block, kind));
      const mesh = new THREE.Mesh(geo, idx % 2 === 0 ? posPhaseMat : negPhaseMat);
      mesh.renderOrder = 2 + idx;
      if (kind === 'd1') mesh.rotation.z = Math.PI / 4;
      mesh.userData = {
        inspectTitle: `Orbital Cuántico · Bloque ${element.block.toUpperCase()}`,
        inspectDetail: `Configuración: ${element.electronConfig} · Función de onda ψ(r,θ,φ)`,
      };
      inspectables.push(mesh);
      lobesGroup.add(mesh);

      const cage = new THREE.Mesh(geo, wireMat);
      cage.rotation.copy(mesh.rotation);
      lobesGroup.add(cage);
    });

    // Probability density cloud points (InstancedMesh)
    const cloudCount = 520;
    const cloudGeo = regGeo(new THREE.SphereGeometry(0.032, 8, 8));
    const cloudMat = regMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(element.cpkHex),
        transparent: true,
        opacity: 0.8,
      })
    );
    const quantumCloud = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < cloudCount; i++) {
      const u = (i + 0.5) / cloudCount;
      const y = 1 - 2 * u;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;

      let amp = 1.6;
      if (element.block === 'p') amp = 1.2 + 1.4 * Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
      else if (element.block === 'd') amp = 1.1 + 1.6 * Math.abs(x * y + z * z * 0.5);
      else if (element.block === 'f') amp = 1.1 + 2.1 * Math.abs(x * y * z) * 2.2;

      const radialSpread = (0.55 + ((i * 73) % 100) / 140) * amp;
      _dummy.position.set(x * radialSpread, y * radialSpread, z * radialSpread);
      _dummy.scale.setScalar(0.6 + ((i * 19) % 10) * 0.07);
      _dummy.updateMatrix();
      quantumCloud.setMatrixAt(i, _dummy.matrix);
    }
    quantumCloud.instanceMatrix.needsUpdate = true;
    quantumCloud.computeBoundingSphere();
    root.add(quantumCloud);

    return {
      root,
      nucleusGroup,
      electronInstanced: null,
      electronItems,
      quantumCloud,
      quantumLobes: lobesGroup,
      gasMolecules: null,
      explodableLayers,
      inspectables,
      disposables: { geometries, materials, textures },
    };
  }

  // ============================================================================
  // MODE: BOHR 3D & EXPLODED LAYERS
  // ============================================================================
  const shellCount = element.shells.length;
  const minOrbitR = Math.max(1.38, clusterRadius + 0.65);
  const maxOrbitR = 3.45;
  const stepR = shellCount > 1 ? (maxOrbitR - minOrbitR) / (shellCount - 1) : 0;

  const coreOrbitMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.28,
      transparent: true,
      opacity: 0.65,
    })
  );
  const valenceOrbitMat = regMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(element.cpkHex),
      emissive: new THREE.Color(element.cpkHex),
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.2,
    })
  );

  // Axial guide rod for Exploded View
  if (mode === 'exploded') {
    const rodLen = Math.max(4.5, shellCount * 1.15);
    const rodGeo = regGeo(new THREE.CylinderGeometry(0.018, 0.018, rodLen, 12));
    rodGeo.rotateX(Math.PI / 2);
    const rodMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.5,
      })
    );
    root.add(new THREE.Mesh(rodGeo, rodMat));
  }

  const totalElectrons = element.shells.reduce((a, b) => a + b, 0);
  const electronGeo = regGeo(new THREE.SphereGeometry(0.088, 16, 16));
  const electronMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      metalness: 0.25,
      roughness: 0.15,
    })
  );
  const electronInstanced = new THREE.InstancedMesh(electronGeo, electronMat, totalElectrons);
  electronInstanced.frustumCulled = false;

  const shellLetters = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
  const coreColor = new THREE.Color('#38BDF8');
  const valenceColor = new THREE.Color(element.cpkHex);

  let eIdx = 0;
  element.shells.forEach((countInShell, sIdx) => {
    const isValence = sIdx === shellCount - 1;
    const radius = minOrbitR + sIdx * stepR;

    const shellGroup = new THREE.Group();
    const tilt =
      mode === 'exploded'
        ? new THREE.Euler(0, 0, 0)
        : new THREE.Euler(
            ((sIdx * 37) % 100) * 0.012 - 0.55,
            ((sIdx * 53) % 100) * 0.015 - 0.7,
            ((sIdx * 19) % 100) * 0.01 - 0.45
          );
    shellGroup.rotation.copy(tilt);

    const targetZ = mode === 'exploded' ? (sIdx + 1) * 0.72 - (shellCount * 0.32) : 0;
    explodableLayers.push({
      object: shellGroup,
      baseZ: 0,
      targetZ,
    });

    if (showOrbits) {
      const ringGeo = regGeo(
        new THREE.TorusGeometry(radius, isValence ? 0.022 : 0.013, 12, 96)
      );
      const ringMesh = new THREE.Mesh(ringGeo, isValence ? valenceOrbitMat : coreOrbitMat);
      ringMesh.userData = {
        inspectTitle: `Capa ${shellLetters[sIdx] ?? sIdx + 1} (n=${sIdx + 1})`,
        inspectDetail: `${countInShell} ${countInShell === 1 ? 'electrón' : 'electrones'}${isValence ? ' · Capa de valencia' : ' · Capa interna'}`,
      };
      inspectables.push(ringMesh);
      shellGroup.add(ringMesh);
    }

    root.add(shellGroup);

    const speed = (1.35 - sIdx * 0.13) * (sIdx % 2 === 0 ? 1 : -1);
    for (let k = 0; k < countInShell; k++) {
      const angle = (k / countInShell) * Math.PI * 2;
      electronItems.push({
        shellIndex: sIdx,
        radius,
        angle,
        speed,
        tiltEuler: tilt,
        isValence,
        scale: isValence ? 1.18 : 0.92,
      });
      electronInstanced.setColorAt(eIdx, isValence ? valenceColor : coreColor);
      eIdx++;
    }
  });

  if (mode === 'exploded') {
    explodableLayers.push({
      object: nucleusGroup,
      baseZ: 0,
      targetZ: -(shellCount * 0.38),
    });
  }

  if (electronInstanced.instanceColor) {
    electronInstanced.instanceColor.needsUpdate = true;
  }
  electronInstanced.userData = {
    inspectTitle: `Nube Electrónica · ${totalElectrons} e⁻`,
    inspectDetail: `Distribución por capas: ${element.shells.join(' · ')}`,
  };
  inspectables.push(electronInstanced);
  root.add(electronInstanced);

  return {
    root,
    nucleusGroup,
    electronInstanced,
    electronItems,
    quantumCloud: null,
    quantumLobes: null,
    gasMolecules: null,
    explodableLayers,
    inspectables,
    disposables: { geometries, materials, textures },
  };
}

export function disposeBuiltScene(built: BuiltAtomScene | null) {
  if (!built) return;
  built.disposables.geometries.forEach((g) => g.dispose());
  built.disposables.materials.forEach((m) => m.dispose());
  built.disposables.textures.forEach((t) => t.dispose());
}
