import Papa from 'papaparse';

const COLUMN_MAP = {
  course: 'course',
  type: 'type',
  title: 'title',
  due_date: 'due_date',
  due_time: 'due_time',
  weight: 'weight',
  estimated_hours: 'estimated_hours',
  status: 'status',
  notes: 'notes',
};

function normalizeRow(raw) {
  const row = {};
  for (const [key, mapped] of Object.entries(COLUMN_MAP)) {
    row[mapped] = (raw[key] ?? '').trim();
  }
  row.estimated_hours = parseFloat(row.estimated_hours) || 0;

  if (row.due_date && !row.due_date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const d = new Date(row.due_date);
    if (!isNaN(d)) {
      row.due_date = d.toISOString().slice(0, 10);
    }
  }

  if (!row.due_time) row.due_time = '23:59';
  if (!row.weight) row.weight = 'medium';
  if (!row.status) row.status = 'not_started';

  return row;
}

export function parseCSV(csvText) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (result.errors.length > 0) {
    const critical = result.errors.filter((e) => e.type === 'Quotes' || e.type === 'FieldMismatch');
    if (critical.length > 0) {
      throw new Error(`CSV parse error: ${critical[0].message} (row ${critical[0].row})`);
    }
  }

  return result.data
    .map(normalizeRow)
    .filter((r) => r.course && r.title && r.due_date);
}

export function buildSheetURL(sheetId) {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=deadlines`;
}

export function extractSheetId(url) {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : url.trim();
}
