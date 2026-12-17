import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { colors, fonts, radius, SHADOW_OFFSET, type } from '../theme';
import { Icon, IconName } from './Icon';

/**
 * A surface with the Heartbound hard offset shadow (solid black, no blur).
 * Drawn as a sibling view so it looks identical on iOS and Android.
 *
 * Design rule: ink outline + hard shadow means "you can tap this". Use Raised
 * only for buttons and other tappable surfaces. Information goes in <Card>.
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

/**
 * A flat information surface: tinted fill, no ink outline, no shadow.
 * Never tappable, so it must never look like a button.
 */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/**
 * Button roles (see docs/UI_DECISIONS.md, "Button colour"):
 * - yellow: what Heartbound wants from you (stay, pay, upgrade). At most one per screen.
 * - white: your own way forward (continue, cancel, close).
 * - link: an underlined text action, for demoted or escape actions.
 * - disabled: flat and grey, with a reason line saying what unlocks it.
 * Coral is reserved for warnings and errors and is never a button.
 */
export type ButtonVariant = 'yellow' | 'white' | 'disabled' | 'link';

const buttonBg: Record<'yellow' | 'white', string> = {
  yellow: colors.yellow,
  white: colors.white,
};

export function Button({
  label,
  onPress,
  variant = 'white',
  icon,
  note,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  /** For a disabled button: the reason line, saying what unlocks it. */
  note?: string;
  style?: StyleProp<ViewStyle>;
}) {
  if (variant === 'link') {
    return (
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link" style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }, style]}>
        <Text style={styles.linkText}>{label}</Text>
      </Pressable>
    );
  }
  if (variant === 'disabled') {
    return (
      <View style={[{ gap: 6 }, style]}>
        <View accessibilityRole="button" accessibilityState={{ disabled: true }} accessibilityHint={note} style={styles.disabled}>
          <Icon name="lock" size={16} color={colors.disabledText} strokeWidth={2} />
          <Text style={[styles.buttonText, { color: colors.disabledText }]}>{label}</Text>
        </View>
        {!!note && <Text style={[type.small, { color: colors.muted, textAlign: 'center' }]}>{note}</Text>}
      </View>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={style}>
      {({ pressed }) => (
        <Raised radius={radius.pill} pressed={pressed} style={[styles.button, { backgroundColor: buttonBg[variant] }]}>
          <Text style={styles.buttonText}>{label}</Text>
          {icon && <Icon name={icon} size={22} color={colors.black} />}
        </Raised>
      )}
    </Pressable>
  );
}

/** A tag: a filled label with no outline, so it never reads as a button. */
export function Pill({ label, style, dark }: { label: string; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  return (
    <View style={[styles.pill, dark && { backgroundColor: colors.black }, style]}>
      <Text style={[type.caption, { fontFamily: fonts.bold, color: dark ? colors.yellow : colors.black }]}>{label}</Text>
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
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.disabled,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  link: { alignSelf: 'center', paddingVertical: 8 },
  linkText: { ...type.labelSmall, fontFamily: fonts.medium, color: colors.muted, textDecorationLine: 'underline', textAlign: 'center' },
  card: { borderRadius: radius[20], padding: 16, gap: 6 },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.pale,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
