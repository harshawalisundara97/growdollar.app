import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthLayout from '../components/auth/AuthLayout';
import FormError from '../components/auth/FormError';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import AppText from '../components/ui/AppText';
import { validateLogin, hasErrors } from '../utils/validation';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const passwordRef = useRef(null);

  const errors = submitted ? validateLogin({ email, password }) : {};

  const handleLogin = async () => {
    setSubmitted(true);
    setServerError(null);
    if (hasErrors(validateLogin({ email, password }))) return;
    setLoading(true);
    const result = await login(email.trim(), password);
    if (!result.success) {
      setServerError(result.error || 'Could not log in. Please try again.');
      setLoading(false);
    }
    // On success the auth state change swaps to the app stack.
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to tend your garden.">
      <FormError message={serverError} />
      <TextField
        label="Email"
        icon="mail"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        icon="lock"
        secure
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        placeholder="Your password"
        autoComplete="password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleLogin}
      />
      <Button title="Log in" loading={loading} onPress={handleLogin} style={{ marginTop: theme.space.sm }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: theme.space.lg }}>
        <AppText variant="callout" tone="secondary">
          New to GrowDollar?
        </AppText>
        <Button title="Create an account" variant="text" size="sm" fullWidth={false} onPress={() => navigation.navigate('SignUp')} />
      </View>
    </AuthLayout>
  );
}
