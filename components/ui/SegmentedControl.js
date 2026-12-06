import React from 'react';
import { View } from 'react-native';
import PressableScale from './PressableScale';
import AppText from './AppText';
import Icon from '../icons/Icon';
import { useTheme } from '../../context/ThemeContext';

// options: [{ value, label, icon }]
export default function SegmentedControl({ options, value, onChange, accessibilityLabel }) {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', backgroundColor: c.sunken, borderRadius: theme.radius.pill, padding: 4 }}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <PressableScale
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={opt.label}
            style={[
              {
                flex: 1,
                minHeight: 44,
                borderRadius: theme.radius.pill,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                backgroundColor: selected ? c.elevated : 'transparent',
              },
              selected && theme.shadow.sm,
            ]}
          >
            {opt.icon ? <Icon name={opt.icon} size={16} color={selected ? c.text : c.textMuted} style={{ marginRight: 6 }} /> : null}
            <AppText variant="callout" color={selected ? c.text : c.textMuted} style={{ fontFamily: theme.fontFamily.bodySemiBold }}>
              {opt.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}
