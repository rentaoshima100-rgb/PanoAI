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
