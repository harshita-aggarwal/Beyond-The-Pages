import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Plus,
  Users,
  UtensilsCrossed,
  Video,
} from 'lucide-react';
import { MEMBERS } from '../data/seedData';
import type { ClubEvent, EventFormat, EventType, Member, RsvpStatus, SnackItem } from '../types/club';

interface CalendarViewProps {
  events: ClubEvent[];
  activeMember: Member;
  onRsvp: (eventId: string, status: RsvpStatus) => void;
  onToggleSnackClaim: (eventId: string, snackId: string) => void;
  onAddSnack: (eventId: string, item: string, category: SnackItem['category']) => void;
  onToast: (message: string) => void;
}

const EVENT_TYPE_FILTERS: ('All' | EventType)[] = [
  'All',
  'Monthly Meetup',
  'Buddy Read',
  'Watch Party',
  'Book Swap',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const FORMAT_META: Record<
  EventFormat,
  { color: string; bg: string; icon: typeof MapPin; label: string }
> = {
  'In-Person': {
    color: 'var(--success)',
    bg: 'var(--success-soft)',
    icon: MapPin,
    label: 'In-Person',
  },
  Virtual: {
    color: 'var(--info)',
    bg: 'var(--info-soft)',
    icon: Video,
    label: 'Virtual',
  },
  Hybrid: {
    color: 'var(--accent)',
    bg: 'var(--accent-soft)',
    icon: Users,
    label: 'Hybrid',
  },
};

function formatDisplayDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

function getMonthGrid(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return cells;
}

export function CalendarView({
  events,
  activeMember,
  onRsvp,
  onToggleSnackClaim,
  onAddSnack,
  onToast,
}: CalendarViewProps) {
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December (0-indexed)
  const [typeFilter, setTypeFilter] = useState<'All' | EventType>('All');
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');
  const [newSnackName, setNewSnackName] = useState('');
  const [newSnackCategory, setNewSnackCategory] = useState<SnackItem['category']>('Sweet');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const memberById = (id: string) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0];

  const filteredEvents = useMemo(() => {
    const list = typeFilter === 'All' ? events : events.filter((e) => e.type === typeFilter);
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [events, typeFilter]);

  const selectedEvent =
    filteredEvents.find((e) => e.id === selectedEventId) ??
    events.find((e) => e.id === selectedEventId) ??
    filteredEvents[0] ??
    null;

  const monthCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const eventsByDate = useMemo(() => {
    const map: Record<string, ClubEvent[]> = {};
    for (const ev of filteredEvents) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [filteredEvents]);

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleCopyLink = (event: ClubEvent) => {
    if (!event.videoLink) return;
    navigator.clipboard?.writeText(event.videoLink).catch(() => {});
    setCopiedId(event.id);
    onToast('Video meeting link copied to clipboard.');
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSnackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const trimmed = newSnackName.trim();
    if (!trimmed) return;
    onAddSnack(selectedEvent.id, trimmed, newSnackCategory);
    setNewSnackName('');
  };

  const getMemberRsvp = (ev: ClubEvent): RsvpStatus | null => {
    if (ev.rsvps.going.includes(activeMember.id)) return 'going';
    if (ev.rsvps.maybe.includes(activeMember.id)) return 'maybe';
    if (ev.rsvps.stillReading.includes(activeMember.id)) return 'stillReading';
    return null;
  };

  return (
    <div className="animate-view-enter space-y-8">
      {/* Header + Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            Calendar & Events
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            In-person tea hangouts, virtual buddy reads, and hybrid wrap-ups—RSVP anytime.
          </p>
        </div>

        <div
          className="flex items-center gap-1 overflow-x-auto rounded-xl p-1"
          style={{ backgroundColor: 'var(--surface-muted)' }}
          role="group"
          aria-label="Filter events by type"
        >
          {EVENT_TYPE_FILTERS.map((filter) => {
            const active = typeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setTypeFilter(filter)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--surface)' : 'transparent',
                  color: active ? 'var(--primary)' : 'var(--ink-secondary)',
                  boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Calendar + Selected Event Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Monthly Calendar Grid & Upcoming List */}
        <div className="lg:col-span-5 space-y-6">
          <div className="surface-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
                {monthLabel}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-[11px] font-medium py-1"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthCells.map((iso, idx) => {
                if (!iso) return <div key={`empty-${idx}`} className="h-11" />;
                const dayNum = Number(iso.split('-')[2]);
                const dayEvents = eventsByDate[iso] ?? [];
                const hasEvent = dayEvents.length > 0;
                const isSelected = selectedEvent?.date === iso;
                const isToday = iso === '2026-12-22';
                const formatMeta = hasEvent ? FORMAT_META[dayEvents[0].format] : null;

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      if (hasEvent) setSelectedEventId(dayEvents[0].id);
                    }}
                    disabled={!hasEvent}
                    className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-mono-tabular transition-colors ${
                      hasEvent ? 'cursor-pointer font-semibold' : 'cursor-default opacity-65'
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--primary)'
                        : hasEvent
                        ? formatMeta?.bg
                        : 'transparent',
                      color: isSelected
                        ? 'var(--primary-ink)'
                        : isToday
                        ? 'var(--primary)'
                        : 'var(--ink)',
                      outline: isToday && !isSelected ? '1px solid var(--primary)' : 'none',
                    }}
                  >
                    <span>{dayNum}</span>
                    {hasEvent && (
                      <span
                        className="mt-0.5 h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: isSelected
                            ? 'var(--primary-ink)'
                            : formatMeta?.color,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Format Key (icon + label) */}
            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-[11px]"
              style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
            >
              {(['In-Person', 'Virtual', 'Hybrid'] as EventFormat[]).map((fmt) => {
                const meta = FORMAT_META[fmt];
                const Icon = meta.icon;
                return (
                  <span key={fmt} className="inline-flex items-center gap-1 font-medium">
                    <Icon className="h-3.5 w-3.5" style={{ color: meta.color }} />
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Upcoming Event List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold px-1" style={{ color: 'var(--ink-muted)' }}>
              Upcoming gatherings ({filteredEvents.length})
            </h3>
            {filteredEvents.map((ev) => {
              const active = selectedEvent?.id === ev.id;
              const meta = FORMAT_META[ev.format];
              const Icon = meta.icon;
              const totalCount =
                ev.rsvps.going.length + ev.rsvps.maybe.length + ev.rsvps.stillReading.length;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    const [y, m] = ev.date.split('-').map(Number);
                    setViewYear(y);
                    setViewMonth(m - 1);
                  }}
                  className="surface-card flex w-full items-start justify-between gap-3 p-4 text-left cursor-pointer transition-colors"
                  style={{
                    borderColor: active ? 'var(--primary)' : 'var(--border)',
                    backgroundColor: active ? 'var(--primary-soft)' : 'var(--surface)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium" style={{ color: meta.color }}>
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{meta.label}</span>
                      <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                      <span style={{ color: 'var(--ink-secondary)' }}>{ev.type}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold truncate" style={{ color: 'var(--ink)' }}>
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-xs font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                      {formatDisplayDate(ev.date)} · {ev.time.split('–')[0].trim()}
                    </p>
                  </div>
                  <span
                    className="font-mono-tabular text-xs font-medium shrink-0 pt-1"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {totalCount} RSVPs
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Event Detail Card */}
        <div className="lg:col-span-7">
          {!selectedEvent ? (
            <div className="surface-card p-10 text-center">
              <CalendarDays className="mx-auto h-8 w-8 mb-3" style={{ color: 'var(--ink-muted)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--ink-secondary)' }}>
                No events match this filter yet. Try switching back to All.
              </p>
            </div>
          ) : (
            <article className="surface-card overflow-hidden">
              <div className="p-6 sm:p-8 space-y-6">
                {/* Format + Metadata */}
                <div>
                  {(() => {
                    const meta = FORMAT_META[selectedEvent.format];
                    const Icon = meta.icon;
                    return (
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span
                          className="inline-flex items-center gap-1.5"
                          style={{ color: meta.color }}
                        >
                          <Icon className="h-4 w-4" />
                          {meta.label}
                        </span>
                        <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                        <span style={{ color: 'var(--ink-secondary)' }}>{selectedEvent.type}</span>
                        <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                        <span style={{ color: 'var(--ink-muted)' }}>
                          Hosted by {memberById(selectedEvent.hostMemberId).name}
                        </span>
                      </div>
                    );
                  })()}

                  <h2 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                    {selectedEvent.title}
                  </h2>

                  <div
                    className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-mono-tabular"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                      {formatDisplayDate(selectedEvent.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                      {selectedEvent.time}
                    </span>
                  </div>

                  <p className="mt-4 text-[15px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {selectedEvent.description}
                  </p>
                </div>

                {/* Smart RSVPs */}
                <div
                  className="border-t pt-6"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                      Smart RSVP · Responding as {activeMember.name}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { key: 'going', label: 'Going', count: selectedEvent.rsvps.going.length },
                        { key: 'maybe', label: 'Maybe', count: selectedEvent.rsvps.maybe.length },
                        {
                          key: 'stillReading',
                          label: 'Still Reading (No Spoilers!)',
                          count: selectedEvent.rsvps.stillReading.length,
                        },
                      ] as const
                    ).map((option) => {
                      const active = getMemberRsvp(selectedEvent) === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => onRsvp(selectedEvent.id, option.key)}
                          className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold cursor-pointer transition-all"
                          style={{
                            backgroundColor: active ? 'var(--primary)' : 'var(--bg-subtle)',
                            borderColor: active ? 'var(--primary)' : 'var(--border)',
                            color: active ? 'var(--primary-ink)' : 'var(--ink)',
                          }}
                        >
                          <span className="truncate">{option.label}</span>
                          <span
                            className="font-mono-tabular shrink-0 opacity-85"
                          >
                            {option.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Who's coming */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {selectedEvent.rsvps.going.length > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {selectedEvent.rsvps.going.map((id) => {
                            const m = memberById(id);
                            return (
                              <span
                                key={id}
                                title={m.name}
                                className="flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold"
                                style={{
                                  backgroundColor: m.avatarBg,
                                  color: m.avatarText,
                                  borderColor: 'var(--surface)',
                                }}
                              >
                                {m.initials}
                              </span>
                            );
                          })}
                        </div>
                        <span>Going</span>
                      </div>
                    )}
                    {selectedEvent.rsvps.maybe.length > 0 && (
                      <span>
                        Maybe: {selectedEvent.rsvps.maybe.map((id) => memberById(id).name.split(' ')[0]).join(', ')}
                      </span>
                    )}
                    {selectedEvent.rsvps.stillReading.length > 0 && (
                      <span>
                        Still reading:{' '}
                        {selectedEvent.rsvps.stillReading.map((id) => memberById(id).name.split(' ')[0]).join(', ')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Styled In-Person Venue Card */}
                {selectedEvent.venue && (
                  <div
                    className="rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--success)' }}>
                          <MapPin className="h-3.5 w-3.5" />
                          <span>In-Person Venue · {selectedEvent.venue.neighborhood}</span>
                        </div>
                        <h4 className="font-display text-lg font-bold" style={{ color: 'var(--ink)' }}>
                          {selectedEvent.venue.name}
                        </h4>
                        <p className="text-sm font-medium" style={{ color: 'var(--ink-secondary)' }}>
                          {selectedEvent.venue.address}
                        </p>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                          {selectedEvent.venue.transitNote}
                        </p>
                        <p className="text-xs italic pt-1" style={{ color: 'var(--ink-secondary)' }}>
                          “{selectedEvent.venue.cozyNote}”
                        </p>
                      </div>

                      {/* Stylized mini map graphic */}
                      <div className="shrink-0 flex flex-col items-stretch sm:w-40 gap-2">
                        <div
                          className="relative h-24 w-full overflow-hidden rounded-lg border"
                          style={{
                            borderColor: 'var(--border-strong)',
                            background: 'var(--surface)',
                          }}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 160 96" className="h-full w-full">
                            <rect width="160" height="96" fill="var(--surface-muted)" />
                            <path d="M0 32 L160 32 M0 68 L160 68 M48 0 L48 96 M112 0 L112 96" stroke="var(--border-strong)" strokeWidth="6" />
                            <path d="M0 32 L160 32 M0 68 L160 68 M48 0 L48 96 M112 0 L112 96" stroke="var(--surface)" strokeWidth="3" />
                            <rect x="60" y="42" width="40" height="16" rx="4" fill="var(--success-soft)" />
                            <circle cx="80" cy="48" r="9" fill="var(--primary)" opacity="0.22" />
                            <circle cx="80" cy="48" r="5" fill="var(--primary)" stroke="var(--surface)" strokeWidth="2" />
                          </svg>
                        </div>
                        <a
                          href={selectedEvent.venue.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85"
                          style={{
                            backgroundColor: 'var(--surface)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--ink)',
                          }}
                        >
                          Directions
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Virtual Meeting Card */}
                {selectedEvent.videoLink && (
                  <div
                    className="rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--info-soft)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--info)' }}>
                        <Video className="h-3.5 w-3.5" />
                        <span>Virtual Lounge · {selectedEvent.videoPlatform ?? 'Video Call'}</span>
                      </div>
                      <p className="mt-1 font-mono-tabular text-xs sm:text-sm truncate" style={{ color: 'var(--ink)' }}>
                        {selectedEvent.videoLink}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(selectedEvent)}
                      className="flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold shrink-0 cursor-pointer transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--ink)',
                      }}
                    >
                      {copiedId === selectedEvent.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Snack & Drink Sign-Up List (In-Person & Hybrid) */}
                {selectedEvent.venue && (
                  <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--ink)' }}>
                        <UtensilsCrossed className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                        Snack & Drink Sign-Up
                      </h3>
                      <span className="font-mono-tabular text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {selectedEvent.snacks.filter((s) => s.claimedBy).length}/{selectedEvent.snacks.length} claimed
                      </span>
                    </div>

                    <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                      {selectedEvent.snacks.map((snack) => {
                        const claimer = snack.claimedBy ? memberById(snack.claimedBy) : null;
                        const isMine = snack.claimedBy === activeMember.id;
                        return (
                          <div
                            key={snack.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-1"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>
                                {snack.item}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                                {snack.category} ·{' '}
                                {claimer ? `Claimed by ${claimer.name}` : 'Open for grabs'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onToggleSnackClaim(selectedEvent.id, snack.id)}
                              disabled={Boolean(snack.claimedBy) && !isMine}
                              className="rounded-lg border px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                              style={{
                                backgroundColor: isMine ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                                borderColor: isMine ? 'var(--primary)' : 'var(--border)',
                                color: isMine ? 'var(--primary)' : 'var(--ink)',
                              }}
                            >
                              {isMine ? 'Unclaim' : snack.claimedBy ? 'Taken' : 'Bring this'}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <form onSubmit={handleSnackSubmit} className="mt-4 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newSnackName}
                        onChange={(e) => setNewSnackName(e.target.value)}
                        placeholder="Add a snack or drink idea..."
                        className="flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink)',
                        }}
                      />
                      <select
                        value={newSnackCategory}
                        onChange={(e) => setNewSnackCategory(e.target.value as SnackItem['category'])}
                        aria-label="Snack category"
                        className="rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink)',
                        }}
                      >
                        <option value="Sweet">Sweet</option>
                        <option value="Savory">Savory</option>
                        <option value="Drink">Drink</option>
                      </select>
                      <button
                        type="submit"
                        className="flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-95 shrink-0"
                        style={{
                          backgroundColor: 'var(--primary)',
                          color: 'var(--primary-ink)',
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
