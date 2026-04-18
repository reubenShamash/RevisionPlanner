import { createContext } from 'react';
import { Exam } from './examStore';

interface ExamContextValue {
  exams: Exam[];
  addExam: (exam: Omit<Exam, 'id' | 'color' | 'sessions'>) => void;
  removeExam: (id: string) => void;
  updateExam: (id: string, updates: Partial<Pick<Exam, 'name' | 'examDate' | 'totalHours' | 'weight'>>) => void;
  logHours: (examId: string, date: string, hours: number) => void;
  loadScenario: (exams: Exam[]) => void;
  loaded: boolean;
}

export const ExamContext = createContext<ExamContextValue>({
  exams: [],
  addExam: () => {},
  removeExam: () => {},
  updateExam: () => {},
  logHours: () => {},
  loadScenario: () => {},
  loaded: false,
});
