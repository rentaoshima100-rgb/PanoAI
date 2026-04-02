const COURSE_PALETTE = [
  { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
  { bg: '#FCE7F3', text: '#9D174D', border: '#F9A8D4' },
  { bg: '#D1FAE5', text: '#065F46', border: '#6EE7B7' },
  { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' },
  { bg: '#E0E7FF', text: '#3730A3', border: '#A5B4FC' },
  { bg: '#FECDD3', text: '#9F1239', border: '#FDA4AF' },
  { bg: '#CCFBF1', text: '#115E59', border: '#5EEAD4' },
  { bg: '#FDE68A', text: '#78350F', border: '#FCD34D' },
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const courseColorCache = new Map();

export function getCourseColor(courseName) {
  if (courseColorCache.has(courseName)) {
    return courseColorCache.get(courseName);
  }
  const idx = hashString(courseName) % COURSE_PALETTE.length;
  const color = COURSE_PALETTE[idx];
  courseColorCache.set(courseName, color);
  return color;
}

export function getHeatLevel(deadlineCount, totalHours) {
  if (deadlineCount === 0) return 'none';
  if (deadlineCount >= 4 || totalHours >= 11) return 'critical';
  if (deadlineCount >= 3 || totalHours >= 7) return 'high';
  if (deadlineCount >= 2 || totalHours >= 4) return 'medium';
  return 'low';
}

export const HEAT_COLORS = {
  none: { bg: '#F3F4F6', text: '#9CA3AF' },
  low: { bg: '#D1FAE5', text: '#065F46' },
  medium: { bg: '#FEF3C7', text: '#92400E' },
  high: { bg: '#FFEDD5', text: '#9A3412' },
  critical: { bg: '#FEE2E2', text: '#991B1B' },
};
