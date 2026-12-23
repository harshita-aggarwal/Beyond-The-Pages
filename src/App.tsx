import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookshelfView } from './components/BookshelfView';
import { CalendarView } from './components/CalendarView';
import { ClubhouseView } from './components/ClubhouseView';
import { HomeView } from './components/HomeView';
import { MeetingCompanionDrawer } from './components/MeetingCompanionDrawer';
import { Navbar } from './components/Navbar';
import {
  CURRENT_BOOK,
  MEMBERS,
  STORAGE_KEY,
  THEMES,
  createInitialClubState,
} from './data/seedData';
import type {
  ClubState,
  NavTab,
  RsvpStatus,
  SnackItem,
  ThemeId,
  WantToReadItem,
} from './types/club';

const NOMINEE_TONES = ['#c95c3f', '#256c7a', '#52497a', '#8a6234', '#2a7b5c', '#7a3c4b'];

function loadInitialState(): ClubState {
  const fallback = createInitialClubState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ClubState>;
    const validTheme = THEMES.some((t) => t.id === parsed.theme) ? parsed.theme! : fallback.theme;
    const validMember = MEMBERS.some((m) => m.id === parsed.activeMemberId)
      ? parsed.activeMemberId!
      : fallback.activeMemberId;
    return {
      ...fallback,
      ...parsed,
      theme: validTheme,
      activeMemberId: validMember,
      readUpToChapter:
        typeof parsed.readUpToChapter === 'number'
          ? Math.max(1, Math.min(CURRENT_BOOK.totalChapters, parsed.readUpToChapter))
          : fallback.readUpToChapter,
      completedBingoIds: Array.isArray(parsed.completedBingoIds)
        ? parsed.completedBingoIds
        : fallback.completedBingoIds,
      checkedQuestionIds: Array.isArray(parsed.checkedQuestionIds)
        ? parsed.checkedQuestionIds
        : fallback.checkedQuestionIds,
      comments: Array.isArray(parsed.comments) ? parsed.comments : fallback.comments,
      events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
      nominees: Array.isArray(parsed.nominees) ? parsed.nominees : fallback.nominees,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : fallback.quotes,
      wantToRead: Array.isArray(parsed.wantToRead) ? parsed.wantToRead : fallback.wantToRead,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<ClubState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [companionOpen, setCompanionOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync theme attribute + Tailwind dark class
  useEffect(() => {
    const themeMeta = THEMES.find((t) => t.id === state.theme) ?? THEMES[0];
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.classList.toggle('dark', themeMeta.isDark);
  }, [state.theme]);

  // Persist club state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors
    }
  }, [state]);

  const activeMember = useMemo(
    () => MEMBERS.find((m) => m.id === state.activeMemberId) ?? MEMBERS[0],
    [state.activeMemberId]
  );

  // Handlers
  const handleSelectTheme = (theme: ThemeId) => {
    setState((prev) => ({ ...prev, theme }));
    const meta = THEMES.find((t) => t.id === theme);
    if (meta) showToast(`Switched mood to ${meta.name}`);
  };

  const handleSelectMember = (memberId: string) => {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    const found = MEMBERS.find((m) => m.id === memberId);
    if (found) showToast(`Now acting as ${found.name}`);
  };

  const handleResetDemo = () => {
    const fresh = createInitialClubState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Sample club data restored.');
  };

  const handleAddComment = (payload: { chapterTag: number; isSpoiler: boolean; body: string }) => {
    const percentTag = Math.round((payload.chapterTag / CURRENT_BOOK.totalChapters) * 100);
    setState((prev) => ({
      ...prev,
      comments: [
        {
          id: `c-${Date.now()}`,
          memberId: prev.activeMemberId,
          chapterTag: payload.chapterTag,
          percentTag,
          isSpoiler: payload.isSpoiler,
          body: payload.body,
          createdAt: 'Just now',
          likes: [],
        },
        ...prev.comments,
      ],
    }));
    showToast(`Posted comment tagged Chapter ${payload.chapterTag}.`);
  };

  const handleToggleLikeComment = (commentId: string) => {
    setState((prev) => ({
      ...prev,
      comments: prev.comments.map((c) => {
        if (c.id !== commentId) return c;
        const liked = c.likes.includes(prev.activeMemberId);
        return {
          ...c,
          likes: liked
            ? c.likes.filter((id) => id !== prev.activeMemberId)
            : [...c.likes, prev.activeMemberId],
        };
      }),
    }));
  };

  const handleToggleQuestion = (questionId: string) => {
    setState((prev) => {
      const exists = prev.checkedQuestionIds.includes(questionId);
      return {
        ...prev,
        checkedQuestionIds: exists
          ? prev.checkedQuestionIds.filter((id) => id !== questionId)
          : [...prev.checkedQuestionIds, questionId],
      };
    });
  };

  const handleRsvp = (eventId: string, status: RsvpStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const uid = prev.activeMemberId;
        const alreadyInStatus = ev.rsvps[status].includes(uid);
        const cleaned = {
          going: ev.rsvps.going.filter((id) => id !== uid),
          maybe: ev.rsvps.maybe.filter((id) => id !== uid),
          stillReading: ev.rsvps.stillReading.filter((id) => id !== uid),
        };
        if (!alreadyInStatus) {
          cleaned[status] = [...cleaned[status], uid];
        }
        return { ...ev, rsvps: cleaned };
      }),
    }));
    const label =
      status === 'going'
        ? 'Going'
        : status === 'maybe'
        ? 'Maybe'
        : 'Still Reading (No Spoilers!)';
    showToast(`RSVP updated: ${label}`);
  };

  const handleToggleSnackClaim = (eventId: string, snackId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          snacks: ev.snacks.map((s) => {
            if (s.id !== snackId) return s;
            if (s.claimedBy === prev.activeMemberId) return { ...s, claimedBy: null };
            if (!s.claimedBy) return { ...s, claimedBy: prev.activeMemberId };
            return s;
          }),
        };
      }),
    }));
  };

  const handleAddSnack = (eventId: string, item: string, category: SnackItem['category']) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              snacks: [
                ...ev.snacks,
                {
                  id: `sn-${Date.now()}`,
                  item,
                  category,
                  claimedBy: prev.activeMemberId,
                },
              ],
            }
          : ev
      ),
    }));
    showToast(`Added “${item}” to the snack list.`);
  };

  const handlePitchBook = (book: {
    title: string;
    author: string;
    year?: number;
    coverUrl?: string;
    pitchNote: string;
  }) => {
    const duplicate = state.nominees.some(
      (n) => n.title.toLowerCase() === book.title.toLowerCase()
    );
    if (duplicate) {
      showToast(`“${book.title}” is already on the poll.`);
      return;
    }
    const tone = NOMINEE_TONES[state.nominees.length % NOMINEE_TONES.length];
    setState((prev) => ({
      ...prev,
      nominees: [
        {
          id: `nom-${Date.now()}`,
          title: book.title,
          author: book.author,
          year: book.year,
          coverUrl: book.coverUrl,
          coverTone: tone,
          pitchedByMemberId: prev.activeMemberId,
          pitchNote: book.pitchNote,
          votes: [prev.activeMemberId],
        },
        ...prev.nominees,
      ],
    }));
    showToast(`Pitched “${book.title}” to the January poll!`);
  };

  const handleVoteNominee = (nomineeId: string) => {
    setState((prev) => {
      const uid = prev.activeMemberId;
      const target = prev.nominees.find((n) => n.id === nomineeId);
      const alreadyVoted = target?.votes.includes(uid) ?? false;
      return {
        ...prev,
        nominees: prev.nominees.map((n) => {
          const withoutUser = n.votes.filter((id) => id !== uid);
          if (n.id === nomineeId && !alreadyVoted) {
            return { ...n, votes: [...withoutUser, uid] };
          }
          return { ...n, votes: withoutUser };
        }),
      };
    });
  };

  const handleToggleBingo = (squareId: string) => {
    setState((prev) => {
      const done = prev.completedBingoIds.includes(squareId);
      return {
        ...prev,
        completedBingoIds: done
          ? prev.completedBingoIds.filter((id) => id !== squareId)
          : [...prev.completedBingoIds, squareId],
      };
    });
  };

  const handleAddQuote = (entry: {
    type: 'quote' | 'mood';
    quote: string;
    bookTitle: string;
    author: string;
    pageRef?: string;
    moodNote?: string;
  }) => {
    const tones = ['primary', 'accent', 'neutral'] as const;
    const tone = tones[state.quotes.length % tones.length];
    const createdAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    setState((prev) => ({
      ...prev,
      quotes: [
        {
          id: `qt-${Date.now()}`,
          ...entry,
          memberId: prev.activeMemberId,
          createdAt,
          likes: [prev.activeMemberId],
          tone,
        },
        ...prev.quotes,
      ],
    }));
    showToast(entry.type === 'quote' ? 'Pinned quote to the vault.' : 'Added mood note.');
  };

  const handleToggleLikeQuote = (quoteId: string) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => {
        if (q.id !== quoteId) return q;
        const liked = q.likes.includes(prev.activeMemberId);
        return {
          ...q,
          likes: liked
            ? q.likes.filter((id) => id !== prev.activeMemberId)
            : [...q.likes, prev.activeMemberId],
        };
      }),
    }));
  };

  const handleAddWantToRead = (item: {
    title: string;
    author: string;
    genre: string;
    note: string;
  }) => {
    const bg = NOMINEE_TONES[state.wantToRead.length % NOMINEE_TONES.length];
    setState((prev) => ({
      ...prev,
      wantToRead: [
        {
          id: `wtr-${Date.now()}`,
          ...item,
          addedByMemberId: prev.activeMemberId,
          coverBg: bg,
        },
        ...prev.wantToRead,
      ],
    }));
    showToast(`Added “${item.title}” to Want to Read.`);
  };

  const handleRemoveWantToRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      wantToRead: prev.wantToRead.filter((item) => item.id !== id),
    }));
  };

  const handlePromoteToPoll = (item: WantToReadItem) => {
    handlePitchBook({
      title: item.title,
      author: item.author,
      pitchNote: item.note,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={state.theme}
        onSelectTheme={handleSelectTheme}
        activeMember={activeMember}
        onSelectMember={handleSelectMember}
        onResetDemo={handleResetDemo}
        readUpToChapter={state.readUpToChapter}
        totalChapters={CURRENT_BOOK.totalChapters}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-24 sm:px-6 lg:px-8 md:pb-14">
        {activeTab === 'home' && (
          <HomeView
            activeMember={activeMember}
            readUpToChapter={state.readUpToChapter}
            onChangeReadUpToChapter={(chapter) =>
              setState((prev) => ({ ...prev, readUpToChapter: chapter }))
            }
            comments={state.comments}
            onAddComment={handleAddComment}
            onToggleLikeComment={handleToggleLikeComment}
            onOpenCompanion={() => setCompanionOpen(true)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            events={state.events}
            activeMember={activeMember}
            onRsvp={handleRsvp}
            onToggleSnackClaim={handleToggleSnackClaim}
            onAddSnack={handleAddSnack}
            onToast={showToast}
          />
        )}

        {activeTab === 'clubhouse' && (
          <ClubhouseView
            activeMember={activeMember}
            nominees={state.nominees}
            completedBingoIds={state.completedBingoIds}
            quotes={state.quotes}
            onPitchBook={handlePitchBook}
            onVoteNominee={handleVoteNominee}
            onToggleBingo={handleToggleBingo}
            onAddQuote={handleAddQuote}
            onToggleLikeQuote={handleToggleLikeQuote}
          />
        )}

        {activeTab === 'bookshelf' && (
          <BookshelfView
            wantToRead={state.wantToRead}
            nominees={state.nominees}
            onAddWantToRead={handleAddWantToRead}
            onRemoveWantToRead={handleRemoveWantToRead}
            onPromoteToPoll={handlePromoteToPoll}
          />
        )}
      </main>

      <footer
        className="border-t py-6 pb-24 md:pb-6"
        style={{ borderColor: 'var(--border)' }}
      >
        <div
          className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs"
          style={{ color: 'var(--ink-muted)' }}
        >
          <p className="font-medium" style={{ color: 'var(--ink-secondary)' }}>
            Beyond the Pages · Hybrid Book Club
          </p>
          <p>Read together online & around the table · Book search powered by Open Library</p>
        </div>
      </footer>

      <MeetingCompanionDrawer
        open={companionOpen}
        onClose={() => setCompanionOpen(false)}
        checkedQuestionIds={state.checkedQuestionIds}
        onToggleQuestion={handleToggleQuestion}
        onToast={showToast}
      />

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium shadow-lg"
          style={{
            backgroundColor: 'var(--ink)',
            borderColor: 'var(--border-strong)',
            color: 'var(--bg)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
