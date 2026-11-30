import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { AuthInput } from '../components/AuthInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { ConfirmModal } from '../components/ConfirmModal';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/SettingsContext';
import { ThemeColors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { getEmailError, sanitizeEmail } from '../utils/validation';

export function ProfileScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { user, updateProfile, logout, deleteAccount } = useFinance();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const initial = (user?.name || 'E').trim().charAt(0).toUpperCase();

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Atenção', 'Informe seu nome.');
      return;
    }
    const emailErr = getEmailError(email);
    if (emailErr) {
      Alert.alert('Atenção', emailErr);
      return;
    }
    if (password.trim() && password.trim().length < 4) {
      Alert.alert('Atenção', 'A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        password: password.trim() ? password.trim() : undefined
      });
      setPassword('');
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível atualizar o perfil.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    setConfirmDeleteOpen(false);
    try {
      await deleteAccount();
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível excluir a conta.');
    }
  };

  return (
    <>
      <Screen
        title="Meu perfil"
        subtitle="Gerencie seus dados e conta."
        onBack={() => navigation.goBack()}
      >
        <Card style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Estudante'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
        </Card>

        <Card title="Editar dados">
          <AuthInput
            label="Nome"
            icon="user"
            value={name}
            onChangeText={setName}
            placeholder="Seu nome"
          />
          <AuthInput
            label="E-mail"
            icon="mail"
            value={email}
            onChangeText={text => setEmail(sanitizeEmail(text))}
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={styles.spacing}
            placeholder="seu@email.com"
          />
          <AuthInput
            label="Nova senha (opcional)"
            icon="lock"
            isPassword
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoComplete="off"
            textContentType="none"
            containerStyle={styles.spacing}
            placeholder="Deixe em branco para manter"
          />
          <PrimaryButton
            title={saving ? 'Salvando...' : 'Salvar alterações'}
            icon="check"
            disabled={saving}
            onPress={handleSave}
            style={styles.saveBtn}
          />
        </Card>

        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Feather name="log-out" size={16} color={colors.primaryText} />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setConfirmDeleteOpen(true)} style={styles.deleteBtn}>
          <Feather name="trash-2" size={15} color={colors.expense} />
          <Text style={styles.deleteText}>Excluir minha conta</Text>
        </TouchableOpacity>
      </Screen>

      <ConfirmModal
        visible={confirmDeleteOpen}
        title="Excluir conta?"
        message="Deseja realmente excluir sua conta e todos os seus dados financeiros? Essa ação não pode ser desfeita."
        confirmLabel="Excluir conta"
        onConfirm={handleConfirmDeleteAccount}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    padding: 22,
    alignItems: 'center'
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: colors.primary,
    fontSize: 26,
    fontFamily: fonts.bold
  },
  name: {
    color: colors.text,
    fontSize: 18,
    fontFamily: fonts.bold,
    marginTop: 12
  },
  email: {
    color: colors.muted,
    marginTop: 4,
    fontFamily: fonts.regular
  },
  spacing: {
    marginTop: 12
  },
  saveBtn: {
    marginTop: 18
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.softPurple,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4
  },
  logoutText: {
    marginLeft: 8,
    color: colors.primaryText,
    fontFamily: fonts.bold,
    fontSize: 14
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 8
  },
  deleteText: {
    marginLeft: 6,
    color: colors.expense,
    fontFamily: fonts.bold,
    fontSize: 13
  }
});
