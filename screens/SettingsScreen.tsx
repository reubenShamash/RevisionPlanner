import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeContext } from '../store/ThemeContext';
import DevScreen from './DevScreen';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, isDark, toggle } = useContext(ThemeContext);
  const [showDev, setShowDev] = useState(false);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: 40 }}
    >
      <Text style={[styles.heading, { color: theme.text }]}>Settings</Text>

      <Text style={[styles.sectionLabel, { color: theme.muted }]}>Appearance</Text>

      <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowLeft}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>Dark Mode</Text>
          <Text style={[styles.rowSub, { color: theme.subtext }]}>
            {isDark ? 'Currently using dark theme' : 'Currently using light theme'}
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggle}
          trackColor={{ false: '#D1D1D6', true: '#444444' }}
          thumbColor={isDark ? '#FFFFFF' : '#FFFFFF'}
        />
      </View>

      <Text style={[styles.sectionLabel, { color: theme.muted, marginTop: 32 }]}>About</Text>

      <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.rowLeft}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>Revision Planner</Text>
          <Text style={[styles.rowSub, { color: theme.subtext }]}>Version 1.0</Text>
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: theme.muted, marginTop: 32 }]}>Developer</Text>

      <TouchableOpacity
        style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={() => setShowDev(true)}
      >
        <View style={styles.rowLeft}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>Test Scenarios</Text>
          <Text style={[styles.rowSub, { color: theme.subtext }]}>Load sample exam data for testing</Text>
        </View>
        <Text style={[styles.chevron, { color: theme.muted }]}>›</Text>
      </TouchableOpacity>

      <Modal visible={showDev} animationType="slide" presentationStyle="pageSheet">
        <DevScreen onClose={() => setShowDev(false)} />
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heading: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, paddingHorizontal: 12, marginBottom: 24 },
  sectionLabel: {
    fontSize: 12, fontWeight: '600', textTransform: 'uppercase',
    letterSpacing: 1, paddingHorizontal: 12, marginBottom: 8,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, marginBottom: 2,
    borderLeftWidth: 0,
  },
  rowLeft: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSub: { fontSize: 13, marginTop: 2 },
  chevron: { fontSize: 22, fontWeight: '300' },
});
