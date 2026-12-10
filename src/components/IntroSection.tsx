import { useState } from 'react';
import { ArrowDown, Box } from 'lucide-react';
import { ELEMENTS_BY_NUMBER } from '../data/elements';
import type { AtomViewMode } from '../types/element';
import { IntroHeroCanvas } from './IntroHeroCanvas';

interface IntroSectionProps {
  onExploreTable: () => void;
  onOpenElementInStudio: (elementNumber: number, mode?: AtomViewMode) => void;
}

const SHOWCASE_ELEMENTS = [6, 10, 79] as const;

export function IntroSection({ onExploreTable, onOpenElementInStudio }: IntroSectionProps) {
  const [heroElementNumber, setHeroElementNumber] = useState<number>(6);
  const [heroMode, setHeroMode] = useState<AtomViewMode>('bohr');

  const heroElement = ELEMENTS_BY_NUMBER.get(heroElementNumber)!;

  return (
    <section
      id="intro"
      className="relative overflow-hidden border-b border-slate-800/80 bg-[#07090E] bg-[radial-gradient(ellipse_at_75%_20%,rgba(6,182,212,0.09),transparent_55%)]"
    >
      <div className="mx-auto max-w-[1440px] px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Two-Column Hero Split (items-stretch for balanced desktop height) */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Narrative & Orientation Column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-cyan-400">
                <span>Química Cuántica y Estructural</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-400">Del Hidrógeno (Z=1) al Oganesón (Z=118)</span>
              </div>

              <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] text-balance">
                La arquitectura tridimensional de cada elemento químico.
              </h1>

              <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-slate-300">
                Toda la materia visible del universo se construye combinando 118 piezas fundamentales. Explora la tabla periódica completa en un laboratorio espacial interactivo: inspecciona núcleos con protones y neutrones reales, capas electrónicas de Bohr, orbitales cuánticos s, p, d y f, y redes cristalinas en 3D.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreTable}
                  className="flex h-11 items-center gap-2 rounded-lg bg-cyan-500 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                  <span>Explorar Tabla Periódica</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenElementInStudio(heroElement.number, heroMode)}
                  className="flex h-11 items-center gap-2 rounded-lg border border-slate-700 bg-[#0F1420] px-5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <Box className="h-4 w-4 text-cyan-400" />
                  <span>Abrir {heroElement.name} en Visor 3D</span>
                </button>
              </div>
            </div>

            {/* Interactive Preview Switcher inside Intro */}
            <div className="border-t border-slate-800/80 pt-6">
              <p className="text-xs font-medium text-slate-400">
                Vista previa interactiva en vivo — arrastra el modelo derecho para rotar
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0F1420] p-1">
                  {SHOWCASE_ELEMENTS.map((num) => {
                    const el = ELEMENTS_BY_NUMBER.get(num)!;
                    const active = heroElementNumber === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setHeroElementNumber(num)}
                        className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {el.name} ({el.symbol})
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0F1420] p-1">
                  {(
                    [
                      { id: 'bohr', label: 'Bohr 3D' },
                      { id: 'quantum', label: 'Cuántico' },
                      { id: 'crystal', label: 'Cristal' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroMode(m.id)}
                      className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        heroMode === m.id
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live 3D Showcase Column */}
          <div className="relative min-h-[380px] lg:min-h-[480px] lg:col-span-6 overflow-hidden rounded-xl border border-slate-800 bg-[#07090E]">
            <IntroHeroCanvas element={heroElement} mode={heroMode} />

            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold tabular-nums text-cyan-400">
                  Z = {heroElement.number} · {heroElement.electronConfig}
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold text-slate-100">
                  {heroElement.name}
                </p>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {heroElement.atomicMass.toFixed(3)} u
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-400">
              <span>Capas: {heroElement.shells.join(' · ')}</span>
              <span>Arrastra para rotar 360°</span>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI & Architecture Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-8 lg:grid-cols-4 lg:gap-8">
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-50">118</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Elementos IUPAC completos</p>
            <p className="mt-0.5 text-xs text-slate-500">Con nucleones y capas exactas</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-cyan-400">4 Modos</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Modelos 3D interactivos</p>
            <p className="mt-0.5 text-xs text-slate-500">Bohr, Cuántico, Cristal y Explosionado</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-50">0 – 6000 K</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Simulador térmico de fase</p>
            <p className="mt-0.5 text-xs text-slate-500">Transiciones sólido, líquido y gas</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-amber-400">s · p · d · f</p>
            <p className="mt-1 text-sm font-medium text-slate-300">Armónicos esféricos 3D</p>
            <p className="mt-0.5 text-xs text-slate-500">Nubes de probabilidad por bloque</p>
          </div>
        </div>

        {/* 3-Step Guided Orientation */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-800/60 pt-8 md:grid-cols-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              01. Navega y filtra la tabla
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Busca por nombre, símbolo o número atómico, filtra por serie química o desliza el control térmico para ver qué elementos funden o hierven.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              02. Inspecciona cada átomo en 3D
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Pasa el cursor sobre el núcleo, las capas de electrones o la celda cristalina para identificar su estructura y cambiar de perspectiva libremente.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              03. Analiza las tendencias periódicas
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Visualiza cómo varían el radio atómico, la electronegatividad y la energía de ionización a lo largo de los 7 periodos.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
