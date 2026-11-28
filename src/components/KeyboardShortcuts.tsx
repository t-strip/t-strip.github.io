import { useState } from 'react';

export type ShortcutCategory =
  | 'All'
  | 'Navigation'
  | 'Layout'
  | 'Control'
  | 'Copy Mode';

interface ShortcutItem {
  keys: string;
  action: string;
  category: Exclude<ShortcutCategory, 'All'>;
}

const CATEGORIES: ShortcutCategory[] = [
  'All',
  'Navigation',
  'Layout',
  'Control',
  'Copy Mode',
];

const SHORTCUTS: ShortcutItem[] = [
  { keys: 'Alt + h / l', action: 'Focus column left / right', category: 'Navigation' },
  { keys: 'Alt + j / k', action: 'Focus pane down / up', category: 'Navigation' },
  { keys: 'Alt + Enter', action: 'New column', category: 'Layout' },
  { keys: 'Alt + s', action: 'Stack pane below', category: 'Layout' },
  { keys: 'Alt + o', action: 'Toggle overview', category: 'Layout' },
  { keys: 'Alt + 1..9', action: 'Switch workspace', category: 'Layout' },
  { keys: 'Alt + r', action: 'Cycle column width', category: 'Control' },
  { keys: 'Alt + f', action: 'Full-width column', category: 'Control' },
  { keys: 'Alt + - / =', action: 'Shrink / grow column', category: 'Control' },
  { keys: 'Alt + c', action: 'Always-centered scrolling', category: 'Control' },
  { keys: 'Alt + d', action: 'Detach session', category: 'Control' },
  { keys: 'Alt + a', action: 'Enter copy mode', category: 'Copy Mode' },
  { keys: 'v / V / Ctrl + v', action: 'Char / line / block select', category: 'Copy Mode' },
  { keys: 'y / Enter', action: 'Yank to clipboard (OSC 52)', category: 'Copy Mode' },
];

export function KeyboardShortcuts() {
  const [category, setCategory] = useState<ShortcutCategory>('All');

  const visibleShortcuts =
    category === 'All'
      ? SHORTCUTS
      : SHORTCUTS.filter((item) => item.category === category);

  return (
    <section
      id="keys"
      className="mx-auto max-w-[1100px] px-6 py-24 border-t border-[#202a32]"
    >
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5d3]">
            Keybindings · Leader = Alt
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-[#edf2f5] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Shortcuts
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter keyboard shortcuts"
          className="flex flex-wrap items-center self-start border border-[#243039] bg-[#151b20]"
        >
          {CATEGORIES.map((item, idx) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              onClick={() => setCategory(item)}
              className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                idx < CATEGORIES.length - 1 ? 'border-r border-[#243039]' : ''
              } ${
                category === item
                  ? 'bg-[#93c5d3] text-[#11161a]'
                  : 'text-[#92a4b0] hover:text-[#edf2f5]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Tabular Keybinding Matrix */}
      <div className="grid grid-cols-1 gap-px border border-[#243039] bg-[#243039] md:grid-cols-2">
        {visibleShortcuts.map((shortcut) => (
          <div
            key={`${shortcut.category}-${shortcut.keys}`}
            className="flex items-center justify-between gap-4 bg-[#151b20] px-5 py-3.5"
          >
            <span className="text-sm text-[#edf2f5]">{shortcut.action}</span>
            <kbd className="border border-[#2b3944] bg-[#11161a] px-2.5 py-1 font-mono text-xs text-[#93c5d3] whitespace-nowrap shrink-0">
              {shortcut.keys}
            </kbd>
          </div>
        ))}
      </div>
    </section>
  );
}
