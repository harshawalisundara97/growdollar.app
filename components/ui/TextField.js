import React, { forwardRef, useState } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import AppText from './AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

// Labelled input with focus, error and password-visibility states.
const TextField = forwardRef(function TextField(
  { label, icon, error, hint, secure = false, style, onFocus, onBlur, ...inputProps },
  ref
) {
  const { theme } = useTheme();
  const c = theme.colors;
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);
  const borderColor = error ? c.danger : focused ? c.accentStrong : c.border;

  return (
    <View style={[{ marginBottom: theme.space.base }, style]}>
      {label ? (
        <AppText variant="callout" tone="secondary" style={{ marginBottom: 8, fontFamily: theme.fontFamily.bodySemiBold }}>
          {label}
        </AppText>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 54,
          borderRadius: theme.radius.md,
          borderWidth: focused || error ? 1.5 : 1,
          borderColor,
          backgroundColor: c.elevated,
          paddingHorizontal: 14,
        }}
      >
        {icon ? <Icon name={icon} size={20} color={focused ? c.accentStrong : c.textMuted} style={{ marginRight: 10 }} /> : null}
        <TextInput
          ref={ref}
          {...inputProps}
          accessibilityLabel={inputProps.accessibilityLabel || label}
          secureTextEntry={hidden}
          placeholderTextColor={c.textMuted}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[theme.typography.body, { flex: 1, minWidth: 0, color: c.text, paddingVertical: 14 }]}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={{ paddingLeft: 10, minHeight: 44, justifyContent: 'center' }}
          >
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={20} color={c.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }} accessibilityLiveRegion="polite">
          <Icon name="alert" size={14} color={c.danger} style={{ marginRight: 6 }} />
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        </View>
      ) : hint ? (
        <AppText variant="caption" tone="muted" style={{ marginTop: 6 }}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

export default TextField;
