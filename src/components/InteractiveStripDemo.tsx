import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

interface PaneNode {
  id: string;
  title: string;
  kind: 'htop' | 'tree' | 'shell';
  lines: string[];
}

interface ColumnNode {
  id: string;
  widthPct: number; // e.g., 52, 34, 66, 100
  panes: PaneNode[];
}

interface WorkspaceNode {
  id: number;
  columns: ColumnNode[];
  focusedCol: number;
  focusedPane: number;
}

type OverlayMode = 'none' | 'overview' | 'vault' | 'visual' | 'help';

const INITIAL_WORKSPACES: WorkspaceNode[] = [
  {
    id: 1,
    focusedCol: 1,
    focusedPane: 0,
    columns: [
      {
        id: 'c1-1',
        widthPct: 52,
        panes: [
          {
            id: 'p1-1',
            title: 'htop ~/d/p/tstrip',
            kind: 'htop',
            lines: [
              '0[||           1.3%]   4[           0.0%]',
              '1[|            1.3%]   5[|          2.0%]',
              '2[||||         3.9%]   6[||         1.3%]',
              '3[||           2.0%]   7[||         1.3%]',
              'Mem[|||||||||||||||||   3.84G/15.4G] Tasks: 195, 1005 thr',
              '  PID USER   PRI  NI  VIRT   RES   S CPU% MEM% Command',
              ' 1186 root    39  19 6012M 2384K   S  2.6  0.0 /usr/sbin/preload',
              ' 2743 sdj     20   0 4117M  297M   S  2.0  1.9 /usr/bin/gnome-shell',
              '15048 sdj     20   0 1814M 15200   S  0.7  0.1 /usr/local/bin/tst server main',
              '15567 sdj     20   0 1814M 13640   S  0.7  0.1 /usr/local/bin/tst attach main',
            ],
          },
        ],
      },
      {
        id: 'c1-2',
        widthPct: 52,
        panes: [
          {
            id: 'p1-2',
            title: '~/d/p/tstrip',
            kind: 'tree',
            lines: [
              '├── cmd/tst/main.go',
              '├── internal/mux/',
              '│   ├── actions.go',
              '│   ├── copymode.go',
              '│   ├── layout.go',
              '│   └── render.go',
              '├── internal/vt/',
              '│   ├── ioctl_other.go',
              '│   ├── ioctl_posix.go',
              '│   ├── parse.go',
              '│   └── state.go',
              '├── vault/',
              '│   ├── registry.go',
              '│   └── ui.go',
              '[I] tstrip -> _',
            ],
          },
        ],
      },
      {
        id: 'c1-3',
        widthPct: 48,
        panes: [
          {
            id: 'p1-3',
            title: 'tests ~/d/p/tstrip',
            kind: 'shell',
            lines: [
              '[I] tstrip -> go test ./...',
              'ok   github.com/dip-bash/tstrip/internal/vt      0.018s',
              'ok   github.com/dip-bash/tstrip/internal/width   0.004s',
              'ok   github.com/dip-bash/tstrip/vault            0.009s',
              '[I] tstrip -> _',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    focusedCol: 0,
    focusedPane: 0,
    columns: [
      {
        id: 'c2-1',
        widthPct: 42,
        panes: [
          {
            id: 'p2-1',
            title: 'ssh ~/d/p/tstrip',
            kind: 'shell',
            lines: [
              '[tt -> ssh prod-edge-01',
              'Last login: Sat Nov 28 17:19:04 2026',
              'sdj@prod-edge-01:~$ tst attach main',
            ],
          },
        ],
      },
      {
        id: 'c2-2',
        widthPct: 42,
        panes: [
          {
            id: 'p2-2',
            title: 'logs ~/d/p/tstrip',
            kind: 'shell',
            lines: [
              '[tt -> journalctl -u caddy -f',
              'Nov 28 17:20:11 edge-01 caddy: 200 GET /wiki',
              'Nov 28 17:20:18 edge-01 caddy: 200 GET /install.sh',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    focusedCol: 0,
    focusedPane: 0,
    columns: [
      {
        id: 'c3-1',
        widthPct: 50,
        panes: [
          {
            id: 'p3-1',
            title: '~/d/p/tstrip',
            kind: 'shell',
            lines: [
              '[I] tstrip -> this is 3rd workspace..!!!!',
              'Press Alt+Enter to add a new column.',
              'Press Alt+s to stack a pane below.',
            ],
          },
        ],
      },
    ],
  },
];

const VAULT_BOOKMARKS = [
  { id: 'v1', wsId: 1, colIdx: 0, title: 'htop', path: '~/dev/proj/tstrip' },
  { id: 'v2', wsId: 1, colIdx: 1, title: 'internal/vt tree', path: '~/dev/proj/tstrip' },
  { id: 'v3', wsId: 2, colIdx: 0, title: 'ssh prod-edge-01', path: 'remote/main' },
];

export function InteractiveStripDemo() {
  const [workspaces, setWorkspaces] = useState<WorkspaceNode[]>(INITIAL_WORKSPACES);
  const [activeWsId, setActiveWsId] = useState<number>(1);
  const [centered, setCentered] = useState<boolean>(false);
  const [overlay, setOverlay] = useState<OverlayMode>('none');
  const [altHeld, setAltHeld] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [vaultQuery, setVaultQuery] = useState<string>('');
  const [vaultCursor, setVaultCursor] = useState<number>(0);
  const [visualLines, setVisualLines] = useState<[number, number]>([7, 9]);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const clock24 = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dayNum = now.getDate();
  const monthName = now.toLocaleDateString('en-US', { month: 'long' });
  const yearNum = now.getFullYear();
  const fullDate = `${weekday}, ${dayNum} ${monthName} ${yearNum}`;
  const monthYear = `${monthName} ${yearNum}`;
  const statusTime = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const paneCounterRef = useRef(10);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeWs = workspaces.find((w) => w.id === activeWsId) ?? workspaces[0];
  const safeColIdx = Math.max(0, Math.min(activeWs.focusedCol, activeWs.columns.length - 1));
  const currentCol = activeWs.columns[safeColIdx];
  const safePaneIdx = currentCol
    ? Math.max(0, Math.min(activeWs.focusedPane, currentCol.panes.length - 1))
    : 0;

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const updateWorkspace = useCallback(
    (wsId: number, updater: (ws: WorkspaceNode) => WorkspaceNode) => {
      setWorkspaces((prev) => prev.map((w) => (w.id === wsId ? updater(w) : w)));
    },
    []
  );

  // Core T-Strip Actions
  const focusColumnDelta = useCallback(
    (delta: number) => {
      updateWorkspace(activeWsId, (ws) => {
        if (ws.columns.length === 0) return ws;
        const nextCol = Math.max(0, Math.min(ws.columns.length - 1, ws.focusedCol + delta));
        const col = ws.columns[nextCol];
        return {
          ...ws,
          focusedCol: nextCol,
          focusedPane: Math.min(ws.focusedPane, col.panes.length - 1),
        };
      });
    },
    [activeWsId, updateWorkspace]
  );

  const focusPaneDelta = useCallback(
    (delta: number) => {
      updateWorkspace(activeWsId, (ws) => {
        const col = ws.columns[ws.focusedCol];
        if (!col || col.panes.length === 0) return ws;
        const nextPane = Math.max(0, Math.min(col.panes.length - 1, ws.focusedPane + delta));
        return { ...ws, focusedPane: nextPane };
      });
    },
    [activeWsId, updateWorkspace]
  );

  const addNewColumn = useCallback(() => {
    paneCounterRef.current += 1;
    const n = paneCounterRef.current;
    updateWorkspace(activeWsId, (ws) => {
      const newCol: ColumnNode = {
        id: `col-${n}`,
        widthPct: 50,
        panes: [
          {
            id: `pane-${n}`,
            title: `zsh ~/d/p/tstrip`,
            kind: 'shell',
            lines: [
              `[I] tstrip -> column #${ws.columns.length + 1} opened`,
              'Alt+h / Alt+l to glide between columns.',
              'Alt+w to close this pane.',
              '[I] tstrip -> _',
            ],
          },
        ],
      };
      const insertAt = ws.columns.length === 0 ? 0 : ws.focusedCol + 1;
      const nextCols = [
        ...ws.columns.slice(0, insertAt),
        newCol,
        ...ws.columns.slice(insertAt),
      ];
      return {
        ...ws,
        columns: nextCols,
        focusedCol: insertAt,
        focusedPane: 0,
      };
    });
    setOverlay('none');
    flashToast('new column');
  }, [activeWsId, flashToast, updateWorkspace]);

  const stackPaneBelow = useCallback(() => {
    paneCounterRef.current += 1;
    const n = paneCounterRef.current;
    updateWorkspace(activeWsId, (ws) => {
      if (ws.columns.length === 0) {
        return {
          ...ws,
          focusedCol: 0,
          focusedPane: 0,
          columns: [
            {
              id: `col-${n}`,
              widthPct: 50,
              panes: [
                {
                  id: `pane-${n}`,
                  title: 'zsh ~/d/p/tstrip',
                  kind: 'shell',
                  lines: ['[I] tstrip -> new pane', '[I] tstrip -> _'],
                },
              ],
            },
          ],
        };
      }
      const nextCols = ws.columns.map((col, idx) => {
        if (idx !== ws.focusedCol) return col;
        return {
          ...col,
          panes: [
            ...col.panes,
            {
              id: `pane-${n}`,
              title: `stacked #${col.panes.length + 1}`,
              kind: 'shell' as const,
              lines: [
                `[I] tstrip -> stacked pane (${col.panes.length + 1})`,
                'Alt+j / Alt+k to focus up & down.',
              ],
            },
          ],
        };
      });
      return {
        ...ws,
        columns: nextCols,
        focusedPane: nextCols[ws.focusedCol].panes.length - 1,
      };
    });
    setOverlay('none');
    flashToast('stacked pane');
  }, [activeWsId, flashToast, updateWorkspace]);

  const closeFocusedPane = useCallback(() => {
    updateWorkspace(activeWsId, (ws) => {
      const col = ws.columns[ws.focusedCol];
      if (!col) return ws;
      if (col.panes.length > 1) {
        const nextPanes = col.panes.filter((_, i) => i !== ws.focusedPane);
        const nextCols = ws.columns.map((c, idx) =>
          idx === ws.focusedCol ? { ...c, panes: nextPanes } : c
        );
        return {
          ...ws,
          columns: nextCols,
          focusedPane: Math.min(ws.focusedPane, nextPanes.length - 1),
        };
      }
      const nextCols = ws.columns.filter((_, i) => i !== ws.focusedCol);
      return {
        ...ws,
        columns: nextCols,
        focusedCol: Math.max(0, Math.min(ws.focusedCol, nextCols.length - 1)),
        focusedPane: 0,
      };
    });
    flashToast('closed pane');
  }, [activeWsId, flashToast, updateWorkspace]);

  const cycleColumnWidth = useCallback(() => {
    const presets = [34, 50, 68];
    updateWorkspace(activeWsId, (ws) => {
      const col = ws.columns[ws.focusedCol];
      if (!col) return ws;
      const idx = presets.findIndex((p) => Math.abs(p - col.widthPct) <= 4);
      const nextWidth = presets[(idx + 1) % presets.length];
      flashToast(`width: ${nextWidth}%`);
      return {
        ...ws,
        columns: ws.columns.map((c, i) =>
          i === ws.focusedCol ? { ...c, widthPct: nextWidth } : c
        ),
      };
    });
  }, [activeWsId, flashToast, updateWorkspace]);

  const toggleMaximizeColumn = useCallback(() => {
    updateWorkspace(activeWsId, (ws) => {
      const col = ws.columns[ws.focusedCol];
      if (!col) return ws;
      const nextWidth = col.widthPct >= 96 ? 52 : 100;
      flashToast(nextWidth === 100 ? 'full width (100%)' : 'width: 52%');
      return {
        ...ws,
        columns: ws.columns.map((c, i) =>
          i === ws.focusedCol ? { ...c, widthPct: nextWidth } : c
        ),
      };
    });
  }, [activeWsId, flashToast, updateWorkspace]);

  const adjustColumnWidth = useCallback(
    (delta: number) => {
      updateWorkspace(activeWsId, (ws) => {
        const col = ws.columns[ws.focusedCol];
        if (!col) return ws;
        const nextWidth = Math.max(28, Math.min(100, col.widthPct + delta));
        flashToast(`width: ${nextWidth}%`);
        return {
          ...ws,
          columns: ws.columns.map((c, i) =>
            i === ws.focusedCol ? { ...c, widthPct: nextWidth } : c
          ),
        };
      });
    },
    [activeWsId, flashToast, updateWorkspace]
  );

  const toggleCentered = useCallback(() => {
    setCentered((prev) => {
      const next = !prev;
      flashToast(next ? 'scrolling: always centered' : 'scrolling: edge framed');
      return next;
    });
  }, [flashToast]);

  const toggleOverview = useCallback(() => {
    setOverlay((prev) => (prev === 'overview' ? 'none' : 'overview'));
  }, []);

  const toggleVault = useCallback(() => {
    setOverlay((prev) => (prev === 'vault' ? 'none' : 'vault'));
  }, []);

  const toggleCopyMode = useCallback(() => {
    setOverlay((prev) => {
      if (prev === 'visual') return 'none';
      const activePane = currentCol?.panes[safePaneIdx];
      if (activePane) {
        const end = Math.max(0, activePane.lines.length - 1);
        const start = Math.max(0, end - 2);
        setVisualLines([start, end]);
      }
      return 'visual';
    });
  }, [currentCol, safePaneIdx]);

  const toggleHelp = useCallback(() => {
    setOverlay((prev) => (prev === 'help' ? 'none' : 'help'));
  }, []);

  const switchWorkspace = useCallback((wsId: number) => {
    setActiveWsId(wsId);
    setOverlay('none');
  }, []);

  const yankSelection = useCallback(() => {
    const activePane = currentCol?.panes[safePaneIdx];
    if (!activePane) return;
    const text = activePane.lines.slice(visualLines[0], visualLines[1] + 1).join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedNotice(`Yanked ${visualLines[1] - visualLines[0] + 1} lines (OSC 52)`);
    setTimeout(() => setCopiedNotice(null), 2000);
    setOverlay('none');
  }, [currentCol, safePaneIdx, visualLines]);

  const filteredVault = VAULT_BOOKMARKS.filter(
    (b) =>
      b.title.toLowerCase().includes(vaultQuery.toLowerCase()) ||
      b.path.toLowerCase().includes(vaultQuery.toLowerCase())
  );

  // Real Alt + <key> global keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        setAltHeld(true);
      }

      // Allow typing in vault search input when open
      const target = e.target as HTMLElement | null;
      const isTypingInInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.key === 'Escape' && overlay !== 'none') {
        e.preventDefault();
        setOverlay('none');
        return;
      }

      if (isTypingInInput && !e.altKey) return;

      // Modal navigation when Vault or Visual Copy Mode is open
      if (overlay === 'vault' && !e.altKey) {
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          setVaultCursor((c) => Math.min(filteredVault.length - 1, c + 1));
          return;
        }
        if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          setVaultCursor((c) => Math.max(0, c - 1));
          return;
        }
        if (e.key === 'Enter' && filteredVault[vaultCursor]) {
          e.preventDefault();
          const item = filteredVault[vaultCursor];
          setActiveWsId(item.wsId);
          updateWorkspace(item.wsId, (ws) => ({ ...ws, focusedCol: item.colIdx, focusedPane: 0 }));
          setOverlay('none');
          return;
        }
      }

      if (overlay === 'visual' && !e.altKey) {
        const activePane = currentCol?.panes[safePaneIdx];
        const maxLine = activePane ? activePane.lines.length - 1 : 0;
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          setVisualLines(([s, end]) => [s, Math.min(maxLine, end + 1)]);
          return;
        }
        if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          setVisualLines(([s, end]) => [Math.max(0, s - 1), end]);
          return;
        }
        if (e.key === 'y' || e.key === 'Enter') {
          e.preventDefault();
          yankSelection();
          return;
        }
      }

      if (!e.altKey) return;

      const key = e.key.toLowerCase();
      switch (key) {
        case 'h':
        case 'arrowleft':
          e.preventDefault();
          focusColumnDelta(-1);
          break;
        case 'l':
        case 'arrowright':
          e.preventDefault();
          focusColumnDelta(1);
          break;
        case 'j':
        case 'arrowdown':
          e.preventDefault();
          focusPaneDelta(1);
          break;
        case 'k':
        case 'arrowup':
          e.preventDefault();
          focusPaneDelta(-1);
          break;
        case 'enter':
          e.preventDefault();
          addNewColumn();
          break;
        case 's':
          e.preventDefault();
          stackPaneBelow();
          break;
        case 'w':
          e.preventDefault();
          closeFocusedPane();
          break;
        case 'r':
          e.preventDefault();
          cycleColumnWidth();
          break;
        case 'f':
          e.preventDefault();
          toggleMaximizeColumn();
          break;
        case '-':
          e.preventDefault();
          adjustColumnWidth(-8);
          break;
        case '=':
        case '+':
          e.preventDefault();
          adjustColumnWidth(8);
          break;
        case 'c':
          e.preventDefault();
          toggleCentered();
          break;
        case 'o':
          e.preventDefault();
          toggleOverview();
          break;
        case 'v':
          e.preventDefault();
          toggleVault();
          break;
        case 'a':
          e.preventDefault();
          toggleCopyMode();
          break;
        case '/':
        case '?':
          e.preventDefault();
          toggleHelp();
          break;
        case '1':
        case '2':
        case '3':
          e.preventDefault();
          switchWorkspace(Number(key));
          break;
        default:
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        setAltHeld(false);
      }
    };

    const onBlur = () => setAltHeld(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    addNewColumn,
    adjustColumnWidth,
    closeFocusedPane,
    currentCol,
    cycleColumnWidth,
    filteredVault,
    focusColumnDelta,
    focusPaneDelta,
    overlay,
    safePaneIdx,
    stackPaneBelow,
    switchWorkspace,
    toggleCentered,
    toggleCopyMode,
    toggleHelp,
    toggleMaximizeColumn,
    toggleOverview,
    toggleVault,
    updateWorkspace,
    vaultCursor,
    yankSelection,
  ]);

  // Calculate smooth strip horizontal translation based on actual column widths
  const computeStripTranslatePercent = () => {
    if (activeWs.columns.length === 0) return 0;
    const widthsBefore = activeWs.columns
      .slice(0, safeColIdx)
      .reduce((acc, c) => acc + c.widthPct + 1.5, 0);
    const activeW = activeWs.columns[safeColIdx]?.widthPct ?? 50;

    if (centered) {
      const centerOffset = 50 - activeW / 2;
      return centerOffset - widthsBefore;
    }

    const totalWidth = activeWs.columns.reduce((acc, c) => acc + c.widthPct + 1.5, 0);
    if (totalWidth <= 100) return 0;
    const maxScroll = totalWidth - 100;
    const target = Math.max(0, widthsBefore - (100 - activeW) / 2);
    return -Math.min(maxScroll, target);
  };

  const QUICK_KEYS = [
    { key: 'Alt + Enter', label: 'new column', run: addNewColumn },
    { key: 'Alt + s', label: 'stack pane', run: stackPaneBelow },
    { key: 'Alt + h / l', label: 'focus left / right', run: () => focusColumnDelta(safeColIdx === activeWs.columns.length - 1 ? -1 : 1) },
    { key: 'Alt + c', label: 'centered', run: toggleCentered },
    { key: 'Alt + r', label: 'resize', run: cycleColumnWidth },
    { key: 'Alt + f', label: 'full width', run: toggleMaximizeColumn },
    { key: 'Alt + o', label: 'overview', run: toggleOverview },
    { key: 'Alt + v', label: 'vault', run: toggleVault },
    { key: 'Alt + a', label: 'copy mode', run: toggleCopyMode },
    { key: 'Alt + w', label: 'close pane', run: closeFocusedPane },
    { key: 'Alt + /', label: 'help', run: toggleHelp },
  ];

  return (
    <section id="simulator" className="mx-auto max-w-[1100px] px-6 pb-24">
      <div
        ref={containerRef}
        tabIndex={0}
        aria-label="Interactive T-Strip terminal multiplexer demo"
        className="relative overflow-hidden border border-[#2a3640] bg-[#151a1e] focus:outline-none focus:border-[#93c5d3]"
      >
        <div className="flex h-[440px] md:h-[480px] flex-col justify-between bg-[#151a1e]">
          {/* Terminal Canvas */}
          <div className="relative flex-1 overflow-hidden p-3 md:p-4">
            {overlay === 'overview' ? (
              <div className="flex h-full flex-col justify-between gap-2.5">
                {workspaces.map((ws) => (
                  <div key={ws.id} className="flex flex-1 items-stretch gap-2.5">
                    <button
                      type="button"
                      onClick={() => switchWorkspace(ws.id)}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-semibold cursor-pointer transition-colors ${
                        ws.id === activeWsId
                          ? 'bg-[#93c5d3] text-[#11161a]'
                          : 'bg-[#263038] text-[#9fb0bb] hover:bg-[#32404b]'
                      }`}
                    >
                      {ws.id}
                    </button>
                    <div className="flex flex-1 items-stretch justify-center gap-3 overflow-hidden">
                      {ws.columns.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center border border-dashed border-[#263038] font-mono text-[11px] text-[#60707b]">
                          empty workspace
                        </div>
                      ) : (
                        ws.columns.map((col, colIdx) => {
                          const isColFocused = ws.id === activeWsId && colIdx === ws.focusedCol;
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => {
                                setActiveWsId(ws.id);
                                updateWorkspace(ws.id, (w) => ({
                                  ...w,
                                  focusedCol: colIdx,
                                  focusedPane: 0,
                                }));
                                setOverlay('none');
                              }}
                              className={`flex flex-1 max-w-[260px] flex-col gap-1 overflow-hidden border bg-[#151a1e] p-2 text-left transition-colors cursor-pointer ${
                                isColFocused
                                  ? 'border-[#93c5d3]'
                                  : 'border-[#2f3c46] hover:border-[#536878]'
                              }`}
                            >
                              {col.panes.map((p) => (
                                <div key={p.id} className="flex-1 overflow-hidden">
                                  <div className="mb-0.5 truncate font-mono text-[10px] text-[#9fb0bb]">
                                    {p.title}
                                  </div>
                                  <pre className="overflow-hidden font-mono text-[9px] leading-[1.3] text-[#7f93a0]">
                                    {p.lines.slice(0, 4).join('\n')}
                                  </pre>
                                </div>
                              ))}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : activeWs.columns.length === 0 ? (
              /* Empty Workspace Clock */
              <div className="flex h-full flex-col items-center justify-center font-mono text-xs text-[#7c8f9c]">
                <span className="text-sm font-medium text-[#c3d0d8]">T-Strip</span>
                <span className="mt-3 tabular-nums">{clock24}</span>
                <span className="mt-1">{fullDate}</span>
                <span className="mt-4 text-[11px] text-[#60707b]">
                  Press Alt+Enter to open a terminal column
                </span>
              </div>
            ) : (
              /* Endless Horizontal Strip */
              <div className="relative h-full w-full overflow-hidden">
                {activeWs.columns.length === 1 && activeWs.columns[0].widthPct <= 55 && (
                  <div className="pointer-events-none absolute inset-y-0 right-12 hidden sm:flex flex-col justify-center font-mono text-xs text-[#60707b]">
                    <span>T-Strip</span>
                    <span className="mt-2 tabular-nums">{clock24}</span>
                    <span>{monthYear}</span>
                  </div>
                )}

                <div
                  className="flex h-full items-stretch gap-3 transition-transform duration-200 ease-out"
                  style={{
                    transform: `translateX(${computeStripTranslatePercent()}%)`,
                  }}
                >
                  {activeWs.columns.map((col, colIdx) => {
                    const isColFocused = colIdx === safeColIdx;
                    return (
                      <div
                        key={col.id}
                        style={{ width: `${col.widthPct}%` }}
                        className="flex shrink-0 flex-col gap-2.5 transition-[width] duration-150"
                      >
                        {col.panes.map((pane, paneIdx) => {
                          const isPaneFocused = isColFocused && paneIdx === safePaneIdx;
                          const isVisualPane = overlay === 'visual' && isPaneFocused;

                          return (
                            <div
                              key={pane.id}
                              onClick={() =>
                                updateWorkspace(activeWsId, (ws) => ({
                                  ...ws,
                                  focusedCol: colIdx,
                                  focusedPane: paneIdx,
                                }))
                              }
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  updateWorkspace(activeWsId, (ws) => ({
                                    ...ws,
                                    focusedCol: colIdx,
                                    focusedPane: paneIdx,
                                  }));
                                }
                              }}
                              className={`relative flex min-h-0 flex-1 flex-col border bg-[#151a1e] px-3 pb-3 pt-2.5 transition-colors cursor-pointer ${
                                isPaneFocused
                                  ? 'border-[#93c5d3]'
                                  : 'border-[#2c3842] hover:border-[#485a68]'
                              }`}
                            >
                              <span
                                className={`absolute -top-2.5 left-3 bg-[#151a1e] px-1.5 font-mono text-xs ${
                                  isPaneFocused ? 'text-[#edf2f5]' : 'text-[#8294a0]'
                                }`}
                              >
                                {pane.title}
                              </span>

                              <div className="mt-1 flex-1 overflow-y-auto font-mono text-[11px] leading-[1.48]">
                                {pane.lines.map((line, lineIdx) => {
                                  const isHighlighted =
                                    isVisualPane &&
                                    lineIdx >= visualLines[0] &&
                                    lineIdx <= visualLines[1];
                                  const isHtopHeader =
                                    pane.kind === 'htop' && line.includes('PID USER');
                                  const isPrompt =
                                    line.startsWith('[I]') || line.startsWith('[tt');

                                  return (
                                    <div
                                      key={`${pane.id}-${lineIdx}`}
                                      onClick={(e) => {
                                        if (isVisualPane) {
                                          e.stopPropagation();
                                          setVisualLines(([s, end]) => [
                                            Math.min(lineIdx, s),
                                            Math.max(lineIdx, end),
                                          ]);
                                        }
                                      }}
                                      className={`whitespace-pre px-1 ${
                                        isHighlighted
                                          ? 'bg-[#698ca8]/50 text-[#edf2f5]'
                                          : isHtopHeader
                                          ? 'bg-[#8ec89a] text-[#11161a] font-medium'
                                          : isPrompt
                                          ? 'text-[#8fd1a6]'
                                          : pane.kind === 'htop' && lineIdx < 5
                                          ? 'text-[#9ec5b6]'
                                          : 'text-[#c3d0d8]'
                                      }`}
                                    >
                                      {line}
                                    </div>
                                  );
                                })}
                              </div>

                              {isVisualPane && (
                                <div className="mt-2 flex items-center justify-between border-t border-[#243039] pt-2 font-mono text-[11px]">
                                  <span className="text-[#9fb0bb]">
                                    j/k select · lines {visualLines[0] + 1}–{visualLines[1] + 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      yankSelection();
                                    }}
                                    className="bg-[#93c5d3] px-2.5 py-1 text-[11px] font-semibold text-[#11161a] hover:bg-[#a9d4e0] cursor-pointer"
                                  >
                                    y copy
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Vault Overlay */}
            {overlay === 'vault' && (
              <div className="absolute inset-y-3 left-1/2 z-20 flex w-[92%] max-w-[540px] -translate-x-1/2 flex-col justify-between border border-[#93c5d3] bg-[#151a1e] p-3">
                <span className="absolute -top-2.5 left-3 bg-[#151a1e] px-1.5 font-mono text-xs font-semibold text-[#edf2f5]">
                  tst
                </span>
                <div>
                  <div className="flex items-center justify-between bg-[#212b33] px-2.5 py-1 font-mono text-xs">
                    <span className="font-medium text-[#93c5d3]">tst vault</span>
                    <span className="text-[#8a9aa5]">1 sessions · {filteredVault.length} marked</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 border border-[#2a3640] bg-[#12171b] px-2.5 py-1.5 font-mono text-xs">
                    <span className="text-[#93c5d3]">/</span>
                    <input
                      type="text"
                      value={vaultQuery}
                      onChange={(e) => {
                        setVaultQuery(e.target.value);
                        setVaultCursor(0);
                      }}
                      placeholder="search marked panes..."
                      aria-label="Search vault panes"
                      autoFocus
                      className="w-full bg-transparent text-[#edf2f5] placeholder-[#60707b] focus:outline-none"
                    />
                  </div>
                  <div className="mt-2 space-y-0.5 font-mono text-xs">
                    {filteredVault.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveWsId(item.wsId);
                          updateWorkspace(item.wsId, (ws) => ({
                            ...ws,
                            focusedCol: item.colIdx,
                            focusedPane: 0,
                          }));
                          setOverlay('none');
                        }}
                        onMouseEnter={() => setVaultCursor(idx)}
                        className={`flex w-full flex-col px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                          vaultCursor === idx
                            ? 'bg-[#5c81a3] text-[#f2f7fa]'
                            : 'text-[#c3d0d8] hover:bg-[#1e262d]'
                        }`}
                      >
                        <span className="font-medium">
                          {vaultCursor === idx ? '▸ ' : '  '}
                          {item.title}
                        </span>
                        <span
                          className={`pl-3 text-[11px] ${
                            vaultCursor === idx ? 'text-[#dce8f2]' : 'text-[#8294a0]'
                          }`}
                        >
                          ws {item.wsId} · {item.path}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between bg-[#212b33] px-2.5 py-1 font-mono text-[11px] text-[#9fb0bb]">
                  <span>j/k move · enter open · / search · esc close</span>
                  <button
                    type="button"
                    onClick={() => setOverlay('none')}
                    className="text-[#93c5d3] hover:underline cursor-pointer"
                  >
                    esc
                  </button>
                </div>
              </div>
            )}

            {/* Help Overlay (Alt + /) */}
            {overlay === 'help' && (
              <div className="absolute inset-3 z-20 flex flex-col justify-between border border-[#93c5d3] bg-[#151a1e] p-4">
                <span className="absolute -top-2.5 left-3 bg-[#151a1e] px-1.5 font-mono text-xs font-semibold text-[#edf2f5]">
                  help (leader = alt)
                </span>
                <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 overflow-y-auto font-mono text-xs sm:grid-cols-2 pt-1">
                  <div><span className="text-[#93c5d3]">Alt+h / l</span> — focus left / right</div>
                  <div><span className="text-[#93c5d3]">Alt+j / k</span> — focus down / up</div>
                  <div><span className="text-[#93c5d3]">Alt+Enter</span> — new column</div>
                  <div><span className="text-[#93c5d3]">Alt+s</span> — stack pane below</div>
                  <div><span className="text-[#93c5d3]">Alt+w</span> — close focused pane</div>
                  <div><span className="text-[#93c5d3]">Alt+r / f</span> — cycle width / full width</div>
                  <div><span className="text-[#93c5d3]">Alt+- / =</span> — shrink / grow column</div>
                  <div><span className="text-[#93c5d3]">Alt+c</span> — always-centered scrolling</div>
                  <div><span className="text-[#93c5d3]">Alt+o</span> — workspace overview</div>
                  <div><span className="text-[#93c5d3]">Alt+v</span> — tst vault overlay</div>
                  <div><span className="text-[#93c5d3]">Alt+a</span> — Vim copy mode (VISUAL)</div>
                  <div><span className="text-[#93c5d3]">Alt+1..3</span> — switch workspace</div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#243039] pt-2 font-mono text-[11px] text-[#9fb0bb]">
                  <span>Try pressing any Alt+key chord directly</span>
                  <button
                    type="button"
                    onClick={() => setOverlay('none')}
                    className="text-[#93c5d3] hover:underline cursor-pointer"
                  >
                    esc close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Authentic T-Strip Bottom Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#222c34] bg-[#20282f] px-3 py-1 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#93c5d3]">main</span>
              <span className="text-[#4a5b68]">|</span>
              <div className="flex items-center gap-1">
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => switchWorkspace(ws.id)}
                    className={`px-1.5 py-0.5 text-xs cursor-pointer transition-colors ${
                      ws.id === activeWsId
                        ? 'bg-[#93c5d3] font-semibold text-[#11161a]'
                        : 'text-[#9fb0bb] hover:text-[#edf2f5]'
                    }`}
                  >
                    {ws.id}
                  </button>
                ))}
              </div>
              <span className="text-[#4a5b68]">|</span>
              <span className="text-[#c3d0d8]">
                {activeWs.columns.length === 0 ? '0/0' : `${safeColIdx + 1}/${activeWs.columns.length}`}
              </span>

              {centered && (
                <span className="bg-[#2c3842] px-1.5 py-0.5 text-[#93c5d3]">centered</span>
              )}
              {overlay === 'overview' && (
                <span className="bg-[#93c5d3] px-1.5 py-0.5 font-semibold text-[#11161a]">
                  OVERVIEW
                </span>
              )}
              {overlay === 'visual' && (
                <span className="bg-[#93c5d3] px-1.5 py-0.5 font-semibold text-[#11161a]">
                  VISUAL y copy · esc exit
                </span>
              )}
              {overlay === 'vault' && (
                <span className="bg-[#2c3842] px-1.5 py-0.5 text-[#93c5d3]">vault</span>
              )}
              {toast && (
                <span className="text-[#d6b87c]">{toast}</span>
              )}
              {copiedNotice && (
                <span className="inline-flex items-center gap-1 text-[#8fd1a6]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{copiedNotice}</span>
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[#9fb0bb]">
              <span>↓536B ↑456B</span>
              <span className="text-[#4a5b68]">|</span>
              <span>cpu 2%</span>
              <span className="text-[#4a5b68]">|</span>
              <span>mem 28%</span>
              <span className="text-[#4a5b68]">|</span>
              <span>bat 100%+</span>
              <span className="text-[#4a5b68]">|</span>
              <span className="text-[#c3d0d8] tabular-nums">{statusTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Shortcut Key Strip (Hold Alt or Click any shortcut) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_KEYS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.run}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                altHeld
                  ? 'border-[#93c5d3] bg-[#93c5d3]/15 text-[#edf2f5]'
                  : 'border-[#243039] bg-[#151b20] text-[#92a4b0] hover:border-[#415564] hover:text-[#edf2f5]'
              }`}
            >
              <span className="text-[#93c5d3]">{item.key}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-[#7c8f9c]">
          {altHeld ? 'Alt active — press a key' : 'Press Alt + key or click any shortcut'}
        </span>
      </div>
    </section>
  );
}
