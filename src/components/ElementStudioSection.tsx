import { CATEGORY_META, CRYSTAL_LABELS } from '../data/elements';
import type { AtomViewMode, ChemicalElement } from '../types/element';
import { AtomStudioCanvas } from './AtomStudioCanvas';

interface ElementStudioSectionProps {
  element: ChemicalElement;
  mode: AtomViewMode;
  onModeChange: (mode: AtomViewMode) => void;
  onSelectElementNumber: (num: number) => void;
}

const SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

function formatKelvinAndCelsius(k: number | null): string {
  if (k === null) return 'No determinado';
  const c = k - 273.15;
  return `${k.toFixed(1)} K (${c >= 0 ? '+' : ''}${c.toFixed(1)} °C)`;
}

export function ElementStudioSection({
  element,
  mode,
  onModeChange,
  onSelectElementNumber,
}: ElementStudioSectionProps) {
  const catMeta = CATEGORY_META[element.category];
  const totalElectrons = element.shells.reduce((a, b) => a + b, 0);

  return (
    <section id="visor-3d" className="border-b border-slate-800/80 bg-[#07090E] py-12 lg:py-16">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Estudio Atómico Tridimensional · Inspección Interactiva
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-50">
              Visor 3D y Ficha de {element.name}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span style={{ color: catMeta.accentHex }} className="font-medium">
              {catMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Periodo {element.period} · Grupo {element.group}
            </span>
          </div>
        </div>

        {/* Asymmetric Split Console: 8-col 3D Stage + 4-col Scientific Dossier */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* 3D Viewport Frame (zero overlapping side panels inside) */}
          <div className="lg:col-span-8 overflow-hidden rounded-xl border border-slate-800 bg-[#07090E]">
            <AtomStudioCanvas
              element={element}
              mode={mode}
              onModeChange={onModeChange}
              onSelectElementNumber={onSelectElementNumber}
            />
          </div>

          {/* Right Scientific Dossier Column */}
          <aside className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0F1420] p-6">
            <div>
              {/* Header Identity */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-semibold text-cyan-400 tabular-nums">
                      #{element.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{element.phase} a 298 K</span>
                    <span aria-hidden="true">·</span>
                    <span>Bloque {element.block}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-50">
                    {element.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-slate-400">
                    {element.electronConfig}
                  </p>
                </div>
                <div
                  className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border bg-[#07090E]"
                  style={{ borderColor: `${catMeta.accentHex}70` }}
                >
                  <span className="font-display text-2xl font-bold leading-none text-slate-50">
                    {element.symbol}
                  </span>
                  <span className="mt-1 font-mono text-[10px] tabular-nums text-slate-400">
                    {element.atomicMass.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="mt-5 text-sm leading-relaxed text-slate-300">
                {element.summary}
              </p>

              {/* Subatomic & Shell Breakdown */}
              <div className="mt-6 border-t border-slate-800/80 pt-5">
                <h4 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Composición Subatómica y Capas
                </h4>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-[#07090E] p-2.5 border border-slate-800/70">
                    <p className="font-mono text-lg font-bold tabular-nums text-rose-400">
                      {element.number}
                    </p>
                    <p className="text-[11px] text-slate-400">Protones</p>
                  </div>
                  <div className="rounded-lg bg-[#07090E] p-2.5 border border-slate-800/70">
                    <p className="font-mono text-lg font-bold tabular-nums text-slate-200">
                      {element.neutrons}
                    </p>
                    <p className="text-[11px] text-slate-400">Neutrones</p>
                  </div>
                  <div className="rounded-lg bg-[#07090E] p-2.5 border border-slate-800/70">
                    <p className="font-mono text-lg font-bold tabular-nums text-cyan-400">
                      {totalElectrons}
                    </p>
                    <p className="text-[11px] text-slate-400">Electrones</p>
                  </div>
                </div>

                {/* Shell chips row */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {element.shells.map((count, idx) => (
                    <div
                      key={`shell-${idx}`}
                      className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#07090E] px-2.5 py-1 font-mono text-xs tabular-nums"
                    >
                      <span className="text-slate-500">{SHELL_NAMES[idx] ?? idx + 1}</span>
                      <span className="font-semibold text-slate-100">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Precision Data Table */}
              <div className="mt-6 border-t border-slate-800/80 pt-5">
                <h4 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Propiedades Físico-Químicas
                </h4>
                <dl className="mt-3 divide-y divide-slate-800/70 text-xs">
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Masa atómica</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {element.atomicMass.toFixed(4)} u
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Estructura cristalina</dt>
                    <dd className="font-medium text-right text-slate-200">
                      {CRYSTAL_LABELS[element.crystal]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Electronegatividad</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {element.electronegativity !== null ? `${element.electronegativity.toFixed(2)} Pauling` : 'N/D'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Radio atómico</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {element.atomicRadius !== null ? `${element.atomicRadius} pm` : 'N/D'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Energía de ionización</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {element.ionizationEnergy !== null ? `${element.ionizationEnergy.toFixed(3)} eV` : 'N/D'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Densidad</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {element.density !== null ? `${element.density} g/cm³` : 'N/D'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Punto de fusión</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {formatKelvinAndCelsius(element.meltingPoint)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Punto de ebullición</dt>
                    <dd className="font-mono font-medium tabular-nums text-slate-100">
                      {formatKelvinAndCelsius(element.boilingPoint)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Discovery & Applications Footer inside Dossier */}
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="text-xs text-slate-400">
                <span className="font-medium text-slate-300">Descubrimiento:</span>{' '}
                {element.discoveredBy} ({element.discoveryYear})
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-slate-300">Aplicaciones principales:</p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-400">
                  {element.applications.map((app) => (
                    <li key={app} className="flex items-baseline gap-2">
                      <span className="text-cyan-500">·</span>
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
