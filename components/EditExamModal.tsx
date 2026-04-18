import React, { useContext, useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView, Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Exam } from '../store/examStore';
import { ThemeContext } from '../store/ThemeContext';

interface Props {
  visible: boolean;
  exam: Exam | null;
  onSave: (id: string, updates: Partial<Pick<Exam, 'name' | 'examDate' | 'totalHours' | 'weight'>>) => void;
  onClose: () => void;
}

function padTwo(n: number) { return String(n).padStart(2, '0'); }

export default function EditExamModal({ visible, exam, onSave, onClose }: Props) {
  const { theme } = useContext(ThemeContext);
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [hours, setHours] = useState('');
  const [weight, setWeight] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!exam) return;
    setName(exam.name);
    const d = new Date(exam.examDate);
    setDay(String(d.getDate()));
    setMonth(String(d.getMonth() + 1));
    setYear(String(d.getFullYear()));
    setHours(String(exam.totalHours));
    setWeight(String(exam.weight));
    setError('');
  }, [exam]);

  function handleSave() {
    if (!exam) return;
    setError('');

    if (!name.trim()) { setError('Please enter an exam name.'); return; }

    const d = parseInt(day), m = parseInt(month), y = parseInt(year);
    if (!d || !m || !y || d < 1 || d > 31 || m < 1 || m > 12 || y < 2024) {
      setError('Please enter a valid date (DD / MM / YYYY).'); return;
    }
    const examDate = `${y}-${padTwo(m)}-${padTwo(d)}`;

    const h = parseFloat(hours);
    if (isNaN(h) || h <= 0) { setError('Please enter valid revision hours.'); return; }

    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0 || w > 100) { setError('Weight must be between 1 and 100.'); return; }

    onSave(exam.id, { name: name.trim(), examDate, totalHours: h, weight: w });
    onClose();
  }

  if (!exam) return null;

  const inputStyle = [styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <TouchableOpacity onPress={onClose}>
                <Text style={[styles.cancelText, { color: theme.subtext }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: theme.text }]}>Edit Exam</Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={[styles.saveText, { color: theme.text }]}>Save</Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <Text style={[styles.error, { backgroundColor: theme.surface, color: '#FF6B6B' }]}>{error}</Text>
            ) : null}

            <Text style={[styles.label, { color: theme.muted }]}>Exam name</Text>
            <TextInput
              style={inputStyle}
              value={name}
              onChangeText={setName}
              placeholderTextColor={theme.muted}
              autoFocus
            />

            <Text style={[styles.label, { color: theme.muted }]}>Exam date</Text>
            <View style={styles.dateRow}>
              <TextInput
                style={[inputStyle, styles.dateInput]}
                placeholder="DD"
                placeholderTextColor={theme.muted}
                value={day}
                onChangeText={setDay}
                keyboardType="number-pad"
                maxLength={2}
              />
              <Text style={[styles.dateSep, { color: theme.muted }]}>/</Text>
              <TextInput
                style={[inputStyle, styles.dateInput]}
                placeholder="MM"
                placeholderTextColor={theme.muted}
                value={month}
                onChangeText={setMonth}
                keyboardType="number-pad"
                maxLength={2}
              />
              <Text style={[styles.dateSep, { color: theme.muted }]}>/</Text>
              <TextInput
                style={[inputStyle, { flex: 2 }]}
                placeholder="YYYY"
                placeholderTextColor={theme.muted}
                value={year}
                onChangeText={setYear}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>

            <Text style={[styles.label, { color: theme.muted }]}>Total revision hours needed</Text>
            <TextInput
              style={inputStyle}
              value={hours}
              onChangeText={setHours}
              keyboardType="decimal-pad"
              placeholderTextColor={theme.muted}
            />

            <Text style={[styles.label, { color: theme.muted }]}>Credits</Text>
            <TextInput
              style={inputStyle}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholderTextColor={theme.muted}
            />
            <Text style={[styles.hint, { color: theme.subtext }]}>How much this exam contributes to your final grade (1–100).</Text>

            <View style={[styles.colorSwatch, { backgroundColor: exam.color }]}>
              <Text style={styles.colorLabel}>Exam colour is kept from when it was created</Text>
            </View>

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.fab }]} onPress={handleSave}>
              <Text style={[styles.saveBtnText, { color: theme.fabText }]}>Save Changes</Text>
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
  cancelText: { fontSize: 16 },
  title: { fontSize: 17, fontWeight: '700' },
  saveText: { fontSize: 16, fontWeight: '600' },
  error: { fontSize: 14, marginBottom: 16, padding: 12, borderRadius: 10 },
  label: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginTop: 20 },
  input: {
    borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 16, flex: 1,
    borderWidth: 1,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateInput: { flex: 1 },
  dateSep: { fontSize: 20, fontWeight: '300' },
  hint: { fontSize: 12, marginTop: 6 },
  colorSwatch: {
    borderRadius: 10, padding: 12, marginTop: 24,
    alignItems: 'center',
  },
  colorLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  saveBtn: {
    borderRadius: 14, padding: 16,
    alignItems: 'center', marginTop: 24,
  },
  saveBtnText: { fontSize: 16, fontWeight: '700' },
});
