import { useEffect } from 'react';
import { ArrowUpRight, GitFork, Star, Terminal } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { TopBar } from './components/TopBar';
import { InteractiveStripDemo } from './components/InteractiveStripDemo';
import { StickyShowcase } from './components/StickyShowcase';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { ArchitectureAndInstall } from './components/ArchitectureAndInstall';
import { Footer } from './components/Footer';
import { useGitHubStats } from './hooks/useGitHubStats';

function formatMetric(count: number): string {
  return new Intl.NumberFormat('en-US').format(count);
}

export default function App() {
  const github = useGitHubStats();

  useEffect(() => {
    const currentUrl = window.location.origin + window.location.pathname;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', currentUrl);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', currentUrl);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#12171b] text-[#edf2f5]">
        <TopBar />

        <main>
          {/* Minimal Editorial Hero */}
          <section className="mx-auto max-w-[1100px] px-6 pt-20 pb-12 md:pt-24 md:pb-14">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#7c8f9c]">
                <span>Scrollable tiling terminal</span>
                <span aria-hidden="true">/</span>
                <span>Built in Go</span>
                <span aria-hidden="true">/</span>
                <span>macOS · Linux · Android</span>
              </div>

              <h1
                className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.85rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#edf2f5]"
                style={{ textWrap: 'balance' }}
              >
                The endless terminal multiplexer
              </h1>

              <p className="mt-5 text-base leading-[1.65] text-[#92a4b0] sm:text-lg">
                Panes live in columns on an endless horizontal strip, gliding smoothly into focus.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#install"
                  className="inline-flex items-center gap-2 border border-[#93c5d3] bg-[#93c5d3] px-5 py-2.5 text-sm font-semibold text-[#11161a] hover:bg-[#a9d4e0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93c5d3]"
                >
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  <span>Install</span>
                </a>

                <a
                  href="https://t-strip.github.io/wiki"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-1 py-2 text-sm font-medium text-[#c3d0d8] hover:text-[#edf2f5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93c5d3]"
                >
                  <span>Wiki</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              {/* Live GitHub Repository Metrics */}
              <div
                aria-live="polite"
                className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#202a32] pt-4 text-xs text-[#92a4b0]"
              >
                <a
                  href={github.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#c3d0d8] hover:text-[#93c5d3] transition-colors whitespace-nowrap"
                >
                  github.com/{github.fullName}
                </a>

                {github.status === 'loading' && (
                  <span className="font-mono text-[#7c8f9c]">Loading stats...</span>
                )}

                {github.status === 'loaded' && (
                  <>
                    <span aria-hidden="true" className="text-[#3a4854]">
                      /
                    </span>
                    <a
                      href={`${github.repoUrl}/stargazers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#edf2f5] transition-colors whitespace-nowrap"
                    >
                      <Star className="h-3.5 w-3.5 text-[#d6b87c]" aria-hidden="true" />
                      <span className="font-mono tabular-nums font-medium text-[#edf2f5]">
                        {github.stars !== null ? formatMetric(github.stars) : '—'}
                      </span>
                      <span>stars</span>
                    </a>

                    <span aria-hidden="true" className="text-[#3a4854]">
                      /
                    </span>
                    <a
                      href={`${github.repoUrl}/forks`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#edf2f5] transition-colors whitespace-nowrap"
                    >
                      <GitFork className="h-3.5 w-3.5 text-[#93c5d3]" aria-hidden="true" />
                      <span className="font-mono tabular-nums font-medium text-[#edf2f5]">
                        {github.forks !== null ? formatMetric(github.forks) : '—'}
                      </span>
                      <span>forks</span>
                    </a>

                    {github.latestRelease && (
                      <>
                        <span aria-hidden="true" className="text-[#3a4854]">
                          /
                        </span>
                        <a
                          href={`${github.repoUrl}/releases/latest`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono tabular-nums text-[#92a4b0] hover:text-[#edf2f5] transition-colors whitespace-nowrap"
                        >
                          {github.latestRelease}
                        </a>
                      </>
                    )}
                  </>
                )}

                {github.status === 'error' && (
                  <>
                    <span aria-hidden="true" className="text-[#3a4854]">
                      /
                    </span>
                    <a
                      href={github.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7c8f9c] hover:text-[#edf2f5] transition-colors whitespace-nowrap"
                    >
                      View on GitHub
                    </a>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Interactive Strip Simulator */}
          <InteractiveStripDemo />

          {/* Sticky Stacking Screenshot Cards */}
          <StickyShowcase />

          {/* Compact Tabular Keyboard Shortcuts */}
          <KeyboardShortcuts />

          {/* Install & Uninstall */}
          <ArchitectureAndInstall />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
