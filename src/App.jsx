import { useState, useMemo, useCallback } from 'react';
import { useSheetData } from './hooks/useSheetData';
import { useCollisionDetect } from './hooks/useCollisionDetect';
import SheetConfig from './components/SheetConfig';
import AlertBanner from './components/AlertBanner';
import Heatmap from './components/Heatmap';
import DeadlineList from './components/DeadlineList';
import WeeklyLoadChart from './components/WeeklyLoadChart';
import FilterBar from './components/FilterBar';
import CrunchScore from './components/CrunchScore';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'weekly', label: 'Weekly Load' },
  { id: 'settings', label: 'Settings' },
];

const DAILY_HOURS_KEY = 'deadline-detector-daily-hours';

export default function App() {
  const { deadlines, courses, loading, error, sheetId, usingSample, saveSheetId, refresh } = useSheetData();
  const alerts = useCollisionDetect(deadlines);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [selectedDay, setSelectedDay] = useState(null);
  const [dailyWorkHours, setDailyWorkHours] = useState(() => {
    const stored = localStorage.getItem(DAILY_HOURS_KEY);
    return stored ? Number(stored) : 3;
  });

  const handleDailyHoursChange = useCallback((value) => {
    const v = Math.max(1, Math.min(6, Number(value)));
    setDailyWorkHours(v);
    localStorage.setItem(DAILY_HOURS_KEY, String(v));
  }, []);

  const effectiveCourses = useMemo(() => {
    if (selectedCourses.length === 0) return courses;
    return selectedCourses;
  }, [selectedCourses, courses]);

  const filteredDeadlines = useMemo(() => {
    let items = deadlines;
    if (selectedCourses.length > 0) {
      items = items.filter((d) => selectedCourses.includes(d.course));
    }
    return items;
  }, [deadlines, selectedCourses]);

  const handleDayClick = (dateStr) => {
    setSelectedDay(selectedDay === dateStr ? null : dateStr);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h1 className="text-base font-semibold text-gray-900">Deadline Collision Detector</h1>
            </div>

            <nav className="flex items-center gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'dashboard') setSelectedDay(null);
                  }}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-gray-100 text-gray-900 font-medium'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <>
            <SheetConfig
              sheetId={sheetId}
              onSave={saveSheetId}
              onRefresh={refresh}
              loading={loading}
              usingSample={usingSample}
            />

            <AlertBanner
              alerts={alerts}
              deadlines={deadlines}
              dailyWorkHours={dailyWorkHours}
            />

            <CrunchScore deadlines={filteredDeadlines} />

            <Heatmap
              deadlines={filteredDeadlines}
              onDayClick={handleDayClick}
              dailyWorkHours={dailyWorkHours}
            />

            <FilterBar
              courses={courses}
              selectedCourses={selectedCourses}
              onCoursesChange={setSelectedCourses}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              periodFilter={periodFilter}
              onPeriodChange={setPeriodFilter}
            />

            <DeadlineList
              deadlines={deadlines}
              selectedCourses={effectiveCourses}
              statusFilter={statusFilter}
              periodFilter={periodFilter}
              selectedDay={selectedDay}
              dailyWorkHours={dailyWorkHours}
            />
          </>
        )}

        {activeTab === 'weekly' && (
          <>
            <SheetConfig
              sheetId={sheetId}
              onSave={saveSheetId}
              onRefresh={refresh}
              loading={loading}
              usingSample={usingSample}
            />
            <WeeklyLoadChart deadlines={filteredDeadlines} courses={courses} />
            <DeadlineList
              deadlines={deadlines}
              selectedCourses={effectiveCourses}
              statusFilter="all"
              periodFilter="all"
              selectedDay={null}
              dailyWorkHours={dailyWorkHours}
            />
          </>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-xl">
            <SheetConfig
              sheetId={sheetId}
              onSave={saveSheetId}
              onRefresh={refresh}
              loading={loading}
              usingSample={usingSample}
              alwaysOpen
            />

            <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Study Settings</h3>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-gray-600">Daily study hours</label>
                    <span className="text-sm font-bold text-blue-600">{dailyWorkHours}h / day</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={dailyWorkHours}
                    onChange={(e) => handleDailyHoursChange(e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>1h</span>
                    <span>2h</span>
                    <span>3h</span>
                    <span>4h</span>
                    <span>5h</span>
                    <span>6h</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Controls how "Start By" dates are calculated. More daily hours = later start dates.
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Google Sheet Format</h3>
              <p className="text-xs text-gray-500 mb-3">
                Your sheet should have a tab named <code className="bg-gray-100 px-1 rounded">deadlines</code> with
                these columns:
              </p>
              <div className="overflow-x-auto">
                <table className="text-xs w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-1.5 pr-4 text-gray-500 font-medium">Column</th>
                      <th className="text-left py-1.5 pr-4 text-gray-500 font-medium">Type</th>
                      <th className="text-left py-1.5 text-gray-500 font-medium">Example</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    {[
                      ['course', 'string', 'CS 61B'],
                      ['type', 'string', 'homework / midterm / project'],
                      ['title', 'string', 'Project 2: Gitlet'],
                      ['due_date', 'date', '2026-04-15'],
                      ['due_time', 'time', '23:59'],
                      ['weight', 'string', 'high / medium / low'],
                      ['estimated_hours', 'number', '8'],
                      ['status', 'string', 'not_started / in_progress / done'],
                      ['notes', 'string', 'Optional notes'],
                    ].map(([col, type, ex]) => (
                      <tr key={col} className="border-b border-gray-100">
                        <td className="py-1.5 pr-4 font-mono">{col}</td>
                        <td className="py-1.5 pr-4">{type}</td>
                        <td className="py-1.5 text-gray-400">{ex}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">How to Connect</h3>
              <ol className="text-xs text-gray-500 space-y-1.5 list-decimal list-inside">
                <li>Open your Google Sheet</li>
                <li>Go to <strong>File → Share → Publish to web</strong></li>
                <li>Select the <code className="bg-gray-100 px-1 rounded">deadlines</code> tab and choose <strong>CSV</strong> format</li>
                <li>Click Publish, then paste the Sheet URL above</li>
              </ol>
            </div>
          </div>
        )}

        <footer className="text-center text-xs text-gray-400 py-8 mt-8 border-t border-gray-100">
          Deadline Collision Detector — Built for students who want fewer surprises.
        </footer>
      </main>
    </div>
  );
}
