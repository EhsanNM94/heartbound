import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { navDirection } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, type } from '../theme';
import type { Crumb, Screen, Target } from '../data/types';
import { Icon, IconName } from './Icon';
import { Raised } from './ui';
import { openAd } from './Ads';

/**
 * The mobile app shell from the "Mobile · … · 430 × 932" frames:
 * header, breadcrumb, scrollable content and the
 * fixed four-tab bottom navigation. The introduction uses a lighter shell
 * with no tabs. Time and revenue are not shown while playing; the reveal (11) shows them.
 */
export function Shell({ screen, go, children }: { screen: Screen; go: (to: Target) => void; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  if (screen.id === 'INTRO') {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 4 }]}>
        <View style={styles.header}>
          <Text style={[type.brand, { color: colors.yellow }]} accessibilityRole="header">
            Heartbound
          </Text>
          <Text style={[type.caption, { color: colors.muted, textAlign: 'right', fontSize: 11, lineHeight: 14 }]}>A CRITICAL{'\n'}DESIGN EXPERIENCE</Text>
        </View>
        <Breadcrumb crumbs={screen.crumbs} go={go} back={false} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
          <Enter>{children}</Enter>
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={[styles.root, { paddingTop: insets.top + 4 }]}>
      <View style={styles.header}>
        <Text style={[type.brand, { color: colors.yellow }]} accessibilityRole="header">
          Heartbound
        </Text>
        {screen.id === 'DISCOVER' ? (
          // Discovery's header action opens the preferences (Love settings), as in D0-DE.
          <Pressable onPress={() => go('P1')} accessibilityRole="button" accessibilityLabel="Discovery preferences" hitSlop={6}>
            {({ pressed }) => (
              <Raised radius={radius[12]} offset={3} pressed={pressed} style={styles.prefs}>
                <Icon name="sliders" size={22} strokeWidth={2.2} />
              </Raised>
            )}
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {/* The way out of the whole simulation lives in the header, so screens never need to scroll for it. */}
          <Pressable onPress={() => go(screen.exitTo ?? '11')} hitSlop={8} accessibilityRole="link">
            {({ pressed }) => <Text style={[type.caption, { color: colors.navInactive, textDecorationLine: 'underline' }, pressed && { opacity: 0.5 }]}>Exit experience</Text>}
          </Pressable>
          <Pressable
            onPress={() => {
              // The "notification" is always an ad.
              openAd();
              go('AD');
            }}
            style={({ pressed }) => [styles.bell, pressed && { opacity: 0.6 }]}
            accessibilityLabel="Notifications"
            hitSlop={6}
          >
            <Icon name="bell" color={colors.white} />
            <View style={styles.bellDot} />
          </Pressable>
          </View>
        )}
      </View>

      {/* Time and revenue stay hidden while you play; they are revealed on the final screen (11). */}

      {screen.crumbs.length > 0 && <Breadcrumb crumbs={screen.crumbs} go={go} />}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Enter>{children}</Enter>
      </ScrollView>

      <BottomTabs screen={screen} go={go} bottomInset={insets.bottom} />
    </View>
  );
}

/**
 * Screen transition: the content glides in from the side you are moving
 * towards (right when going forward, left when going back) and fades up,
 * while the header, breadcrumb and tabs stay put like a native app.
 */
function Enter({ children }: { children: React.ReactNode }) {
  const t = useRef(new Animated.Value(0)).current;
  const from = useRef(navDirection === 'back' ? -28 : 28).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [t]);
  return (
    <Animated.View
      style={{
        gap: 12,
        opacity: t.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0.85, 1] }),
        transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Mobile breadcrumb (Heartbound UI / Mobile breadcrumb): parent sections you can
 * jump back to, then the current location in bold and underlined. The current
 * item has no fill, so it doesn't read as a button.
 */
function Breadcrumb({ crumbs, go, back = true }: { crumbs: Crumb[]; go: (to: Target) => void; back?: boolean }) {
  const parents = crumbs.slice(0, -1);
  const current = crumbs[crumbs.length - 1];
  return (
    <View style={styles.crumbs} accessibilityRole="toolbar" accessibilityLabel="Breadcrumb">
      {back && (
        // Back to the previous step, like a native back button.
        <Pressable onPress={() => go('back')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back to the previous step" style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}>
          <Icon name="back" size={16} color={colors.white} strokeWidth={2.6} />
          <Text style={[type.caption, { color: colors.white, fontFamily: fonts.bold }]}>Back</Text>
        </Pressable>
      )}
      {parents.map((p) => (
        <React.Fragment key={p.label}>
          <Pressable
            onPress={() => p.to && go(p.to)}
            disabled={!p.to}
            hitSlop={6}
            accessibilityRole={p.to ? 'link' : 'text'}
            style={({ pressed }) => [styles.crumb, pressed && { opacity: 0.5 }]}
          >
            <Text style={[type.caption, { color: colors.navInactive }]} numberOfLines={1}>
              {p.label}
            </Text>
          </Pressable>
          <Icon name="chevron" size={12} color={colors.white} strokeWidth={3} />
        </React.Fragment>
      ))}
      <View style={styles.crumbCurrent} accessibilityState={{ selected: true }}>
        <Text style={[type.caption, styles.crumbCurrentText]} numberOfLines={1}>
          {current.label}
        </Text>
      </View>
    </View>
  );
}

const tabs: { key: NonNullable<Screen['activeTab']>; label: string; icon: IconName; to: Target }[] = [
  { key: 'discover', label: 'Discover', icon: 'heart', to: 'DISCOVER' },
  { key: 'matches', label: 'Matches', icon: 'sparkle', to: '05' },
  { key: 'messages', label: 'Messages', icon: 'message', to: 'INBOX' },
  { key: 'profile', label: 'Profile', icon: 'user', to: 'P0' },
];

function BottomTabs({ screen, go, bottomInset }: { screen: Screen; go: (to: Target) => void; bottomInset: number }) {
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(bottomInset, 12) }]}>
      {tabs.map((tab) => {
        const active = (screen.activeTab ?? 'profile') === tab.key;
        // Profile stays highlighted on most screens and still leads back to My profile.
        const to: Target = tab.to;
        return (
          <Pressable
            key={tab.key}
            onPress={() => go(to)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.tab, active && { backgroundColor: colors.lavender }, pressed && !active && { opacity: 0.6 }]}
          >
            <View>
              <Icon name={tab.icon} color={active ? colors.black : colors.white} />
              {tab.key === 'messages' && (
                <View style={styles.badge}>
                  <Text style={[type.caption, { color: colors.black }]}>3</Text>
                </View>
              )}
            </View>
            <Text style={[type.caption, { color: active ? colors.black : colors.white }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: { height: 44, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  prefs: { width: 40, height: 40, borderRadius: radius[12], backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.coral },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingRight: 10, marginRight: 2, borderRightWidth: 1, borderRightColor: colors.line, height: 24 },
  crumbs: {
    height: 44,
    marginTop: 8,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius[12],
    backgroundColor: colors.black,
    paddingLeft: 8,
    paddingRight: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  crumb: { height: 42, justifyContent: 'center', flexShrink: 1 },
  crumbCurrent: { flex: 1, height: 32, justifyContent: 'center' },
  crumbCurrentText: { fontFamily: fonts.extraBold, color: colors.lavender, textDecorationLine: 'underline' },
  scroll: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16, gap: 12 },
  tabBar: { backgroundColor: colors.black, flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingTop: 4 },
  tab: { flex: 1, height: 56, borderRadius: radius[20], alignItems: 'center', justifyContent: 'center', gap: 4 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
