import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthLayout from '../components/auth/AuthLayout';
import FormError from '../components/auth/FormError';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import AppText from '../components/ui/AppText';
import Surface from '../components/ui/Surface';
import Icon from '../components/icons/Icon';
import { validateSignup, hasErrors, MIN_PASSWORD_LENGTH } from '../utils/validation';

export default function SignUpScreen({ navigation }) {
  const { signup } = useAuth();
  const { theme } = useTheme();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [confirmEmail, setConfirmEmail] = useState(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const errors = submitted ? validateSignup(form) : {};

  const handleSignup = async () => {
    setSubmitted(true);
    setServerError(null);
    if (hasErrors(validateSignup(form))) return;
    setLoading(true);
    const result = await signup(form.name.trim(), form.email.trim(), form.password);
    setLoading(false);
    if (!result.success) {
      setServerError(result.error || 'Could not create your account. Please try again.');
      return;
    }
    if (result.needsConfirmation) setConfirmEmail(form.email.trim());
    // Otherwise the new session swaps to the app stack automatically.
  };

  if (confirmEmail) {
    return (
      <AuthLayout title="Check your email" sceneType="Sunflower" sceneStage={2} sceneColor="#FFD700">
        <Surface padding="lg" radius="xl" style={{ marginTop: theme.space.base }}>
          <Icon name="mail" size={28} color={theme.colors.accentStrong} />
          <AppText variant="body" style={{ marginTop: 10 }}>
            We sent a confirmation link to <AppText variant="bodyStrong">{confirmEmail}</AppText>. Open it to activate your account, then log in.
          </AppText>
        </Surface>
        <Button title="Go to log in" onPress={() => navigation.navigate('Login')} style={{ marginTop: theme.space.xl }} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Start your garden" subtitle="Create an account to plant and grow virtual seeds." sceneType="Sunflower" sceneStage={6} sceneColor="#FFD700">
      <FormError message={serverError} />
      <TextField
        label="Name"
        icon="user"
        value={form.name}
        onChangeText={set('name')}
        error={errors.name}
        placeholder="Your name"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextField
        ref={emailRef}
        label="Email"
        icon="mail"
        value={form.email}
        onChangeText={set('email')}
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
        value={form.password}
        onChangeText={set('password')}
        error={errors.password}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        placeholder="Create a password"
        autoComplete="password-new"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <TextField
        ref={confirmRef}
        label="Confirm password"
        icon="lock"
        secure
        value={form.confirmPassword}
        onChangeText={set('confirmPassword')}
        error={errors.confirmPassword}
        placeholder="Repeat your password"
        autoComplete="password-new"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSignup}
      />
      <Button title="Create account" loading={loading} onPress={handleSignup} style={{ marginTop: theme.space.sm }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: theme.space.lg }}>
        <AppText variant="callout" tone="secondary">
          Already have an account?
        </AppText>
        <Button title="Log in" variant="text" size="sm" fullWidth={false} onPress={() => navigation.navigate('Login')} />
      </View>
    </AuthLayout>
  );
}
