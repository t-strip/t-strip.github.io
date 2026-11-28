import { useState } from 'react';
import { Check, Copy, ArrowUpRight } from 'lucide-react';
import { INSTALL_COMMANDS } from '../data/tstripData';

export function ArchitectureAndInstall() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCommand = (id: string, command: string) => {
    navigator.clipboard?.writeText(command).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section
      id="install"
      className="mx-auto max-w-[1100px] px-6 py-24 border-t border-[#202a32]"
    >
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5d3]">
            Install
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-[#edf2f5] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            One command for all systems
          </h2>
          <p className="mt-2.5 text-sm text-[#92a4b0]">
            macOS, Linux (x86_64 &amp; aarch64), and Android Termux.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="https://t-strip.github.io/wiki"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#93c5d3] bg-[#93c5d3] px-4 py-2 text-xs font-semibold text-[#11161a] hover:bg-[#a9d4e0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93c5d3]"
          >
            <span>Full Wiki Docs</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/dip-bash/tstrip"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#2f3d48] bg-[#151b20] px-4 py-2 text-xs font-medium text-[#edf2f5] hover:border-[#536878] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93c5d3]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Universal Install & Uninstall Blocks */}
      <div className="grid grid-cols-1 gap-px border border-[#243039] bg-[#243039]">
        {INSTALL_COMMANDS.map((item) => (
          <div key={item.id} className="bg-[#151b20] p-5 md:p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#93c5d3]">
                {item.label}
              </span>
              <span className="text-xs text-[#7c8f9c]">{item.targetNote}</span>
            </div>

            <div className="mt-3 flex flex-col gap-3 border border-[#243039] bg-[#11161a] p-4 sm:flex-row sm:items-center sm:justify-between">
              <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all sm:break-words font-mono text-xs sm:text-sm leading-relaxed text-[#edf2f5]">
                <code>{item.command}</code>
              </pre>
              <button
                type="button"
                onClick={() => handleCopyCommand(item.id, item.command)}
                aria-label={`Copy ${item.label} command`}
                className="inline-flex items-center gap-1.5 self-start sm:self-center border border-[#2c3a46] bg-[#161e25] px-3.5 py-2 text-xs font-medium text-[#c3d0d8] hover:border-[#4b6172] hover:text-[#edf2f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#93c5d3]" aria-hidden="true" />
                    <span className="text-[#93c5d3]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
