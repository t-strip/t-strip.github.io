import { ArrowUp } from 'lucide-react';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#202a32] bg-[#12171b]">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-display font-bold tracking-[-0.02em] text-[#edf2f5]">
            T-Strip
          </span>
          <span aria-hidden="true" className="text-[#3a4854]">
            /
          </span>
          <span className="font-mono text-xs text-[#7c8f9c]">
            Go · MIT License
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-7">
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-7 text-xs font-medium text-[#92a4b0]"
          >
            <a
              href="https://t-strip.github.io/wiki"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#edf2f5] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Wiki
            </a>
            <a
              href="https://github.com/dip-bash/tstrip"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#edf2f5] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href="#install"
              className="hover:text-[#edf2f5] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Install
            </a>
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 border border-[#2a3640] bg-[#151b20] px-3.5 py-2 font-mono text-xs text-[#c3d0d8] hover:border-[#93c5d3] hover:text-[#edf2f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#93c5d3]" aria-hidden="true" />
            <span>To Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
