import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { images } from '../images';
import { colors, fonts, radius, type } from '../theme';
import type { ImageKey, Target } from '../data/types';
import { Icon } from './Icon';
import { Button, Pill, Raised } from './ui';

type Go = (to: Target | undefined) => void;

/* ─────────────────────────── Swipeable match deck ─────────────────────────── */

type Profile = {
  name: string;
  image: ImageKey;
  /** Source height / width, used to place the crop. */
  aspect: number;
  /** Which part of a too-tall photo stays in frame: 0 = top, 0.5 = middle (default). Keeps faces inside the card. */
  focusY?: number;
  score: string;
  tags: string[];
  bio: string;
  sponsored?: boolean;
};

const PEOPLE: Profile[] = [
  { name: 'Leo, 31', image: 'leo', aspect: 224 / 304, score: '91% YOUR TYPE', tags: ['2 km away', 'Architect'], bio: 'Owns a record player. Has never used it. Looking for someone to not use it with.' },
  { name: 'Sam, 29', image: 'sam', aspect: 1, focusY: 0.1, score: '98% YOUR TYPE', tags: ['3 km away', 'Night owl'], bio: 'Your obscure favorite band. Hates cilantro, just like you. Suspiciously perfect.' },
  { name: 'Whiskers, 4', image: 'cat', aspect: 100 / 92, focusY: 0.05, score: 'SPONSORED', tags: ['Next door', 'Judgmental'], bio: 'Not technically a person. Always available. Therapy is 20% off.', sponsored: true },
  // The wide Leo crop has no eyes in it, so the repeat card reuses the full portrait.
  { name: 'Leo, 31', image: 'leo', aspect: 224 / 304, score: '91% YOUR TYPE', tags: ['2 km away', 'Seen before'], bio: 'Yes, it’s Leo again. We ran out of people the moment you tried to leave.' },
];

const SWIPE_OUT = 420;
const THRESHOLD = 110;

/**
 * Discover: a stack of profile cards you can drag left (pass) or right (like),
 * or use the ✕ / ♥ buttons. Every like is a "match" that needs Premium to reply.
 */
export function SwipeDeck({ go }: { go: Go }) {
  const [index, setIndex] = useState(0);
  const [match, setMatch] = useState<Profile | null>(null);
  const [passes, setPasses] = useState(0);
  const pos = useRef(new Animated.ValueXY()).current;
  const busy = useRef(false);

  const finish = useCallback(
    (dir: 1 | -1) => {
      const profile = PEOPLE[index];
      pos.setValue({ x: 0, y: 0 });
      setIndex((i) => i + 1);
      busy.current = false;
      if (dir === 1) {
        if (profile.sponsored) go('AD');
        else setMatch(profile);
      } else setPasses((p) => p + 1);
    },
    [index, go, pos],
  );

  const fling = useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      busy.current = true;
      Animated.timing(pos, { toValue: { x: dir * SWIPE_OUT, y: 30 }, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(() =>
        finish(dir),
      );
    },
    [pos, finish],
  );

  const flingRef = useRef(fling);
  flingRef.current = fling;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => pos.setValue({ x: g.dx, y: g.dy * 0.3 }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > THRESHOLD) flingRef.current(1);
        else if (g.dx < -THRESHOLD) flingRef.current(-1);
        else Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 5, useNativeDriver: false }).start();
      },
    }),
  ).current;

  const rotate = pos.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-12deg', '0deg', '12deg'] });
  const likeOpacity = pos.x.interpolate({ inputRange: [0, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
  const nopeOpacity = pos.x.interpolate({ inputRange: [-THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  if (match) {
    return (
      <View style={{ gap: 12 }}>
        <View style={[styles.matchBox]}>
          <Text style={[styles.serif, { color: colors.yellow }]}>It’s a match!</Text>
          <Image source={images[match.image]} style={styles.matchPhoto} />
          <Text style={[type.label, { color: colors.white }]}>{match.name.split(',')[0]} liked you too.</Text>
          <Text style={[type.body, { color: colors.white }]}>Messaging is a Premium feature. Cancelling now would end this before it starts.</Text>
        </View>
        <Button label={`Keep Premium and say hi`} variant="yellow" onPress={() => go('KEEP')} />
        <Button label="Keep swiping" variant="link" onPress={() => setMatch(null)} />
      </View>
    );
  }

  if (index >= PEOPLE.length) {
    return (
      <View style={{ gap: 12 }}>
        <View style={[styles.box, { backgroundColor: colors.lavender }]}>
          <Text style={[type.label, { fontSize: 18, lineHeight: 24, color: colors.black }]}>That’s everyone nearby.</Text>
          <Text style={[type.body, { color: colors.black }]}>
            You passed on {passes} {passes === 1 ? 'person' : 'people'}. Platinum Ultra shows you people who are slightly further away, for slightly more money.
          </Text>
        </View>
        <Button label="Upgrade to Platinum Ultra" variant="yellow" onPress={() => go('KEEP')} />
        <Button label="Start over" variant="white" onPress={() => { setIndex(0); setPasses(0); }} />
        <Button label="Back to cancelling" variant="link" onPress={() => go('back')} />
      </View>
    );
  }

  const current = PEOPLE[index];
  const next = PEOPLE[index + 1];

  return (
    <View style={{ gap: 14 }}>
      <View style={styles.deck}>
        {next && <Card profile={next} style={styles.behind} />}
        <Animated.View
          {...pan.panHandlers}
          style={[styles.top, { transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate }] }]}
          accessibilityLabel={`${current.name}. Swipe right to like, left to pass.`}
        >
          <Card profile={current} />
          <Animated.View pointerEvents="none" style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}>
            <Text style={styles.stampText}>LIKE</Text>
          </Animated.View>
          <Animated.View pointerEvents="none" style={[styles.stamp, styles.nopeStamp, { opacity: nopeOpacity }]}>
            <Text style={styles.stampText}>NOPE</Text>
          </Animated.View>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <RoundButton icon="x" label="Pass" onPress={() => fling(-1)} />
        <Text style={[type.caption, { color: colors.muted, textAlign: 'center', flex: 1 }]}>
          Drag the card, or tap.{'\n'}
          {PEOPLE.length - index} left nearby
        </Text>
        <RoundButton icon="heart" label="Like" onPress={() => fling(1)} filled />
      </View>
    </View>
  );
}

function Card({ profile, style }: { profile: Profile; style?: object }) {
  return (
    <View style={[styles.card, style]}>
      <Photo profile={profile} />
      <View style={styles.cardInfo}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Pill label={profile.score} dark={!profile.sponsored} />
          {profile.tags.map((t) => (
            <Pill key={t} label={t} />
          ))}
        </View>
        <Text style={[type.name, { color: colors.black }]}>{profile.name}</Text>
        <Text style={[type.body, { color: colors.black }]}>{profile.bio}</Text>
      </View>
    </View>
  );
}

/** Card photo, cropped so the face stays in frame (React Native has no object-position). */
function Photo({ profile }: { profile: Profile }) {
  const [width, setWidth] = useState(0);
  const imgH = width * profile.aspect;
  const top = imgH > PHOTO_HEIGHT ? -(imgH - PHOTO_HEIGHT) * (profile.focusY ?? 0.5) : 0;
  return (
    <View style={styles.photo} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <Image
          source={images[profile.image]}
          style={imgH >= PHOTO_HEIGHT ? { position: 'absolute', left: 0, top, width, height: imgH } : { width: '100%', height: '100%' }}
          resizeMode="cover"
          accessibilityLabel={profile.name}
        />
      )}
    </View>
  );
}

function RoundButton({ icon, label, onPress, filled }: { icon: 'x' | 'heart'; label: string; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <Raised radius={radius.pill} offset={3} pressed={pressed} style={[styles.round, { backgroundColor: filled ? colors.yellow : colors.white }]}>
          <Icon name={icon} size={26} strokeWidth={2.6} />
        </Raised>
      )}
    </Pressable>
  );
}

/* ─────────────────────────── Live support chat ─────────────────────────── */

export type ChatStep =
  | { them: string }
  | { system: string }
  | { options: { label: string; to?: Target }[] }
  | { after: number; go: Target };

export const CHATS: Record<'dennis' | 'dennisAgain', ChatStep[]> = {
  dennis: [
    { system: 'Dennis joined the chat' },
    { them: 'Hi Alex. Why would you like to cancel?' },
    { options: [{ label: 'I already completed the exit survey.' }, { label: 'I’d just like to cancel, please.' }] },
    { them: 'I can’t see that. Different team. Could you tell me again?' },
    { options: [{ label: 'I no longer want this subscription.' }, { label: 'Leave this chat', to: '08' }] },
    { them: 'What if I could offer you 75% off?' },
    { options: [{ label: 'Please just cancel it.' }, { label: 'Take 75% off and stay', to: 'KEEP' }] },
    { them: 'That sounds like a pricing concern. Let me do better.' },
    { them: '90% off. This offer disappears when you find your self-respect.' },
    { them: 'I can’t bear to let you leave empty-handed.' },
    { options: [{ label: 'I still want to cancel.' }, { label: 'Fine. I’ll take the offer.', to: 'KEEP' }] },
    { them: 'Let me just process th' },
    { system: 'Connection lost' },
    { after: 1600, go: '08F' },
  ],
  dennisAgain: [
    { system: 'Dennis joined the chat' },
    { them: 'Welcome! Could you tell me why you want to cancel?' },
    { options: [{ label: 'I already explained. Please cancel it.' }, { label: 'From the beginning? Again?' }] },
    { them: 'Fine. I have processed your request.' },
    { them: 'Please rate our service before you go.' },
    { options: [{ label: 'Rate this conversation', to: '08H' }] },
  ],
};

type Line = { from: 'them' | 'you' | 'system'; text: string };

const typingTime = (text: string) => Math.min(2600, 700 + text.length * 28);

/**
 * A scripted chat with Dennis: he types (animated dots), his messages arrive one
 * by one, and you reply by picking one of the suggested answers. Replies that
 * leave the chat navigate like the prototype's buttons.
 */
export function LiveChat({ script, go }: { script: keyof typeof CHATS; go: Go }) {
  const steps = CHATS[script];
  const [lines, setLines] = useState<Line[]>([]);
  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const goRef = useRef(go);
  goRef.current = go;

  const current = steps[step];

  useEffect(() => {
    if (!current) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if ('them' in current) {
      setTyping(true);
      t = setTimeout(() => {
        setTyping(false);
        setLines((l) => [...l, { from: 'them', text: current.them }]);
        setStep((s) => s + 1);
      }, typingTime(current.them));
    } else if ('system' in current) {
      t = setTimeout(() => {
        setTyping(false);
        setLines((l) => [...l, { from: 'system', text: current.system }]);
        setStep((s) => s + 1);
      }, 500);
    } else if ('after' in current) {
      t = setTimeout(() => goRef.current(current.go), current.after);
    }
    return () => {
      if (t) clearTimeout(t);
    };
  }, [current]);

  const reply = (label: string, to?: Target) => {
    if (to) {
      go(to);
      return;
    }
    setLines((l) => [...l, { from: 'you', text: label }]);
    setTimeout(() => setStep((s) => s + 1), 450);
  };

  const options = current && 'options' in current ? current.options : null;
  const online = !lines.some((l) => l.text === 'Connection lost');

  return (
    <View style={styles.chat}>
      <View style={styles.chatHeader}>
        <View style={styles.dennisAvatar}>
          <Text style={[type.labelSmall, { color: colors.black }]}>D</Text>
          <View style={[styles.onlineDot, !online && { backgroundColor: colors.muted }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[type.labelSmall, { color: colors.white }]}>Dennis · Membership specialist</Text>
          <Text style={[type.caption, { color: typing ? colors.yellow : colors.muted }]}>{typing ? 'typing…' : online ? 'Online · Business Days only' : 'Offline'}</Text>
        </View>
      </View>

      <ScrollView
        ref={scroll}
        style={styles.chatBody}
        contentContainerStyle={{ padding: 12, gap: 8 }}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        nestedScrollEnabled
      >
        {lines.map((l, i) =>
          l.from === 'system' ? (
            <Text key={i} style={[type.caption, styles.system]}>
              {l.text}
            </Text>
          ) : (
            <View key={i} style={[styles.bubble, l.from === 'them' ? styles.bubbleThem : styles.bubbleYou]}>
              <Text style={[type.body, { color: colors.black }]}>{l.text}</Text>
            </View>
          ),
        )}
        {typing && <TypingDots />}
      </ScrollView>

      <View style={styles.replies}>
        {options ? (
          options.map((o) => (
            <Pressable
              key={o.label}
              onPress={() => reply(o.label, o.to)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.replyChip, o.to ? styles.replyExit : null, pressed && { opacity: 0.6 }]}
            >
              <Text style={[type.labelSmall, { color: colors.black }]}>{o.label}</Text>
            </Pressable>
          ))
        ) : (
          <View style={styles.composer}>
            <Text style={[type.body, { color: colors.muted, flex: 1 }]}>{typing ? 'Dennis is typing…' : 'Waiting for Dennis…'}</Text>
            <Icon name="lock" size={16} color={colors.muted} />
          </View>
        )}
      </View>
    </View>
  );
}

function TypingDots() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 3, duration: 1100, easing: Easing.linear, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <View style={[styles.bubble, styles.bubbleThem, styles.typing]} accessibilityLabel="Dennis is typing">
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            {
              opacity: v.interpolate({ inputRange: [i, i + 0.5, i + 1, 3], outputRange: [0.3, 1, 0.3, 0.3], extrapolate: 'clamp' }),
              transform: [{ translateY: v.interpolate({ inputRange: [i, i + 0.5, i + 1, 3], outputRange: [0, -4, 0, 0], extrapolate: 'clamp' }) }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const PHOTO_HEIGHT = 236;

const styles = StyleSheet.create({
  serif: { fontFamily: fonts.brand, fontSize: 36, lineHeight: 42 },
  box: { borderRadius: radius[20], padding: 16, gap: 6 },
  deck: { height: 420 },
  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: colors.black,
    borderRadius: radius[24],
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  behind: { transform: [{ scale: 0.95 }, { translateY: 14 }], opacity: 0.9 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, cursor: 'grab' } as object,
  photo: { width: '100%', height: PHOTO_HEIGHT, backgroundColor: colors.pale, overflow: 'hidden' },
  cardInfo: { padding: 14, gap: 8 },
  stamp: { position: 'absolute', top: 24, borderWidth: 3, borderRadius: radius[12], paddingHorizontal: 12, paddingVertical: 4 },
  likeStamp: { left: 20, borderColor: colors.black, backgroundColor: colors.yellow, transform: [{ rotate: '-12deg' }] },
  nopeStamp: { right: 20, borderColor: colors.black, backgroundColor: colors.coral, transform: [{ rotate: '12deg' }] },
  stampText: { fontFamily: fonts.extraBold, fontSize: 26, lineHeight: 32, color: colors.black, letterSpacing: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  round: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  matchBox: { backgroundColor: colors.black, borderRadius: radius[24], padding: 20, gap: 12, alignItems: 'center' },
  matchPhoto: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: colors.yellow },
  chat: { borderWidth: 2, borderColor: colors.black, borderRadius: radius[20], overflow: 'hidden', backgroundColor: colors.white },
  chatHeader: { backgroundColor: colors.black, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  dennisAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  onlineDot: { position: 'absolute', right: -1, bottom: -1, width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: colors.black, backgroundColor: '#4ade80' },
  chatBody: { height: 320, backgroundColor: colors.paper },
  system: { color: colors.muted, textAlign: 'center', marginVertical: 2 },
  bubble: { borderRadius: radius[20], paddingHorizontal: 14, paddingVertical: 10, maxWidth: '80%' },
  bubbleThem: { backgroundColor: colors.pale, alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleYou: { backgroundColor: colors.lavender, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  typing: { flexDirection: 'row', gap: 5, paddingVertical: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.black },
  replies: { borderTopWidth: 2, borderColor: colors.black, padding: 10, gap: 8, backgroundColor: colors.white },
  replyChip: { borderWidth: 2, borderColor: colors.black, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.white },
  replyExit: { backgroundColor: colors.pale },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.pale },
});
