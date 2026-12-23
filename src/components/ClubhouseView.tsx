import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Check,
  ExternalLink,
  Heart,
  Loader2,
  Music,
  Plus,
  Quote,
  Search,
  Sparkles,
  Trophy,
  Vote,
} from 'lucide-react';
import { BINGO_SQUARES, CURRENT_BOOK, MEMBERS } from '../data/seedData';
import type {
  Member,
  OpenLibraryDoc,
  PollNominee,
  QuoteEntry,
} from '../types/club';
import { BookCover } from './BookCover';

interface ClubhouseViewProps {
  activeMember: Member;
  nominees: PollNominee[];
  completedBingoIds: string[];
  quotes: QuoteEntry[];
  onPitchBook: (book: {
    title: string;
    author: string;
    year?: number;
    coverUrl?: string;
    pitchNote: string;
  }) => void;
  onVoteNominee: (nomineeId: string) => void;
  onToggleBingo: (squareId: string) => void;
  onAddQuote: (entry: {
    type: 'quote' | 'mood';
    quote: string;
    bookTitle: string;
    author: string;
    pageRef?: string;
    moodNote?: string;
  }) => void;
  onToggleLikeQuote: (quoteId: string) => void;
}

const SEARCH_HINTS = ['Agatha Christie', 'Cozy mystery', 'Louise Penny', 'Tokyo bookshop'];

const BINGO_WIN_LINES = [
  ['b1', 'b2', 'b3', 'b4'],
  ['b5', 'b6', 'b7', 'b8'],
  ['b9', 'b10', 'b11', 'b12'],
  ['b13', 'b14', 'b15', 'b16'],
  ['b1', 'b5', 'b9', 'b13'],
  ['b2', 'b6', 'b10', 'b14'],
  ['b3', 'b7', 'b11', 'b15'],
  ['b4', 'b8', 'b12', 'b16'],
  ['b1', 'b6', 'b11', 'b16'],
  ['b4', 'b7', 'b10', 'b13'],
];

export function ClubhouseView({
  activeMember,
  nominees,
  completedBingoIds,
  quotes,
  onPitchBook,
  onVoteNominee,
  onToggleBingo,
  onAddQuote,
  onToggleLikeQuote,
}: ClubhouseViewProps) {
  const [section, setSection] = useState<'pitch' | 'bingo' | 'quotes'>('pitch');

  // Open Library Live Search
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OpenLibraryDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [pitchNoteByKey, setPitchNoteByKey] = useState<Record<string, string>>({});

  // Quote Vault composer
  const [quoteType, setQuoteType] = useState<'quote' | 'mood'>('quote');
  const [quoteText, setQuoteText] = useState('');
  const [quoteBook, setQuoteBook] = useState(CURRENT_BOOK.title);
  const [quoteAuthor, setQuoteAuthor] = useState(CURRENT_BOOK.author);
  const [quotePage, setQuotePage] = useState('');
  const [quoteMoodNote, setQuoteMoodNote] = useState('');
  const [showPlaylistEmbed, setShowPlaylistEmbed] = useState(false);

  const memberById = (id: string) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0];

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      setSearchError('');
      return;
    }
    setLoading(true);
    setSearchError('');
    setHasSearched(true);
    try {
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
        trimmed
      )}&fields=key,title,author_name,first_publish_year,cover_i&limit=6`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Search service returned an error.');
      const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
      setResults(Array.isArray(data.docs) ? data.docs : []);
    } catch {
      setSearchError('Could not reach Open Library right now. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced auto search when typing
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) return;
    const handle = window.setTimeout(() => {
      void runSearch(trimmed);
    }, 450);
    return () => window.clearTimeout(handle);
  }, [query]);

  // Poll totals
  const totalVotes = useMemo(
    () => nominees.reduce((sum, n) => sum + n.votes.length, 0),
    [nominees]
  );

  const sortedNominees = useMemo(
    () => [...nominees].sort((a, b) => b.votes.length - a.votes.length),
    [nominees]
  );

  const topVotes = sortedNominees[0]?.votes.length ?? 0;

  // Bingo stats
  const bingoPercent = Math.round((completedBingoIds.length / BINGO_SQUARES.length) * 100);
  const completedLines = useMemo(
    () =>
      BINGO_WIN_LINES.filter((line) =>
        line.every((id) => completedBingoIds.includes(id))
      ).length,
    [completedBingoIds]
  );

  const handleQuoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quoteText.trim();
    if (!trimmed) return;
    onAddQuote({
      type: quoteType,
      quote: trimmed,
      bookTitle: quoteBook.trim() || CURRENT_BOOK.title,
      author: quoteAuthor.trim() || 'Club Member',
      pageRef: quotePage.trim() || undefined,
      moodNote: quoteMoodNote.trim() || undefined,
    });
    setQuoteText('');
    setQuotePage('');
    setQuoteMoodNote('');
  };

  return (
    <div className="animate-view-enter space-y-8">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            Clubhouse
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            Pitch next month’s book, vote live, stamp your Book Bingo, and collect favorite lines.
          </p>
        </div>

        <div
          className="flex items-center gap-1 rounded-xl p-1 self-start md:self-auto"
          style={{ backgroundColor: 'var(--surface-muted)' }}
          role="tablist"
          aria-label="Clubhouse sections"
        >
          {[
            { id: 'pitch' as const, label: 'Pitch & Poll', icon: Vote },
            { id: 'bingo' as const, label: 'Book Bingo', icon: Trophy },
            { id: 'quotes' as const, label: 'Quote Vault', icon: Quote },
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(item.id)}
                className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--surface)' : 'transparent',
                  color: active ? 'var(--primary)' : 'var(--ink-secondary)',
                  boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: Live Open Library Search + Voting Poll */}
      {section === 'pitch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Open Library Search & Pitch */}
          <section className="lg:col-span-6 surface-card p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                Search & Pitch a Book
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Powered live by Open Library—find a real title and nominate it for January’s poll.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(query);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--ink-muted)' }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search title or author..."
                  className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>
              <button
                type="submit"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer shrink-0 transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-ink)',
                }}
              >
                Search
              </button>
            </form>

            {/* Quick Suggestion Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span style={{ color: 'var(--ink-muted)' }}>Try:</span>
              {SEARCH_HINTS.map((hint) => (
                <button
                  key={hint}
                  type="button"
                  onClick={() => {
                    setQuery(hint);
                    void runSearch(hint);
                  }}
                  className="rounded-lg border px-2.5 py-1 font-medium cursor-pointer transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {hint}
                </button>
              ))}
            </div>

            {/* Results State */}
            {loading && (
              <div className="space-y-3 py-2">
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching Open Library catalog...
                </div>
                {[1, 2, 3].map((k) => (
                  <div
                    key={k}
                    className="h-24 rounded-xl animate-pulse"
                    style={{ backgroundColor: 'var(--surface-muted)' }}
                  />
                ))}
              </div>
            )}

            {!loading && searchError && (
              <div
                className="rounded-xl border p-4 text-sm space-y-2"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <p>{searchError}</p>
                <button
                  type="button"
                  onClick={() => void runSearch(query)}
                  className="text-xs font-semibold underline cursor-pointer"
                  style={{ color: 'var(--primary)' }}
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !searchError && hasSearched && results.length === 0 && (
              <p className="py-6 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
                No matches found for “{query}”. Try another title or author!
              </p>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-3">
                {results.map((doc) => {
                  const author = doc.author_name?.[0] ?? 'Unknown Author';
                  const coverUrl = doc.cover_i
                    ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
                    : undefined;
                  const alreadyPitched = nominees.some(
                    (n) => n.title.toLowerCase() === doc.title.toLowerCase()
                  );

                  return (
                    <div
                      key={doc.key}
                      className="flex gap-3.5 rounded-xl border p-3.5"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <BookCover
                        title={doc.title}
                        author={author}
                        coverUrl={coverUrl}
                        fallbackBg="#2d4253"
                        className="w-16 shrink-0"
                      />
                      <div className="flex flex-1 flex-col justify-between min-w-0 gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold leading-snug line-clamp-2" style={{ color: 'var(--ink)' }}>
                            {doc.title}
                          </h3>
                          <p className="text-xs truncate mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                            {author}
                            {doc.first_publish_year ? ` · ${doc.first_publish_year}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            disabled={alreadyPitched}
                            value={pitchNoteByKey[doc.key] ?? ''}
                            onChange={(e) =>
                              setPitchNoteByKey((prev) => ({ ...prev, [doc.key]: e.target.value }))
                            }
                            placeholder="Optional 1-line pitch..."
                            className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none disabled:opacity-50"
                            style={{
                              backgroundColor: 'var(--surface)',
                              borderColor: 'var(--border)',
                              color: 'var(--ink)',
                            }}
                          />
                          <button
                            type="button"
                            disabled={alreadyPitched}
                            onClick={() => {
                              onPitchBook({
                                title: doc.title,
                                author,
                                year: doc.first_publish_year,
                                coverUrl,
                                pitchNote:
                                  pitchNoteByKey[doc.key]?.trim() ||
                                  'Pitched straight from Open Library search!',
                              });
                            }}
                            className="flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: alreadyPitched ? 'var(--surface-muted)' : 'var(--primary)',
                              color: alreadyPitched ? 'var(--ink-secondary)' : 'var(--primary-ink)',
                            }}
                          >
                            {alreadyPitched ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                In poll
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Pitch
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!hasSearched && !loading && (
              <div
                className="rounded-xl border border-dashed p-6 text-center text-xs leading-relaxed"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-muted)' }}
              >
                Type any title or author above to pull real covers and details straight from Open Library.
              </div>
            )}
          </section>

          {/* Live Voting Poll */}
          <section className="lg:col-span-6 surface-card p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  January Book Poll
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                  Voting as {activeMember.name} · Tap to cast or move your vote.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold shrink-0" style={{ color: 'var(--ink-secondary)' }}>
                {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
              </span>
            </div>

            <div className="space-y-4">
              {sortedNominees.map((nom) => {
                const percent = totalVotes > 0 ? Math.round((nom.votes.length / totalVotes) * 100) : 0;
                const voted = nom.votes.includes(activeMember.id);
                const isLeader = topVotes > 0 && nom.votes.length === topVotes;
                const pitcher = memberById(nom.pitchedByMemberId);

                return (
                  <div
                    key={nom.id}
                    className="rounded-xl border p-4 transition-colors"
                    style={{
                      backgroundColor: voted ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                      borderColor: voted ? 'var(--primary)' : 'var(--border)',
                    }}
                  >
                    <div className="flex gap-3.5">
                      <BookCover
                        title={nom.title}
                        author={nom.author}
                        coverUrl={nom.coverUrl}
                        fallbackBg={nom.coverTone}
                        className="w-16 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-medium" style={{ color: isLeader ? 'var(--primary)' : 'var(--ink-muted)' }}>
                              {isLeader ? 'Current leader · ' : ''}Pitched by {pitcher.name.split(' ')[0]}
                              {nom.year ? ` · ${nom.year}` : ''}
                            </p>
                            <h3 className="text-sm font-bold leading-snug mt-0.5" style={{ color: 'var(--ink)' }}>
                              {nom.title}
                            </h3>
                            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                              {nom.author}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onVoteNominee(nom.id)}
                            className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer transition-all"
                            style={{
                              backgroundColor: voted ? 'var(--primary)' : 'var(--surface)',
                              borderColor: voted ? 'var(--primary)' : 'var(--border-strong)',
                              color: voted ? 'var(--primary-ink)' : 'var(--ink)',
                            }}
                          >
                            {voted ? <Check className="h-3.5 w-3.5" /> : <Vote className="h-3.5 w-3.5" />}
                            {voted ? 'Voted' : 'Vote'}
                          </button>
                        </div>

                        <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                          “{nom.pitchNote}”
                        </p>

                        {/* Live percentage bar */}
                        <div className="mt-3 flex items-center gap-3">
                          <div
                            className="h-2 flex-1 overflow-hidden rounded-full"
                            style={{ backgroundColor: 'var(--surface)' }}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${percent}%`,
                                backgroundColor: isLeader || voted ? 'var(--primary)' : 'var(--accent)',
                              }}
                            />
                          </div>
                          <span
                            className="font-mono-tabular text-xs font-semibold shrink-0 w-16 text-right"
                            style={{ color: 'var(--ink)' }}
                          >
                            {percent}% ({nom.votes.length})
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: Interactive 4x4 Book Bingo */}
      {section === 'bingo' && (
        <section className="surface-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                2026 Book Bingo Challenge
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                Click any square when you finish a matching read. Your progress saves automatically.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--primary)' }}>
                {bingoPercent}%
              </p>
              <p className="text-xs font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                {completedBingoIds.length} of {BINGO_SQUARES.length} squares
                {completedLines > 0 ? ` · ${completedLines} Bingo ${completedLines === 1 ? 'line' : 'lines'}!` : ''}
              </p>
            </div>
          </div>

          <div
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--surface-muted)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${bingoPercent}%`,
                backgroundColor: completedLines > 0 ? 'var(--success)' : 'var(--primary)',
              }}
            />
          </div>

          {completedLines > 0 && (
            <div
              className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Trophy className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
              <span>
                You completed {completedLines} Bingo {completedLines === 1 ? 'row' : 'rows'}!{' '}
                {bingoPercent === 100
                  ? 'Full blackout board achieved—legendary reading year.'
                  : 'Keep stamping squares toward a full board.'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {BINGO_SQUARES.map((square, index) => {
              const done = completedBingoIds.includes(square.id);
              return (
                <button
                  key={square.id}
                  type="button"
                  onClick={() => onToggleBingo(square.id)}
                  className="relative flex min-h-[126px] flex-col justify-between rounded-xl border p-4 text-left cursor-pointer transition-all hover:-translate-y-0.5"
                  style={{
                    backgroundColor: done ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                    borderColor: done ? 'var(--primary)' : 'var(--border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                        done ? 'animate-check-pop' : ''
                      }`}
                      style={{
                        backgroundColor: done ? 'var(--primary)' : 'var(--surface)',
                        borderColor: done ? 'var(--primary)' : 'var(--border-strong)',
                        color: done ? 'var(--primary-ink)' : 'transparent',
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-3">
                    <p
                      className="text-xs sm:text-sm font-bold leading-snug"
                      style={{ color: 'var(--ink)' }}
                    >
                      {square.prompt}
                    </p>
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {done ? 'Stamped complete' : square.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: Quote Vault & Mood Boards */}
      {section === 'quotes' && (
        <div className="space-y-6">
          {/* Spotify Playlist Mood Board + Add Composer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 surface-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                  <Music className="h-4 w-4" />
                  <span>Current Read Soundtrack</span>
                </div>
                <h2 className="mt-2 text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  {CURRENT_BOOK.playlistTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {CURRENT_BOOK.playlistDescription}
                </p>
              </div>

              {showPlaylistEmbed && (
                <div className="overflow-hidden rounded-xl border" style={{ borderColor: 'var(--border)' }}>
                  <iframe
                    title={CURRENT_BOOK.playlistTitle}
                    src={CURRENT_BOOK.playlistEmbedUrl}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPlaylistEmbed((prev) => !prev)}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-ink)',
                  }}
                >
                  <Music className="h-3.5 w-3.5" />
                  {showPlaylistEmbed ? 'Hide Spotify Player' : 'Preview Playlist Here'}
                </button>
                <a
                  href={CURRENT_BOOK.playlistSpotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                >
                  Open in Spotify
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Add Quote / Mood Note Composer */}
            <form onSubmit={handleQuoteSubmit} className="lg:col-span-7 surface-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
                  Pin a Quote or Mood Note
                </h2>
                <div
                  className="flex items-center gap-1 rounded-lg p-1"
                  style={{ backgroundColor: 'var(--surface-muted)' }}
                >
                  {(['quote', 'mood'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuoteType(t)}
                      className="rounded-md px-3 py-1 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: quoteType === t ? 'var(--surface)' : 'transparent',
                        color: quoteType === t ? 'var(--primary)' : 'var(--ink-secondary)',
                      }}
                    >
                      {t === 'quote' ? 'Book Quote' : 'Mood Note'}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                placeholder={
                  quoteType === 'quote'
                    ? 'Paste a favorite line that made you pause...'
                    : 'Describe a scent, snack, setting, or color palette for this read...'
                }
                className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={quoteBook}
                  onChange={(e) => setQuoteBook(e.target.value)}
                  placeholder="Book or board title"
                  className="rounded-xl border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
                <input
                  type="text"
                  value={quoteAuthor}
                  onChange={(e) => setQuoteAuthor(e.target.value)}
                  placeholder="Author"
                  className="rounded-xl border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
                {quoteType === 'quote' ? (
                  <input
                    type="text"
                    value={quotePage}
                    onChange={(e) => setQuotePage(e.target.value)}
                    placeholder="Chapter / page (e.g. Ch. 8)"
                    className="rounded-xl border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--border)',
                      color: 'var(--ink)',
                    }}
                  />
                ) : (
                  <input
                    type="text"
                    value={quoteMoodNote}
                    onChange={(e) => setQuoteMoodNote(e.target.value)}
                    placeholder="Vibe note (e.g. rain + chai)"
                    className="rounded-xl border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--border)',
                      color: 'var(--ink)',
                    }}
                  />
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-ink)',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Pin to Vault
                </button>
              </div>
            </form>
          </div>

          {/* Masonry Quote Vault */}
          <div className="quote-masonry">
            {quotes.map((entry) => {
              const member = memberById(entry.memberId);
              const liked = entry.likes.includes(activeMember.id);
              const bg =
                entry.tone === 'primary'
                  ? 'var(--primary-soft)'
                  : entry.tone === 'accent'
                  ? 'var(--accent-soft)'
                  : 'var(--surface)';

              return (
                <article
                  key={entry.id}
                  className="quote-masonry-item surface-card p-6"
                  style={{ backgroundColor: bg }}
                >
                  <p className="text-[11px] font-semibold mb-3" style={{ color: 'var(--ink-muted)' }}>
                    {entry.type === 'quote' ? 'Book Quote' : 'Mood Board Note'} · {entry.createdAt}
                  </p>
                  <blockquote
                    className={`${
                      entry.type === 'quote' ? 'font-editorial italic text-lg' : 'text-sm font-medium'
                    } leading-relaxed`}
                    style={{ color: 'var(--ink)' }}
                  >
                    {entry.type === 'quote' ? `“${entry.quote}”` : entry.quote}
                  </blockquote>
                  {entry.moodNote && (
                    <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {entry.moodNote}
                    </p>
                  )}

                  <div
                    className="mt-5 flex items-center justify-between gap-3 border-t pt-3.5"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate" style={{ color: 'var(--ink)' }}>
                        {entry.bookTitle}
                      </p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                        {entry.author}
                        {entry.pageRef ? ` · ${entry.pageRef}` : ''} · via {member.name.split(' ')[0]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleLikeQuote(entry.id)}
                      className="flex items-center gap-1 text-xs font-medium cursor-pointer shrink-0 transition-colors"
                      style={{ color: liked ? 'var(--primary)' : 'var(--ink-muted)' }}
                    >
                      <Heart className="h-4 w-4" fill={liked ? 'currentColor' : 'none'} />
                      <span className="font-mono-tabular">{entry.likes.length}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
