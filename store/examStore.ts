import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = '@revisionplanner_exams';

const EXAM_COLORS = [
  '#FF6B6B', '#4ECDC4', '#A78BFA', '#FB923C',
  '#34D399', '#60A5FA', '#F472B6', '#FBBF24',
];

export interface Session {
  date: string;       // "YYYY-MM-DD"
  hoursLogged: number;
}

export interface Exam {
  id: string;
  name: string;
  examDate: string;   // "YYYY-MM-DD"
  totalHours: number;
  weight: number;     // credits
  color: string;
  sessions: Session[];
}

let colorIndex = 0;

function nextColor(existingExams: Exam[]): string {
  const usedColors = existingExams.map((e) => e.color);
  for (let i = 0; i < EXAM_COLORS.length; i++) {
    const c = EXAM_COLORS[(colorIndex + i) % EXAM_COLORS.length];
    if (!usedColors.includes(c)) {
      colorIndex = (colorIndex + i + 1) % EXAM_COLORS.length;
      return c;
    }
  }
  const c = EXAM_COLORS[colorIndex % EXAM_COLORS.length];
  colorIndex = (colorIndex + 1) % EXAM_COLORS.length;
  return c;
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function useExamStore() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Exam[];
          if (Array.isArray(parsed)) setExams(parsed);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(exams)).catch(() => {});
  }, [exams, loaded]);

  const addExam = useCallback((exam: Omit<Exam, 'id' | 'color' | 'sessions'>) => {
    setExams((prev) => [
      ...prev,
      {
        ...exam,
        id: Date.now().toString(),
        color: nextColor(prev),
        sessions: [],
      },
    ]);
  }, []);

  const removeExam = useCallback((id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const logHours = useCallback((examId: string, date: string, hours: number) => {
    setExams((prev) =>
      prev.map((e) => {
        if (e.id !== examId) return e;
        const existing = e.sessions.find((s) => s.date === date);
        const sessions = existing
          ? e.sessions.map((s) => (s.date === date ? { ...s, hoursLogged: hours } : s))
          : [...e.sessions, { date, hoursLogged: hours }];
        return { ...e, sessions };
      })
    );
  }, []);

  const updateExam = useCallback((id: string, updates: Partial<Pick<Exam, 'name' | 'examDate' | 'totalHours' | 'weight'>>) => {
    setExams((prev) => prev.map((e) => e.id === id ? { ...e, ...updates } : e));
  }, []);

  const loadScenario = useCallback((scenarioExams: Exam[]) => {
    setExams(scenarioExams);
  }, []);

  return { exams, addExam, removeExam, updateExam, logHours, loadScenario, loaded };
}
