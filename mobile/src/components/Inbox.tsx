import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { images } from '../images';
import { colors, fonts, radius, type } from '../theme';
import type { ImageKey, Target } from '../data/types';
import { openAd } from './Ads';
import { Icon } from './Icon';

type Go = (to: Target | undefined) => void;

/*
 * Messages inbox (Figma "Mobile · Messages inbox", 196:6247). Sam opens the
 * chat (06), as in the prototype. Every other match and conversation opens the
 * "Replies are Premium" paywall (LOCKED): a reminder of what cancelling costs.
 */

const MATCHES: { name: string; image: ImageKey; to?: Target; ring?: boolean }[] = [
  { name: 'Maya', image: 'maya', to: 'LOCKED', ring: true },
  { name: 'Luca', image: 'luca', to: 'LOCKED' },
  { name: 'Sam', image: 'sam', to: '06' },
  { name: 'Nina', image: 'nina', to: 'LOCKED' },
];

const CONVERSATIONS: { name: string; image: ImageKey; text: string; time: string; unread?: number; to?: Target }[] = [
  { name: 'Sam', image: 'sam', text: 'I thought we had something.', time: 'Now', unread: 2, to: '06' },
  { name: 'Maya', image: 'maya', to: 'LOCKED', text: 'Coffee this weekend?', time: '2h', unread: 1 },
  { name: 'Luca', image: 'luca', to: 'LOCKED', text: 'That sounds like a plan.', time: '3h' },
  { name: 'Nina', image: 'nina', to: 'LOCKED', text: 'I had a great time.', time: 'Yesterday' },
  { name: 'Jules', image: 'jules', to: 'LOCKED', text: 'Send me that playlist!', time: 'Yesterday' },
];

export function Inbox({ go }: { go: Go }) {
  return (
    <View style={{ gap: 16 }}>
      <View style={styles.matchesHead}>
        <Text style={[type.subheading, { color: colors.white }]}>Your Matches</Text>
        <Text style={[type.small, { color: colors.muted }]}>See all</Text>
      </View>
      <View style={styles.matches}>
        {MATCHES.map((m) => {
          const body = (
            <View style={styles.match}>
              <Image source={images[m.image]} style={[styles.matchPhoto, m.ring && styles.ring]} accessibilityLabel={m.name} />
              <Text style={[type.labelSmall, { color: colors.white }]}>{m.name}</Text>
            </View>
          );
          return m.to ? (
            <Pressable key={m.name} onPress={() => go(m.to)} accessibilityRole="button" accessibilityLabel={`Open chat with ${m.name}`} style={({ pressed }) => pressed && { opacity: 0.6 }}>
              {body}
            </Pressable>
          ) : (
            <View key={m.name}>{body}</View>
          );
        })}
      </View>

      <View style={styles.list}>
        {CONVERSATIONS.map((c, i) => {
          const row = (
            <View style={[styles.row, i > 0 && styles.divider]}>
              <Image source={images[c.image]} style={styles.avatar} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.label, { color: colors.black }]}>{c.name}</Text>
                <Text style={[type.body, { color: c.unread ? colors.black : colors.muted }]} numberOfLines={1}>
                  {c.text}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={[type.caption, { color: colors.muted }]}>{c.time}</Text>
                {!!c.unread && (
                  <View style={styles.unread}>
                    <Text style={[type.caption, { fontFamily: fonts.bold, color: colors.black }]}>{c.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          );
          const item = c.to ? (
            <Pressable key={c.name} onPress={() => go(c.to)} accessibilityRole="button" accessibilityLabel={`Open chat with ${c.name}`} style={({ pressed }) => pressed && { opacity: 0.6 }}>
              {row}
            </Pressable>
          ) : (
            <View key={c.name}>{row}</View>
          );
          // A sponsored "conversation" hides between real ones.
          return i === 1 ? [<SponsoredRow key="ad" go={go} />, item] : item;
        })}
      </View>
    </View>
  );
}

function SponsoredRow({ go }: { go: Go }) {
  return (
    <Pressable
      onPress={() => {
        openAd('ghostly');
        go('AD');
      }}
      accessibilityRole="button"
      accessibilityLabel="Sponsored message from Ghostly VPN"
      style={({ pressed }) => pressed && { opacity: 0.6 }}
    >
      <View style={[styles.row, styles.divider]}>
        <View style={[styles.avatar, { backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' }]}>
          <Icon name="ghost" size={28} color={colors.yellow} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.label, { color: colors.black }]}>Ghostly VPN</Text>
          <Text style={[type.body, { color: colors.black }]} numberOfLines={1}>
            Your ex just viewed your profile. Hide now.
          </Text>
        </View>
        <Text style={[type.caption, { color: colors.muted }]}>Sponsored</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  matchesHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  matches: { flexDirection: 'row', justifyContent: 'space-between' },
  match: { alignItems: 'center', gap: 6 },
  matchPhoto: { width: 80, height: 80, borderRadius: 40 },
  ring: { borderWidth: 3, borderColor: colors.lavender },
  list: { backgroundColor: colors.paper, borderRadius: radius[24], paddingHorizontal: 16, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.field },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  unread: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
});
