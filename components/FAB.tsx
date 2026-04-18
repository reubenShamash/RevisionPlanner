import React, { useContext } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { ThemeContext } from '../store/ThemeContext';

interface Props {
  onPress: () => void;
}

export default function FAB({ onPress }: Props) {
  const { theme } = useContext(ThemeContext);

  return (
    <TouchableOpacity
      style={[styles.fab, { backgroundColor: theme.fab, bottom: 20 }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={[styles.icon, { color: theme.fabText }]}>+</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  icon: {
    fontSize: 24,
    fontWeight: '300',
    lineHeight: 28,
  },
});
