import React, { useMemo } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { useSettings, useTheme } from '../contexts/SettingsContext';
import { ThemeColors } from '../theme/colors';
import { fonts } from '../theme/fonts';

interface SettingRowProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SettingRow({ icon, title, description, value, onValueChange }: SettingRowProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={value ? '#FFFFFF' : colors.muted}
        ios_backgroundColor={colors.border}
        accessibilityLabel={title}
      />
    </View>
  );
}

export function SettingsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { isDark, setDarkMode, notificationsEnabled, setNotificationsEnabled } = useSettings();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Screen
      title="Configurações"
      subtitle="Deixe o app do seu jeito."
      onBack={() => navigation.goBack()}
    >
      <Card style={styles.card}>
        <SettingRow
          icon="bell"
          title="Receber notificações"
          description="Mostra o aviso de novidades no sino da tela inicial."
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
        />
        <View style={styles.divider} />
        <SettingRow
          icon="moon"
          title="Modo escuro"
          description="Troca o visual do app para o tema escuro."
          value={isDark}
          onValueChange={setDarkMode}
        />
      </Card>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    paddingVertical: 6
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  rowText: {
    flex: 1,
    marginRight: 12
  },
  rowTitle: {
    color: colors.text,
    fontSize: 14.5,
    fontFamily: fonts.bold
  },
  rowDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
    fontFamily: fonts.regular
  },
  divider: {
    height: 1,
    backgroundColor: colors.border
  }
});
