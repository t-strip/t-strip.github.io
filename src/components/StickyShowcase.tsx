import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SCREENSHOTS } from '../data/tstripData';

const STACK_CARDS = [
  {
    id: 'strip-scroll',
    num: '01',
    title: 'Endless Horizontal Strip',
    caption: 'Columns keep their natural width as focus glides across the strip.',
    intro:
      'Instead of squeezing panes into unreadable slivers, each column holds its configured width on a horizontal strip. Focusing a pane slides the strip smoothly so neighboring context remains anchored.',
    src: SCREENSHOTS.find((s) => s.id === 'strip-scroll')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'strip-scroll')!.alt,
  },
  {
    id: 'centered',
    num: '02',
    title: 'Always-Centered Focus',
    caption: 'Lock the active column to the center of your terminal.',
    intro:
      'Toggle Alt+c to keep the active column locked to the center of your viewport. Ideal on ultrawide monitors so your gaze stays fixed while moving between builds, logs, and editors.',
    src: SCREENSHOTS.find((s) => s.id === 'centered')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'centered')!.alt,
  },
  {
    id: 'overview',
    num: '03',
    title: 'Workspace Overview',
    caption: 'Zoom out across every workspace and jump straight to any pane.',
    intro:
      'Press Alt+o to zoom out into Overview mode. Every workspace stacks vertically with live pane thumbnails—click any pane or use keyboard focus to zoom directly back in.',
    src: SCREENSHOTS.find((s) => s.id === 'overview')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'overview')!.alt,
  },
  {
    id: 'vault',
    num: '04',
    title: 'tst vault',
    caption: 'Mark and jump between key panes across detached sessions.',
    intro:
      'Vault tracks important panes across all sessions. Filter with /, navigate with j/k, rename with e, unmark with rr, or jump straight to a long-running process across detached servers.',
    src: SCREENSHOTS.find((s) => s.id === 'vault')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'vault')!.alt,
  },
  {
    id: 'visual-copy',
    num: '05',
    title: 'Vim Visual Copy Mode',
    caption: 'Select scrollback lines with modal keys and yank via OSC 52.',
    intro:
      'Press Alt+a to enter copy mode over the live screen and 10,000-line scrollback history. Use Vim motions (v / V / Ctrl+v) to select text and y to copy to your local clipboard even over SSH.',
    src: SCREENSHOTS.find((s) => s.id === 'visual-copy')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'visual-copy')!.alt,
  },
  {
    id: 'empty-home',
    num: '06',
    title: 'Configurable Status Bar',
    caption: 'Built-in workspaces, CPU, memory, network, and battery widgets.',
    intro:
      'A clean single-row bar configured via config.toml. Display session name, active workspaces, column index, mode indicators, and live CPU, memory, network, battery, or custom shell widgets.',
    src: SCREENSHOTS.find((s) => s.id === 'empty-home')!.src,
    alt: SCREENSHOTS.find((s) => s.id === 'empty-home')!.alt,
  },
];

export function StickyShowcase() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIdx((prev) =>
          prev === null ? null : (prev + 1) % STACK_CARDS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + STACK_CARDS.length) % STACK_CARDS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx]);

  const activeCard = selectedIdx !== null ? STACK_CARDS[selectedIdx] : null;

  return (
    <section
      id="showcase"
      className="mx-auto max-w-[1100px] px-6 py-24 border-t border-[#202a32]"
    >
      <div className="mb-14 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5d3]">
            In Action
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-[#edf2f5] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Built for wide focus
          </h2>
        </div>
        <p className="max-w-sm text-sm text-[#92a4b0]">
          Click any capture to inspect it with a short overview.
        </p>
      </div>

      {/* Sticky Stacking Deck */}
      <div className="relative space-y-16 md:space-y-24 pb-8">
        {STACK_CARDS.map((card, idx) => (
          <article
            key={card.id}
            style={{ top: `calc(3.5rem + ${idx * 14}px)` }}
            className="sticky border border-[#2a3640] bg-[#151b20] shadow-[0_-18px_40px_rgba(10,14,18,0.72)]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#243039] px-5 py-3.5 md:px-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#93c5d3]">{card.num}</span>
                <h3 className="font-display text-base font-semibold tracking-tight text-[#edf2f5] md:text-lg">
                  {card.title}
                </h3>
              </div>
              <p className="text-xs text-[#92a4b0] md:text-sm">{card.caption}</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Inspect ${card.title}`}
              className="group relative block w-full bg-[#11161a] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#93c5d3]"
            >
              <img
                src={card.src}
                alt={card.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="aspect-[16/9] w-full object-cover transition-opacity duration-150 group-hover:opacity-90"
              />
            </button>
          </article>
        ))}
      </div>

      {/* Sharp Screenshot Introduction Popup */}
      {activeCard && selectedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCard.title}
          onClick={() => setSelectedIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1013]/92 p-4 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[1040px] flex-col border border-[#2f3d48] bg-[#151b20]"
          >
            <div className="flex items-center justify-between border-b border-[#243039] px-5 py-3.5">
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="font-mono text-xs text-[#93c5d3]">{activeCard.num}</span>
                <h3 className="font-display text-base font-semibold text-[#edf2f5] truncate">
                  {activeCard.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx(
                      (selectedIdx - 1 + STACK_CARDS.length) % STACK_CARDS.length
                    )
                  }
                  aria-label="Previous screenshot"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#2a3640] text-[#c3d0d8] hover:border-[#4b6172] hover:text-[#edf2f5] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-1 font-mono text-xs text-[#7c8f9c]">
                  {selectedIdx + 1}/{STACK_CARDS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((selectedIdx + 1) % STACK_CARDS.length)}
                  aria-label="Next screenshot"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#2a3640] text-[#c3d0d8] hover:border-[#4b6172] hover:text-[#edf2f5] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Close popup"
                  className="ml-2 inline-flex h-8 w-8 items-center justify-center border border-[#2a3640] text-[#c3d0d8] hover:border-[#4b6172] hover:text-[#edf2f5] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="bg-[#11161a]">
              <img
                src={activeCard.src}
                alt={activeCard.alt}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-full object-contain"
              />
            </div>

            <div className="border-t border-[#243039] px-6 py-4">
              <p className="text-sm leading-relaxed text-[#c3d0d8]">
                {activeCard.intro}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
