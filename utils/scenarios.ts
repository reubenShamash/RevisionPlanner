import { Exam, Session } from '../store/examStore';

const COLORS = ['#FF6B6B','#4ECDC4','#A78BFA','#FB923C','#34D399','#60A5FA','#F472B6','#FBBF24','#F87171','#2DD4BF'];

/** Returns an ISO date string offset by `days` from today */
function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Generates revision sessions going back `daysBack` days,
 * doing `hoursPerDay` each day, skipping days where `skipDays` indices match.
 */
function makeSessions(daysBack: number, hoursPerDay: number, skipEvery = 0): Session[] {
  const sessions: Session[] = [];
  for (let i = daysBack; i >= 1; i--) {
    if (skipEvery > 0 && i % skipEvery === 0) continue;
    sessions.push({ date: offsetDate(-i), hoursLogged: Math.max(1, Math.round(hoursPerDay)) });
  }
  return sessions;
}

function exam(
  id: string,
  name: string,
  daysUntilExam: number,
  totalHours: number,
  weight: number,
  colorIdx: number,
  sessions: Session[] = []
): Exam {
  return {
    id,
    name,
    examDate: offsetDate(daysUntilExam),
    totalHours,
    weight,
    color: COLORS[colorIdx % COLORS.length],
    sessions,
  };
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  emoji: string;
  tag: string;
  tagColor: string;
  exams: Exam[];
}

export const SCENARIOS: Scenario[] = [
  // ─── 1. All on track ───────────────────────────────────────────────────────
  {
    id: 'on_track',
    title: 'All Systems Go',
    description: '4 exams, all progressing at exactly the right pace. A model student.',
    emoji: '✅',
    tag: 'On track',
    tagColor: '#34D399',
    exams: [
      exam('1a','Mathematics', 30, 40, 70, 0, makeSessions(10, 40/30)),
      exam('1b','Biology',     45, 50, 60, 1, makeSessions(10, 50/45)),
      exam('1c','History',     20, 25, 40, 2, makeSessions(10, 25/20)),
      exam('1d','Physics',     60, 60, 50, 3, makeSessions(10, 60/60)),
    ],
  },

  // ─── 2. Slightly behind ────────────────────────────────────────────────────
  {
    id: 'slightly_behind',
    title: 'Falling a Little Behind',
    description: '4 exams, all about 30–40% below the ideal pace. Catching up is still very doable.',
    emoji: '📉',
    tag: 'Slightly behind',
    tagColor: '#FBBF24',
    exams: [
      exam('2a','Economics',   28, 35, 65, 4, makeSessions(14, 35/28 * 0.6)),
      exam('2b','Chemistry',   35, 45, 55, 5, makeSessions(14, 45/35 * 0.65)),
      exam('2c','Law',         50, 40, 45, 6, makeSessions(14, 40/50 * 0.7)),
      exam('2d','Psychology',  40, 30, 35, 7, makeSessions(14, 30/40 * 0.6)),
    ],
  },

  // ─── 3. Seriously behind ───────────────────────────────────────────────────
  {
    id: 'seriously_behind',
    title: 'Seriously Behind',
    description: '3 high-weight exams with 3–4 weeks to go. Less than 20% of revision done. Needs a plan urgently.',
    emoji: '🚨',
    tag: 'Behind',
    tagColor: '#FF6B6B',
    exams: [
      exam('3a','Accounting',   21, 60, 80, 0, makeSessions(20, 60/21 * 0.15)),
      exam('3b','Statistics',   28, 50, 70, 1, makeSessions(20, 50/28 * 0.18)),
      exam('3c','Marketing',    35, 40, 60, 2, makeSessions(20, 40/35 * 0.12)),
    ],
  },

  // ─── 4. Last-minute panic ──────────────────────────────────────────────────
  {
    id: 'last_minute',
    title: 'Last-Minute Panic',
    description: '3 exams all due within 7 days. Very little revision done. The scheduler will be working overtime.',
    emoji: '😱',
    tag: 'Critical',
    tagColor: '#FF6B6B',
    exams: [
      exam('4a','Philosophy',  3, 30, 75, 3, makeSessions(4, 30/14 * 0.2)),
      exam('4b','Sociology',   5, 25, 60, 4, makeSessions(4, 25/14 * 0.3)),
      exam('4c','Politics',    7, 35, 65, 5, makeSessions(4, 35/14 * 0.25)),
    ],
  },

  // ─── 5. Halfway through ────────────────────────────────────────────────────
  {
    id: 'halfway',
    title: 'Halfway There',
    description: '5 exams all at roughly 50% completion, all at the ideal midpoint of their schedules.',
    emoji: '⏳',
    tag: 'In progress',
    tagColor: '#60A5FA',
    exams: [
      exam('5a','English Lit',  40, 30, 50, 6, makeSessions(20, 30/40 * 1.0)),
      exam('5b','Maths',        35, 40, 70, 7, makeSessions(17, 40/35 * 1.0)),
      exam('5c','Geography',    55, 45, 45, 8, makeSessions(27, 45/55 * 1.0)),
      exam('5d','Art History',  30, 20, 30, 9, makeSessions(15, 20/30 * 1.0)),
      exam('5e','Music',        45, 35, 40, 0, makeSessions(22, 35/45 * 1.0)),
    ],
  },

  // ─── 6. Fresh start ────────────────────────────────────────────────────────
  {
    id: 'fresh_start',
    title: 'Fresh Start',
    description: '5 exams added today, none started. Exams are 2–4 months away. Plenty of time — but the clock is ticking.',
    emoji: '🌱',
    tag: 'Not started',
    tagColor: '#A78BFA',
    exams: [
      exam('6a','Chemistry',    90, 60, 70, 1),
      exam('6b','Biology',      75, 50, 65, 2),
      exam('6c','Physics',      60, 55, 60, 3),
      exam('6d','Mathematics',  45, 45, 75, 4),
      exam('6e','Statistics',   120,70, 55, 5),
    ],
  },

  // ─── 7. Heavy load ─────────────────────────────────────────────────────────
  {
    id: 'heavy_load',
    title: 'Full Exam Season',
    description: '8 exams spread across 6 weeks, all at different stages. The kind of schedule that keeps students up at night.',
    emoji: '📚',
    tag: 'Complex',
    tagColor: '#FB923C',
    exams: [
      exam('7a','Maths',         14, 40, 80, 0, makeSessions(10, 40/14 * 0.5)),
      exam('7b','Chemistry',     18, 35, 70, 1, makeSessions(8,  35/18 * 0.7)),
      exam('7c','English',       22, 25, 50, 2, makeSessions(12, 25/22 * 0.9)),
      exam('7d','History',       28, 30, 60, 3, makeSessions(6,  30/28 * 0.4)),
      exam('7e','Biology',       32, 45, 65, 4, makeSessions(5,  45/32 * 0.3)),
      exam('7f','Physics',       38, 50, 70, 5, makeSessions(4,  50/38 * 0.2)),
      exam('7g','Economics',     42, 30, 55, 6),
      exam('7h','Computing',     45, 40, 60, 7),
    ],
  },

  // ─── 8. One critical exam neglected ────────────────────────────────────────
  {
    id: 'critical_neglect',
    title: 'The One That Matters Most',
    description: 'One very high-stakes exam (90%) in 3 weeks with barely any revision done, plus two smaller ones on track.',
    emoji: '⚠️',
    tag: 'High stakes',
    tagColor: '#FF6B6B',
    exams: [
      exam('8a','Final Dissertation', 21, 80, 90, 0, makeSessions(14, 80/21 * 0.08)),
      exam('8b','Media Studies',      35, 20, 20, 1, makeSessions(14, 20/35 * 1.0)),
      exam('8c','Film Theory',        50, 15, 15, 2, makeSessions(14, 15/50 * 1.1)),
    ],
  },

  // ─── 9. Nearly done ────────────────────────────────────────────────────────
  {
    id: 'nearly_done',
    title: 'Almost There',
    description: '4 exams with 80–95% of revision completed. Just the final push left before exams next week.',
    emoji: '🏁',
    tag: 'Nearly done',
    tagColor: '#34D399',
    exams: [
      exam('9a','Biology',   8,  40, 65, 1, makeSessions(25, 40/28 * 0.95)),
      exam('9b','Chemistry', 10, 35, 70, 2, makeSessions(25, 35/28 * 0.90)),
      exam('9c','Physics',   6,  30, 60, 3, makeSessions(25, 30/28 * 0.85)),
      exam('9d','Maths',     12, 50, 75, 4, makeSessions(25, 50/28 * 0.80)),
    ],
  },

  // ─── 10. Disaster zone ─────────────────────────────────────────────────────
  {
    id: 'disaster',
    title: 'Disaster Zone',
    description: '6 exams. Some due very soon with almost nothing done. Others far away but also untouched. The worst-case scenario.',
    emoji: '💀',
    tag: 'Disaster',
    tagColor: '#FF6B6B',
    exams: [
      exam('10a','Accounting',  4,  50, 80, 0, makeSessions(10, 50/30 * 0.05)),
      exam('10b','Law',         6,  45, 75, 1, makeSessions(10, 45/30 * 0.08)),
      exam('10c','Finance',     9,  40, 70, 2, makeSessions(5,  40/30 * 0.1)),
      exam('10d','Economics',   20, 60, 65, 3, makeSessions(3,  60/60 * 0.05)),
      exam('10e','Statistics',  35, 55, 55, 4),
      exam('10f','Management',  50, 40, 50, 5),
    ],
  },
];
