interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onQuickExplore: () => void;
}

export function Navbar({ onNavigate, onQuickExplore }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07090E]/95">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#intro"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('intro');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          Atlas Atómico
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
        >
          <a
            href="#intro"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('intro');
            }}
            className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            Introducción
          </a>
          <a
            href="#tabla"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tabla');
            }}
            className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            Tabla Periódica
          </a>
          <a
            href="#visor-3d"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('visor-3d');
            }}
            className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            Visor 3D
          </a>
          <a
            href="#tendencias"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tendencias');
            }}
            className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            Tendencias
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickExplore}
            className="h-10 rounded-lg bg-cyan-500 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            Explorar 118
          </button>
        </div>
      </div>
    </header>
  );
}
