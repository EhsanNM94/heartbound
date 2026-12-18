import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatLong, formatMoney, useSession } from '../session';
import { SCRIPT } from '../survey';
import { colors, fonts, radius, type } from '../theme';
import type { ScreenId, Target } from '../data/types';
import { useAdsOpened } from './Ads';
import { Icon } from './Icon';
import { Button } from './ui';

type Go = (to: Target | undefined) => void;
type BingoItem = { label: string; seenOn: ScreenId[] };

const SLIDE_MS = 5200;

type Slide = { bg: string; ink: string; kicker: string; big?: string; title?: string; body?: string; custom?: 'bingo' | 'end' };

/**
 * 11: the reveal as "Heartbound Wrapped", a set of story slides. Tap the right
 * side for the next slide, the left side for the previous one; slides also
 * move on by themselves. The last slide stays, with the way to 12.
 */
export function Wrapped({ bingo, go }: { bingo: BingoItem[]; go: Go }) {
  const { elapsed, revenue, revealTaps, taps, visited, visits, kept } = useSession();
  const ads = useAdsOpened();
  const tapCount = revealTaps ?? taps;
  const hits = bingo.filter((b) => b.seenOn.some((s) => visited.includes(s)));

  const slides: Slide[] = [
    { bg: colors.black, ink: colors.yellow, kicker: 'HEARTBOUND WRAPPED', title: 'Single.\nFinally.', body: 'You escaped the subscription. Let’s look back at what it cost you.' },
    { bg: colors.lavender, ink: colors.black, kicker: 'YOUR TIME', big: formatLong(elapsed), body: 'That’s how long it took to leave. Signing up took 40 seconds.' },
    { bg: colors.yellow, ink: colors.black, kicker: 'OUR SIMULATED REVENUE', big: formatMoney(revenue), body: 'Earned from your attention while you looked for the exit.' },
    {
      bg: colors.coral,
      ink: colors.black,
      kicker: 'YOUR TAPS',
      big: String(tapCount),
      body: `Across ${visited.length} different screens (${visits} visits). A fair cancellation needs 1 tap.`,
    },
    {
      bg: colors.pale,
      ink: colors.black,
      kicker: 'HOW WE KEPT YOU BUSY',
      title: kept > 0 ? `We kept you ${kept} ${kept === 1 ? 'time' : 'times'}.` : 'We never kept you. Impressive.',
      body: ads > 0 ? `You opened ${ads} ${ads === 1 ? 'ad' : 'ads'}, worth about ${formatMoney(ads * 0.02)} to us.` : 'You didn’t open a single ad. Our advertisers are hurt.',
    },
    { bg: colors.white, ink: colors.black, kicker: 'YOUR DARK PATTERN BINGO', title: `You ran into ${hits.length} of ${bingo.length}.`, custom: 'bingo' },
    { bg: colors.black, ink: colors.white, kicker: 'ABOUT SAM', title: 'Sam was never real.', body: 'Sam was generated from 4,812 fictional data points about you. Your loneliness was a retention strategy.' },
    { bg: colors.lavender, ink: colors.black, kicker: 'YOUR WORDS', title: `“${SCRIPT}”`, body: 'Even your words weren’t yours. Every key you pressed revealed our script, turning your feedback into an endorsement you never chose.' },
    { bg: colors.yellow, ink: colors.black, kicker: 'THE TAKEAWAY', title: 'Apparent choice does not guarantee control.', body: 'Your attention has value, even when the platform pretends it doesn’t.', custom: 'end' },
  ];

  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const last = i === slides.length - 1;

  useEffect(() => {
    setP(0);
    if (last) return;
    const start = Date.now();
    const id = setInterval(() => {
      const k = (Date.now() - start) / SLIDE_MS;
      if (k >= 1) {
        clearInterval(id);
        setI((n) => Math.min(slides.length - 1, n + 1));
      } else setP(k);
    }, 50);
    return () => clearInterval(id);
  }, [i, last, slides.length]);

  const s = slides[i];
  return (
    <View style={[styles.story, { backgroundColor: s.bg }]}>
      <View style={styles.segments} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: slides.length, now: i + 1 }}>
        {slides.map((_, k) => (
          <View key={k} style={[styles.segment, { backgroundColor: s.ink === colors.black ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.25)' }]}>
            <View style={{ height: 3, backgroundColor: s.ink, width: k < i ? '100%' : k === i ? (last ? '100%' : `${p * 100}%`) : '0%' }} />
          </View>
        ))}
      </View>

      <SlideIn key={i} style={styles.content}>
        <Text style={[type.caption, { color: s.ink, fontFamily: fonts.bold, letterSpacing: 1 }]}>{s.kicker}</Text>
        {!!s.big && <Text style={[styles.big, { color: s.ink }]}>{s.big}</Text>}
        {!!s.title && <Text style={[styles.title, { color: s.ink }]}>{s.title}</Text>}
        {!!s.body && <Text style={[type.body, { fontSize: 16, lineHeight: 23, color: s.ink }]}>{s.body}</Text>}

        {s.custom === 'bingo' && (
          <View style={styles.bingo}>
            {bingo.map((b) => {
              const hit = hits.includes(b);
              return (
                <View key={b.label} style={[styles.cell, hit ? styles.cellHit : styles.cellMiss]}>
                  {hit && <Icon name="check" size={14} strokeWidth={2.8} />}
                  <Text style={[type.caption, { fontFamily: fonts.bold, fontSize: 10.5, color: hit ? colors.black : colors.muted }]} numberOfLines={2}>
                    {b.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {s.custom === 'end' && (
          <View style={{ gap: 10, marginTop: 8 }}>
            <Button label="See what a fair cancellation looks like" variant="white" onPress={() => go('12')} />
            <Button label="Watch again" variant="link" onPress={() => setI(0)} />
          </View>
        )}
      </SlideIn>

      {/* Tap zones on top of the slide: left = back, right = next. The last slide has none, so its buttons work. */}
      {!last && (
      <View style={styles.zones}>
        <Pressable style={{ flex: 1 }} onPress={() => setI((n) => Math.max(0, n - 1))} accessibilityRole="button" accessibilityLabel="Previous slide" />
        <Pressable style={{ flex: 2 }} onPress={() => setI((n) => Math.min(slides.length - 1, n + 1))} accessibilityRole="button" accessibilityLabel="Next slide" />
      </View>
      )}

      <Text style={[type.caption, styles.foot, { color: s.ink }]} pointerEvents="none">
        {i + 1} / {slides.length}
        {last ? '' : ' · tap to continue'}
      </Text>
    </View>
  );
}

/** Each slide's content rises and fades in. */
function SlideIn({ children, style }: { children: React.ReactNode; style: object }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [t]);
  return (
    <Animated.View style={[style, { opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>{children}</Animated.View>
  );
}

const styles = StyleSheet.create({
  story: { minHeight: 560, borderRadius: radius[24], padding: 20, paddingTop: 16, overflow: 'hidden' },
  segments: { flexDirection: 'row', gap: 4, marginBottom: 28 },
  segment: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden' },
  zones: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 30, flexDirection: 'row' },
  content: { flex: 1, gap: 14, justifyContent: 'center' },
  big: { fontFamily: fonts.brand, fontSize: 56, lineHeight: 64 },
  title: { fontFamily: fonts.brand, fontSize: 38, lineHeight: 44 },
  bingo: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '31.5%', minHeight: 58, borderRadius: radius[12], padding: 8, justifyContent: 'flex-end', gap: 4 },
  cellHit: { backgroundColor: colors.lavender },
  cellMiss: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.field },
  foot: { marginTop: 12, opacity: 0.7, textAlign: 'center' },
});
