import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../contexts/SettingsContext';
import { fonts } from '../theme/fonts';

interface FilterResultCardProps {
  count: number;
  summary: string;
  description: string;
}

export function FilterResultCard({ count, summary, description }: FilterResultCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      <Feather name="sliders" size={20} color={colors.primary} style={styles.icon} />
      <View style={styles.body}>
        <Text style={styles.title}>
          {count} {count === 1 ? 'lançamento encontrado' : 'lançamentos encontrados'}
        </Text>
        <Text style={styles.summary}>{summary}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.softPurple,
    borderWidth: 1,
    borderColor: colors.softPurpleBorder,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  icon: {
    marginRight: 14
  },
  body: {
    flex: 1
  },
  title: {
    color: colors.primaryText,
    fontSize: 15,
    fontFamily: fonts.bold
  },
  summary: {
    color: colors.primaryText,
    fontSize: 12.5,
    marginTop: 4,
    fontFamily: fonts.regular
  },
  description: {
    color: colors.primary,
    fontSize: 11.5,
    marginTop: 8,
    fontFamily: fonts.regular
  }
});
