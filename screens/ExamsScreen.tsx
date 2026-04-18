import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExamContext } from '../store/ExamContext';
import { ThemeContext } from '../store/ThemeContext';
import { getHoursLeft, getTotalLogged, daysBetween } from '../utils/scheduler';
import { Exam, todayISO } from '../store/examStore';
import AddExamModal from '../components/AddExamModal';
import EditExamModal from '../components/EditExamModal';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatExamDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default function ExamsScreen() {
  const insets = useSafeAreaInsets();
  const { exams, addExam, removeExam, updateExam } = useContext(ExamContext);
  const { theme } = useContext(ThemeContext);
  const [showAdd, setShowAdd] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const today = todayISO();

  function handleDelete(id: string, name: string) {
    Alert.alert('Remove Exam', `Remove "${name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeExam(id) },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: theme.border }]}>
        <Text style={[styles.heading, { color: theme.text }]}>Exams</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.fab }]} onPress={() => setShowAdd(true)}>
          <Text style={[styles.addBtnText, { color: theme.fabText }]}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={exams}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const hoursLeft = getHoursLeft(item);
          const logged = getTotalLogged(item);
          const daysLeft = daysBetween(today, item.examDate);
          const progressPct = Math.min(100, Math.round((logged / item.totalHours) * 100));
          const isComplete = hoursLeft === 0;
          const isPast = daysLeft <= 0;

          return (
            <View style={[styles.card, { backgroundColor: item.color + '28', borderColor: item.color }]}>
              <View style={styles.cardTop}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <View style={styles.cardInfo}>
                  <Text style={[styles.examName, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[styles.examMeta, { color: theme.muted }]}>
                    {formatExamDate(item.examDate)}
                    {isPast ? '  ·  Exam passed' : daysLeft === 1 ? '  ·  Tomorrow!' : `  ·  ${daysLeft} days`}
                  </Text>
                </View>
                <TouchableOpacity style={[styles.editBtn, { backgroundColor: theme.surface }]} onPress={() => setEditingExam(item)}>
                  <Text style={[styles.editText, { color: theme.subtext }]}>✎</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: theme.surface }]} onPress={() => handleDelete(item.id, item.name)}>
                  <Text style={[styles.deleteText, { color: theme.muted }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.statsRow}>
                {[
                  { label: 'Credits', value: `${item.weight}`, color: item.color },
                  { label: 'Total',  value: `${item.totalHours}h`, color: theme.text },
                  { label: 'Done',   value: `${logged}h`, color: theme.text },
                  { label: 'Left',   value: isComplete ? '✓' : `${hoursLeft}h`, color: isComplete ? '#34D399' : theme.text },
                ].map(({ label, value, color }) => (
                  <View key={label} style={styles.stat}>
                    <Text style={[styles.statValue, { color }]}>{value}</Text>
                    <Text style={[styles.statLabel, { color: theme.muted }]}>{label}</Text>
                  </View>
                ))}
              </View>

              <View style={[styles.progressBar, { backgroundColor: theme.surface }]}>
                <View style={[styles.progressFill, { backgroundColor: item.color, width: `${progressPct}%` }]} />
              </View>
              <Text style={[styles.progressText, { color: theme.muted }]}>{progressPct}% revised</Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No exams yet</Text>
            <Text style={[styles.emptySub, { color: theme.muted }]}>Tap + to add your first exam.</Text>
          </View>
        }
      />

      <AddExamModal visible={showAdd} onAdd={addExam} onClose={() => setShowAdd(false)} />
      <EditExamModal
        visible={editingExam !== null}
        exam={editingExam}
        onSave={updateExam}
        onClose={() => setEditingExam(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { fontSize: 22, fontWeight: '300', lineHeight: 26 },
  list: { paddingHorizontal: 12, paddingBottom: 120 },
  card: { borderRadius: 16, padding: 18, marginBottom: 10, borderWidth: 1.5 },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  cardInfo: { flex: 1 },
  examName: { fontSize: 17, fontWeight: '700' },
  examMeta: { fontSize: 13, marginTop: 3 },
  editBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  editText: { fontSize: 14 },
  deleteBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', marginBottom: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700' },
  statLabel: { fontSize: 11, marginTop: 2 },
  progressBar: { height: 4, borderRadius: 2, marginBottom: 6 },
  progressFill: { height: 4, borderRadius: 2 },
  progressText: { fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySub: { fontSize: 14, marginTop: 8 },
});
