export interface ScreenshotItem {
  id: string;
  title: string;
  category: 'Layouts' | 'Modes' | 'Workspaces';
  statusIndicator: string;
  caption: string;
  src: string;
  alt: string;
}

export const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'overview',
    title: 'Multi-Workspace Overview',
    category: 'Modes',
    statusIndicator: 'main | 1 2 3 | 3/3 | OVERVIEW',
    caption:
      'Zoom out across all three vertical workspaces at once. Workspace 1 holds htop and the Go tree; Workspace 2 holds three full-width shells; Workspace 3 shows a single centered shell.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-21-42_a110f1d7.png',
    alt: 'T-Strip Overview mode displaying three stacked workspaces and all open panes',
  },
  {
    id: 'vault',
    title: 'tst vault Registry',
    category: 'Modes',
    statusIndicator: 'main | 1 2 3 | 3/3 | centered',
    caption:
      'Jump directly to marked panes across detached sessions. Navigate with j/k, filter with /, rename with e, unmark with rr, or delete sessions with dd.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-22-39_ea076740.png',
    alt: 'T-Strip Vault pane overlay listing marked sessions and keyboard navigation hints',
  },
  {
    id: 'centered',
    title: 'Always-Centered Scrolling',
    category: 'Layouts',
    statusIndicator: 'scrolling: always centered',
    caption:
      'Lock the active pane to the center column of the viewport so your eyes never drift to the screen edge while navigating wide strips.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-20-42_824606f0.png',
    alt: 'T-Strip with always centered scrolling active and two visible panes',
  },
  {
    id: 'visual-copy',
    title: 'Vim Visual Copy Mode',
    category: 'Modes',
    statusIndicator: 'VISUAL  y copy · esc exit',
    caption:
      'Select exact lines inside any scrollback buffer using Vim motions and yank them straight to your system clipboard without reaching for a mouse.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-24-51_77869785.png',
    alt: 'T-Strip in VISUAL copy mode highlighting Go filenames inside the right pane',
  },
  {
    id: 'split-50-50',
    title: 'Side-by-Side Split Strip',
    category: 'Layouts',
    statusIndicator: 'main | 1 | 1/2',
    caption:
      'Compare live process metrics on the left with your project directory tree on the right at full readable column width.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-20-32_d8d06a82.png',
    alt: 'T-Strip displaying htop on the left and a Go project directory tree on the right',
  },
  {
    id: 'strip-scroll',
    title: 'Natural Width Strip Offset',
    category: 'Layouts',
    statusIndicator: 'main | 1 | 2/2',
    caption:
      'Focusing the second pane shifts the strip smoothly along the horizontal axis while keeping the prior pane partially anchored in context.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-20-21_bcf5add3.png',
    alt: 'T-Strip horizontal strip scrolled to focus the right repository tree pane',
  },
  {
    id: 'single-half',
    title: 'Unstretched Workspace Pane',
    category: 'Workspaces',
    statusIndicator: 'main | 1 2 3 | 1/1',
    caption:
      'A single pane on Workspace 3 keeps its configured half-screen column width instead of stretching awkwardly across an ultrawide display.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-21-25_85effe78.png',
    alt: 'T-Strip Workspace 3 showing one half-width pane beside the idle clock',
  },
  {
    id: 'full-pane',
    title: 'Full-Width Focus',
    category: 'Workspaces',
    statusIndicator: 'main | 1 | 1/1',
    caption:
      'Expand any pane across the entire terminal canvas when reading dense process tables or wide log streams.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-19-38_06145cca.png',
    alt: 'T-Strip displaying htop across the full terminal width',
  },
  {
    id: 'empty-home',
    title: 'Clean Session Start',
    category: 'Workspaces',
    statusIndicator: 'main | 1',
    caption:
      'Minimal launch state showing the session name, active workspace index, and live network, CPU, memory, and battery readouts.',
    src: '/assets/aistudio/Screenshot_From_2026-11-28_17-15-24_0db57b31.png',
    alt: 'T-Strip clean empty workspace showing clock and status bar',
  },
];

export interface InstallCommandItem {
  id: 'install' | 'uninstall';
  label: string;
  targetNote: string;
  command: string;
}

export const INSTALL_COMMANDS: InstallCommandItem[] = [
  {
    id: 'install',
    label: 'Install (All Systems)',
    targetNote: 'Installs tst cleanly on macOS, Linux (x86_64 & aarch64), and Android Termux.',
    command:
      'curl -sSL https://raw.githubusercontent.com/dip-bash/tstrip/main/install.sh | bash',
  },
  {
    id: 'uninstall',
    label: 'Uninstall (All Systems)',
    targetNote: 'Removes the tst binary cleanly from your system path.',
    command:
      'curl -sSL https://raw.githubusercontent.com/dip-bash/tstrip/main/uninstall.sh | bash',
  },
];

export const REPO_MODULES = [
  {
    path: 'internal/mux/',
    files: 'mux.go, layout.go, actions.go, render.go, copymode.go, bar.go',
    role: 'Horizontal strip layout engine, animated focus & overview thumbnails, copy mode, and status bar.',
  },
  {
    path: 'internal/vt/',
    files: 'vt.go, csi.go, parse.go, state.go, color.go, scrollback_test.go',
    role: 'Terminal emulator with per-pane scrollback (10,000 lines default) and terminal queries.',
  },
  {
    path: 'internal/session/',
    files: 'server.go, client.go, protocol.go',
    role: 'Background server owning every pane so sessions persist across SSH drops and detach/reattach.',
  },
  {
    path: 'vault/',
    files: 'registry.go, single.go, ui.go, ui_test.go',
    role: 'Mark, track, and jump between important panes across detached sessions.',
  },
  {
    path: 'internal/stats/',
    files: 'stats.go',
    role: 'Built-in CPU, memory, network, and battery sampling plus custom shell command widgets.',
  },
];
