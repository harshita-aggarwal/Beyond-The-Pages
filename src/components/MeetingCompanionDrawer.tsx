import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CURRENT_BOOK, ICEBREAKER_PROMPTS } from '../data/seedData';

interface MeetingCompanionDrawerProps {
  open: boolean;
  onClose: () => void;
  checkedQuestionIds: string[];
  onToggleQuestion: (id: string) => void;
  onToast: (message: string) => void;
}

type CompanionTab = 'wheel' | 'timer' | 'questions';

const WHEEL_COLORS = [
  '#e05240',
  '#d9822b',
  '#2a7b5c',
  '#2d6a9f',
  '#8c3f5e',
  '#5e548e',
  '#c46d4e',
  '#3b7a8c',
];

const TIMER_PRESETS = [
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.72);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function MeetingCompanionDrawer({
  open,
  onClose,
  checkedQuestionIds,
  onToggleQuestion,
  onToast,
}: MeetingCompanionDrawerProps) {
  const [tab, setTab] = useState<CompanionTab>('wheel');

  // Wheel state
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selectedPromptIndex, setSelectedPromptIndex] = useState<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);

  // Timer state
  const [presetSeconds, setPresetSeconds] = useState(300);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const sliceAngle = 360 / ICEBREAKER_PROMPTS.length;

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          playGentleChime();
          onToast('Time is up! Ready for the next prompt.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, onToast]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    const targetIndex = Math.floor(Math.random() * ICEBREAKER_PROMPTS.length);
    const targetCenter = targetIndex * sliceAngle + sliceAngle / 2;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaToTarget = ((360 - targetCenter) - currentMod + 360) % 360;
    const extraSpins = 360 * (4 + Math.floor(Math.random() * 2));
    const nextRotation = rotation + extraSpins + deltaToTarget;
    setRotation(nextRotation);

    spinTimeoutRef.current = window.setTimeout(() => {
      setSpinning(false);
      setSelectedPromptIndex(targetIndex);
    }, 3200);
  };

  const selectPreset = (seconds: number) => {
    setRunning(false);
    setFinished(false);
    setPresetSeconds(seconds);
    setSecondsLeft(seconds);
  };

  const resetTimer = () => {
    setRunning(false);
    setFinished(false);
    setSecondsLeft(presetSeconds);
  };

  const formattedTime = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const progress = presetSeconds > 0 ? secondsLeft / presetSeconds : 0;
  const ringRadius = 76;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - progress);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Meeting Companion Mode"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Meeting Companion"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer panel */}
      <aside
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-5"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--primary)' }}>
              Live Hangout Toolkit
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight">
              Meeting Companion
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {CURRENT_BOOK.title} · {CURRENT_BOOK.author}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border cursor-pointer transition-colors hover:opacity-80"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-4">
          <div
            className="grid grid-cols-3 gap-1 rounded-xl p-1"
            style={{ backgroundColor: 'var(--surface-muted)' }}
          >
            {[
              { id: 'wheel' as const, label: 'Icebreaker', icon: Sparkles },
              { id: 'timer' as const, label: 'Timer', icon: Clock },
              { id: 'questions' as const, label: 'Questions', icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--surface)' : 'transparent',
                    color: active ? 'var(--primary)' : 'var(--ink-secondary)',
                    boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === 'wheel' && (
            <div className="flex flex-col items-center">
              <p className="text-center text-sm mb-5" style={{ color: 'var(--ink-secondary)' }}>
                Break the ice before diving into clues. Spin for a playful hangout prompt!
              </p>

              {/* Wheel + Pointer */}
              <div className="relative mb-6 flex items-center justify-center">
                <div
                  className="absolute -top-2.5 z-20 h-0 w-0 border-x-[11px] border-t-[18px] border-x-transparent drop-shadow-sm"
                  style={{ borderTopColor: 'var(--ink)' }}
                  aria-hidden="true"
                />
                <div
                  className="h-64 w-64 rounded-full p-2 shadow-lg"
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <svg
                    viewBox="0 0 240 240"
                    className="h-full w-full"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transition: spinning
                        ? 'transform 3.2s cubic-bezier(0.16, 1, 0.3, 1)'
                        : 'none',
                    }}
                  >
                    {ICEBREAKER_PROMPTS.map((prompt, index) => {
                      const start = index * sliceAngle;
                      const end = start + sliceAngle;
                      const mid = start + sliceAngle / 2;
                      const labelPos = polarToCartesian(120, 120, 74, mid);
                      const shortLabel = `#${index + 1}`;
                      return (
                        <g key={prompt}>
                          <path
                            d={describeSlice(120, 120, 114, start, end)}
                            fill={WHEEL_COLORS[index % WHEEL_COLORS.length]}
                            stroke="rgba(255,255,255,0.4)"
                            strokeWidth="1.5"
                          />
                          <text
                            x={labelPos.x}
                            y={labelPos.y}
                            fill="#ffffff"
                            fontSize="13"
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                          >
                            {shortLabel}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx="120" cy="120" r="24" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
                    <text
                      x="120"
                      y="120"
                      fill="var(--ink)"
                      fontSize="9"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      SPIN
                    </text>
                  </svg>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSpin}
                disabled={spinning}
                className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold cursor-pointer transition-all hover:opacity-95 disabled:opacity-65"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-ink)',
                }}
              >
                <Sparkles className="h-4 w-4" />
                {spinning ? 'Spinning...' : 'Spin the Wheel'}
              </button>

              {/* Result Card */}
              <div
                className="surface-card mt-6 w-full p-5 text-center"
                style={{
                  backgroundColor: selectedPromptIndex !== null ? 'var(--primary-soft)' : 'var(--surface)',
                  borderColor: selectedPromptIndex !== null ? 'var(--primary)' : 'var(--border)',
                }}
              >
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {selectedPromptIndex !== null
                    ? `Prompt #${selectedPromptIndex + 1} landed`
                    : 'Your prompt will appear here'}
                </p>
                <p className="font-editorial mt-2 text-lg leading-snug font-medium" style={{ color: 'var(--ink)' }}>
                  {selectedPromptIndex !== null
                    ? ICEBREAKER_PROMPTS[selectedPromptIndex]
                    : 'Give the wheel a spin to kick off the conversation with something light and fun.'}
                </p>
              </div>

              {/* Prompt Directory */}
              <div className="mt-6 w-full">
                <p className="text-xs font-medium mb-2.5" style={{ color: 'var(--ink-muted)' }}>
                  All prompts on the wheel
                </p>
                <ul className="space-y-1.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {ICEBREAKER_PROMPTS.map((p, idx) => (
                    <li
                      key={p}
                      className="flex items-baseline gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors"
                      style={{
                        backgroundColor:
                          selectedPromptIndex === idx ? 'var(--surface-muted)' : 'transparent',
                        fontWeight: selectedPromptIndex === idx ? 600 : 400,
                        color:
                          selectedPromptIndex === idx ? 'var(--ink)' : 'var(--ink-secondary)',
                      }}
                    >
                      <span className="font-mono-tabular shrink-0 opacity-70">#{idx + 1}</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'timer' && (
            <div className="flex flex-col items-center pt-2">
              <p className="text-center text-sm mb-5" style={{ color: 'var(--ink-secondary)' }}>
                Keep lively debates moving without rushing anyone’s best theory.
              </p>

              {/* Presets */}
              <div className="flex items-center gap-2 mb-7">
                {TIMER_PRESETS.map((preset) => {
                  const active = presetSeconds === preset.seconds;
                  return (
                    <button
                      key={preset.seconds}
                      type="button"
                      onClick={() => selectPreset(preset.seconds)}
                      className="rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--primary-soft)' : 'var(--surface)',
                        borderColor: active ? 'var(--primary)' : 'var(--border)',
                        color: active ? 'var(--primary)' : 'var(--ink-secondary)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Radial Ring */}
              <div className="relative flex h-48 w-48 items-center justify-center mb-7">
                <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="none"
                    stroke={finished ? 'var(--accent)' : 'var(--primary)'}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 450ms linear' }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span
                    className="font-mono-tabular text-4xl font-semibold tracking-tight"
                    style={{ color: 'var(--ink)' }}
                  >
                    {formattedTime}
                  </span>
                  <span className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {finished ? 'Round complete' : running ? 'In discussion' : 'Ready'}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (secondsLeft === 0) {
                      setSecondsLeft(presetSeconds);
                      setFinished(false);
                    }
                    setRunning((prev) => !prev);
                  }}
                  className="flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-ink)',
                  }}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? 'Pause' : finished ? 'Restart' : 'Start Timer'}
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              </div>

              <p className="mt-6 flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                <Volume2 className="h-3.5 w-3.5" />
                Gentle chime plays automatically when time runs out.
              </p>
            </div>
          )}

          {tab === 'questions' && (
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <p className="text-sm font-medium" style={{ color: 'var(--ink-secondary)' }}>
                  Prompts for {CURRENT_BOOK.title}
                </p>
                <span className="font-mono-tabular text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {checkedQuestionIds.length}/{CURRENT_BOOK.discussionQuestions.length} covered
                </span>
              </div>

              <div className="space-y-3">
                {CURRENT_BOOK.discussionQuestions.map((q, i) => {
                  const checked = checkedQuestionIds.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onToggleQuestion(q.id)}
                      className="surface-card flex w-full items-start gap-3.5 p-4 text-left cursor-pointer transition-colors"
                      style={{
                        backgroundColor: checked ? 'var(--surface-muted)' : 'var(--surface)',
                        opacity: checked ? 0.78 : 1,
                      }}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked ? 'animate-check-pop' : ''
                        }`}
                        style={{
                          backgroundColor: checked ? 'var(--primary)' : 'transparent',
                          borderColor: checked ? 'var(--primary)' : 'var(--border-strong)',
                          color: checked ? 'var(--primary-ink)' : 'transparent',
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium mb-1" style={{ color: 'var(--ink-muted)' }}>
                          0{i + 1} · {q.category}
                        </p>
                        <p
                          className={`text-sm leading-relaxed ${checked ? 'line-through' : ''}`}
                          style={{ color: 'var(--ink)' }}
                        >
                          {q.prompt}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
