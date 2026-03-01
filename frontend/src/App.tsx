import { useState } from 'react';
import { WallpaperCanvas } from './components/WallpaperCanvas';
import { ClockWidget } from './components/ClockWidget';
import { CalendarWidget } from './components/CalendarWidget';
import { WeatherWidget } from './components/WeatherWidget';
import { UploadButton } from './components/UploadButton';
import { useWallpapers } from './hooks/useWallpapers';
import { Heart } from 'lucide-react';

export default function App() {
  const { wallpapers } = useWallpapers();
  const [currentIndex, setCurrentIndex] = useState(0);

  const appId = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.hostname : 'dynamic-wallpaper'
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden font-sans">
      {/* Wallpaper background layer */}
      <WallpaperCanvas
        wallpapers={wallpapers}
        intervalSeconds={30}
        currentIndex={currentIndex}
        onIndexChange={setCurrentIndex}
      />

      {/* Overlay widgets layer */}
      <div className="relative z-10 w-full h-full pointer-events-none">
        {/* Top-left: Clock */}
        <div className="absolute top-3 left-3 sm:top-6 sm:left-6 pointer-events-auto animate-fade-in">
          <ClockWidget />
        </div>

        {/* Top-right: Calendar */}
        <div className="absolute top-3 right-3 sm:top-6 sm:right-6 pointer-events-auto animate-fade-in">
          <CalendarWidget />
        </div>

        {/* Bottom-left: Weather */}
        <div className="absolute bottom-16 left-3 sm:bottom-20 sm:left-6 pointer-events-auto animate-fade-in">
          <WeatherWidget />
        </div>

        {/* Bottom-right: Upload button */}
        <div className="absolute bottom-16 right-3 sm:bottom-20 sm:right-6 pointer-events-auto animate-fade-in">
          <UploadButton />
        </div>

        {/* Footer */}
        <footer className="absolute bottom-0 left-0 right-0 pointer-events-auto">
          <div className="flex items-center justify-center gap-1.5 py-2 text-white/30 text-xs">
            <span>Built with</span>
            <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
            <span>using</span>
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 hover:text-white/80 transition-colors underline underline-offset-2"
            >
              caffeine.ai
            </a>
            <span>· © {new Date().getFullYear()}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
