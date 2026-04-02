import { useMemo } from 'react';
import DeadlineCard from './DeadlineCard';

function getWeekRange(period) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const day = now.getDay();

  switch (period) {
    case 'this_week': {
      const start = new Date(now);
      start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return { start, end };
    }
    case 'next_week': {
      const start = new Date(now);
      start.setDate(start.getDate() - (day === 0 ? 6 : day - 1) + 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return { start, end };
    }
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { start, end };
    }
    default:
      return { start: null, end: null };
  }
}

export default function DeadlineList({
  deadlines,
  selectedCourses,
  statusFilter,
  periodFilter,
  selectedDay,
  dailyWorkHours = 3,
}) {
  const filtered = useMemo(() => {
    let items = [...deadlines];

    if (selectedDay) {
      items = items.filter((d) => d.due_date === selectedDay);
    } else {
      if (periodFilter !== 'all') {
        const { start, end } = getWeekRange(periodFilter);
        if (start && end) {
          items = items.filter((d) => {
            const dd = new Date(d.due_date + 'T00:00:00');
            return dd >= start && dd <= end;
          });
        }
      }
    }

    if (selectedCourses.length > 0) {
      items = items.filter((d) => selectedCourses.includes(d.course));
    }

    if (statusFilter !== 'all') {
      items = items.filter((d) => d.status === statusFilter);
    }

    items.sort((a, b) => a.due_date.localeCompare(b.due_date) || a.due_time.localeCompare(b.due_time));

    return items;
  }, [deadlines, selectedCourses, statusFilter, periodFilter, selectedDay]);

  const title = selectedDay
    ? `Deadlines for ${new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
    : 'Upcoming Deadlines';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        <span className="text-xs text-gray-400">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">No deadlines match the current filters.</p>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {filtered.map((d, i) => (
            <DeadlineCard key={`${d.course}-${d.title}-${i}`} deadline={d} dailyWorkHours={dailyWorkHours} />
          ))}
        </div>
      )}
    </div>
  );
}
