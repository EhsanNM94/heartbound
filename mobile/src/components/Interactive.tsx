import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { colors, radius, type } from '../theme';
import type { Target } from '../data/types';
import { Icon } from './Icon';

type Go = (to: Target | undefined) => void;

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

export function TypingDots() {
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

const styles = StyleSheet.create({
  chat: { borderWidth: 2, borderColor: colors.black, borderRadius: radius[20], overflow: 'hidden', backgroundColor: colors.white },
  chatHeader: { backgroundColor: colors.black, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  dennisAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  onlineDot: { position: 'absolute', right: -1, bottom: -1, width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: colors.black, backgroundColor: '#4ade80' },
  chatBody: { height: 280, backgroundColor: colors.paper },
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
