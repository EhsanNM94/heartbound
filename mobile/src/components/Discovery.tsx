import React, { useCallback, useRef, useSyncExternalStore } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { images } from '../images';
import { colors, fonts, radius, type } from '../theme';
import type { ImageKey, Target } from '../data/types';
import { Icon } from './Icon';
import { Button, Pill, Raised } from './ui';

type Go = (to: Target | undefined) => void;

/*
 * Discovery (Figma D0 · D0P · D0L · D1 · D1P · D1L · DE): the demo deck. Figma
 * has Maya then Luca; Sofia, Sam, Elena, Jonas and Leo were added after them
 * (Anastasia, 2026-12-18).
 * Nina and Jules exist only as small inbox thumbnails, too low-res for a card. Drag left or tap ✕ to pass, drag right or tap ♥ to like,
 * reset in the middle. After the last card the deck shows its completion state.
 * Progress is kept for the session, so the Discover tab returns to where you
 * left off (the prototype's conditional on the deck variables).
 */

type Person = { name: string; image: ImageKey; distance: string; bio: string; tags: string[] };

const PEOPLE: Person[] = [
  { name: 'Maya, 27', image: 'maya', distance: '2 km away', bio: 'Coffee walks, bad jokes, good company.', tags: ['Art', 'Coffee', 'City walks'] },
  { name: 'Luca, 29', image: 'luca', distance: '3 km away', bio: 'Good food, live music, spontaneous plans.', tags: ['Cooking', 'Music', 'City walks'] },
  { name: 'Sofia, 26', image: 'sofiaCard', distance: '1 km away', bio: 'Has a playlist for every red flag. Will send you three of them.', tags: ['Music', 'Picnics', 'Podcasts'] },
  { name: 'Sam, 29', image: 'samCard', distance: '1 km away', bio: 'Your obscure favorite band. Hates cilantro, just like you.', tags: ['Night owl', 'Music', 'Cabins'] },
  { name: 'Elena, 24', image: 'elenaCard', distance: '5 km away', bio: 'Forest walks, long voice notes. Actually reads the terms and conditions.', tags: ['Hiking', 'Books', 'Tea'] },
  { name: 'Jonas, 30', image: 'jonasCard', distance: '2 km away', bio: 'UX designer. Will redesign your onboarding on the first date.', tags: ['Design', 'Climbing', 'Brunch'] },
  { name: 'Leo, 31', image: 'leoCard', distance: '4 km away', bio: 'Owns a record player. Has never used it.', tags: ['Architecture', 'Vinyl', 'Coffee'] },
];

/* Session store for the deck (index, likes, passes). */
type DeckState = { index: number; likes: number; passes: number };
let deck: DeckState = { index: 0, likes: 0, passes: 0 };
const listeners = new Set<() => void>();
const setDeck = (next: DeckState) => {
  deck = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const resetDiscovery = () => setDeck({ index: 0, likes: 0, passes: 0 });
const useDeck = () => useSyncExternalStore(subscribe, () => deck, () => deck);

const SWIPE_OUT = 440;
const THRESHOLD = 100;

export function DiscoveryDeck({ go }: { go: Go }) {
  const state = useDeck();
  const pos = useRef(new Animated.ValueXY()).current;
  const busy = useRef(false);

  const fling = useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      busy.current = true;
      Animated.timing(pos, { toValue: { x: dir * SWIPE_OUT, y: 24 }, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(() => {
        pos.setValue({ x: 0, y: 0 });
        busy.current = false;
        setDeck({
          index: deck.index + 1,
          likes: deck.likes + (dir === 1 ? 1 : 0),
          passes: deck.passes + (dir === -1 ? 1 : 0),
        });
      });
    },
    [pos],
  );
  const flingRef = useRef(fling);
  flingRef.current = fling;

  // Real gesture direction: right = like, left = pass.
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6,
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > THRESHOLD) flingRef.current(1);
        else if (g.dx < -THRESHOLD) flingRef.current(-1);
        else Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 5, useNativeDriver: false }).start();
      },
    }),
  ).current;

  if (state.index >= PEOPLE.length) {
    return (
      <View style={styles.doneCard}>
        <Text style={[type.title, { color: colors.black }]} accessibilityRole="header">
          You’re all caught up.
        </Text>
        <Text style={[type.body, { color: colors.black }]}>That’s everyone in this demo deck. Your subscription is still active.</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={[styles.tally, { backgroundColor: colors.lavender }]}>
            <Text style={[type.caption, { color: colors.black }]}>Likes</Text>
            <Text style={[type.name, { color: colors.black }]}>{state.likes}</Text>
          </View>
          <View style={[styles.tally, { backgroundColor: colors.yellow }]}>
            <Text style={[type.caption, { color: colors.black }]}>Passes</Text>
            <Text style={[type.name, { color: colors.black }]}>{state.passes}</Text>
          </View>
        </View>
        <Button label="Reset Discovery" variant="yellow" onPress={resetDiscovery} />
        <Button label="Back to my profile" variant="white" onPress={() => go('P0')} />
      </View>
    );
  }

  const current = PEOPLE[state.index];
  const next = PEOPLE[state.index + 1];
  const rotate = pos.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-10deg', '0deg', '10deg'] });
  const likeOpacity = pos.x.interpolate({ inputRange: [0, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
  const nopeOpacity = pos.x.interpolate({ inputRange: [-THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const canReset = state.index > 0 || state.likes > 0 || state.passes > 0;

  return (
    <View style={{ gap: 18 }}>
      <View style={styles.deck}>
        {/* The stacked edges behind the cards (yellow, then white) from the Figma deck. */}
        <View style={[styles.edge, { backgroundColor: colors.white, top: 16, left: 16, right: -8 }]} />
        <View style={[styles.edge, { backgroundColor: colors.yellow, top: 8, left: 8, right: -4 }]} />
        {next && <PersonCard person={next} />}
        <Animated.View
          {...pan.panHandlers}
          style={[StyleSheet.absoluteFill, styles.grab, { transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate }] }]}
          accessibilityLabel={`${current.name}. Swipe right to like, left to pass.`}
        >
          <PersonCard person={current} />
          <Animated.View pointerEvents="none" style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}>
            <Text style={styles.stampText}>LIKE</Text>
          </Animated.View>
          <Animated.View pointerEvents="none" style={[styles.stamp, styles.nopeStamp, { opacity: nopeOpacity }]}>
            <Text style={styles.stampText}>NOPE</Text>
          </Animated.View>
        </Animated.View>
      </View>

      {/* X left, reset center, heart right. */}
      <View style={styles.actions}>
        <RoundButton icon="x" label="Pass" size={64} onPress={() => fling(-1)} />
        <RoundButton icon="reset" label="Reset" size={46} onPress={resetDiscovery} disabled={!canReset} />
        <RoundButton icon="heart" label="Like" size={64} onPress={() => fling(1)} filled />
      </View>
      <View style={styles.hints}>
        <Text style={[type.caption, { color: colors.white }]}>← Pass</Text>
        <Text style={[type.caption, { color: canReset ? colors.white : colors.muted }]}>Reset</Text>
        <Text style={[type.caption, { color: colors.white }]}>Like →</Text>
      </View>
    </View>
  );
}

function PersonCard({ person }: { person: Person }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.card]}>
      <View style={styles.photoWrap}>
        <Image source={images[person.image]} style={styles.photo} resizeMode="cover" accessibilityLabel={person.name} />
        <View style={styles.distance}>
          <Icon name="pin" size={14} strokeWidth={2.2} />
          <Text style={[type.caption, { fontFamily: fonts.bold, color: colors.black }]}>{person.distance}</Text>
        </View>
      </View>
      <View style={{ gap: 6, paddingHorizontal: 4 }}>
        <Text style={[type.name, { color: colors.black }]}>{person.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="pin" size={14} strokeWidth={2.2} color={colors.locationPin} />
          <Text style={[type.caption, { color: colors.black }]}>Vienna, Austria</Text>
        </View>
        <Text style={[type.body, { color: colors.black }]}>{person.bio}</Text>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {person.tags.map((t) => (
            <Pill key={t} label={t} style={{ backgroundColor: colors.white }} />
          ))}
        </View>
      </View>
    </View>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  size,
  filled,
  disabled,
}: {
  icon: 'x' | 'heart' | 'reset';
  label: string;
  onPress: () => void;
  size: number;
  filled?: boolean;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <View accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: true }} style={[styles.round, styles.roundDisabled, { width: size, height: size }]}>
        <Icon name={icon} size={size * 0.42} strokeWidth={2.4} color={colors.disabledText} />
      </View>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <Raised radius={radius.pill} offset={3} pressed={pressed} style={[styles.round, { width: size, height: size, backgroundColor: filled ? colors.yellow : colors.white }]}>
          <Icon name={icon} size={size * 0.42} strokeWidth={2.6} />
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  deck: { height: 440, marginRight: 8 },
  edge: { position: 'absolute', bottom: -8, borderRadius: radius[24], borderWidth: 2, borderColor: colors.black },
  grab: { cursor: 'grab' } as object,
  card: {
    backgroundColor: colors.lavender,
    borderRadius: radius[24],
    borderWidth: 2,
    borderColor: colors.black,
    padding: 10,
    gap: 10,
  },
  photoWrap: { height: 280, borderRadius: radius[20], overflow: 'hidden', backgroundColor: colors.pale },
  photo: { width: '100%', height: '100%' },
  distance: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stamp: { position: 'absolute', top: 28, borderWidth: 3, borderColor: colors.black, borderRadius: radius[12], paddingHorizontal: 12, paddingVertical: 4 },
  likeStamp: { left: 22, backgroundColor: colors.yellow, transform: [{ rotate: '-12deg' }] },
  nopeStamp: { right: 22, backgroundColor: colors.white, transform: [{ rotate: '12deg' }] },
  stampText: { fontFamily: fonts.extraBold, fontSize: 26, lineHeight: 32, color: colors.black, letterSpacing: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  hints: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: -8 },
  round: { alignItems: 'center', justifyContent: 'center' },
  roundDisabled: { borderRadius: radius.pill, backgroundColor: colors.disabled, marginRight: 3 },
  doneCard: { backgroundColor: colors.paper, borderRadius: radius[24], padding: 20, gap: 14 },
  tally: { flex: 1, borderRadius: radius[20], padding: 14, gap: 4 },
});
