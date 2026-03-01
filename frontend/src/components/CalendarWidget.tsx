import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export function CalendarWidget() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const prevMonth = () =>
    setViewDate(new Date(viewYear, viewMonth - 1, 1));
  const nextMonth = () =>
    setViewDate(new Date(viewYear, viewMonth + 1, 1));

  // Build calendar grid
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="glass-panel rounded-2xl p-2 sm:p-4 w-52 sm:w-64 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <button
          onClick={prevMonth}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-white font-semibold text-xs sm:text-sm tracking-wide text-shadow-strong">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS_SHORT.map((d) => (
          <div key={d} className="text-center text-white/40 text-[10px] sm:text-xs font-medium py-0.5 sm:py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, idx) => {
          const isToday = isCurrentMonth && day === today.getDate();
          return (
            <div
              key={idx}
              className={`
                flex items-center justify-center h-6 w-6 sm:h-7 sm:w-7 mx-auto rounded-full text-[10px] sm:text-xs font-medium transition-all
                ${day === null ? '' : 'cursor-default'}
                ${isToday
                  ? 'bg-blue-500 text-white font-bold shadow-glow'
                  : day !== null
                  ? 'text-white/80 hover:bg-white/10 hover:text-white'
                  : ''
                }
              `}
            >
              {day ?? ''}
            </div>
          );
        })}
      </div>
    </div>
  );
}
