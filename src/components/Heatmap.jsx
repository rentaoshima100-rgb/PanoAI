import { useMemo, useState } from 'react';
import { getHeatLevel, HEAT_COLORS, getCourseColor } from '../utils/colorUtils';
import { calculateStartBy } from '../utils/collisionEngine';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function Heatmap({ deadlines, onDayClick, dailyWorkHours = 3 }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const { weeks } = useMemo(() => {
    const byDate = {};
    for (const d of deadlines) {
      if (!byDate[d.due_date]) byDate[d.due_date] = [];
      byDate[d.due_date].push(d);
    }

    const startByMap = {};
    for (const d of deadlines) {
      if (d.status === 'done' || d.estimated_hours <= 0) continue;
      const sbDate = calculateStartBy(d, dailyWorkHours);
      if (!startByMap[sbDate]) startByMap[sbDate] = [];
      startByMap[sbDate].push(d);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startMonday = getMondayOfWeek(today);
    startMonday.setDate(startMonday.getDate() - 7);

    const result = [];
    for (let w = 0; w < 4; w++) {
      const weekStart = new Date(startMonday);
      weekStart.setDate(weekStart.getDate() + w * 7);
      const days = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + d);
        const dateStr = date.toISOString().slice(0, 10);
        const items = byDate[dateStr] || [];
        const startByItems = startByMap[dateStr] || [];
        const totalHours = items.reduce((s, i) => s + i.estimated_hours, 0);
        days.push({
          date: dateStr,
          dateObj: new Date(date),
          items,
          startByItems,
          count: items.length,
          totalHours,
          level: getHeatLevel(items.length, totalHours),
          isToday: dateStr === today.toISOString().slice(0, 10),
        });
      }
      result.push({
        label: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        days,
      });
    }

    return { weeks: result };
  }, [deadlines, dailyWorkHours]);

  const handleMouseEnter = (day, e) => {
    if (day.count > 0 || day.startByItems.length > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
      setHoveredDay(day);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">4-Week Heatmap</h3>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-20" />
              {DAY_LABELS.map((d) => (
                <th key={d} className="text-xs text-gray-500 font-medium pb-2 text-center">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                <td className="text-xs text-gray-400 pr-3 whitespace-nowrap">{week.label}</td>
                {week.days.map((day) => {
                  const heat = HEAT_COLORS[day.level];
                  return (
                    <td key={day.date} className="p-0.5">
                      <button
                        onClick={() => onDayClick(day.date)}
                        onMouseEnter={(e) => handleMouseEnter(day, e)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className="w-full aspect-square rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 relative"
                        style={{
                          backgroundColor: heat.bg,
                          minWidth: '44px',
                          minHeight: '44px',
                          border: day.isToday ? '2px solid #3B82F6' : '1px solid transparent',
                        }}
                      >
                        <span className="text-xs font-medium" style={{ color: heat.text }}>
                          {day.dateObj.getDate()}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {day.count > 0 && (
                            <span className="text-[10px]" style={{ color: heat.text }}>
                              {day.count}●
                            </span>
                          )}
                          {day.startByItems.length > 0 && (
                            <span className="text-[10px] text-orange-500 font-bold">
                              {day.startByItems.length}▲
                            </span>
                          )}
                        </div>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Less</span>
          {Object.entries(HEAT_COLORS).map(([key, c]) => (
            <div
              key={key}
              className="w-5 h-5 rounded"
              style={{ backgroundColor: c.bg }}
              title={key}
            />
          ))}
          <span className="text-xs text-gray-400">More</span>
        </div>
        <div className="h-4 w-px bg-gray-200" />
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>● Due</span>
          <span className="text-orange-500">▲ Start by</span>
        </div>
      </div>

      {hoveredDay && (hoveredDay.count > 0 || hoveredDay.startByItems.length > 0) && (
        <div
          className="fixed z-50 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y - 8,
            transform: 'translate(-50%, -100%)',
            maxWidth: '280px',
          }}
        >
          <p className="font-medium mb-1">
            {new Date(hoveredDay.date + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'short', month: 'short', day: 'numeric',
            })}
          </p>
          {hoveredDay.items.map((item, i) => (
            <p key={`due-${i}`} className="text-gray-300">
              ● {item.course}: {item.title} ({item.estimated_hours}h)
            </p>
          ))}
          {hoveredDay.startByItems.map((item, i) => (
            <p key={`sb-${i}`} className="text-orange-300">
              ▲ Start: {item.course} {item.title} (due{' '}
              {new Date(item.due_date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric',
              })})
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
