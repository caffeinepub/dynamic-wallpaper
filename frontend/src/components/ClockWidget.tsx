import { useState, useEffect } from 'react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function ClockWidget() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const dayName = DAYS[now.getDay()];
  const monthName = MONTHS[now.getMonth()];
  const dayNum = now.getDate();
  const year = now.getFullYear();

  return (
    <div className="glass-panel rounded-2xl px-3 py-3 sm:px-6 sm:py-5 select-none">
      {/* Time */}
      <div className="flex items-end gap-1">
        <span
          className="font-display text-4xl sm:text-6xl font-bold leading-none text-white text-glow tracking-wider"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {hours}:{minutes}
        </span>
        <span
          className="font-display text-lg sm:text-2xl font-medium text-white/60 mb-1 leading-none tracking-widest"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {seconds}
        </span>
      </div>

      {/* Date */}
      <div className="mt-1.5 text-white/80 text-xs sm:text-sm font-medium tracking-wide text-shadow-strong">
        {dayName}, {monthName} {dayNum}, {year}
      </div>
    </div>
  );
}
