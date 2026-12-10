/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { ELEMENTS_BY_NUMBER } from './data/elements';
import { ElementStudioSection } from './components/ElementStudioSection';
import { IntroSection } from './components/IntroSection';
import { Navbar } from './components/Navbar';
import { PeriodicTableSection } from './components/PeriodicTableSection';
import { TrendsSection } from './components/TrendsSection';
import type { AtomViewMode, ChemicalElement } from './types/element';

export default function App() {
  const [selectedNumber, setSelectedNumber] = useState<number>(79); // Oro (Au) por defecto en el estudio
  const [studioMode, setStudioMode] = useState<AtomViewMode>('bohr');

  const selectedElement = ELEMENTS_BY_NUMBER.get(selectedNumber)!;

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectElementFromTableOrTrends = useCallback(
    (element: ChemicalElement) => {
      setSelectedNumber(element.number);
      scrollToSection('visor-3d');
    },
    [scrollToSection]
  );

  const handleOpenElementInStudio = useCallback(
    (elementNumber: number, mode?: AtomViewMode) => {
      setSelectedNumber(elementNumber);
      if (mode) setStudioMode(mode);
      scrollToSection('visor-3d');
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col">
      <Navbar
        onNavigate={scrollToSection}
        onQuickExplore={() => scrollToSection('tabla')}
      />

      <main className="flex-1">
        <IntroSection
          onExploreTable={() => scrollToSection('tabla')}
          onOpenElementInStudio={handleOpenElementInStudio}
        />

        <PeriodicTableSection
          selectedElement={selectedElement}
          onSelectElement={handleSelectElementFromTableOrTrends}
        />

        <ElementStudioSection
          element={selectedElement}
          mode={studioMode}
          onModeChange={setStudioMode}
          onSelectElementNumber={setSelectedNumber}
        />

        <TrendsSection
          selectedElement={selectedElement}
          onSelectElement={handleSelectElementFromTableOrTrends}
        />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#07090E] py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p className="font-medium text-slate-400">
            Atlas Atómico 3D · 118 Elementos Químicos IUPAC
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#intro"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('intro');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Introducción
            </a>
            <a
              href="#tabla"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('tabla');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Tabla Periódica
            </a>
            <a
              href="#visor-3d"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('visor-3d');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Visor 3D
            </a>
            <a
              href="#tendencias"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('tendencias');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Tendencias
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
