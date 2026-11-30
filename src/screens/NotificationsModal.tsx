import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { useFinance } from '../contexts/FinanceContext';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../contexts/SettingsContext';
import { fonts } from '../theme/fonts';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  actionLabel: string;
  targetTab: 'Orçamento' | 'Extrato';
  tone: 'amber' | 'red' | 'purple' | 'green';
  icon: string;
  meta: string;
  read: boolean;
  canDelete: boolean;
}

export function NotificationsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    notifications,
    readNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    removeNotification
  } = useFinance();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items: NotificationItem[] = notifications.map(n => {
    if (n.type === 'limite_excedido') {
      return {
        id: n.id,
        title: n.title,
        body: n.message,
        actionLabel: 'Ajustar limite',
        targetTab: 'Orçamento',
        tone: 'red',
        icon: 'alert-circle',
        meta: 'Orçamento',
        read: n.read || readNotifications.includes(n.id),
        canDelete: true
      };
    }
    if (n.type === 'limite_proximo') {
      return {
        id: n.id,
        title: n.title,
        body: n.message,
        actionLabel: 'Ver orçamento',
        targetTab: 'Orçamento',
        tone: 'amber',
        icon: 'alert-triangle',
        meta: 'Atenção',
        read: n.read || readNotifications.includes(n.id),
        canDelete: true
      };
    }
    if (n.type === 'receita_recebida') {
      return {
        id: n.id,
        title: n.title,
        body: n.message,
        actionLabel: 'Ver no extrato',
        targetTab: 'Extrato',
        tone: 'green',
        icon: 'check-circle',
        meta: 'Receita',
        read: n.read || readNotifications.includes(n.id),
        canDelete: true
      };
    }
    return {
      id: n.id,
      title: n.title,
      body: n.message,
      actionLabel: 'Ver orçamento',
      targetTab: 'Orçamento',
      tone: 'purple',
      icon: 'bell',
      meta: 'Dica',
      read: n.read || readNotifications.includes(n.id),
      canDelete: true
    };
  });

  if (items.length === 0) {
    items.push({
      id: 'welcome-tip',
      title: 'Tudo tranquilo por aqui',
      body: 'Quando algum limite estiver próximo ou uma receita entrar, você verá alertas claros e sem complicação.',
      actionLabel: 'Ver orçamento',
      targetTab: 'Orçamento',
      tone: 'purple',
      icon: 'bell',
      meta: 'Dica',
      read: readNotifications.includes('welcome-tip'),
      canDelete: false
    });
  }

  const unreadCount = items.filter(i => !i.read).length;
  const visibleItems = filter === 'unread' ? items.filter(i => !i.read) : items;

  const toneStyles = (tone: NotificationItem['tone']) => {
    switch (tone) {
      case 'amber':
        return { bg: colors.softAmber, fg: colors.warning };
      case 'red':
        return { bg: colors.softRed, fg: colors.expense };
      case 'green':
        return { bg: colors.softGreen, fg: colors.income };
      default:
        return { bg: colors.softPurple, fg: colors.primary };
    }
  };

  return (
    <Screen
      title="Notificações"
      subtitle="Um toque de atenção, sem julgamento."
      onBack={() => navigation.goBack()}
      rightAction={
        <TouchableOpacity
          onPress={() => markAllNotificationsRead(items.map(i => i.id))}
          style={styles.checkAllBtn}
        >
          <Feather name="check-square" size={16} color={colors.primary} />
        </TouchableOpacity>
      }
    >
      <View style={styles.filterRow}>
        <View style={styles.pills}>
          <TouchableOpacity
            onPress={() => setFilter('all')}
            style={[styles.pill, filter === 'all' && styles.pillActive]}
          >
            <Text style={[styles.pillText, filter === 'all' && styles.pillTextActive]}>Todas</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('unread')}
            style={[styles.pill, filter === 'unread' && styles.pillActive]}
          >
            <Text style={[styles.pillText, filter === 'unread' && styles.pillTextActive]}>
              Não lidas • {unreadCount}
            </Text>
          </TouchableOpacity>
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={() => markAllNotificationsRead(items.map(i => i.id))}>
            <Text style={styles.markReadLink}>Marcar como lidas</Text>
          </TouchableOpacity>
        )}
      </View>

      {visibleItems.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Feather name="check-circle" size={26} color={colors.income} />
          <Text style={styles.emptyTitle}>Nenhuma notificação pendente</Text>
          <Text style={styles.emptySub}>Você já visualizou todos os seus alertas.</Text>
        </Card>
      ) : (
        visibleItems.map(item => {
          const isUnread = !item.read;
          const palette = toneStyles(item.tone);
          return (
            <Card key={item.id} style={styles.notifCard}>
              <View style={[styles.iconBox, { backgroundColor: palette.bg }]}>
                <Feather name={item.icon as any} size={17} color={palette.fg} />
              </View>
              <View style={styles.notifContent}>
                <View style={styles.notifTopRow}>
                  <View style={styles.notifMetaLeft}>
                    <Text style={styles.notifMeta}>{item.meta}</Text>
                    {isUnread && <View style={styles.unreadDot} />}
                  </View>
                  {item.canDelete && (
                    <TouchableOpacity onPress={() => removeNotification(item.id)}>
                      <Feather name="trash-2" size={13} color={colors.muted} />
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.notifTitle}>{item.title}</Text>
                <Text style={styles.notifBody}>{item.body}</Text>
                <TouchableOpacity
                  onPress={async () => {
                    await markNotificationRead(item.id);
                    navigation.navigate('MainTabs', { screen: item.targetTab });
                  }}
                  style={styles.actionRow}
                >
                  <Text style={styles.actionText}>{item.actionLabel}</Text>
                  <Feather name="arrow-up-right" size={13} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </Card>
          );
        })
      )}

      <Text style={styles.footerNote}>Lembretes para ajudar você a decidir, no seu ritmo.</Text>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  checkAllBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center'
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  pills: {
    flexDirection: 'row'
  },
  pill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  pillText: {
    fontSize: 12.5,
    fontFamily: fonts.bold,
    color: colors.textSecondary
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontFamily: fonts.bold
  },
  markReadLink: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.primary
  },
  notifCard: {
    flexDirection: 'row',
    padding: 14,
    marginBottom: 10
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  notifContent: {
    flex: 1
  },
  notifTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  notifMetaLeft: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  notifMeta: {
    fontSize: 11,
    color: colors.muted,
    fontFamily: fonts.bold,
    marginRight: 6
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary
  },
  notifTitle: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.text,
    marginBottom: 4
  },
  notifBody: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
    fontFamily: fonts.regular
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  actionText: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.primary
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 26
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 15,
    fontFamily: fonts.bold,
    color: colors.text
  },
  emptySub: {
    marginTop: 4,
    fontSize: 12.5,
    color: colors.muted,
    fontFamily: fonts.regular
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 12,
    fontFamily: fonts.regular
  }
});
