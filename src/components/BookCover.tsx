import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  title: string;
  author: string;
  coverUrl?: string;
  fallbackBg?: string;
  fallbackAccent?: string;
  className?: string;
  aspectClass?: string;
}

export function BookCover({
  title,
  author,
  coverUrl,
  fallbackBg = '#2c4338',
  fallbackAccent = '#e8c48a',
  className = '',
  aspectClass = 'aspect-[3/4]',
}: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(coverUrl) && !imgFailed;

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-black/10 ${aspectClass} ${className}`}
        style={{ backgroundColor: fallbackBg }}
      >
        <img
          src={coverUrl}
          alt={`Cover art for ${title} by ${author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/15 p-4 text-left select-none ${aspectClass} ${className}`}
      style={{
        background: `linear-gradient(155deg, ${fallbackBg} 0%, #16181c 100%)`,
      }}
      role="img"
      aria-label={`Illustrated cover for ${title} by ${author}`}
    >
      <div
        className="pointer-events-none absolute inset-2.5 rounded-lg border opacity-35"
        style={{ borderColor: fallbackAccent }}
      />
      <div
        className="relative z-10 flex items-center gap-1.5 text-[11px] font-medium tracking-wide opacity-80"
        style={{ color: fallbackAccent }}
      >
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">Club Edition</span>
      </div>
      <div className="relative z-10 my-auto py-2">
        <p
          className="font-editorial text-sm sm:text-base leading-snug font-semibold text-white line-clamp-3"
          style={{ textWrap: 'balance' }}
        >
          {title}
        </p>
      </div>
      <p
        className="relative z-10 truncate text-[11px] font-medium tracking-wide opacity-90"
        style={{ color: fallbackAccent }}
      >
        {author}
      </p>
    </div>
  );
}
