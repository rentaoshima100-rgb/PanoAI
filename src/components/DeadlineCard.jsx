import { getCourseColor } from '../utils/colorUtils';
import { calculateStartBy, getStartByUrgency } from '../utils/collisionEngine';

const WEIGHT_BADGE = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-gray-100 text-gray-600',
};

const STATUS_BADGE = {
  not_started: { label: 'Not Started', cls: 'bg-gray-100 text-gray-600' },
  in_progress: { label: 'In Progress', cls: 'bg-blue-100 text-blue-700' },
  done: { label: 'Done', cls: 'bg-emerald-100 text-emerald-700' },
};

export default function DeadlineCard({ deadline, dailyWorkHours = 3 }) {
  const color = getCourseColor(deadline.course);
  const status = STATUS_BADGE[deadline.status] || STATUS_BADGE.not_started;

  const dueDate = new Date(deadline.due_date + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

  let urgency = '';
  if (daysUntil < 0) urgency = 'Past due';
  else if (daysUntil === 0) urgency = 'Due today';
  else if (daysUntil === 1) urgency = 'Due tomorrow';
  else if (daysUntil <= 3) urgency = `${daysUntil} days left`;

  const showStartBy = deadline.status !== 'done' && daysUntil >= 0 && deadline.estimated_hours > 0;
  const startByDate = showStartBy ? calculateStartBy(deadline, dailyWorkHours) : null;
  const startByUrgency = startByDate ? getStartByUrgency(startByDate) : null;
  const startByFormatted = startByDate
    ? new Date(startByDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  return (
    <div className={`bg-white border rounded-xl p-4 hover:shadow-md transition-shadow ${
      startByUrgency?.level === 'overdue' ? 'border-red-300 bg-red-50/30' : 'border-gray-200'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-md"
              style={{
                backgroundColor: color.bg,
                color: color.text,
                border: `1px solid ${color.border}`,
              }}
            >
              {deadline.course}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-md ${WEIGHT_BADGE[deadline.weight] || WEIGHT_BADGE.medium}`}>
              {deadline.weight}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-md ${status.cls}`}>
              {status.label}
            </span>
          </div>

          <h4 className="text-sm font-semibold text-gray-900 truncate">{deadline.title}</h4>

          <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
            <span>
              {dueDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              {' '}at {deadline.due_time}
            </span>
            <span>{deadline.estimated_hours}h estimated</span>
            <span className="capitalize">{deadline.type}</span>
          </div>

          {showStartBy && startByUrgency && startByUrgency.level !== 'normal' && (
            <div className={`inline-flex items-center gap-1.5 mt-2 text-xs font-medium px-2 py-1 rounded-md border ${startByUrgency.color}`}>
              <span>▲ Start by: {startByFormatted}</span>
              {startByUrgency.label && <span className="ml-0.5">— {startByUrgency.label}</span>}
            </div>
          )}

          {showStartBy && startByUrgency && startByUrgency.level === 'normal' && (
            <div className="inline-flex items-center gap-1.5 mt-2 text-xs text-gray-400 px-2 py-1">
              <span>▲ Start by: {startByFormatted}</span>
            </div>
          )}

          {deadline.notes && (
            <p className="text-xs text-gray-400 mt-1 truncate">{deadline.notes}</p>
          )}
        </div>

        {urgency && (
          <span className={`text-xs font-medium whitespace-nowrap px-2 py-1 rounded-md ${
            daysUntil <= 1 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {urgency}
          </span>
        )}
      </div>
    </div>
  );
}
