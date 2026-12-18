import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, type } from '../theme';
import { Icon } from './Icon';
import { Raised } from './ui';

const native = Platform.OS !== 'web';

/**
 * 08A / 08B: an outgoing call that dials and rings for a few seconds before
 * Heartbound tells you how it went. The rest of the screen (the outcome and
 * its buttons) only appears once the call is over. "End call" skips ahead.
 */
export function PhoneCall({
  number,
  outcome,
  outcomeDetail,
  ringFor = 6,
  onHold = false,
  children,
}: {
  number: string;
  outcome: string;
  outcomeDetail: string;
  ringFor?: number;
  /** Ends in a hold queue instead of a failed call. */
  onHold?: boolean;
  children: React.ReactNode;
}) {
  const [seconds, setSeconds] = useState(0);
  const [ended, setEnded] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (ended) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: native }));
    loop.start();
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      loop.stop();
      clearInterval(id);
    };
  }, [ended, pulse]);

  useEffect(() => {
    if (seconds >= ringFor) setEnded(true);
  }, [seconds, ringFor]);

  useEffect(() => {
    if (ended) Animated.timing(reveal, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [ended, reveal]);

  const status = ended ? outcome : seconds < 2 ? 'Dialling…' : 'Ringing…';
  const ring = (delay: number) => {
    const v = pulse.interpolate({ inputRange: [0, 1], outputRange: [delay, 1 + delay] });
    return {
      opacity: v.interpolate({ inputRange: [0, 0.2, 1, 1.5], outputRange: [0, 0.5, 0, 0], extrapolate: 'clamp' }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9], extrapolate: 'clamp' }) }],
    };
  };

  return (
    <View style={{ gap: 12 }}>
      {ended ? (
        // Once the call is over it shrinks to a one-line summary, so the outcome fits on the same screen.
        <View style={styles.ended} accessibilityLiveRegion="polite">
          <View style={[styles.endedIcon, { backgroundColor: onHold ? colors.lavender : colors.coral }]}>
            <Icon name={onHold ? 'clock' : 'x'} size={22} color={colors.black} strokeWidth={2.4} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.labelSmall, { color: onHold ? colors.yellow : colors.coral }]}>
              {outcome} · {seconds < 1 ? '0:00' : `0:${String(seconds).padStart(2, '0')}`}
            </Text>
            <Text style={[type.small, { color: colors.white }]}>{outcomeDetail}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.call} accessibilityLiveRegion="polite">
          <Text style={[type.caption, { color: colors.muted }]}>OUTGOING CALL</Text>
          <View style={styles.avatarWrap}>
            <Animated.View style={[styles.ring, ring(0)]} />
            <Animated.View style={[styles.ring, ring(-0.45)]} />
            <View style={styles.avatar}>
              <Icon name="phone" size={34} color={colors.black} strokeWidth={2.2} />
            </View>
          </View>
          <Text style={[type.label, { color: colors.white, fontSize: 18 }]}>Heartbound Cancellations</Text>
          <Text style={[type.body, { color: colors.muted, fontVariant: ['tabular-nums'] }]}>{number}</Text>
          <Text style={[type.labelSmall, { color: colors.yellow, fontVariant: ['tabular-nums'] }]}>
            {status}  0:{String(seconds).padStart(2, '0')}
          </Text>
          <Pressable onPress={() => setEnded(true)} accessibilityRole="button" accessibilityLabel="End call" style={{ marginTop: 6 }}>
            {({ pressed }) => (
              <Raised radius={28} offset={3} pressed={pressed} style={styles.end}>
                <Icon name="phone" size={22} color={colors.black} />
              </Raised>
            )}
          </Pressable>
        </View>
      )}
      {ended && (
        <Animated.View style={{ gap: 12, opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
          {children}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  call: { backgroundColor: colors.black, borderRadius: radius[20], paddingVertical: 22, paddingHorizontal: 16, alignItems: 'center', gap: 8 },
  avatarWrap: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginVertical: 6 },
  ring: { position: 'absolute', width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: colors.lavender },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  ended: { backgroundColor: colors.black, borderRadius: radius[20], padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  endedIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  end: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
