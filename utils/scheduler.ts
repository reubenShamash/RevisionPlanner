import { Exam } from '../store/examStore';

const DAILY_BUDGET_HOURS = 10;

export interface ScheduledBlock {
  exam: Exam;
  hoursToday: number;
  hoursLeft: number;
  daysLeft: number;
  hoursPerDay: number;
}

/** Returns hours logged for a given exam on a given date */
export function getLoggedHours(exam: Exam, date: string): number {
  return exam.sessions.find((s) => s.date === date)?.hoursLogged ?? 0;
}

/** Returns total hours logged across all sessions for an exam */
export function getTotalLogged(exam: Exam): number {
  return exam.sessions.reduce((sum, s) => sum + s.hoursLogged, 0);
}

/** Returns hours remaining for an exam */
export function getHoursLeft(exam: Exam): number {
  return Math.max(0, exam.totalHours - getTotalLogged(exam));
}

/** Rounds to the nearest 15 minutes (0.25h) */
export function roundToQuarter(hours: number): number {
  return Math.round(hours * 4) / 4;
}

/** Days between two ISO date strings (end - start, floored) */
export function daysBetween(from: string, to: string): number {
  const a = new Date(from);
  const b = new Date(to);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/**
 * For a given day, returns the top 2 revision blocks capped at 10 hours total.
 *
 * Every exam is guaranteed its floor rate (70% of total hours / days left).
 * Surplus budget is split by grade return (credits per hour) to maximise grade.
 * Priority score = floorPerDay × gradeReturn (urgency × efficiency).
 */
export function getScheduleForDay(exams: Exam[], date: string): ScheduledBlock[] {
  const active = exams
    .map((exam) => {
      const daysLeft = daysBetween(date, exam.examDate);
      const totalLogged = getTotalLogged(exam);
      const hoursLeft = Math.max(0, exam.totalHours - totalLogged);
      if (daysLeft <= 0 || hoursLeft <= 0) return null;

      const floorLeft = Math.max(0, exam.totalHours * 0.7 - totalLogged);
      const floorPerDay = floorLeft / daysLeft;
      const gradeReturn = exam.weight / exam.totalHours;
      // Front-loaded daily target: decreases linearly as exam approaches
      // so more work is done early and less is needed close to the exam
      const hoursPerDay = (2 * hoursLeft) / (daysLeft + 1);
      const priorityScore = (hoursLeft / (daysLeft * daysLeft)) * gradeReturn;

      return { exam, hoursLeft, daysLeft, hoursPerDay, floorPerDay, gradeReturn, priorityScore };
    })
    .filter(Boolean) as (ScheduledBlock & { floorPerDay: number; gradeReturn: number; priorityScore: number })[];

  if (active.length === 0) return [];

  active.sort((a, b) => b.priorityScore - a.priorityScore);

  const top = active[0];

  if (active.length === 1) {
    return [{ ...top, hoursToday: roundToQuarter(Math.min(top.hoursLeft, DAILY_BUDGET_HOURS)) }];
  }

  const second = active[1];

  // Rescue: if any lower-priority exam's front-loaded daily target exceeds the threshold,
  // pull it in as a 3rd exam today before the backlog grows worse
  const RESCUE_THRESHOLD = DAILY_BUDGET_HOURS / 3;
  const rescue = active.slice(2).find(e => e.hoursPerDay > RESCUE_THRESHOLD) ?? null;

  if (rescue) {
    const trio = [top, second, rescue];
    const totalRate = trio.reduce((s, e) => s + e.hoursPerDay, 0);
    return trio.map(e => {
      const raw = totalRate <= DAILY_BUDGET_HOURS
        ? e.hoursPerDay
        : (e.hoursPerDay / totalRate) * DAILY_BUDGET_HOURS;
      return { ...e, hoursToday: roundToQuarter(Math.min(e.hoursLeft, raw)) };
    }).filter(b => b.hoursToday > 0);
  }

  let topHours: number;
  let secondHours: number;

  const totalDemand = top.hoursPerDay + second.hoursPerDay;

  if (totalDemand <= DAILY_BUDGET_HOURS) {
    // Enough time to cover everything — give each exam its natural daily rate
    topHours = top.hoursPerDay;
    secondHours = second.hoursPerDay;
  } else {
    // Not enough time — guarantee 70% floor, then split surplus by grade return
    const topMin = Math.min(top.hoursLeft, top.floorPerDay);
    const secondMin = Math.min(second.hoursLeft, second.floorPerDay);

    if (topMin + secondMin >= DAILY_BUDGET_HOURS) {
      // Floors alone exceed budget — split entire budget by grade return
      const totalGR = top.gradeReturn + second.gradeReturn;
      const topRaw = (top.gradeReturn / totalGR) * DAILY_BUDGET_HOURS;
      const topCapped = Math.min(top.hoursLeft, topRaw);
      const secondCapped = Math.min(second.hoursLeft, DAILY_BUDGET_HOURS - topCapped);
      topHours = Math.min(top.hoursLeft, topCapped + Math.max(0, DAILY_BUDGET_HOURS - topCapped - secondCapped));
      secondHours = secondCapped;
    } else {
      // Guarantee floors, then split surplus by grade return
      const surplus = DAILY_BUDGET_HOURS - topMin - secondMin;
      const totalGR = top.gradeReturn + second.gradeReturn;
      const topBonus = Math.min(top.hoursLeft - topMin, (top.gradeReturn / totalGR) * surplus);
      const secondBonus = Math.min(second.hoursLeft - secondMin, (second.gradeReturn / totalGR) * surplus);
      const topUnclaimed = (top.gradeReturn / totalGR) * surplus - topBonus;
      const secondUnclaimed = (second.gradeReturn / totalGR) * surplus - secondBonus;
      topHours = Math.min(top.hoursLeft, topMin + topBonus + secondUnclaimed);
      secondHours = Math.min(second.hoursLeft, secondMin + secondBonus + topUnclaimed);
    }
  }

  return [
    { ...top, hoursToday: roundToQuarter(topHours) },
    { ...second, hoursToday: roundToQuarter(secondHours) },
  ].filter((b) => b.hoursToday > 0);
}

/**
 * Returns which exams are scheduled for each day of a given month.
 * Used by the calendar screen.
 */
export function getMonthSchedule(
  exams: Exam[],
  year: number,
  month: number, // 0-indexed
  fromDate?: string // only calculate from this date forward (inclusive)
): Record<string, ScheduledBlock[]> {
  const result: Record<string, ScheduledBlock[]> = {};
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Accumulate simulated hours as we step through the month, so each day's
  // calculation reflects what will already have been completed on prior days.
  const simulatedExtra: Record<string, number> = {}; // examId → extra hours planned

  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (fromDate && date < fromDate) continue;

    // Build exam list with simulated prior hours appended as a synthetic session
    const examsWithSim = exams.map(exam => {
      const extra = simulatedExtra[exam.id] ?? 0;
      if (extra === 0) return exam;
      return {
        ...exam,
        sessions: [...exam.sessions, { date: '__sim__', hoursLogged: extra }],
      };
    });

    const blocks = getScheduleForDay(examsWithSim, date);
    if (blocks.length > 0) result[date] = blocks;

    // Carry this day's hours forward into the simulation
    for (const block of blocks) {
      simulatedExtra[block.exam.id] = (simulatedExtra[block.exam.id] ?? 0) + block.hoursToday;
    }
  }
  return result;
}
