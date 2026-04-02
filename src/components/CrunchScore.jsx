import { useMemo } from 'react';
import { getThisWeekCrunch, getCrunchLevel, suggestMovableItems } from '../utils/collisionEngine';

function ScoreRing({ score, color, size = 120, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#E5E7EB"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
}

export default function CrunchScore({ deadlines }) {
  const crunch = useMemo(() => getThisWeekCrunch(deadlines), [deadlines]);
  const level = getCrunchLevel(crunch.score);
  const suggestions = useMemo(() => {
    if (crunch.score < 60) return [];
    return suggestMovableItems(deadlines);
  }, [deadlines, crunch.score]);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">This Week</h3>

      <div className="flex items-center gap-6">
        <div className="relative flex-shrink-0">
          <ScoreRing score={crunch.score} color={level.color} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: level.color }}>
              {crunch.score}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">/100</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-sm font-semibold px-2.5 py-1 rounded-lg"
              style={{ backgroundColor: level.color + '18', color: level.color }}
            >
              {level.label}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="font-medium text-gray-700">{crunch.totalHours}h</span> total
            </span>
            <span className="flex items-center gap-1">
              <span className="font-medium text-gray-700">{crunch.highCount}</span> high-weight
            </span>
            <span className="flex items-center gap-1">
              <span className="font-medium text-gray-700">{crunch.collisionDays}</span> collision {crunch.collisionDays === 1 ? 'day' : 'days'}
            </span>
          </div>

          <div className="mt-3 w-full bg-gray-100 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${Math.min(100, crunch.score)}%`,
                backgroundColor: level.color,
              }}
            />
          </div>
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="mt-4 space-y-2">
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2"
            >
              <span className="text-sm flex-shrink-0">💡</span>
              <p className="text-xs text-blue-800">
                <span className="font-medium">Tip:</span>{' '}
                {s.item.title} ({s.item.estimated_hours}h, {s.item.weight}) could be done the week of{' '}
                {new Date(s.toWeek + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                {' '}instead — move it up?
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
