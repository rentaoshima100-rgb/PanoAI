export function detectCollisions(deadlines, windowDays = 7) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const windowEnd = new Date(now);
  windowEnd.setDate(windowEnd.getDate() + windowDays);

  const upcoming = deadlines.filter((d) => {
    const date = new Date(d.due_date);
    return date >= now && date <= windowEnd;
  });

  const alerts = [];

  const byDate = {};
  for (const d of upcoming) {
    if (!byDate[d.due_date]) byDate[d.due_date] = [];
    byDate[d.due_date].push(d);
  }

  for (const [date, items] of Object.entries(byDate)) {
    if (items.length >= 2) {
      const midterms = items.filter((i) => i.type === 'midterm');
      if (midterms.length >= 2) {
        alerts.push({
          type: 'critical',
          message: `${midterms.length} midterms on ${formatDate(date)}`,
          date,
          items: midterms,
        });
      } else {
        alerts.push({
          type: 'warning',
          message: `${items.length} deadlines on ${formatDate(date)}`,
          date,
          items,
        });
      }
    }
  }

  const sortedDates = [...new Set(upcoming.map((d) => d.due_date))].sort();
  for (let i = 0; i < sortedDates.length; i++) {
    const start = new Date(sortedDates[i]);
    const end = new Date(start);
    end.setDate(end.getDate() + 2);

    const windowItems = upcoming.filter((d) => {
      const dd = new Date(d.due_date);
      return dd >= start && dd <= end;
    });

    const totalHours = windowItems.reduce((sum, d) => sum + d.estimated_hours, 0);

    if (totalHours >= 15) {
      const startStr = formatDate(sortedDates[i]);
      const endStr = formatDate(end.toISOString().slice(0, 10));
      const existing = alerts.find(
        (a) => a.type === 'danger' && a.message.includes(startStr)
      );
      if (!existing) {
        alerts.push({
          type: 'danger',
          message: `${windowItems.length} deadlines within ${startStr}–${endStr} (est. ${totalHours} hrs total)`,
          date: sortedDates[i],
          items: windowItems,
        });
      }
    }
  }

  alerts.sort((a, b) => {
    const priority = { critical: 0, danger: 1, warning: 2 };
    return (priority[a.type] ?? 3) - (priority[b.type] ?? 3);
  });

  return alerts;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getDayDeadlines(deadlines, dateStr) {
  return deadlines.filter((d) => d.due_date === dateStr);
}

export function getWeeklyLoad(deadlines) {
  const weeks = {};

  for (const d of deadlines) {
    const date = new Date(d.due_date + 'T00:00:00');
    const monday = new Date(date);
    const day = monday.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    monday.setDate(monday.getDate() + diff);
    const weekKey = monday.toISOString().slice(0, 10);

    if (!weeks[weekKey]) weeks[weekKey] = {};
    if (!weeks[weekKey][d.course]) weeks[weekKey][d.course] = 0;
    weeks[weekKey][d.course] += d.estimated_hours;
  }

  return Object.entries(weeks)
    .map(([week, courses]) => ({
      week,
      weekLabel: formatWeekLabel(week),
      ...courses,
      total: Object.values(courses).reduce((s, v) => s + v, 0),
    }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

function formatWeekLabel(mondayStr) {
  const d = new Date(mondayStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function calculateStartBy(deadline, dailyWorkHours = 3) {
  const dueDate = new Date(deadline.due_date + 'T00:00:00');
  const daysNeeded = Math.ceil(deadline.estimated_hours / dailyWorkHours);
  const startBy = new Date(dueDate);
  startBy.setDate(startBy.getDate() - daysNeeded);
  return startBy.toISOString().slice(0, 10);
}

export function getStartByUrgency(startByDate) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const start = new Date(startByDate + 'T00:00:00');
  const daysUntilStart = Math.ceil((start - now) / (1000 * 60 * 60 * 24));

  if (daysUntilStart < 0) return { level: 'overdue', label: '⚠️ Should have started!', color: 'bg-red-100 text-red-700 border-red-200' };
  if (daysUntilStart === 0) return { level: 'today', label: 'Start today!', color: 'bg-orange-100 text-orange-700 border-orange-200' };
  if (daysUntilStart <= 2) return { level: 'soon', label: 'Start soon', color: 'bg-amber-100 text-amber-700 border-amber-200' };
  return { level: 'normal', label: '', color: 'bg-gray-100 text-gray-500 border-gray-200' };
}

export function getOverdueStartItems(deadlines, dailyWorkHours = 3) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  return deadlines.filter((d) => {
    if (d.status === 'done') return false;
    const dueDate = new Date(d.due_date + 'T00:00:00');
    if (dueDate < now) return false;
    const startBy = calculateStartBy(d, dailyWorkHours);
    return getStartByUrgency(startBy).level === 'overdue';
  });
}

export function calculateCrunchScore(weekDeadlines) {
  const totalHours = weekDeadlines.reduce((sum, d) => sum + d.estimated_hours, 0);
  const hourScore = Math.min(50, (totalHours / 30) * 50);

  const highCount = weekDeadlines.filter((d) => d.weight === 'high').length;
  const weightScore = Math.min(25, highCount * 10);

  const byDate = {};
  for (const d of weekDeadlines) {
    if (!byDate[d.due_date]) byDate[d.due_date] = 0;
    byDate[d.due_date]++;
  }
  const collisionDays = Object.values(byDate).filter((c) => c >= 2).length;
  const collisionScore = Math.min(25, collisionDays * 12.5);

  return {
    score: Math.round(hourScore + weightScore + collisionScore),
    totalHours,
    highCount,
    collisionDays,
  };
}

const CRUNCH_LEVELS = [
  { max: 20, level: 'Chill', color: '#10B981', label: '😎 Chill week' },
  { max: 40, level: 'Normal', color: '#3B82F6', label: '📚 Normal load' },
  { max: 60, level: 'Busy', color: '#F59E0B', label: '😤 Getting busy' },
  { max: 80, level: 'Heavy', color: '#F97316', label: '🔥 Heavy week' },
  { max: 100, level: 'Crunch', color: '#EF4444', label: '💀 Crunch mode' },
];

export function getCrunchLevel(score) {
  return CRUNCH_LEVELS.find((l) => score <= l.max) || CRUNCH_LEVELS[CRUNCH_LEVELS.length - 1];
}

export function getWeekDeadlines(deadlines) {
  const byWeek = {};
  for (const d of deadlines) {
    const date = new Date(d.due_date + 'T00:00:00');
    const monday = new Date(date);
    const day = monday.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    monday.setDate(monday.getDate() + diff);
    const weekKey = monday.toISOString().slice(0, 10);
    if (!byWeek[weekKey]) byWeek[weekKey] = [];
    byWeek[weekKey].push(d);
  }
  return byWeek;
}

export function getThisWeekCrunch(deadlines) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(monday.getDate() + diff);
  const weekKey = monday.toISOString().slice(0, 10);

  const weekDeadlines = getWeekDeadlines(deadlines);
  const items = weekDeadlines[weekKey] || [];
  return { ...calculateCrunchScore(items), items, weekKey };
}

export function suggestMovableItems(deadlines) {
  const byWeek = getWeekDeadlines(deadlines);
  const weeks = Object.entries(byWeek)
    .map(([weekKey, items]) => ({ weekKey, items, ...calculateCrunchScore(items) }))
    .sort((a, b) => a.weekKey.localeCompare(b.weekKey));

  const suggestions = [];
  for (let i = 0; i < weeks.length; i++) {
    if (weeks[i].score < 60) continue;
    const prevWeek = weeks[i - 1];
    if (!prevWeek || prevWeek.score > 40) continue;

    const movable = weeks[i].items
      .filter((d) => d.status === 'not_started' && (d.weight === 'low' || d.weight === 'medium'))
      .slice(0, 2);

    for (const item of movable) {
      suggestions.push({
        item,
        fromWeek: weeks[i].weekKey,
        toWeek: prevWeek.weekKey,
        fromScore: weeks[i].score,
        toScore: prevWeek.score,
      });
    }
    if (suggestions.length >= 2) break;
  }
  return suggestions;
}
