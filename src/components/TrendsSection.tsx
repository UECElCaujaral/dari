import { useMemo, useState } from 'react';
import { CATEGORY_META, ELEMENTS } from '../data/elements';
import type { ChemicalElement } from '../types/element';

interface TrendsSectionProps {
  selectedElement: ChemicalElement;
  onSelectElement: (el: ChemicalElement) => void;
}

type TrendMetricKey = 'atomicRadius' | 'electronegativity' | 'ionizationEnergy' | 'meltingPoint' | 'density';

const METRICS: Array<{
  key: TrendMetricKey;
  label: string;
  unit: string;
  description: string;
}> = [
  {
    key: 'atomicRadius',
    label: 'Radio atómico',
    unit: 'pm',
    description: 'Distancia media del núcleo a la capa de valencia. Disminuye hacia la derecha en cada periodo y crece al descender por los grupos.',
  },
  {
    key: 'electronegativity',
    label: 'Electronegatividad',
    unit: 'Pauling',
    description: 'Capacidad de un átomo para atraer electrones en un enlace químico. Alcanza su máximo en el Flúor (3.98) y su mínimo en el Francio (0.70).',
  },
  {
    key: 'ionizationEnergy',
    label: 'Energía de ionización',
    unit: 'eV',
    description: 'Energía mínima requerida para arrancar el electrón más externo en estado gaseoso. Culmina en los gases nobles como el Helio (24.59 eV).',
  },
  {
    key: 'meltingPoint',
    label: 'Punto de fusión',
    unit: 'K',
    description: 'Temperatura de transición sólido-líquido. Los metales refractarios del bloque d como el Wolframio (3695 K) lideran la escala térmica.',
  },
  {
    key: 'density',
    label: 'Densidad estándar',
    unit: 'g/cm³',
    description: 'Relación masa/volumen a presión atmosférica. El Osmio (22.59 g/cm³) y el Iridio (22.56 g/cm³) presentan la mayor densidad natural.',
  },
];

export function TrendsSection({ selectedElement, onSelectElement }: TrendsSectionProps) {
  const [metricKey, setMetricKey] = useState<TrendMetricKey>('ionizationEnergy');
  const [hoveredEl, setHoveredEl] = useState<ChemicalElement | null>(null);

  const metric = METRICS.find((m) => m.key === metricKey)!;

  const { points, maxVal, pathD } = useMemo(() => {
    const valid = ELEMENTS.map((el) => ({
      el,
      val: el[metricKey],
    })).filter((d): d is { el: ChemicalElement; val: number } => d.val !== null);

    const max = Math.max(...valid.map((d) => d.val), 1);

    const W = 1080;
    const H = 300;
    const padL = 56;
    const padR = 24;
    const padT = 20;
    const padB = 34;

    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = valid.map(({ el, val }) => {
      const x = padL + ((el.number - 1) / 117) * plotW;
      const y = padT + plotH - (val / max) * plotH;
      return { el, val, x, y };
    });

    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return { points: pts, maxVal: max, pathD: d };
  }, [metricKey]);

  const activePoint =
    points.find((p) => p.el.number === (hoveredEl?.number ?? selectedElement.number)) ?? null;

  return (
    <section id="tendencias" className="bg-[#090D16] py-12 lg:py-16">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Análisis Comparativo · Z = 1 a Z = 118
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-50">
              Tendencias Periódicas
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              {metric.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0F1420] p-1">
            {METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetricKey(m.key)}
                className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  metricKey === m.key
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Chart Container */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-[#07090E] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono font-semibold text-slate-200">
                {metric.label} ({metric.unit})
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">
                Haz clic en cualquier punto para abrir ese elemento en el Visor 3D
              </span>
            </div>
            {activePoint && (
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="text-cyan-400 font-semibold">
                  {activePoint.el.name} ({activePoint.el.symbol}, Z={activePoint.el.number})
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-100 font-bold">
                  {activePoint.val} {metric.unit}
                </span>
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 1080 300"
              className="w-full min-w-[720px] h-auto select-none"
              role="img"
              aria-label={`Gráfico de tendencia periódica de ${metric.label}`}
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 20 + (1 - t) * 246;
                const valLabel = (maxVal * t).toFixed(maxVal < 10 ? 1 : 0);
                return (
                  <g key={`y-${t}`}>
                    <line
                      x1={56}
                      y1={y}
                      x2={1056}
                      y2={y}
                      stroke="#1E293B"
                      strokeDasharray={t === 0 ? undefined : '3 4'}
                      strokeWidth={1}
                    />
                    <text
                      x={48}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 font-mono text-[10px]"
                    >
                      {valLabel}
                    </text>
                  </g>
                );
              })}

              {/* Period markers along X axis */}
              {[1, 2, 10, 18, 36, 54, 86, 118].map((z) => {
                const x = 56 + ((z - 1) / 117) * 1000;
                return (
                  <g key={`x-${z}`}>
                    <line
                      x1={x}
                      y1={20}
                      x2={x}
                      y2={266}
                      stroke="#1E293B"
                      strokeWidth={1}
                      opacity={0.5}
                    />
                    <text
                      x={x}
                      y={284}
                      textAnchor="middle"
                      className="fill-slate-500 font-mono text-[10px]"
                    >
                      Z={z}
                    </text>
                  </g>
                );
              })}

              {/* Trend polyline */}
              <path
                d={pathD}
                fill="none"
                stroke="#06B6D4"
                strokeOpacity={0.55}
                strokeWidth={1.75}
              />

              {/* Active crosshair vertical guide */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={20}
                  x2={activePoint.x}
                  y2={266}
                  stroke="#22D3EE"
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
              )}

              {/* Data points */}
              {points.map((pt) => {
                const isSelected = pt.el.number === selectedElement.number;
                const isHovered = pt.el.number === hoveredEl?.number;
                const color = CATEGORY_META[pt.el.category].accentHex;
                return (
                  <circle
                    key={pt.el.number}
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected || isHovered ? 5.5 : 3.2}
                    fill={isSelected ? '#22D3EE' : color}
                    stroke={isSelected || isHovered ? '#F8FAFC' : '#07090E'}
                    strokeWidth={isSelected || isHovered ? 1.8 : 0.8}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredEl(pt.el)}
                    onMouseLeave={() => setHoveredEl(null)}
                    onClick={() => onSelectElement(pt.el)}
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
