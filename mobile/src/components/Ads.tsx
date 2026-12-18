import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { images } from '../images';
import { colors, fonts, radius, type } from '../theme';
import type { ImageKey, ScreenId, Target } from '../data/types';
import { Icon, type IconName } from './Icon';
import { Button, Raised } from './ui';

/*
 * Fictional advertisers. None of these products or brands is real. Ads appear
 * as the sponsored card under every screen (rotating), inline on a few screens,
 * as a sponsored row in Messages and behind the bell. Tapping any of them,
 * even its X, opens the full-screen ad (AD).
 */

export type AdId = 'leo' | 'ghostly' | 'rebound' | 'loneli' | 'cancelco';

type Ad = {
  brand: string;
  headline: string;
  body: string;
  offer: string;
  cta: string;
  /** What the CTA "does": a joke, then the tap is counted as revenue. */
  ctaResult: string;
  why: string;
  bg: string;
  ink: string;
  icon?: IconName;
  photo?: ImageKey;
  /** Logos are shown whole on their own background colour instead of cropped. */
  logo?: string;
};

export const ADS: Record<AdId, Ad> = {
  leo: {
    brand: 'Heartbound Spotlight',
    headline: 'Leo is 4 km away.',
    body: 'Also single. Also trying to cancel. Also Premium, for now.',
    offer: 'Unlock his full profile · $4.99',
    cta: 'Meet Leo',
    ctaResult: 'Leo’s profile is a Premium feature. You were almost out.',
    why: 'You looked at a man for more than two seconds.',
    bg: colors.lavender,
    ink: colors.black,
    photo: 'leoCard',
  },
  ghostly: {
    brand: 'Ghostly VPN',
    headline: 'Disappear from your ex’s algorithm.',
    body: 'Browse, swipe and stalk without a trace. Even we forget you.',
    offer: 'First month free · then $11.99 / month',
    cta: 'Go invisible',
    ctaResult: 'Ghostly has added you to 14 mailing lists. Invisibly.',
    why: 'You tried to leave. People who leave like to hide.',
    bg: colors.black,
    ink: colors.white,
    photo: 'adGhostly',
    logo: '#04070f',
  },
  rebound: {
    brand: 'Rebound Coffee Co.',
    headline: 'Coffee for first dates you’ll regret.',
    body: 'Single-origin beans for single people. Every cup comes with a conversation starter.',
    offer: 'Buy one, get one (date) free',
    cta: 'Order now',
    ctaResult: 'Order placed. It will arrive the day you stop needing it.',
    why: 'Your messages mention “coffee” 3 times.',
    bg: colors.coral,
    ink: colors.black,
    photo: 'adRebound',
    logo: '#f1ead8',
  },
  loneli: {
    brand: 'Loneli',
    headline: 'The weighted blanket that hugs back.',
    body: '7 kg of reassurance. Machine washable. Never leaves you on read.',
    offer: '−40% for the recently single',
    cta: 'Get cozy',
    ctaResult: 'Added to your cart. And to your profile, for advertisers.',
    why: 'Your status changed to “cancelling”.',
    bg: colors.pale,
    ink: colors.black,
    photo: 'adLoneli',
  },
  cancelco: {
    brand: 'CancelCo',
    headline: 'Can’t cancel? We’ll do it for you.',
    body: 'Our experts cancel any subscription in under three weeks.',
    offer: 'Only $14.99 / month · renews automatically',
    cta: 'Start free trial',
    ctaResult: 'Your CancelCo trial has started. To cancel it, contact CancelCo.',
    why: 'You have been on a cancellation page for a while.',
    bg: colors.yellow,
    ink: colors.black,
    photo: 'adCancelco',
    logo: '#ffffff',
  },
};

const ORDER: AdId[] = ['leo', 'ghostly', 'rebound', 'loneli', 'cancelco'];

// Which ad the full-screen AD shows, and how many ads were opened (for the reveal).
let current: AdId = 'leo';
let opened = 0;
let rotation = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function openAd(id?: AdId) {
  current = id ?? ORDER[rotation++ % ORDER.length];
  opened++;
  emit();
}
export function resetAds() {
  opened = 0;
  rotation = 0;
  emit();
}
export function useAdsOpened() {
  return useSyncExternalStore(subscribe, () => opened);
}
function useCurrentAd() {
  return useSyncExternalStore(subscribe, () => current);
}

/** A stable ad per screen, so the card under each screen changes as you move. */
export function adForScreen(id: ScreenId): AdId {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ORDER[h % ORDER.length];
}

/** The ad's picture: a photo, or a flat illustration from the icon set. */
function AdArt({ ad, size }: { ad: Ad; size: number }) {
  if (ad.photo && ad.logo)
    return (
      <View style={[styles.art, { height: size, backgroundColor: ad.logo, borderRadius: radius[12] }]}>
        <Image source={images[ad.photo]} style={{ width: '100%', height: size }} resizeMode="contain" />
      </View>
    );
  if (ad.photo) return <Image source={images[ad.photo]} style={{ width: '100%', height: size, borderRadius: radius[12] }} resizeMode="cover" />;
  const fg = ad.bg === colors.black ? colors.yellow : colors.black;
  return (
    <View style={[styles.art, { height: size, backgroundColor: ad.bg, borderRadius: radius[12] }]}>
      <View style={[styles.artDisc, { width: size * 0.62, height: size * 0.62, borderRadius: size, borderColor: fg }]} />
      <Icon name={ad.icon ?? 'sparkle'} size={size * 0.4} color={fg} strokeWidth={1.8} />
    </View>
  );
}

/** Mobile sponsored card (Heartbound UI / Mobile sponsored card). Its X opens the ad too. */
export function SponsoredCard({ ad: id, go, kicker, compact }: { ad: AdId; go: (to: Target) => void; kicker?: string; compact?: boolean }) {
  const ad = ADS[id];
  const open = () => {
    openAd(id);
    go('AD');
  };
  if (compact)
    // Slim in-content banner: one row, so it never pushes the screen into scrolling.
    return (
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`Sponsored by ${ad.brand}: ${ad.headline}`}>
        {({ pressed }) => (
          <Raised pressed={pressed} radius={radius[12]} offset={3} style={[styles.slim, { backgroundColor: colors.lavender }]}>
            <View style={{ width: 44 }}>
              <AdArt ad={ad} size={44} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[type.caption, { color: colors.black, fontSize: 10 }]} numberOfLines={1}>
                {kicker ?? 'SPONSORED'} · {ad.brand.toUpperCase()}
              </Text>
              <Text style={[type.labelSmall, { color: colors.black, fontSize: 13, lineHeight: 17 }]} numberOfLines={2}>
                {ad.headline}
              </Text>
            </View>
            <View style={styles.slimCta}>
              <Text style={[type.caption, { fontFamily: fonts.bold, color: colors.yellow }]}>{ad.cta}</Text>
            </View>
          </Raised>
        )}
      </Pressable>
    );
  return (
    <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`Sponsored by ${ad.brand}: ${ad.headline}`}>
      {({ pressed }) => (
        <Raised pressed={pressed} style={[styles.card, { backgroundColor: colors.lavender }]}>
          <View style={styles.cardHeader}>
            <Text style={[type.caption, { color: colors.black }]}>{kicker ?? 'SPONSORED'} · {ad.brand.toUpperCase()}</Text>
            <Icon name="x" size={16} strokeWidth={2.6} />
          </View>
          <View style={styles.adBody}>
            <View style={{ width: 76 }}>
              <AdArt ad={ad} size={76} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[type.label, { color: colors.black }]}>{ad.headline}</Text>
              <View style={styles.adCta}>
                <Text style={[type.labelSmall, { color: colors.yellow }]}>{ad.cta}</Text>
              </View>
            </View>
          </View>
        </Raised>
      )}
    </Pressable>
  );
}

/** AD: the full-screen ad. Closing is locked for a few seconds; the CTA only "earns" money. */
export function FullAd({ go }: { go: (to: Target) => void }) {
  const ad = ADS[useCurrentAd()];
  const [left, setLeft] = useState(5);
  const [clicked, setClicked] = useState(false);
  const [why, setWhy] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.cardHeader}>
        <Text style={[type.caption, { color: colors.muted }]}>SPONSORED · {ad.brand.toUpperCase()}</Text>
        <Pressable onPress={() => setWhy((w) => !w)} accessibilityRole="link" hitSlop={6}>
          <Text style={[type.caption, { color: colors.muted, textDecorationLine: 'underline' }]}>Why this ad?</Text>
        </Pressable>
      </View>
      {why && <Text style={[type.small, { color: colors.black }]}>{ad.why}</Text>}
      <AdArt ad={ad} size={150} />
      <Text style={[styles.headline, { color: colors.black }]}>{ad.headline}</Text>
      <Text style={[type.body, { color: colors.muted }]}>{ad.body}</Text>
      <View style={styles.offer}>
        <Text style={[type.labelSmall, { color: colors.black }]}>{ad.offer}</Text>
      </View>
      {clicked ? (
        <View style={styles.result}>
          <Text style={[type.labelSmall, { color: colors.black }]}>{ad.ctaResult}</Text>
          <Text style={[type.caption, { color: colors.muted }]}>That tap earned Heartbound $0.02.</Text>
        </View>
      ) : (
        <Button label={ad.cta} variant="yellow" onPress={() => setClicked(true)} />
      )}
      {left > 0 ? (
        <Button label="Close advertisement" variant="disabled" note={`You can close this ad in ${left} s.`} />
      ) : (
        <Button label="Close advertisement" variant="white" onPress={() => go('back')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, gap: 8 },
  slim: { padding: 8, paddingRight: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  slimCta: { borderRadius: radius.pill, backgroundColor: colors.black, paddingHorizontal: 10, height: 28, justifyContent: 'center' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  adBody: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adCta: {
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  art: { width: '100%', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artDisc: { position: 'absolute', borderWidth: 2, opacity: 0.25 },
  headline: { fontFamily: fonts.brand, fontSize: 30, lineHeight: 36 },
  offer: { alignSelf: 'flex-start', backgroundColor: colors.pale, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  result: { backgroundColor: colors.pale, borderRadius: radius[12], padding: 12, gap: 4 },
});
