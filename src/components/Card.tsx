import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ViewProps } from 'react-native';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../contexts/SettingsContext';
import { fonts } from '../theme/fonts';

interface CardProps extends ViewProps {
  title?: string;
  rightText?: string;
  onPressRight?: () => void;
  children: React.ReactNode;
}

export function Card({ title, children, style, ...props }: CardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={[styles.card, style]} {...props}>
      {!!title && <Text style={styles.title}>{title}</Text>}
      {children}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14
  },
  title: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: colors.text,
    marginBottom: 10
  }
});
