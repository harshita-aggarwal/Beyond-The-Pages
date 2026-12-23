import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Heart,
  Lock,
  MessageSquare,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CURRENT_BOOK, MEMBERS } from '../data/seedData';
import type { DiscussionComment, Member } from '../types/club';
import { BookCover } from './BookCover';

interface HomeViewProps {
  activeMember: Member;
  readUpToChapter: number;
  onChangeReadUpToChapter: (chapter: number) => void;
  comments: DiscussionComment[];
  onAddComment: (comment: { chapterTag: number; isSpoiler: boolean; body: string }) => void;
  onToggleLikeComment: (commentId: string) => void;
  onOpenCompanion: () => void;
}

const CHAPTER_SHORTCUTS = [1, 10, 20, 30, 40];

export function HomeView({
  activeMember,
  readUpToChapter,
  onChangeReadUpToChapter,
  comments,
  onAddComment,
  onToggleLikeComment,
  onOpenCompanion,
}: HomeViewProps) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [draftBody, setDraftBody] = useState('');
  const [draftChapter, setDraftChapter] = useState(Math.min(readUpToChapter, CURRENT_BOOK.totalChapters));
  const [draftIsSpoiler, setDraftIsSpoiler] = useState(false);
  const [formError, setFormError] = useState('');

  const clubPercent = Math.round((CURRENT_BOOK.clubChapterProgress / CURRENT_BOOK.totalChapters) * 100);
  const userPercent = Math.round((readUpToChapter / CURRENT_BOOK.totalChapters) * 100);

  const memberById = (id: string) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0];

  const lockedCount = comments.filter(
    (c) => c.chapterTag > readUpToChapter && !revealedIds.includes(c.id)
  ).length;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftBody.trim();
    if (!trimmed) {
      setFormError('Write a quick thought before posting.');
      return;
    }
    setFormError('');
    onAddComment({
      chapterTag: draftChapter,
      isSpoiler: draftIsSpoiler,
      body: trimmed,
    });
    setDraftBody('');
    setDraftIsSpoiler(false);
  };

  return (
    <div className="animate-view-enter space-y-10">
      {/* Book Spotlight Hero */}
      <section className="surface-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Cover showcase column */}
          <div
            className="lg:col-span-4 flex items-center justify-center p-6 sm:p-8 lg:p-10"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <BookCover
              title={CURRENT_BOOK.title}
              author={CURRENT_BOOK.author}
              coverUrl={CURRENT_BOOK.coverUrl}
              className="w-48 sm:w-56 lg:w-full max-w-[260px] shadow-xl"
            />
          </div>

          {/* Copy & Actions column */}
          <div className="lg:col-span-8 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div>
              <p className="text-xs font-medium tracking-wide" style={{ color: 'var(--primary)' }}>
                {CURRENT_BOOK.monthLabel} · {CURRENT_BOOK.genre}
              </p>

              <h1
                className="mt-2.5 text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-[1.12] tracking-tight"
                style={{ color: 'var(--ink)' }}
              >
                {CURRENT_BOOK.title}
              </h1>

              <p className="mt-2 text-base font-medium" style={{ color: 'var(--ink-secondary)' }}>
                by {CURRENT_BOOK.author} · <span className="font-mono-tabular">{CURRENT_BOOK.pageCount}</span> pages ·{' '}
                <span className="font-mono-tabular">{CURRENT_BOOK.totalChapters}</span> chapters
              </p>

              <p
                className="mt-4 max-w-2xl text-[15px] leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {CURRENT_BOOK.synopsis}
              </p>
            </div>

            <div className="mt-8 space-y-5">
              {/* Club Reading Progress */}
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs mb-2">
                  <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                    Club pace · Chapter {CURRENT_BOOK.clubChapterProgress} of {CURRENT_BOOK.totalChapters}
                  </span>
                  <span className="font-mono-tabular font-semibold" style={{ color: 'var(--primary)' }}>
                    {clubPercent}% complete
                  </span>
                </div>
                <div
                  className="h-2.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--surface-muted)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${clubPercent}%`,
                      backgroundColor: 'var(--primary)',
                    }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenCompanion}
                  className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-ink)',
                  }}
                >
                  <Radio className="h-4 w-4" />
                  Open Meeting Companion
                </button>
                <a
                  href="#spoiler-threads"
                  className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                >
                  <MessageSquare className="h-4 w-4" />
                  Jump to Discussion
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Club Milestones + Hangout Atmosphere */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 surface-card p-6 sm:p-7">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                Reading Milestones
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Friendly weekly checkpoints so everyone arrives ready to chat.
              </p>
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {CURRENT_BOOK.milestones.map((m) => {
              const userReached = readUpToChapter >= m.chapterEnd;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {userReached ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0"
                        style={{ color: 'var(--success)' }}
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-5 w-5 shrink-0"
                        style={{ color: 'var(--border-strong)' }}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--ink)' }}>
                        {m.chapters} · {m.label}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {userReached ? 'Reached in your tracker' : m.completed ? 'Club checkpoint open' : 'Coming up'}
                      </p>
                    </div>
                  </div>
                  <span
                    className="font-mono-tabular text-xs font-medium shrink-0"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {m.dueDate}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 surface-card overflow-hidden flex flex-col">
          <div className="relative h-48 lg:h-52 w-full overflow-hidden">
            <img
              src={CURRENT_BOOK.hangoutBannerUrl}
              alt="Sunlit book club table set with open paperbacks, tea mugs, and warm croissants"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs font-medium opacity-90">Next Hybrid Hangout</p>
              <p className="font-display text-lg font-bold leading-snug">
                Holiday Mystery Tea Party · Dec 27
              </p>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-between p-5">
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Hosting a live session? Launch the Meeting Companion for the clickable icebreaker wheel, discussion timer, and curated cozy-mystery guide.
            </p>
            <button
              type="button"
              onClick={onOpenCompanion}
              className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold cursor-pointer transition-opacity hover:opacity-75"
              style={{ color: 'var(--primary)' }}
            >
              <Sparkles className="h-4 w-4" />
              Launch Icebreaker Wheel & Timer
            </button>
          </div>
        </div>
      </section>

      {/* Spoiler-Safe Discussion Threads */}
      <section id="spoiler-threads" className="space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
              Spoiler-Safe Discussion Threads
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Slide to your current chapter. Anything ahead stays blurred until you choose to peek.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium shrink-0" style={{ color: 'var(--ink-secondary)' }}>
            <ShieldCheck className="h-4 w-4" style={{ color: 'var(--success)' }} />
            <span className="font-mono-tabular">
              {lockedCount === 0
                ? 'All threads unlocked'
                : `${lockedCount} spoiler ${lockedCount === 1 ? 'thread' : 'threads'} shielded`}
            </span>
          </div>
        </div>

        {/* Interactive Chapter Progress Slider */}
        <div className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <label
              htmlFor="spoiler-slider"
              className="text-sm font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              I’ve read up to Chapter{' '}
              <span className="font-mono-tabular" style={{ color: 'var(--primary)' }}>
                {readUpToChapter}
              </span>{' '}
              <span className="font-normal font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                ({userPercent}%)
              </span>
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {CHAPTER_SHORTCUTS.map((ch) => {
                const active = readUpToChapter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChangeReadUpToChapter(ch)}
                    className="rounded-lg border px-2.5 py-1 text-xs font-medium font-mono-tabular cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--primary)' : 'var(--bg-subtle)',
                      borderColor: active ? 'var(--primary)' : 'var(--border)',
                      color: active ? 'var(--primary-ink)' : 'var(--ink-secondary)',
                    }}
                  >
                    {ch === 40 ? 'Finished' : `Ch. ${ch}`}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            id="spoiler-slider"
            type="range"
            min={1}
            max={CURRENT_BOOK.totalChapters}
            value={readUpToChapter}
            onChange={(e) => onChangeReadUpToChapter(Number(e.target.value))}
            className="themed-range w-full"
          />
          <div className="mt-2 flex justify-between text-[11px] font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
            <span>Ch. 1</span>
            <span>Ch. 10</span>
            <span>Ch. 20</span>
            <span>Ch. 30</span>
            <span>Ch. 40</span>
          </div>
        </div>

        {/* New Comment Composer */}
        <form onSubmit={handleSubmit} className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold shrink-0"
                style={{
                  backgroundColor: activeMember.avatarBg,
                  color: activeMember.avatarText,
                }}
              >
                {activeMember.initials}
              </span>
              <span className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                Post as {activeMember.name}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                <span>Chapter tag</span>
                <select
                  value={draftChapter}
                  onChange={(e) => setDraftChapter(Number(e.target.value))}
                  className="rounded-lg border px-2.5 py-1.5 text-xs font-mono-tabular cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  {Array.from({ length: CURRENT_BOOK.totalChapters }, (_, i) => i + 1).map((ch) => (
                    <option key={ch} value={ch}>
                      Chapter {ch}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
                <input
                  type="checkbox"
                  checked={draftIsSpoiler}
                  onChange={(e) => setDraftIsSpoiler(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Contains plot twist</span>
              </label>
            </div>
          </div>

          <textarea
            rows={3}
            value={draftBody}
            onChange={(e) => {
              setDraftBody(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Share a favorite clue, character reaction, or suspect theory..."
            className="w-full resize-none rounded-xl border px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: formError ? 'var(--primary)' : 'var(--border)',
              color: 'var(--ink)',
            }}
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs" style={{ color: formError ? 'var(--primary)' : 'var(--ink-muted)' }}>
              {formError || 'Members behind this chapter will see your note blurred safely.'}
            </p>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95 shrink-0"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-ink)',
              }}
            >
              <Send className="h-3.5 w-3.5" />
              Post Note
            </button>
          </div>
        </form>

        {/* Thread List */}
        <div className="space-y-4">
          {comments.map((comment) => {
            const author = memberById(comment.memberId);
            const isAhead = comment.chapterTag > readUpToChapter;
            const isManuallyRevealed = revealedIds.includes(comment.id);
            const isBlurred = isAhead && !isManuallyRevealed;
            const hasLiked = comment.likes.includes(activeMember.id);

            return (
              <article key={comment.id} className="surface-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold shrink-0"
                      style={{
                        backgroundColor: author.avatarBg,
                        color: author.avatarText,
                      }}
                    >
                      {author.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                          {author.name}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {comment.createdAt}
                        </span>
                      </div>
                      <p className="text-xs font-mono-tabular mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                        Ch. {comment.chapterTag} · {comment.percentTag}%
                        {comment.isSpoiler ? ' · Spoiler flagged' : ''}
                      </p>
                    </div>
                  </div>

                  {isAhead && isManuallyRevealed && (
                    <button
                      type="button"
                      onClick={() => toggleReveal(comment.id)}
                      className="flex items-center gap-1 text-xs font-medium cursor-pointer hover:opacity-75 shrink-0"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Re-hide
                    </button>
                  )}
                </div>

                {/* Comment content / spoiler blur shield */}
                <div className="relative mt-4">
                  <p
                    className={`text-[15px] leading-relaxed transition-all duration-200 ${
                      isBlurred ? 'blur-[6px] select-none opacity-45 pointer-events-none' : ''
                    }`}
                    style={{ color: 'var(--ink)' }}
                  >
                    {comment.body}
                  </p>

                  {isBlurred && (
                    <div className="absolute inset-0 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--surface) 78%, transparent)',
                      }}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                        <Lock className="h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
                        <span>
                          Hidden · Mentions Chapter {comment.chapterTag} ({comment.percentTag}%)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleReveal(comment.id)}
                        className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--ink)',
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Reveal Spoiler
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onToggleLikeComment(comment.id)}
                    disabled={isBlurred}
                    className="flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ color: hasLiked ? 'var(--primary)' : 'var(--ink-muted)' }}
                  >
                    <Heart
                      className="h-4 w-4"
                      fill={hasLiked ? 'currentColor' : 'none'}
                    />
                    <span className="font-mono-tabular">{comment.likes.length}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
