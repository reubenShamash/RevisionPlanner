import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Line, Polyline, Circle, Defs, LinearGradient, Stop, Polygon } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExamContext } from '../store/ExamContext';
import { ThemeContext } from '../store/ThemeContext';
import { getScheduleForDay, getLoggedHours, getTotalLogged, daysBetween } from '../utils/scheduler';
import { Exam, todayISO } from '../store/examStore';
import LogHoursModal from '../components/LogHoursModal';

const SCREEN_WIDTH = Dimensions.get('window').width;
const COL_WIDTH = (SCREEN_WIDTH - 16 - 8) / 2;
const GRAPH_W = COL_WIDTH - 20;
const GRAPH_H = 72;

function ProgressSparkline({ exam, color }: { exam: Exam; color: string }) {
  const pX = 2, pY = 4;
  const gW = GRAPH_W - pX * 2;
  const gH = GRAPH_H - pY * 2;

  const sessions = [...exam.sessions]
    .filter(s => s.hoursLogged > 0 && s.date <= TODAY)
    .sort((a, b) => a.date.localeCompare(b.date));

  const startDate = sessions.length > 0 ? sessions[0].date : TODAY;
  const totalDays = Math.max(1, daysBetween(startDate, exam.examDate));
  const maxH = exam.totalHours;

  // Build cumulative actual-progress points
  let cum = 0;
  const actPoints: { x: number; y: number }[] = [{ x: pX, y: pY + gH }];
  for (const s of sessions) {
    cum += s.hoursLogged;
    const day = daysBetween(startDate, s.date);
    const x = pX + (day / totalDays) * gW;
    const y = pY + gH - (Math.min(cum, maxH) / maxH) * gH;
    actPoints.push({ x, y });
  }

  const lastPt = actPoints[actPoints.length - 1];
  const polyStr = actPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  // Filled area: close path back along bottom
  const areaStr = [
    ...actPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    `${lastPt.x.toFixed(1)},${(pY + gH).toFixed(1)}`,
    `${pX},${(pY + gH).toFixed(1)}`,
  ].join(' ');

  // Target pace line: bottom-left to top-right
  const tx1 = pX, ty1 = pY + gH;
  const tx2 = pX + gW, ty2 = pY;

  return (
    <Svg width={GRAPH_W} height={GRAPH_H}>
      <Defs>
        <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.35" />
          <Stop offset="1" stopColor={color} stopOpacity="0.03" />
        </LinearGradient>
      </Defs>
      {/* Target pace — dashed diagonal */}
      <Line x1={tx1} y1={ty1} x2={tx2} y2={ty2}
        stroke={color} strokeWidth={1.5} strokeDasharray="4,3" opacity={0.4} />
      {/* Filled area under actual line */}
      {actPoints.length > 1 && (
        <Polygon points={areaStr} fill="url(#fill)" />
      )}
      {/* Actual progress line */}
      {actPoints.length > 1 && (
        <Polyline points={polyStr} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      )}
      {/* Current position dot */}
      {actPoints.length > 1 && (
        <Circle cx={lastPt.x} cy={lastPt.y} r={3} fill={color} />
      )}
    </Svg>
  );
}

const TODAY = todayISO();
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function addDays(iso: string, n: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function formatDayLabel(iso: string, offset: number): string {
  if (offset === 1) return 'Tomorrow';
  const d = new Date(iso);
  return DAYS[d.getDay()];
}

function formatExamDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

function formatHours(h: number): string {
  if (h <= 0) return '0m';
  const hours = Math.floor(h);
  const mins = Math.round((h - hours) * 60);
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function getPaceLabel(exam: { sessions: { date: string; hoursLogged: number }[]; examDate: string; totalHours: number }, donePct: number): string {
  const startDate = exam.sessions.length > 0
    ? exam.sessions.reduce((a, b) => (a.date < b.date ? a : b)).date
    : TODAY;
  const totalDays = Math.max(1, daysBetween(startDate, exam.examDate));
  const elapsed = Math.max(0, daysBetween(startDate, TODAY));
  const expectedPct = Math.round(Math.min(100, (elapsed / totalDays) * 100));
  const diff = donePct - expectedPct;
  if (Math.abs(diff) <= 1) return 'On track';
  if (diff < 0) return `${Math.abs(diff)}% behind`;
  return `${diff}% ahead`;
}

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { exams, logHours } = useContext(ExamContext);
  const { theme } = useContext(ThemeContext);
  const blocks = getScheduleForDay(exams, TODAY);
  const [logExamId, setLogExamId] = useState<string | null>(null);

  const totalHoursToday = blocks.reduce((s, b) => s + b.hoursToday, 0);

  // Next 3 days
  const upcomingDays = [1, 2, 3].map((offset) => {
    const date = addDays(TODAY, offset);
    const dayBlocks = getScheduleForDay(exams, date);
    return { date, offset, blocks: dayBlocks };
  }).filter((d) => d.blocks.length > 0);

  // Next 3 upcoming exams sorted by date
  const upcomingExams = exams
    .filter((e) => daysBetween(TODAY, e.examDate) > 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate))
    .slice(0, 3);

  // Closest exam for the progress graph
  const closestExam = upcomingExams[0] ?? null;
  const closestLogged = closestExam ? getTotalLogged(closestExam) : 0;
  const closestPct = closestExam ? Math.min(100, Math.round((closestLogged / closestExam.totalHours) * 100)) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8, paddingBottom: 16 }}
      >
        <View style={{ flex: 1 }}>
        <Text style={[styles.heading, { color: theme.text }]}>{formatDate(TODAY)}</Text>
        {blocks.length > 0 && (
          <Text style={[styles.subheading, { color: theme.muted }]}>
            {formatHours(totalHoursToday)} suggested today
          </Text>
        )}

        {blocks.length === 0 ? (
          <View style={styles.emptyWrapper}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing to revise today</Text>
            <Text style={[styles.emptySub, { color: theme.muted }]}>Add exams in the Exams tab to get started.</Text>
          </View>
        ) : (
          <View style={[styles.cardList, { flex: 1 }]}>
            {blocks.map((block) => {
              const logged = getLoggedHours(block.exam, TODAY);
              const donePct = Math.min(100, Math.round(
                ((block.exam.totalHours - block.hoursLeft) / block.exam.totalHours) * 100
              ));
              const paceLabel = getPaceLabel(block.exam, donePct);
              const color = block.exam.color;

              return (
                <View
                  key={block.exam.id}
                  style={[styles.card, { flex: 1, backgroundColor: color + '28', borderColor: color }]}
                >
                  <View style={styles.nameRow}>
                    <Text style={[styles.examName, { color: theme.text }]} numberOfLines={1}>
                      {block.exam.name}
                    </Text>
                    <View style={[styles.badge, { borderColor: color }]}>
                      <Text style={[styles.badgeText, { color }]}>{paceLabel}</Text>
                    </View>
                  </View>

                  <Text style={[styles.examMeta, { color: theme.muted }]}>
                    {block.exam.weight} credits · <Text style={styles.examDate}>Exam {formatExamDate(block.exam.examDate)}</Text>
                  </Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statCol}>
                      <Text style={[styles.statNumber, { color }]}>
                        {formatHours(block.hoursToday)}
                      </Text>
                      <Text style={[styles.statLabel, { color: theme.muted }]}>SUGGESTED TODAY</Text>
                    </View>
                    <View style={styles.statCol}>
                      <Text style={[styles.statNumber, { color: theme.text }]}>
                        {formatHours(block.hoursLeft)}
                      </Text>
                      <Text style={[styles.statLabel, { color: theme.muted }]}>REMAINING</Text>
                    </View>
                  </View>

                  <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
                    <View style={[styles.progressFill, { backgroundColor: color, width: `${donePct}%` }]} />
                  </View>

                  {logged > 0 && (
                    <Text style={[styles.loggedConfirm, { color }]}>✓ {formatHours(logged)} logged today</Text>
                  )}

                  <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: color }]}
                    onPress={() => setLogExamId(block.exam.id)}
                  >
                    <Text style={styles.addBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Bottom two-column section */}
        {(upcomingDays.length > 0 || upcomingExams.length > 0) && (
          <View style={styles.bottomRow}>
            {/* Left: Coming up (next days) */}
            <View style={styles.bottomCol}>
              <Text style={[styles.sectionLabel, { color: theme.muted }]}>Coming up</Text>
              {upcomingDays.map(({ date, offset, blocks: dayBlocks }) => (
                <View
                  key={date}
                  style={[styles.upcomingCard, { backgroundColor: '#060F1E', borderColor: '#112240' }]}
                >
                  <Text style={[styles.upcomingDay, { color: theme.text }]}>
                    {formatDayLabel(date, offset)}
                  </Text>
                  <View style={styles.upcomingRows}>
                    {dayBlocks.map((b) => (
                      <View key={b.exam.id} style={styles.upcomingRow}>
                        <View style={[styles.upcomingDot, { backgroundColor: b.exam.color }]} />
                        <Text style={[styles.upcomingExam, { color: theme.subtext }]} numberOfLines={1}>
                          {b.exam.name}
                        </Text>
                        <Text style={[styles.upcomingHours, { color: b.exam.color }]}>
                          {formatHours(b.hoursToday)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>

            {/* Right: Upcoming exams */}
            <View style={styles.bottomCol}>
              <Text style={[styles.sectionLabel, { color: theme.muted }]}>Exams</Text>
              {upcomingExams.map((e) => {
                const daysLeft = daysBetween(TODAY, e.examDate);
                return (
                  <View
                    key={e.id}
                    style={[styles.upcomingCard, { backgroundColor: '#060F1E', borderColor: '#112240' }]}
                  >
                    <View style={styles.upcomingRow}>
                      <View style={[styles.upcomingDot, { backgroundColor: e.color }]} />
                      <Text style={[styles.upcomingExam, { color: theme.subtext }]} numberOfLines={1}>
                        {e.name}
                      </Text>
                      <Text style={[styles.examDaysLeft, { color: e.color }]}>
                        {daysLeft === 1 ? 'Tmrw' : `${daysLeft}d`}
                      </Text>
                    </View>
                  </View>
                );
              })}

              {/* Progress sparkline for the closest exam */}
              {closestExam && (
                <View style={[styles.upcomingCard, { backgroundColor: '#060F1E', borderColor: '#112240', marginTop: 2, paddingBottom: 6 }]}>
                  <Text style={[styles.progressGraphLabel, { color: theme.muted }]} numberOfLines={1}>
                    {closestExam.name}
                  </Text>
                  <ProgressSparkline exam={closestExam} color={closestExam.color} />
                  <Text style={[styles.progressGraphPct, { color: closestExam.color }]}>{closestPct}%</Text>
                </View>
              )}
            </View>
          </View>
        )}
        </View>
      </ScrollView>

      <LogHoursModal
        visible={logExamId !== null}
        blocks={blocks}
        today={TODAY}
        initialExamId={logExamId}
        onLog={logHours}
        onClose={() => setLogExamId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 40, fontWeight: '800', letterSpacing: -0.5, paddingHorizontal: 8 },
  subheading: { fontSize: 15, paddingHorizontal: 8, marginTop: 2, marginBottom: 12 },
  cardList: { paddingHorizontal: 8, gap: 8 },
  card: { borderRadius: 16, padding: 14, borderWidth: 1.5 },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  examName: { fontSize: 28, fontWeight: '700', flex: 1, marginRight: 8 },
  badge: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  examMeta: { fontSize: 13, marginBottom: 10 },
  examDate: { fontSize: 15 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, marginRight: 56 },
  statCol: {},
  statNumber: { fontSize: 28, fontWeight: '800', lineHeight: 32 },
  statLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2 },
  progressTrack: { height: 7, borderRadius: 4, marginBottom: 10, marginTop: 2, marginRight: 56 },
  progressFill: { height: 7, borderRadius: 4 },
  loggedConfirm: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  addBtn: {
    position: 'absolute', bottom: 12, right: 12,
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 22, fontWeight: '300', lineHeight: 26 },
  sectionLabel: {
    fontSize: 12, fontWeight: '600', textTransform: 'uppercase',
    letterSpacing: 1, marginTop: 14, marginBottom: 8,
  },
  bottomRow: { flexDirection: 'row', paddingHorizontal: 8, gap: 8, marginTop: 4 },
  bottomCol: { width: (SCREEN_WIDTH - 16 - 8) / 2, gap: 6 },
  upcomingCard: { borderRadius: 12, padding: 10, borderWidth: 1 },
  upcomingDay: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  upcomingRows: { gap: 5 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center' },
  upcomingDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  upcomingExam: { fontSize: 14, flex: 1 },
  upcomingHours: { fontSize: 14, fontWeight: '700' },
  examDaysLeft: { fontSize: 13, fontWeight: '700', marginLeft: 4 },
  progressGraphLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4, color: '#888' },
  progressGraphPct: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  emptyWrapper: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySub: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 32 },
});
