import { useState } from 'react';

export default function SheetConfig({ sheetId, onSave, onRefresh, loading, usingSample, alwaysOpen = false }) {
  const [url, setUrl] = useState(sheetId || '');
  const [open, setOpen] = useState(alwaysOpen || !sheetId);

  const handleSave = () => {
    if (url.trim()) {
      onSave(url.trim());
      setOpen(false);
    }
  };

  return (
    <div className="mb-4">
      {usingSample && (
        <button
          onClick={() => setOpen(!open)}
          className="text-sm text-blue-600 hover:text-blue-800 underline mb-2"
        >
          {open ? 'Hide settings' : 'Connect Google Sheet'}
        </button>
      )}

      {open && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Google Sheet Connection</h3>
          <p className="text-xs text-gray-500 mb-3">
            Paste your Google Sheet URL or Sheet ID. The sheet must be published to the web
            (File → Share → Publish to web → CSV).
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Save
            </button>
          </div>
          {sheetId && (
            <p className="text-xs text-gray-400 mt-2">
              Current Sheet ID: <code className="bg-gray-100 px-1 rounded">{sheetId}</code>
            </p>
          )}
        </div>
      )}

      {!open && (
        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          {usingSample && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
              Using sample data
            </span>
          )}
        </div>
      )}
    </div>
  );
}
