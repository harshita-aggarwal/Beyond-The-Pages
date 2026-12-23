export type ThemeId = 'playful' | 'academia' | 'thriller' | 'romantic';

export type NavTab = 'home' | 'calendar' | 'clubhouse' | 'bookshelf';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export interface Member {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  readingStyle: string;
  favoriteGenre: string;
}

export interface Milestone {
  id: string;
  label: string;
  chapters: string;
  chapterEnd: number;
  dueDate: string;
  completed: boolean;
}

export interface DiscussionQuestion {
  id: string;
  prompt: string;
  category: 'Warm-Up' | 'Characters' | 'Mystery' | 'Hot Take';
}

export interface CurrentBook {
  title: string;
  author: string;
  monthLabel: string;
  genre: string;
  pageCount: number;
  totalChapters: number;
  clubChapterProgress: number;
  coverUrl: string;
  hangoutBannerUrl: string;
  tagline: string;
  synopsis: string;
  milestones: Milestone[];
  discussionQuestions: DiscussionQuestion[];
  playlistTitle: string;
  playlistDescription: string;
  playlistSpotifyUrl: string;
  playlistEmbedUrl: string;
}

export interface DiscussionComment {
  id: string;
  memberId: string;
  chapterTag: number;
  percentTag: number;
  isSpoiler: boolean;
  body: string;
  createdAt: string;
  likes: string[];
}

export type EventType = 'Monthly Meetup' | 'Buddy Read' | 'Watch Party' | 'Book Swap';
export type EventFormat = 'In-Person' | 'Virtual' | 'Hybrid';
export type RsvpStatus = 'going' | 'maybe' | 'stillReading';

export interface VenueDetails {
  name: string;
  neighborhood: string;
  address: string;
  transitNote: string;
  cozyNote: string;
  mapsUrl: string;
}

export interface SnackItem {
  id: string;
  item: string;
  category: 'Savory' | 'Sweet' | 'Drink';
  claimedBy: string | null;
}

export interface ClubEvent {
  id: string;
  title: string;
  type: EventType;
  format: EventFormat;
  date: string; // YYYY-MM-DD
  time: string;
  hostMemberId: string;
  description: string;
  venue?: VenueDetails;
  videoLink?: string;
  videoPlatform?: string;
  rsvps: {
    going: string[];
    maybe: string[];
    stillReading: string[];
  };
  snacks: SnackItem[];
}

export interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
}

export interface PollNominee {
  id: string;
  title: string;
  author: string;
  year?: number;
  coverUrl?: string;
  coverTone: string;
  pitchedByMemberId: string;
  pitchNote: string;
  votes: string[];
}

export interface BingoSquare {
  id: string;
  prompt: string;
  hint: string;
}

export interface QuoteEntry {
  id: string;
  type: 'quote' | 'mood';
  quote: string;
  bookTitle: string;
  author: string;
  pageRef?: string;
  moodNote?: string;
  memberId: string;
  createdAt: string;
  likes: string[];
  tone: 'neutral' | 'primary' | 'accent';
}

export interface MemberReview {
  memberId: string;
  rating: number;
  comment: string;
}

export interface ArchiveBook {
  id: string;
  title: string;
  author: string;
  genre: string;
  finishedMonth: string;
  averageRating: number;
  superlative: string;
  coverUrl?: string;
  coverBg: string;
  coverAccent: string;
  summary: string;
  reviews: MemberReview[];
}

export interface WantToReadItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  addedByMemberId: string;
  note: string;
  coverBg: string;
}

export interface ClubState {
  theme: ThemeId;
  activeMemberId: string;
  readUpToChapter: number;
  completedBingoIds: string[];
  checkedQuestionIds: string[];
  comments: DiscussionComment[];
  events: ClubEvent[];
  nominees: PollNominee[];
  quotes: QuoteEntry[];
  wantToRead: WantToReadItem[];
}
