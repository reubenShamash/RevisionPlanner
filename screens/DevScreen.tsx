import React, { useContext, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExamContext } from '../store/ExamContext';
import { ThemeContext } from '../store/ThemeContext';
import { SCENARIOS } from '../utils/scenarios';
import { getTotalLogged, getHoursLeft } from '../utils/scheduler';

interface Props {
  onClose?: () => void;
}

export default function DevScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { exams, loadScenario } = useContext(ExamContext);
  const { theme } = useContext(ThemeContext);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  function handleLoad(scenarioId: string) {
    const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
    Alert.alert(
      `Load "${scenario.title}"?`,
      'This will replace your current exam data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          onPress: () => {
            loadScenario(scenario.exams);
            setLoadedId(scenarioId);
          },
        },
      ]
    );
  }

  function handleClear() {
    Alert.alert('Clear all exams?', 'This will remove all exam data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          loadScenario([]);
          setLoadedId(null);
        },
      },
    ]);
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.heading, { color: theme.text }]}>Dev Scenarios</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>Load test data to preview app states</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.clearBtn, { backgroundColor: theme.surface }]} onPress={handleClear}>
            <Text style={[styles.clearText, { color: theme.subtext }]}>Clear all</Text>
          </TouchableOpacity>
          {onClose && (
            <TouchableOpacity style={[styles.clearBtn, { backgroundColor: theme.surface }]} onPress={onClose}>
              <Text style={[styles.clearText, { color: theme.text, fontWeight: '700' }]}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={[styles.statBar, { backgroundColor: theme.card }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: theme.text }]}>{exams.length}</Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Exams</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: theme.text }]}>
            {exams.reduce((s, e) => s + getTotalLogged(e), 0).toFixed(1)}h
          </Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Logged</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: theme.text }]}>
            {exams.reduce((s, e) => s + getHoursLeft(e), 0).toFixed(1)}h
          </Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Remaining</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: theme.text }]}>
            {loadedId ? SCENARIOS.find(s => s.id === loadedId)?.emoji ?? '—' : '—'}
          </Text>
          <Text style={[styles.statLabel, { color: theme.muted }]}>Loaded</Text>
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: theme.muted }]}>10 test scenarios</Text>

      {SCENARIOS.map((scenario, idx) => {
        const isLoaded = loadedId === scenario.id;
        const totalHours = scenario.exams.reduce((s, e) => s + e.totalHours, 0);
        const loggedHours = scenario.exams.reduce((s, e) => s + getTotalLogged(e), 0);
        const overallPct = totalHours > 0 ? Math.round((loggedHours / totalHours) * 100) : 0;

        return (
          <View key={scenario.id} style={[styles.card, { backgroundColor: theme.card }, isLoaded && { borderColor: theme.text }]}>
            <View style={[styles.numBadge, { backgroundColor: theme.surface }]}>
              <Text style={[styles.numText, { color: theme.subtext }]}>{idx + 1}</Text>
            </View>

            <View style={styles.cardTop}>
              <Text style={styles.cardEmoji}>{scenario.emoji}</Text>
              <View style={styles.cardTitles}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{scenario.title}</Text>
                <View style={[styles.tag, { backgroundColor: scenario.tagColor + '22' }]}>
                  <Text style={[styles.tagText, { color: scenario.tagColor }]}>{scenario.tag}</Text>
                </View>
              </View>
              {isLoaded && (
                <View style={[styles.loadedBadge, { backgroundColor: theme.surface }]}>
                  <Text style={[styles.loadedText, { color: theme.text }]}>Loaded</Text>
                </View>
              )}
            </View>

            <Text style={[styles.cardDesc, { color: theme.subtext }]}>{scenario.description}</Text>

            <View style={styles.chips}>
              {scenario.exams.map((e) => (
                <View key={e.id} style={[styles.chip, { borderColor: e.color }]}>
                  <View style={[styles.chipDot, { backgroundColor: e.color }]} />
                  <Text style={[styles.chipText, { color: theme.subtext }]}>{e.name}</Text>
                </View>
              ))}
            </View>

            <View style={styles.cardStats}>
              <Text style={[styles.cardStatText, { color: theme.muted }]}>
                {scenario.exams.length} exams · {totalHours}h total · {overallPct}% done
              </Text>
            </View>

            <View style={[styles.progressBar, { backgroundColor: theme.surface }]}>
              <View style={[styles.progressFill, { width: `${overallPct}%`, backgroundColor: scenario.tagColor }]} />
            </View>

            <TouchableOpacity
              style={[styles.loadBtn, { backgroundColor: theme.fab }, isLoaded && { backgroundColor: theme.surface }]}
              onPress={() => handleLoad(scenario.id)}
            >
              <Text style={[styles.loadBtnText, { color: theme.fabText }, isLoaded && { color: theme.subtext }]}>
                {isLoaded ? '✓ Currently loaded' : 'Load this scenario'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}

      <Text style={[styles.footer, { color: theme.border }]}>
        These scenarios generate realistic session data relative to today's date. Loading one replaces your current exams.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 48 },
  header: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 16,
  },
  heading: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 3 },
  clearBtn: {
    borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 7, marginTop: 4,
  },
  clearText: { fontSize: 13, fontWeight: '600' },
  statBar: {
    borderRadius: 16,
    flexDirection: 'row', padding: 14, marginBottom: 20,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2 },
  sectionLabel: {
    fontSize: 12, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, paddingHorizontal: 16,
  },
  card: {
    borderRadius: 16,
    padding: 16, marginBottom: 2,
    borderWidth: 1, borderColor: 'transparent',
  },
  numBadge: {
    position: 'absolute', top: 12, right: 12,
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  numText: { fontSize: 11, fontWeight: '700' },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  cardEmoji: { fontSize: 28, marginRight: 12 },
  cardTitles: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  tag: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 4 },
  tagText: { fontSize: 11, fontWeight: '700' },
  loadedBadge: {
    borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  loadedText: { fontSize: 11, fontWeight: '700' },
  cardDesc: { fontSize: 13, lineHeight: 18, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  chipText: { fontSize: 11 },
  cardStats: { marginBottom: 8 },
  cardStatText: { fontSize: 12 },
  progressBar: { height: 4, borderRadius: 2, marginBottom: 12 },
  progressFill: { height: 4, borderRadius: 2 },
  loadBtn: {
    borderRadius: 10,
    paddingVertical: 11, alignItems: 'center',
  },
  loadBtnText: { fontSize: 14, fontWeight: '700' },
  footer: { fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18 },
});
