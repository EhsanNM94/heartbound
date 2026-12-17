import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { colors, fonts, radius, SHADOW_OFFSET, type } from '../theme';
import { Icon, IconName } from './Icon';

/**
 * A surface with the Heartbound hard offset shadow (solid black, no blur).
 * Drawn as a sibling view so it looks identical on iOS and Android.
 */
export function Raised({
  children,
  style,
  radius: r = radius[24],
  offset = SHADOW_OFFSET,
  pressed = false,
  outerStyle,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  offset?: number;
  pressed?: boolean;
  outerStyle?: StyleProp<ViewStyle>;
}) {
  const shift = pressed ? offset * 0.75 : 0;
  return (
    <View style={[{ paddingRight: offset, paddingBottom: offset }, outerStyle]}>
      {offset > 0 && (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: offset, left: offset, right: 0, bottom: 0, borderRadius: r, backgroundColor: colors.black }}
        />
      )}
      <View
        style={[
          { borderRadius: r, borderWidth: 2, borderColor: colors.black, transform: [{ translateX: shift }, { translateY: shift }] },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export type ButtonVariant = 'yellow' | 'coral' | 'white' | 'black' | 'disabled' | 'link';

const buttonBg: Record<Exclude<ButtonVariant, 'link'>, string> = {
  yellow: colors.yellow,
  coral: colors.coral,
  white: colors.white,
  black: colors.black,
  disabled: colors.white,
};

export function Button({
  label,
  onPress,
  variant = 'white',
  icon,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  if (variant === 'link') {
    return (
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }, style]}>
        <Text style={styles.linkText}>{label}</Text>
      </Pressable>
    );
  }
  if (variant === 'disabled') {
    return (
      <View accessibilityRole="button" accessibilityState={{ disabled: true }} style={[styles.disabled, style]}>
        <Text style={[styles.buttonText, { color: '#a1a1aa' }]}>{label}</Text>
      </View>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={style}>
      {({ pressed }) => (
        <Raised radius={radius.pill} pressed={pressed} style={[styles.button, { backgroundColor: buttonBg[variant] }]}>
          <Text style={[styles.buttonText, variant === 'black' && { color: colors.yellow }]}>{label}</Text>
          {icon && <Icon name={icon} size={22} color={variant === 'black' ? colors.yellow : colors.black} />}
        </Raised>
      )}
    </Pressable>
  );
}

export function Pill({ label, style, dark }: { label: string; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  return (
    <View style={[styles.pill, dark && { backgroundColor: colors.black }, style]}>
      <Text style={[type.caption, { color: dark ? colors.yellow : colors.black }]}>{label}</Text>
    </View>
  );
}

export function T({ style, children, ...rest }: React.ComponentProps<typeof Text> & { style?: StyleProp<TextStyle> }) {
  return (
    <Text style={[type.body, { color: colors.black }, style]} {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.black, textAlign: 'center', flexShrink: 1 },
  disabled: {
    minHeight: 48,
    marginRight: SHADOW_OFFSET,
    marginBottom: SHADOW_OFFSET,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.disabled,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { alignSelf: 'flex-start', paddingVertical: 6 },
  linkText: { ...type.small, color: colors.muted },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.black,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
