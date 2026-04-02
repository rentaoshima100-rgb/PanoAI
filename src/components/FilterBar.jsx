import { getCourseColor } from '../utils/colorUtils';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

const PERIOD_OPTIONS = [
  { value: 'this_week', label: 'This Week' },
  { value: 'next_week', label: 'Next Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'all', label: 'All Time' },
];

export default function FilterBar({
  courses,
  selectedCourses,
  onCoursesChange,
  statusFilter,
  onStatusChange,
  periodFilter,
  onPeriodChange,
}) {
  const toggleCourse = (course) => {
    if (selectedCourses.includes(course)) {
      onCoursesChange(selectedCourses.filter((c) => c !== course));
    } else {
      onCoursesChange([...selectedCourses, course]);
    }
  };

  const allSelected = selectedCourses.length === courses.length;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Courses</span>
          <button
            onClick={() => onCoursesChange(allSelected ? [] : [...courses])}
            className={`text-xs px-2 py-1 rounded-md border transition-colors ${
              allSelected
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          {courses.map((course) => {
            const color = getCourseColor(course);
            const active = selectedCourses.includes(course);
            return (
              <button
                key={course}
                onClick={() => toggleCourse(course)}
                className="text-xs px-2 py-1 rounded-md border transition-colors"
                style={
                  active
                    ? { backgroundColor: color.bg, color: color.text, borderColor: color.border }
                    : { backgroundColor: '#fff', color: '#9CA3AF', borderColor: '#E5E7EB' }
                }
              >
                {course}
              </button>
            );
          })}
        </div>

        <div className="h-5 w-px bg-gray-200 hidden sm:block" />

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</span>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onStatusChange(opt.value)}
              className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                statusFilter === opt.value
                  ? 'bg-gray-800 text-white border-gray-800'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-gray-200 hidden sm:block" />

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Period</span>
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onPeriodChange(opt.value)}
              className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                periodFilter === opt.value
                  ? 'bg-gray-800 text-white border-gray-800'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
