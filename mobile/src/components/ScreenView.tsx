import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session';
import { colors, radius, type } from '../theme';
import { useGo } from '../navigation';
import type { Screen } from '../data/types';
import { SponsoredCard } from './Ads';
import { BlockView } from './Blocks';
import { Shell } from './Shell';
import { Pill, Raised } from './ui';

export function ScreenView({ screen }: { screen: Screen }) {
  const go = useGo(screen.id);
  const { stop } = useSession();

  useEffect(() => {
    if (screen.stopsCounter) stop();
  }, [screen.stopsCounter, stop]);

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

  return (
    <Shell screen={screen} go={go}>
      {!!screen.step && <Text style={[type.caption, styles.step]}>{screen.step}</Text>}

      <Raised style={styles.card}>
        {!!screen.pill && <Pill label={screen.pill} style={{ alignSelf: 'flex-start' }} />}
        <View style={{ gap: 8 }}>
          {!!screen.kicker && <Text style={[type.caption, { color: colors.muted }]}>{screen.kicker}</Text>}
          <Text style={[type.title, { color: colors.black }]} accessibilityRole="header">
            {screen.title}
          </Text>
          {!!screen.subtitle && <Text style={[type.body, { color: colors.muted }]}>{screen.subtitle}</Text>}
        </View>
        {screen.blocks.map((block, i) => (
          <BlockView key={i} block={block} go={go} />
        ))}
      </Raised>

      <SponsoredCard onPress={() => go('AD')} />

      <Pressable onPress={() => go(screen.exitTo ?? '11')} hitSlop={8} accessibilityRole="link" style={styles.exit}>
        {({ pressed }) => <Text style={[type.caption, { color: colors.white, fontSize: 12 }, pressed && { opacity: 0.5 }]}>Exit experience</Text>}
      </Pressable>
    </Shell>
  );
}

const styles = StyleSheet.create({
  step: { color: colors.lavender, paddingHorizontal: 0, marginBottom: -2 },
  card: { padding: 16, gap: 12, borderRadius: radius[24], backgroundColor: colors.paper },
  exit: { alignSelf: 'center', paddingVertical: 10 },
});
