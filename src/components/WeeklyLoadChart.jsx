import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { getWeeklyLoad } from '../utils/collisionEngine';
import { getCourseColor } from '../utils/colorUtils';

const DANGER_LINE = 20;

export default function WeeklyLoadChart({ deadlines, courses }) {
  const data = useMemo(() => {
    const all = getWeeklyLoad(deadlines);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const currentMonday = new Date(now);
    currentMonday.setDate(currentMonday.getDate() + diff);
    const startMonday = new Date(currentMonday);
    startMonday.setDate(startMonday.getDate() - 7);

    return all.filter((w) => {
      const wDate = new Date(w.week + 'T00:00:00');
      const weeksAway = Math.round((wDate - startMonday) / (1000 * 60 * 60 * 24 * 7));
      return weeksAway >= 0 && weeksAway < 8;
    });
  }, [deadlines]);

  const courseColors = useMemo(() => {
    const map = {};
    for (const c of courses) {
      map[c] = getCourseColor(c);
    }
    return map;
  }, [courses]);

  if (data.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Weekly Load (hours)</h3>
        <p className="text-sm text-gray-400 text-center py-8">No data to display.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Weekly Load (hours)</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="weekLabel"
            tick={{ fontSize: 12, fill: '#6B7280' }}
            axisLine={{ stroke: '#E5E7EB' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#6B7280' }}
            axisLine={{ stroke: '#E5E7EB' }}
            tickLine={false}
            width={35}
          />
          <Tooltip
            contentStyle={{
              fontSize: '12px',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            }}
            formatter={(value, name) => [`${value}h`, name]}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px' }}
            iconType="circle"
            iconSize={8}
          />
          <ReferenceLine
            y={DANGER_LINE}
            stroke="#EF4444"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            label={{
              value: `${DANGER_LINE}h danger`,
              position: 'right',
              fontSize: 11,
              fill: '#EF4444',
            }}
          />
          {courses.map((course) => (
            <Bar
              key={course}
              dataKey={course}
              stackId="a"
              fill={courseColors[course]?.border || '#93C5FD'}
              radius={[0, 0, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
