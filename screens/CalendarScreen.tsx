import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExamContext } from '../store/ExamContext';
import { ThemeContext } from '../store/ThemeContext';
import { getMonthSchedule, daysBetween } from '../utils/scheduler';
import { todayISO } from '../store/examStore';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - 32) / 7);

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function isoDate(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { exams } = useContext(ExamContext);
  const { theme } = useContext(ThemeContext);
  const today = todayISO();
  const todayDate = new Date(today);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());

  const schedule = getMonthSchedule(exams, viewYear, viewMonth, today);

  const examDates: Record<string, typeof exams[0][]> = {};
  for (const exam of exams) {
    if (!examDates[exam.examDate]) examDates[exam.examDate] = [];
    examDates[exam.examDate].push(exam);
  }

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const selectedISO = selectedDay !== null ? isoDate(viewYear, viewMonth, selectedDay) : null;
  const selectedBlocks = selectedISO ? (schedule[selectedISO] ?? []) : [];
  const selectedExams = selectedISO ? (examDates[selectedISO] ?? []) : [];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}>
      <Text style={[styles.heading, { color: theme.text }]}>Calendar</Text>

      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
          <Text style={[styles.navArrow, { color: theme.text }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthLabel, { color: theme.text }]}>{MONTH_NAMES[viewMonth]} {viewYear}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
          <Text style={[styles.navArrow, { color: theme.text }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dayHeaders}>
        {DAY_NAMES.map((d) => (
          <Text key={d} style={[styles.dayHeader, { color: theme.muted }]}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (day === null) return <View key={`blank-${idx}`} style={styles.cell} />;

          const iso = isoDate(viewYear, viewMonth, day);
          const isToday = iso === today;
          const isSelected = day === selectedDay;
          const revBlocks = schedule[iso] ?? [];
          const examOnDay = examDates[iso] ?? [];

          return (
            <TouchableOpacity
              key={iso}
              style={[
                styles.cell,
                isToday && { backgroundColor: theme.card },
                isSelected && { backgroundColor: theme.surface },
              ]}
              onPress={() => setSelectedDay(day === selectedDay ? null : day)}
            >
              <View style={[
                styles.dayNumWrap,
                examOnDay.length > 0 && { borderColor: examOnDay[0].color, borderWidth: 1.5, borderRadius: 8 },
              ]}>
                <Text style={[styles.dayNum, { color: examOnDay.length > 0 ? examOnDay[0].color : theme.text }, isToday && { fontWeight: '800' }]}>
                  {day}
                </Text>
              </View>
              <View style={styles.dots}>
                {revBlocks.slice(0, 2).map((b, i) => (
                  <View key={i} style={[styles.dot, { backgroundColor: b.exam.color }]} />
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.muted }]} />
          <Text style={[styles.legendText, { color: theme.muted }]}>Revision day</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { borderColor: theme.muted }]} />
          <Text style={[styles.legendText, { color: theme.muted }]}>Exam day</Text>
        </View>
      </View>

      {selectedDay !== null && (
        <View style={[styles.detail, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.detailDate, { color: theme.text }]}>
            {selectedDay} {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>

          {selectedExams.length > 0 && selectedExams.map((e) => (
            <View key={e.id} style={[styles.detailCard, { backgroundColor: e.color + '28', borderColor: e.color }]}>
              <View style={[styles.detailDot, { backgroundColor: e.color }]} />
              <View>
                <Text style={[styles.detailExamName, { color: theme.text }]}>📝 {e.name}</Text>
                <Text style={[styles.detailMeta, { color: theme.muted }]}>Exam day · {e.weight} credits</Text>
              </View>
            </View>
          ))}

          {selectedBlocks.map((b, i) => (
            <View key={i} style={[styles.detailCard, { backgroundColor: b.exam.color + '28', borderColor: b.exam.color }]}>
              <View style={[styles.detailDot, { backgroundColor: b.exam.color }]} />
              <View>
                <Text style={[styles.detailExamName, { color: theme.text }]}>{b.exam.name}</Text>
                <Text style={[styles.detailMeta, { color: theme.muted }]}>
                  {b.hoursToday}h revision · {b.daysLeft} days to exam
                </Text>
              </View>
            </View>
          ))}

          {selectedBlocks.length === 0 && selectedExams.length === 0 && (
            <Text style={[styles.detailEmpty, { color: theme.muted }]}>No revision or exams scheduled.</Text>
          )}
        </View>
      )}

      <Text style={[styles.sectionLabel, { color: theme.muted }]}>Upcoming exams</Text>
      {exams
        .filter((e) => daysBetween(today, e.examDate) > 0)
        .sort((a, b) => a.examDate.localeCompare(b.examDate))
        .map((e) => (
          <View key={e.id} style={[styles.upcomingCard, { backgroundColor: e.color + '28', borderColor: e.color }]}>
            <View style={[styles.dot2, { backgroundColor: e.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.upcomingName, { color: theme.text }]}>{e.name}</Text>
              <Text style={[styles.upcomingDate, { color: theme.muted }]}>{e.examDate} · {daysBetween(today, e.examDate)} days away</Text>
            </View>
            <Text style={[styles.upcomingWeight, { color: e.color }]}>{e.weight} credits</Text>
          </View>
        ))}
      {exams.filter((e) => daysBetween(today, e.examDate) > 0).length === 0 && (
        <Text style={[styles.detailEmpty, { color: theme.muted, paddingHorizontal: 12 }]}>No upcoming exams.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, marginBottom: 16, paddingHorizontal: 12 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingHorizontal: 12 },
  navBtn: { padding: 8 },
  navArrow: { fontSize: 28, fontWeight: '300' },
  monthLabel: { fontSize: 18, fontWeight: '700' },
  dayHeaders: { flexDirection: 'row', marginBottom: 4, paddingHorizontal: 12 },
  dayHeader: { width: CELL_SIZE, textAlign: 'center', fontSize: 11, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12 },
  cell: {
    width: CELL_SIZE, height: CELL_SIZE + 8,
    alignItems: 'center', paddingTop: 6,
    borderRadius: 6,
  },
  dayNumWrap: { width: 28, height: 24, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontSize: 14, fontWeight: '500' },
  dots: { flexDirection: 'row', gap: 2, marginTop: 2 },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 8, marginBottom: 20, paddingHorizontal: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendBox: { width: 16, height: 14, borderRadius: 4, borderWidth: 1.5 },
  legendText: { fontSize: 12 },
  detail: { borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1, marginHorizontal: 12 },
  detailDate: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  detailCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 8,
  },
  detailDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  detailExamName: { fontSize: 15, fontWeight: '600' },
  detailMeta: { fontSize: 13, marginTop: 2 },
  detailEmpty: { fontSize: 14 },
  sectionLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingHorizontal: 12 },
  upcomingCard: {
    borderRadius: 16, padding: 14, marginHorizontal: 12,
    flexDirection: 'row', alignItems: 'center', marginBottom: 8, borderWidth: 1.5,
  },
  dot2: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  upcomingName: { fontSize: 15, fontWeight: '600' },
  upcomingDate: { fontSize: 12, marginTop: 2 },
  upcomingWeight: { fontSize: 16, fontWeight: '700' },
});
