import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  CalendarDays,
  Check,
  ChevronDown,
  Home,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { MEMBERS, THEMES } from '../data/seedData';
import type { Member, NavTab, ThemeId } from '../types/club';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  activeMember: Member;
  onSelectMember: (memberId: string) => void;
  onResetDemo: () => void;
  readUpToChapter: number;
  totalChapters: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'clubhouse', label: 'Clubhouse', icon: Sparkles },
  { id: 'bookshelf', label: 'Bookshelf', icon: BookMarked },
];

export function Navbar({
  activeTab,
  onSelectTab,
  theme,
  onSelectTheme,
  activeMember,
  onSelectMember,
  onResetDemo,
  readUpToChapter,
  totalChapters,
}: NavbarProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  const themeRef = useRef<HTMLDivElement>(null);
  const memberRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
      if (memberRef.current && !memberRef.current.contains(e.target as Node)) {
        setMemberOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemeOpen(false);
        setMemberOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const currentTheme = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 88%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--ink)' }}
          >
            Beyond the Pages
          </button>

          {/* Zone 2: 4 concise single-line text nav tabs (desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--ink-secondary)',
                  }}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full"
                      style={{ backgroundColor: 'var(--primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Prominent Theme Switcher button */}
          <div className="relative shrink-0" ref={themeRef}>
            <button
              type="button"
              onClick={() => {
                setThemeOpen((prev) => !prev);
                setMemberOpen(false);
              }}
              aria-expanded={themeOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink)',
              }}
            >
              <Palette className="h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
              <span>Theme</span>
              <span className="hidden sm:inline-flex items-center gap-0.5 ml-0.5" aria-hidden="true">
                {currentTheme.swatches.map((color) => (
                  <span
                    key={color}
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
            </button>

            {themeOpen && (
              <div
                role="menu"
                aria-label="Mood themes"
                className="surface-popover animate-view-enter absolute right-0 mt-2.5 w-72 p-2.5 z-50"
              >
                <p
                  className="px-2.5 pt-1 pb-2 text-xs font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Choose a reading mood
                </p>
                <div className="space-y-1">
                  {THEMES.map((option) => {
                    const selected = option.id === theme;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          onSelectTheme(option.id);
                          setThemeOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-left cursor-pointer transition-colors"
                        style={{
                          backgroundColor: selected ? 'var(--primary-soft)' : 'transparent',
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex shrink-0 -space-x-1">
                            {option.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-sm font-semibold truncate"
                              style={{ color: 'var(--ink)' }}
                            >
                              {option.name}
                            </p>
                            <p
                              className="text-xs truncate"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              {option.tagline}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Quiet secondary workspace bar: Demo Member Selector & Spoiler Guard summary */}
      <div
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs min-w-0" style={{ color: 'var(--ink-muted)' }}>
            <span className="truncate font-medium" style={{ color: 'var(--ink-secondary)' }}>
              December 2026
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-mono-tabular">
              Spoiler shield: Ch. {readUpToChapter}/{totalChapters}
            </span>
          </div>

          <div className="relative shrink-0" ref={memberRef}>
            <button
              type="button"
              onClick={() => {
                setMemberOpen((prev) => !prev);
                setThemeOpen(false);
              }}
              aria-expanded={memberOpen}
              className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium cursor-pointer transition-colors hover:opacity-85 whitespace-nowrap"
              style={{ color: 'var(--ink)' }}
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold shrink-0"
                style={{
                  backgroundColor: activeMember.avatarBg,
                  color: activeMember.avatarText,
                }}
              >
                {activeMember.initials}
              </span>
              <span className="hidden sm:inline">Viewing as</span>
              <span className="font-semibold">{activeMember.name}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>

            {memberOpen && (
              <div className="surface-popover animate-view-enter absolute right-0 mt-2 w-72 p-2.5 z-50">
                <p
                  className="px-2.5 pt-1 pb-2 text-xs font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Switch demo member persona
                </p>
                <div className="space-y-1">
                  {MEMBERS.map((m) => {
                    const selected = m.id === activeMember.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onSelectMember(m.id);
                          setMemberOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left cursor-pointer transition-colors"
                        style={{
                          backgroundColor: selected ? 'var(--primary-soft)' : 'transparent',
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold shrink-0"
                            style={{ backgroundColor: m.avatarBg, color: m.avatarText }}
                          >
                            {m.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: 'var(--ink)' }}>
                              {m.name}
                            </p>
                            <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                              {m.readingStyle}
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="mt-2 border-t pt-2 px-1"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setMemberOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:opacity-80"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset sample club data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom tab navigation (compact, thumb-friendly, well under 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface) 94%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer transition-colors"
                style={{ color: isActive ? 'var(--primary)' : 'var(--ink-muted)' }}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
