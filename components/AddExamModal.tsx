import React, { useContext, useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView, Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { ThemeContext } from '../store/ThemeContext';

interface Props {
  visible: boolean;
  onAdd: (exam: { name: string; examDate: string; totalHours: number; weight: number }) => void;
  onClose: () => void;
}

function padTwo(n: number) { return String(n).padStart(2, '0'); }

export default function AddExamModal({ visible, onAdd, onClose }: Props) {
  const { theme } = useContext(ThemeContext);
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [hours, setHours] = useState('');
  const [weight, setWeight] = useState('');
  const [error, setError] = useState('');

  function handleAdd() {
    setError('');
    if (!name.trim()) { setError('Please enter an exam name.'); return; }

    const d = parseInt(day), m = parseInt(month), y = parseInt(year);
    if (!d || !m || !y || d < 1 || d > 31 || m < 1 || m > 12 || y < 2024) {
      setError('Please enter a valid date (DD / MM / YYYY).'); return;
    }
    const examDate = `${y}-${padTwo(m)}-${padTwo(d)}`;
    if (new Date(examDate) <= new Date()) {
      setError('Exam date must be in the future.'); return;
    }

    const h = parseFloat(hours);
    if (isNaN(h) || h <= 0) { setError('Please enter valid revision hours.'); return; }

    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0 || w > 100) { setError('Weight must be between 1 and 100.'); return; }

    onAdd({ name: name.trim(), examDate, totalHours: h, weight: w });
    handleClose();
  }

  function handleClose() {
    setName(''); setDay(''); setMonth(''); setYear('');
    setHours(''); setWeight(''); setError('');
    onClose();
  }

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
              <TouchableOpacity onPress={handleClose}>
                <Text style={[styles.cancelText, { color: theme.subtext }]}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.title, { color: theme.text }]}>Add Exam</Text>
              <TouchableOpacity onPress={handleAdd}>
                <Text style={[styles.saveText, { color: '#6366F1' }]}>Save</Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <Text style={[styles.error, { backgroundColor: theme.surface, color: '#FF6B6B' }]}>{error}</Text>
            ) : null}

            <Text style={[styles.label, { color: theme.muted }]}>Exam name</Text>
            <TextInput
              style={inputStyle}
              placeholder="e.g. Mathematics, Biology..."
              placeholderTextColor={theme.muted}
              value={name}
              onChangeText={setName}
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
              placeholder="e.g. 40"
              placeholderTextColor={theme.muted}
              value={hours}
              onChangeText={setHours}
              keyboardType="decimal-pad"
            />

            <Text style={[styles.label, { color: theme.muted }]}>Credits</Text>
            <TextInput
              style={inputStyle}
              placeholder="e.g. 70"
              placeholderTextColor={theme.muted}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
            />
            <Text style={[styles.hint, { color: theme.subtext }]}>
              How much this exam contributes to your final grade (1–100).
            </Text>

            <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#6366F1' }]} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Add Exam</Text>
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 28,
  },
  cancelText: { fontSize: 16 },
  title: { fontSize: 17, fontWeight: '700' },
  saveText: { fontSize: 16, fontWeight: '600' },
  error: { fontSize: 14, marginBottom: 16, padding: 12, borderRadius: 10 },
  label: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginTop: 20 },
  input: {
    borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 16, flex: 1,
    borderWidth: 1,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateInput: { flex: 1 },
  dateSep: { fontSize: 20, fontWeight: '300' },
  hint: { fontSize: 12, marginTop: 6 },
  addBtn: {
    borderRadius: 14, padding: 16,
    alignItems: 'center', marginTop: 32,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
