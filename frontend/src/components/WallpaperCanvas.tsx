import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { WallpaperItem } from '../hooks/useWallpapers';

interface WallpaperCanvasProps {
  wallpapers: WallpaperItem[];
  intervalSeconds?: number;
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export function WallpaperCanvas({
  wallpapers,
  intervalSeconds = 30,
  currentIndex,
  onIndexChange,
}: WallpaperCanvasProps) {
  const [displayedIndex, setDisplayedIndex] = useState(currentIndex);
  const [nextIndex, setNextIndex] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const transitionTo = useCallback(
    (idx: number) => {
      if (isTransitioning || wallpapers.length === 0) return;
      const safeIdx = ((idx % wallpapers.length) + wallpapers.length) % wallpapers.length;
      setNextIndex(safeIdx);
      setIsTransitioning(true);
      setTimeout(() => {
        setDisplayedIndex(safeIdx);
        setNextIndex(null);
        setIsTransitioning(false);
        onIndexChange(safeIdx);
      }, 1200);
    },
    [isTransitioning, wallpapers.length, onIndexChange]
  );

  const goNext = useCallback(() => {
    transitionTo(displayedIndex + 1);
  }, [displayedIndex, transitionTo]);

  const goPrev = useCallback(() => {
    transitionTo(displayedIndex - 1);
  }, [displayedIndex, transitionTo]);

  // Auto-cycle
  useEffect(() => {
    if (wallpapers.length <= 1) return;
    timerRef.current = setInterval(() => {
      goNext();
    }, intervalSeconds * 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [goNext, intervalSeconds, wallpapers.length]);

  // Sync external index changes
  useEffect(() => {
    if (currentIndex !== displayedIndex && !isTransitioning) {
      transitionTo(currentIndex);
    }
  }, [currentIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  if (wallpapers.length === 0) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" />
    );
  }

  const current = wallpapers[displayedIndex] ?? wallpapers[0];
  const next = nextIndex !== null ? wallpapers[nextIndex] : null;

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* Current wallpaper */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1200ms]"
        style={{
          backgroundImage: `url(${current.url})`,
          opacity: isTransitioning ? 0 : 1,
        }}
      />

      {/* Next wallpaper (fades in) */}
      {next && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1200ms]"
          style={{
            backgroundImage: `url(${next.url})`,
            opacity: isTransitioning ? 1 : 0,
          }}
        />
      )}

      {/* Dark overlay for widget legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />

      {/* Navigation arrows */}
      {wallpapers.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 glass-panel rounded-full p-2 sm:p-3 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 group min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Previous wallpaper"
          >
            <ChevronLeft className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={goNext}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 glass-panel rounded-full p-2 sm:p-3 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 group min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Next wallpaper"
          >
            <ChevronRight className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {wallpapers.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {wallpapers.map((_, i) => (
            <button
              key={i}
              onClick={() => transitionTo(i)}
              className={`rounded-full transition-all duration-300 min-w-[44px] min-h-[44px] flex items-center justify-center ${
                i === displayedIndex
                  ? ''
                  : ''
              }`}
              aria-label={`Go to wallpaper ${i + 1}`}
            >
              <span className={`rounded-full transition-all duration-300 block ${
                i === displayedIndex
                  ? 'w-6 h-2 bg-white'
                  : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              }`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
