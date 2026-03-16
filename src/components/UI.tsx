import React, { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ACCENT } from '../constants/strings';

export const Card = ({ children }: PropsWithChildren) => <View style={styles.card}>{children}</View>;

export const H1 = ({ children }: PropsWithChildren) => <Text style={styles.h1}>{children}</Text>;

export const Label = ({ children }: PropsWithChildren) => <Text style={styles.label}>{children}</Text>;

export const Body = ({ children }: PropsWithChildren) => <Text style={styles.body}>{children}</Text>;

export const Button = ({
  title,
  onPress,
  kind = 'primary',
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.button, kind === 'primary' && styles.primary, kind === 'secondary' && styles.secondary, kind === 'danger' && styles.danger]}
  >
    <Text style={[styles.buttonText, kind === 'secondary' && styles.secondaryText]}>{title}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#E8EAF5' },
  h1: { fontSize: 24, fontWeight: '700', marginBottom: 8, color: '#1D2433' },
  label: { fontSize: 13, color: '#5F6B85', marginBottom: 6, fontWeight: '600' },
  body: { fontSize: 16, color: '#1D2433', lineHeight: 22 },
  button: { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10, alignItems: 'center' },
  primary: { backgroundColor: ACCENT },
  secondary: { backgroundColor: '#EEF1FF' },
  danger: { backgroundColor: '#D94545' },
  buttonText: { color: '#fff', fontWeight: '600' },
  secondaryText: { color: ACCENT },
});
