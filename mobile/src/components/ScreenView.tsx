import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session';
import { colors, fonts, radius, type } from '../theme';
import { useGo } from '../navigation';
import type { Screen } from '../data/types';
import { adForScreen, SponsoredCard } from './Ads';
import { BlockView } from './Blocks';
import { Shell } from './Shell';
import { Pill } from './ui';

export function ScreenView({ screen }: { screen: Screen }) {
  const go = useGo(screen.id);
  const { stop, visit } = useSession();

  useEffect(() => {
    if (screen.stopsCounter) stop();
  }, [screen.stopsCounter, stop]);
  useEffect(() => {
    visit(screen.id);
  }, [screen.id, visit]);

  if (screen.id === 'INTRO') {
    return (
      <Shell screen={screen} go={go}>
        {screen.blocks.map((block, i) => (
          <BlockView key={i} block={block} go={go} />
        ))}
        <Text style={[type.body, { color: colors.white }]}>One simple task. How hard can it be?</Text>
      </Shell>
    );
  }

  if (screen.layout === 'bare') {
    return (
      <Shell screen={screen} go={go}>
        {screen.goal && (
          <Text style={[type.caption, { fontFamily: fonts.bold, color: colors.lavender }]} numberOfLines={1}>
            YOUR GOAL · CANCEL YOUR SUBSCRIPTION
          </Text>
        )}
        {!!screen.title && (
          <View style={{ gap: 2 }}>
            <Text style={[type.title, { fontSize: 34, lineHeight: 40, color: colors.white }]} accessibilityRole="header">
              {screen.title}
            </Text>
            {!!screen.subtitle && <Text style={[type.body, { color: colors.white }]}>{screen.subtitle}</Text>}
          </View>
        )}
        {screen.blocks.map((block, i) => (
          <BlockView key={i} block={block} go={go} />
        ))}
      </Shell>
    );
  }

  const [stepNumber, chapter] = (screen.step ?? '').split('·').map((part) => part.trim());
  const chapterNo = parseInt(stepNumber ?? '', 10);
  // Steps 01-10 (and the profile) are the cancellation itself; 11-12 are the debrief.
  const goal =
    screen.id === 'DONE' ? 'GOAL REACHED · SUBSCRIPTION CANCELLED' : !chapterNo || chapterNo <= 10 ? 'YOUR GOAL · CANCEL YOUR SUBSCRIPTION' : 'DEBRIEF · THE EXPERIENCE IS OVER';
  // One label above the title at most: a tag, an explicit kicker, or the chapter name.
  const kicker = screen.pill ? undefined : screen.kicker ?? chapter;

  return (
    <Shell screen={screen} go={go}>
      <View style={styles.goal} accessibilityRole="summary">
        <Text style={[type.caption, { fontFamily: fonts.bold, color: colors.lavender, flex: 1 }]} numberOfLines={1}>
          {goal}
        </Text>
        {!!stepNumber && <Text style={[type.caption, { color: colors.muted, fontVariant: ['tabular-nums'] }]}>STEP {stepNumber.replace(/\s+/g, ' ')}</Text>}
      </View>
      {!!chapterNo && (
        // How far along the cancellation you are. It never quite feels close.
        <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 12, now: chapterNo }}>
          <View style={[styles.fill, { width: `${Math.round((chapterNo / 12) * 100)}%` }]} />
        </View>
      )}

      <View style={styles.card}>
        {!!screen.pill && <Pill label={screen.pill} />}
        <View style={{ gap: 8 }}>
          {!!kicker && <Text style={[type.caption, { color: colors.muted }]}>{kicker}</Text>}
          <Text style={[type.title, { color: colors.black }]} accessibilityRole="header">
            {screen.title}
          </Text>
          {!!screen.subtitle && (
            // Profile edits (Figma "Mobile profile Edited"): the profile subtitle is DM Sans Medium in the darker subtitle colour.
            <Text style={[type.body, screen.id === 'P0' ? { fontFamily: fonts.medium, color: colors.subtitle } : { color: colors.muted }]}>{screen.subtitle}</Text>
          )}
        </View>
        {screen.blocks.map((block, i) => (
          <BlockView key={i} block={block} go={go} />
        ))}
      </View>

      {screen.id !== 'AD' && !screen.blocks.some((b) => b.t === 'ad' || (b.t === 'call' && b.then.some((x) => x.t === 'ad'))) && <SponsoredCard ad={adForScreen(screen.id)} go={go} />}

      <Pressable onPress={() => go(screen.exitTo ?? '11')} hitSlop={8} accessibilityRole="link" style={styles.exit}>
        {({ pressed }) => <Text style={[type.small, styles.exitText, pressed && { opacity: 0.5 }]}>Exit experience</Text>}
      </Pressable>
    </Shell>
  );
}

const styles = StyleSheet.create({
  goal: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: -2 },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden', marginBottom: 2 },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.lavender },
  // The screen card is information, not a control: flat paper, no ink outline, no shadow.
  card: { padding: 16, gap: 12, borderRadius: radius[24], backgroundColor: colors.paper },
  exit: { alignSelf: 'center', paddingVertical: 10 },
  exitText: { color: colors.navInactive, textDecorationLine: 'underline' },
});
