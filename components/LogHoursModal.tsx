import React, { useContext, useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Exam } from '../store/examStore';
import { ThemeContext } from '../store/ThemeContext';
import { getLoggedHours, getHoursLeft, roundToQuarter } from '../utils/scheduler';

interface Props {
  visible: boolean;
  blocks: { exam: Exam; hoursToday: number }[];
  today: string;
  initialExamId?: string | null;
  onLog: (examId: string, date: string, hours: number) => void;
  onClose: () => void;
}

export default function LogHoursModal({ visible, blocks, today, initialExamId, onLog, onClose }: Props) {
  const { theme } = useContext(ThemeContext);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (visible) setSelectedId(initialExamId ?? null);
  }, [visible, initialExamId]);
  const [hours, setHours] = useState('');
  const [error, setError] = useState('');

  const selectedBlock = blocks.find(b => b.exam.id === selectedId) ?? blocks[0] ?? null;

  function handleLog() {
    setError('');
    const target = selectedBlock ?? blocks[0];
    if (!target) return;
    const val = roundToQuarter(parseFloat(hours));
    if (isNaN(val) || val < 0) { setError('Enter a valid number of hours.'); return; }
    onLog(target.exam.id, today, val);
    setHours('');
    setSelectedId(null);
    onClose();
  }

  function handleClose() {
    setHours('');
    setSelectedId(null);
    setError('');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <TouchableOpacity onPress={handleClose}>
                <Text style={[styles.cancel, { color: theme.subtext }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: theme.text }]}>Log Hours</Text>
              <View style={{ width: 60 }} />
            </View>

            <Text style={[styles.label, { color: theme.muted }]}>Which exam?</Text>
            {blocks.map((block) => {
              const logged = getLoggedHours(block.exam, today);
              const isSelected = (selectedId ?? blocks[0]?.exam.id) === block.exam.id;
              return (
                <TouchableOpacity
                  key={block.exam.id}
                  style={[
                    styles.examRow,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    isSelected && { borderColor: block.exam.color, borderWidth: 1.5 },
                  ]}
                  onPress={() => setSelectedId(block.exam.id)}
                >
                  <View style={[styles.dot, { backgroundColor: block.exam.color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.examName, { color: theme.text }]}>{block.exam.name}</Text>
                    <Text style={[styles.examMeta, { color: theme.subtext }]}>
                      Target: {block.hoursToday}h today
                      {logged > 0 ? `  ·  ${logged}h already logged` : ''}
                    </Text>
                  </View>
                  {isSelected && <Text style={[styles.checkmark, { color: block.exam.color }]}>✓</Text>}
                </TouchableOpacity>
              );
            })}

            <Text style={[styles.label, { color: theme.muted }]}>Hours done</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
              placeholder="e.g. 2"
              placeholderTextColor={theme.muted}
              keyboardType="decimal-pad"
              value={hours}
              onChangeText={setHours}
              autoFocus={blocks.length <= 1}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity style={[styles.logBtn, { backgroundColor: theme.fab }]} onPress={handleLog}>
              <Text style={[styles.logBtnText, { color: theme.fabText }]}>Log Hours</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 28,
  },
  cancel: { fontSize: 16 },
  title: { fontSize: 17, fontWeight: '700' },
  label: {
    fontSize: 12, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, marginTop: 20,
  },
  examRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 10,
    padding: 14, marginBottom: 8,
    borderWidth: 1,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  examName: { fontSize: 15, fontWeight: '600' },
  examMeta: { fontSize: 12, marginTop: 2 },
  checkmark: { fontSize: 16, fontWeight: '700' },
  input: {
    borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 18, borderWidth: 1,
  },
  error: { color: '#FF6B6B', fontSize: 13, marginTop: 8 },
  logBtn: {
    borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 28,
  },
  logBtnText: { fontSize: 16, fontWeight: '700' },
});
