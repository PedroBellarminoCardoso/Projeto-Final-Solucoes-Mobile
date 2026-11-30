import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { AuthLayout } from '../components/AuthLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { AuthInput } from '../components/AuthInput';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/SettingsContext';
import { ThemeColors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { getEmailError, sanitizeEmail } from '../utils/validation';

export function LoginScreen({ navigation }: any) {
  const { login } = useFinance();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    const nextEmailError = getEmailError(email);
    const nextPasswordError = password.trim() ? null : 'Informe sua senha.';

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setApiError(null);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
    } catch (err: any) {
      setApiError(err?.message || 'Não foi possível entrar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Bem-vindo de volta"
      subtitle="Seu dinheiro, sem complicação."
      cardIcon="log-in"
      cardTitle="Acesse sua conta"
      cardSubtitle="Entre com seu e-mail e senha para continuar."
      switchPrompt="Não possui conta ainda?"
      switchActionLabel="Criar conta"
      onSwitchPress={() => navigation.navigate('Cadastro')}
    >
      <AuthInput
        label="E-mail"
        icon="mail"
        value={email}
        onChangeText={text => {
          setEmail(sanitizeEmail(text));
          if (emailError) setEmailError(null);
          if (apiError) setApiError(null);
        }}
        onBlur={() => {
          if (email.length > 0) {
            setEmailError(getEmailError(email));
          }
        }}
        placeholder="estudante@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        error={emailError}
      />

      <AuthInput
        ref={passwordRef}
        label="Senha"
        icon="lock"
        isPassword
        containerStyle={styles.passwordSpacing}
        value={password}
        onChangeText={text => {
          setPassword(text);
          if (passwordError) setPasswordError(null);
          if (apiError) setApiError(null);
        }}
        placeholder="Digite sua senha"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={passwordError}
      />

      {!!apiError && <Text style={styles.apiErrorText}>{apiError}</Text>}

      <PrimaryButton
        title={submitting ? 'Entrando...' : 'Entrar'}
        icon="log-in"
        disabled={submitting}
        onPress={handleLogin}
        style={styles.submitButton}
      />
    </AuthLayout>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  passwordSpacing: {
    marginTop: 14
  },
  apiErrorText: {
    marginTop: 12,
    color: colors.expense,
    fontSize: 12.5,
    fontFamily: fonts.semibold,
    textAlign: 'center'
  },
  submitButton: {
    marginTop: 20,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 5
  }
});
