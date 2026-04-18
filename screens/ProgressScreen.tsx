import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExamContext } from '../store/ExamContext';
import { ThemeContext } from '../store/ThemeContext';
import { getTotalLogged, daysBetween } from '../utils/scheduler';
import { todayISO } from '../store/examStore';
import ProgressGraph from '../components/ProgressGraph';

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { exams } = useContext(ExamContext);
  const { theme } = useContext(ThemeContext);
  const today = todayISO();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}>
      <Text style={[styles.heading, { color: theme.text }]}>Progress</Text>
      <Text style={[styles.subtitle, { color: theme.muted }]}>Track your revision against the ideal pace</Text>

      {exams.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📈</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No exams yet</Text>
          <Text style={[styles.emptySub, { color: theme.muted }]}>Add exams to see your progress graphs.</Text>
        </View>
      ) : (
        exams.map((exam) => {
          const logged = getTotalLogged(exam);
          const pct = Math.min(100, Math.round((logged / exam.totalHours) * 100));
          const daysLeft = daysBetween(today, exam.examDate);

          return (
            <View key={exam.id} style={[styles.card, { backgroundColor: exam.color + '28', borderColor: exam.color }]}>
              <View style={styles.cardHeader}>
                <View style={[styles.dot, { backgroundColor: exam.color }]} />
                <Text style={[styles.examName, { color: theme.text }]}>{exam.name}</Text>
                <Text style={[styles.pctBadge, { backgroundColor: exam.color + '33', color: exam.color }]}>
                  {pct}%
                </Text>
              </View>

              <Text style={[styles.graphLabel, { color: theme.muted }]}>
                {logged}h done · {Math.max(0, exam.totalHours - logged)}h left · {daysLeft > 0 ? `${daysLeft} days to go` : 'Exam passed'}
              </Text>

              <ProgressGraph exam={exam} today={today} />

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendLine, { backgroundColor: exam.color }]} />
                  <Text style={[styles.legendText, { color: theme.muted }]}>Your progress</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDashed, { borderColor: exam.color }]} />
                  <Text style={[styles.legendText, { color: theme.muted }]}>Ideal pace</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendLine, { backgroundColor: '#6366F1' }]} />
                  <Text style={[styles.legendText, { color: theme.muted }]}>Today</Text>
                </View>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  content: { paddingBottom: 40 },
  heading: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', letterSpacing: -0.5, paddingHorizontal: 12 },
  subtitle: { color: '#444', fontSize: 14, marginTop: 4, marginBottom: 24, paddingHorizontal: 12 },
  card: {
    borderRadius: 16,
    padding: 18, marginBottom: 10, marginHorizontal: 12, borderWidth: 1.5,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  examName: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', flex: 1 },
  pctBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, fontSize: 13, fontWeight: '700' },
  graphLabel: { color: '#444', fontSize: 12, marginBottom: 12 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendLine: { width: 16, height: 2, borderRadius: 1 },
  legendDashed: { width: 16, height: 0, borderTopWidth: 2, borderStyle: 'dashed' },
  legendText: { color: '#444', fontSize: 11 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  emptySub: { color: '#444', fontSize: 14, marginTop: 8 },
});
