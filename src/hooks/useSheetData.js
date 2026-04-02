import { useState, useEffect, useCallback } from 'react';
import { parseCSV, buildSheetURL, extractSheetId } from '../utils/parseCSV';
import { SAMPLE_CSV } from '../utils/sampleData';

const STORAGE_KEY = 'deadline-detector-sheet-id';

export function useSheetData() {
  const [sheetId, setSheetId] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingSample, setUsingSample] = useState(false);

  const saveSheetId = useCallback((urlOrId) => {
    const id = extractSheetId(urlOrId);
    localStorage.setItem(STORAGE_KEY, id);
    setSheetId(id);
    setUsingSample(false);
  }, []);

  const fetchData = useCallback(async () => {
    if (!sheetId) {
      try {
        const data = parseCSV(SAMPLE_CSV);
        setDeadlines(data);
        setUsingSample(true);
        setError(null);
      } catch (e) {
        setError(e.message);
      }
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const url = buildSheetURL(sheetId);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch sheet (HTTP ${res.status})`);
      const csv = await res.text();
      const data = parseCSV(csv);
      if (data.length === 0) throw new Error('No valid deadlines found in sheet');
      setDeadlines(data);
      setUsingSample(false);
    } catch (e) {
      setError(e.message);
      const data = parseCSV(SAMPLE_CSV);
      setDeadlines(data);
      setUsingSample(true);
    } finally {
      setLoading(false);
    }
  }, [sheetId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const courses = [...new Set(deadlines.map((d) => d.course))].sort();

  return {
    deadlines,
    courses,
    loading,
    error,
    sheetId,
    usingSample,
    saveSheetId,
    refresh: fetchData,
  };
}
