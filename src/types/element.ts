export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type ElementBlock = 's' | 'p' | 'd' | 'f';

export type ElementPhase = 'Sólido' | 'Líquido' | 'Gas';

export type CrystalStructure =
  | 'bcc'
  | 'fcc'
  | 'hcp'
  | 'diamond'
  | 'sc'
  | 'rhombohedral'
  | 'orthorhombic'
  | 'tetragonal'
  | 'monoclinic'
  | 'molecular'
  | 'gas-plasma';

export interface CategoryMeta {
  id: ElementCategory;
  label: string;
  shortLabel: string;
  accentHex: string;
  borderClass: string;
  textClass: string;
  cellBgClass: string;
}

export interface ChemicalElement {
  number: number;
  symbol: string;
  name: string;
  atomicMass: number;
  neutrons: number;
  category: ElementCategory;
  block: ElementBlock;
  group: number;
  period: number;
  xpos: number;
  ypos: number;
  shells: number[];
  electronConfig: string;
  electronegativity: number | null;
  atomicRadius: number | null; // pm
  ionizationEnergy: number | null; // eV
  meltingPoint: number | null; // K
  boilingPoint: number | null; // K
  density: number | null; // g/cm3
  phase: ElementPhase;
  crystal: CrystalStructure;
  cpkHex: string;
  specimenColor: string;
  metalness: number;
  roughness: number;
  transmissive?: boolean;
  emissiveGlow?: string;
  discoveredBy: string;
  discoveryYear: string;
  summary: string;
  applications: string[];
}

export type AtomViewMode = 'bohr' | 'quantum' | 'crystal' | 'exploded';

export type CameraPreset = 'isometric' | 'front' | 'top';
