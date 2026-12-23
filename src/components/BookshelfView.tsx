import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Award,
  Check,
  Plus,
  Star,
  Trash2,
  Vote,
  X,
} from 'lucide-react';
import { ARCHIVE_BOOKS, MEMBERS } from '../data/seedData';
import type { ArchiveBook, PollNominee, WantToReadItem } from '../types/club';
import { BookCover } from './BookCover';

interface BookshelfViewProps {
  wantToRead: WantToReadItem[];
  nominees: PollNominee[];
  onAddWantToRead: (item: { title: string; author: string; genre: string; note: string }) => void;
  onRemoveWantToRead: (id: string) => void;
  onPromoteToPoll: (item: WantToReadItem) => void;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <Star
            key={star}
            className="h-3.5 w-3.5"
            style={{
              color: filled ? 'var(--accent)' : 'var(--border-strong)',
            }}
            fill={filled ? 'currentColor' : 'none'}
          />
        );
      })}
    </span>
  );
}

export function BookshelfView({
  wantToRead,
  nominees,
  onAddWantToRead,
  onRemoveWantToRead,
  onPromoteToPoll,
}: BookshelfViewProps) {
  const [selectedBook, setSelectedBook] = useState<ArchiveBook | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('Cozy Mystery');
  const [note, setNote] = useState('');

  const memberById = (id: string) => MEMBERS.find((m) => m.id === id) ?? MEMBERS[0];

  useEffect(() => {
    if (!selectedBook) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBook(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedBook]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;
    onAddWantToRead({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim() || 'Fiction',
      note: note.trim() || 'Saved for a future monthly read vote.',
    });
    setTitle('');
    setAuthor('');
    setNote('');
    setShowAddForm(false);
  };

  return (
    <div className="animate-view-enter space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            Bookshelf Archive
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            Every read we finished together, club superlatives, and our shared Want to Read queue.
          </p>
        </div>
        <p className="font-mono-tabular text-xs font-medium shrink-0" style={{ color: 'var(--ink-secondary)' }}>
          {ARCHIVE_BOOKS.length} past reads · {wantToRead.length} queued
        </p>
      </div>

      {/* Past Club Reads Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ARCHIVE_BOOKS.map((book) => (
          <button
            key={book.id}
            type="button"
            onClick={() => setSelectedBook(book)}
            className="surface-card group flex flex-col overflow-hidden text-left cursor-pointer hover:-translate-y-0.5"
          >
            <div
              className="flex items-center justify-center p-6"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <BookCover
                title={book.title}
                author={book.author}
                coverUrl={book.coverUrl}
                fallbackBg={book.coverBg}
                fallbackAccent={book.coverAccent}
                className="w-36 shadow-md group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 gap-3">
              <div>
                <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {book.finishedMonth} · {book.genre}
                </p>
                <h2 className="mt-1 text-lg font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                  {book.title}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  {book.author}
                </p>
              </div>

              <div
                className="space-y-2 border-t pt-3"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <StarRating rating={book.averageRating} />
                  <span className="font-mono-tabular text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                    {book.averageRating.toFixed(1)} / 5
                  </span>
                </div>
                <p
                  className="flex items-center gap-1.5 text-xs font-medium"
                  style={{ color: 'var(--primary)' }}
                >
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{book.superlative}</span>
                </p>
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* Want to Read Queue */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
              Want to Read Queue
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Titles bookmarked for future months—send any book straight to the Clubhouse poll.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-ink)',
            }}
          >
            {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showAddForm ? 'Cancel' : 'Add Book'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddSubmit} className="surface-card p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Book title"
                className="rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name"
                className="rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Genre"
                className="rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why should the club read this?"
                className="flex-1 rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />
              <button
                type="submit"
                className="rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer shrink-0 transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-ink)',
                }}
              >
                Save to Queue
              </button>
            </div>
          </form>
        )}

        {wantToRead.length === 0 ? (
          <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            Your club queue is empty. Add a book above whenever someone drops a recommendation!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wantToRead.map((item) => {
              const adder = memberById(item.addedByMemberId);
              const inPoll = nominees.some(
                (n) => n.title.toLowerCase() === item.title.toLowerCase()
              );

              return (
                <div key={item.id} className="surface-card flex gap-4 p-4">
                  <BookCover
                    title={item.title}
                    author={item.author}
                    fallbackBg={item.coverBg}
                    className="w-20 shrink-0"
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                        {item.genre} · Added by {adder.name.split(' ')[0]}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                        {item.title}
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                        {item.author}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--ink-muted)' }}>
                        {item.note}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={inPoll}
                        onClick={() => onPromoteToPoll(item)}
                        className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-55 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: inPoll ? 'var(--surface-muted)' : 'var(--primary-soft)',
                          borderColor: inPoll ? 'var(--border)' : 'var(--primary)',
                          color: inPoll ? 'var(--ink-secondary)' : 'var(--primary)',
                        }}
                      >
                        {inPoll ? <Check className="h-3.5 w-3.5" /> : <Vote className="h-3.5 w-3.5" />}
                        {inPoll ? 'In poll' : 'Pitch to Poll'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveWantToRead(item.id)}
                        aria-label={`Remove ${item.title} from Want to Read queue`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer transition-opacity hover:opacity-75"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Read Detail Modal */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedBook.title}
        >
          <button
            type="button"
            aria-label="Close review modal"
            onClick={() => setSelectedBook(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer"
          />
          <div className="surface-popover animate-view-enter relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col sm:flex-row gap-6">
              <BookCover
                title={selectedBook.title}
                author={selectedBook.author}
                coverUrl={selectedBook.coverUrl}
                fallbackBg={selectedBook.coverBg}
                fallbackAccent={selectedBook.coverAccent}
                className="w-36 shrink-0 self-center sm:self-start shadow-lg"
              />
              <div className="flex-1 min-w-0 pr-8">
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {selectedBook.finishedMonth} · {selectedBook.genre}
                </p>
                <h2 className="mt-1 text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                  {selectedBook.title}
                </h2>
                <p className="text-sm font-medium mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  by {selectedBook.author}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <StarRating rating={selectedBook.averageRating} />
                    <span className="font-mono-tabular text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                      {selectedBook.averageRating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--primary)' }}>
                    <Award className="h-3.5 w-3.5" />
                    {selectedBook.superlative}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {selectedBook.summary}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--ink)' }}>
                Club Member Notes
              </h3>
              <div className="space-y-3">
                {selectedBook.reviews.map((rev, idx) => {
                  const member = memberById(rev.memberId);
                  return (
                    <div
                      key={`${rev.memberId}-${idx}`}
                      className="rounded-xl p-4"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold"
                            style={{ backgroundColor: member.avatarBg, color: member.avatarText }}
                          >
                            {member.initials}
                          </span>
                          <span className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                            {member.name}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-xs font-medium" style={{ color: 'var(--accent)' }}>
                          ★ {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                        “{rev.comment}”
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
