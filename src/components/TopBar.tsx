import { ArrowUpRight } from 'lucide-react';

export function TopBar() {
  return (
    <header className="border-b border-[#222c34] bg-[#12171b]">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#"
          className="font-display text-xl font-bold tracking-[-0.02em] text-[#edf2f5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#93c5d3]"
        >
          T-Strip
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#92a4b0]"
        >
          <a
            href="#simulator"
            className="hover:text-[#edf2f5] hover:underline underline-offset-4 decoration-[#93c5d3]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#93c5d3]"
          >
            Demo
          </a>
          <a
            href="#showcase"
            className="hover:text-[#edf2f5] hover:underline underline-offset-4 decoration-[#93c5d3]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#93c5d3]"
          >
            Showcase
          </a>
          <a
            href="#keys"
            className="hover:text-[#edf2f5] hover:underline underline-offset-4 decoration-[#93c5d3]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#93c5d3]"
          >
            Keys
          </a>
          <a
            href="#install"
            className="hover:text-[#edf2f5] hover:underline underline-offset-4 decoration-[#93c5d3]/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#93c5d3]"
          >
            Install
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="https://t-strip.github.io/wiki"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#93c5d3] bg-[#93c5d3] px-4 py-2 text-xs font-semibold text-[#11161a] hover:bg-[#a9d4e0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93c5d3]"
          >
            <span>Read Wiki</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
