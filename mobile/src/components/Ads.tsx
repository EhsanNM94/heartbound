import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { images } from '../images';
import { colors, radius, type } from '../theme';
import { Icon } from './Icon';
import { Raised } from './ui';

/** Mobile sponsored card (Heartbound UI / Mobile sponsored card), lavender. */
export function SponsoredCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Sponsored: A connection worth exploring.">
      {({ pressed }) => (
        <Raised pressed={pressed} style={[styles.card, { backgroundColor: colors.lavender }]}>
          <View style={styles.cardHeader}>
            <Text style={[type.caption, { color: colors.black }]}>SPONSORED</Text>
            <Icon name="x" size={16} strokeWidth={2.6} />
          </View>
          <View style={styles.adBody}>
            <Image source={images.leo} style={styles.adPortrait} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[type.label, { color: colors.black }]}>A connection worth{'\n'}exploring.</Text>
              <View style={styles.adCta}>
                <Text style={[type.labelSmall, { color: colors.yellow }]}>Discover your type</Text>
              </View>
            </View>
          </View>
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, gap: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  adBody: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adPortrait: { width: 76, height: 76, borderRadius: radius[12] },
  adCta: {
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
