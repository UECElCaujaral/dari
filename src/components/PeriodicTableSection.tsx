import { useMemo, useState } from 'react';
import { Flame, Search, Snowflake, X } from 'lucide-react';
import { CATEGORY_META, ELEMENTS, ELEMENTS_BY_NUMBER, getPhaseAtTemp } from '../data/elements';
import type { ChemicalElement, ElementCategory, ElementPhase } from '../types/element';

const FEATURED_NUMBERS = [1, 6, 10, 26, 29, 79, 92, 118];

interface PeriodicTableSectionProps {
  selectedElement: ChemicalElement;
  onSelectElement: (element: ChemicalElement) => void;
}

const ALL_CATEGORIES = Object.values(CATEGORY_META);

export function PeriodicTableSection({
  selectedElement,
  onSelectElement,
}: PeriodicTableSectionProps) {
  const [query, setQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<ElementCategory | 'all'>('all');
  const [phaseFilter, setPhaseFilter] = useState<ElementPhase | 'all'>('all');
  const [temperatureK, setTemperatureK] = useState<number>(298);
  const [hoveredEl, setHoveredEl] = useState<ChemicalElement | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingSet = useMemo(() => {
    const set = new Set<number>();
    for (const el of ELEMENTS) {
      const phaseAtTemp = getPhaseAtTemp(el, temperatureK);
      const matchesCat = activeCategory === 'all' || el.category === activeCategory;
      const matchesPhase = phaseFilter === 'all' || phaseAtTemp === phaseFilter;
      const matchesSearch =
        normalizedQuery.length === 0 ||
        el.name.toLowerCase().includes(normalizedQuery) ||
        el.symbol.toLowerCase().includes(normalizedQuery) ||
        String(el.number) === normalizedQuery;

      if (matchesCat && matchesPhase && matchesSearch) {
        set.add(el.number);
      }
    }
    return set;
  }, [activeCategory, phaseFilter, temperatureK, normalizedQuery]);

  const phaseCounts = useMemo(() => {
    const counts = { Sólido: 0, Líquido: 0, Gas: 0 };
    for (const el of ELEMENTS) {
      counts[getPhaseAtTemp(el, temperatureK)]++;
    }
    return counts;
  }, [temperatureK]);

  const previewEl = hoveredEl ?? selectedElement;
  const previewPhase = getPhaseAtTemp(previewEl, temperatureK);
  const tempCelsius = Math.round(temperatureK - 273.15);

  return (
    <section id="tabla" className="border-b border-slate-800/80 bg-[#090D16] py-12 lg:py-16">
      <div className="mx-auto max-w-[1440px] px-6">
        {/* Section Header + Live Hovered Preview Readout */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Sistema Periódico Completo · 18 Grupos y 7 Periodos
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-50">
              Tabla Periódica Interactiva
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Haz clic en cualquier elemento para cargar su modelo tridimensional detallado y su ficha físico-química en el visor inferior.
            </p>
          </div>

          {/* Live Hover / Active Element Quick Readout */}
          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#0F1420] px-4 py-3">
            <div
              className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-700/80 bg-[#07090E]"
              style={{ borderColor: `${previewEl.cpkHex}66` }}
            >
              <span className="font-mono text-[10px] leading-none text-slate-400 tabular-nums">
                {previewEl.number}
              </span>
              <span className="font-display text-xl font-bold leading-tight text-slate-50">
                {previewEl.symbol}
              </span>
            </div>
            <div className="min-w-[190px]">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span style={{ color: previewEl.cpkHex }} className="font-medium">
                  {CATEGORY_META[previewEl.category].shortLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{previewPhase}</span>
              </div>
              <p className="font-display text-base font-semibold text-slate-100">
                {previewEl.name}
              </p>
              <p className="font-mono text-xs text-slate-400 tabular-nums">
                {previewEl.atomicMass.toFixed(3)} u · {previewEl.electronConfig}
              </p>
            </div>
          </div>
        </div>

        {/* Controls Bar: Search, Phase Filter, Temperature Simulator */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0F1420] p-4 lg:grid-cols-12 lg:items-center">
          {/* Search Input */}
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, símbolo o Z (ej. Oro, Fe, 79)..."
              aria-label="Buscar elemento químico"
              className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#07090E] pr-9 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Phase Segmented Control */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#07090E] p-1 lg:col-span-4">
            {(
              [
                { id: 'all', label: `Todos (${ELEMENTS.length})` },
                { id: 'Sólido', label: `Sólido (${phaseCounts.Sólido})` },
                { id: 'Líquido', label: `Líquido (${phaseCounts.Líquido})` },
                { id: 'Gas', label: `Gas (${phaseCounts.Gas})` },
              ] as const
            ).map((ph) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => setPhaseFilter(ph.id)}
                className={`h-8 flex-1 rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  phaseFilter === ph.id
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {ph.label}
              </button>
            ))}
          </div>

          {/* Temperature Simulator Slider */}
          <div className="flex flex-col gap-1.5 lg:col-span-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                {temperatureK < 273 ? (
                  <Snowflake className="h-3.5 w-3.5 text-sky-400" />
                ) : (
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>Temperatura simulada:</span>
              </span>
              <span className="font-mono font-semibold tabular-nums text-cyan-300">
                {temperatureK} K ({tempCelsius >= 0 ? `+${tempCelsius}` : tempCelsius} °C)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={6000}
                step={5}
                value={temperatureK}
                onChange={(e) => setTemperatureK(Number(e.target.value))}
                aria-label="Temperatura en Kelvin"
                className="h-1.5 w-full cursor-pointer accent-cyan-500"
              />
              <button
                type="button"
                onClick={() => setTemperatureK(298)}
                className="h-7 rounded border border-slate-700 px-2 font-mono text-[11px] text-slate-300 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
              >
                298 K
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Series / Category Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`h-8 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === 'all'
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-800 bg-[#0F1420] text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Todas las series (118)
          </button>
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(active ? 'all' : cat.id)}
                className={`flex h-8 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-400 bg-slate-800 text-white'
                    : 'border-slate-800 bg-[#0F1420] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: cat.accentHex }}
                />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Iconic Elements Quick-Jump Bar */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/60 pt-3 text-xs">
          <span className="text-slate-400">Acceso rápido:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {FEATURED_NUMBERS.map((num) => {
              const el = ELEMENTS_BY_NUMBER.get(num)!;
              const isSelected = selectedElement.number === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onSelectElement(el)}
                  className={`h-7 rounded-md border px-2.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200 font-semibold'
                      : 'border-slate-800 bg-[#07090E] text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {el.symbol} · {el.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 18-Column IUPAC Periodic Table Grid */}
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="min-w-[1060px] grid grid-cols-[repeat(18,minmax(0,1fr))] gap-1.5">
            {/* Group numbers 1..18 */}
            {Array.from({ length: 18 }, (_, i) => (
              <div
                key={`grp-${i + 1}`}
                style={{ gridColumn: i + 1, gridRow: 1 }}
                className="pb-1 text-center font-mono text-[11px] font-medium tabular-nums text-slate-500"
              >
                {i + 1}
              </div>
            ))}

            {/* Lanthanide / Actinide Bridge Markers */}
            <div
              style={{ gridColumn: 3, gridRow: 7 }}
              className="flex flex-col items-center justify-center rounded-md border border-dashed border-pink-500/35 bg-pink-950/15 p-1 text-center"
            >
              <span className="font-mono text-[10px] font-semibold text-pink-300 tabular-nums">
                57–71
              </span>
              <span className="text-[9px] text-pink-400/80">Lantánidos</span>
            </div>
            <div
              style={{ gridColumn: 3, gridRow: 8 }}
              className="flex flex-col items-center justify-center rounded-md border border-dashed border-rose-500/35 bg-rose-950/15 p-1 text-center"
            >
              <span className="font-mono text-[10px] font-semibold text-rose-300 tabular-nums">
                89–103
              </span>
              <span className="text-[9px] text-rose-400/80">Actínidos</span>
            </div>

            {/* Series row labels */}
            <div
              style={{ gridColumn: '1 / span 2', gridRow: 10 }}
              className="flex items-center justify-end pr-2 font-mono text-[11px] text-pink-400/90"
            >
              57–71
            </div>
            <div
              style={{ gridColumn: '1 / span 2', gridRow: 11 }}
              className="flex items-center justify-end pr-2 font-mono text-[11px] text-rose-400/90"
            >
              89–103
            </div>

            {/* All 118 Element Cells */}
            {ELEMENTS.map((el) => {
              const meta = CATEGORY_META[el.category];
              const isSelected = selectedElement.number === el.number;
              const isMatch = matchingSet.has(el.number);
              const phase = getPhaseAtTemp(el, temperatureK);

              return (
                <button
                  key={el.number}
                  type="button"
                  onClick={() => onSelectElement(el)}
                  onMouseEnter={() => setHoveredEl(el)}
                  onMouseLeave={() => setHoveredEl(null)}
                  style={{
                    gridColumn: el.xpos,
                    gridRow: el.ypos + 1,
                    borderColor: isSelected ? '#22D3EE' : undefined,
                    borderTopColor: isSelected ? '#22D3EE' : meta.accentHex,
                    borderTopWidth: '2px',
                  }}
                  title={`${el.number} · ${el.name} (${el.symbol}) — ${phase} a ${temperatureK} K`}
                  className={`group relative flex min-h-[66px] flex-col justify-between rounded-md border p-1.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    meta.borderClass
                  } ${meta.cellBgClass} ${
                    isSelected
                      ? 'ring-2 ring-cyan-400 bg-slate-800/95 z-10 scale-[1.04] shadow-lg shadow-cyan-950/50'
                      : 'hover:z-10 hover:scale-[1.03]'
                  } ${isMatch ? 'opacity-100' : 'opacity-20 grayscale'}`}
                >
                  <div className="flex items-center justify-between gap-0.5">
                    <span className="font-mono text-[10px] font-medium leading-none tabular-nums text-slate-300">
                      {el.number}
                    </span>
                    <span
                      className="font-mono text-[9px] leading-none font-semibold"
                      style={{
                        color:
                          phase === 'Gas'
                            ? '#38BDF8'
                            : phase === 'Líquido'
                            ? '#F59E0B'
                            : '#94A3B8',
                      }}
                    >
                      {phase === 'Gas' ? 'G' : phase === 'Líquido' ? 'L' : 'S'}
                    </span>
                  </div>

                  <div className="my-0.5 font-display text-lg font-bold leading-none tracking-tight text-slate-50">
                    {el.symbol}
                  </div>

                  <div className="truncate text-[10px] leading-tight text-slate-300">
                    {el.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Phase Key Legend (Clean unboxed typography) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/60 pt-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Estado a <strong className="font-mono tabular-nums text-slate-200">{temperatureK} K</strong>:
            </span>
            <span className="font-mono text-slate-300">
              <strong className="text-slate-400">S</strong> = Sólido
            </span>
            <span className="font-mono text-slate-300">
              <strong className="text-amber-400">L</strong> = Líquido
            </span>
            <span className="font-mono text-slate-300">
              <strong className="text-sky-400">G</strong> = Gas
            </span>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            Mostrando {matchingSet.size} de 118 elementos
          </span>
        </div>
      </div>
    </section>
  );
}
