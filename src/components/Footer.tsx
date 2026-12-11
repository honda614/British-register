import { NAV_ITEMS, type SectionId } from '../types/navigation';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-editorial text-base font-bold text-[#0F294A]">
              British Register
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Interactive Formal &amp; Informal British English Learning
              Platform · Free Neural Voices (en-GB-SoniaNeural &amp;
              en-GB-RyanNeural)
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="transition-colors hover:text-[#0F294A] whitespace-nowrap shrink-0"
              >
                {item.fullLabel}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
