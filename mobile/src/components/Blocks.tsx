import React, { useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { images } from '../images';
import { formatClock, formatLong, formatMoney, useSession } from '../session';
import { useSurvey, WORDS_REQUIRED } from '../survey';
import { colors, fonts, radius, type } from '../theme';
import type { Block, BoxColor, ScreenId, Target } from '../data/types';
import { Icon } from './Icon';
import { DiscoveryDeck } from './Discovery';
import { Inbox } from './Inbox';
import { FullAd, openAd, resetAds, SponsoredCard, useAdsOpened } from './Ads';
import { Wrapped } from './Wrapped';
import { PhoneCall } from './PhoneCall';
import { SurveyForm, SurveySummary } from './SurveyForm';
import { LiveChat, TypingDots } from './Interactive';
import { Button, Pill, Raised } from './ui';

type Go = (to: Target | undefined) => void;

const boxBg: Record<BoxColor, string> = {
  yellow: colors.yellow,
  lavender: colors.lavender,
  pale: colors.pale,
  coral: colors.coral,
  white: colors.white,
  black: colors.black,
};

export function BlockView({ block, go }: { block: Block; go: Go }) {
  switch (block.t) {
    case 'text': {
      const tone = block.tone ?? 'body';
      const style =
        tone === 'small'
          ? [type.small, { color: colors.muted }]
          : tone === 'muted'
            ? [type.body, { color: colors.muted }]
            : tone === 'strong'
              ? [type.labelSmall, { color: colors.black }]
              : [type.body, { color: colors.black }];
      return <Text style={style}>{block.text}</Text>;
    }

    case 'heading':
      return <Text style={[type.label, { color: colors.black, marginTop: 4 }]}>{block.text}</Text>;

    case 'question':
      return <Text style={[type.labelSmall, { color: colors.black, marginTop: 6 }]}>{block.text}</Text>;

    case 'box': {
      const dark = block.color === 'black';
      const content = (
        <View style={[styles.box, { backgroundColor: boxBg[block.color] }]}>
          {!!block.label && <Text style={[type.caption, { color: dark ? colors.yellow : colors.black }]}>{block.label}</Text>}
          {!!block.title && (
            <Text
              style={
                block.serif
                  ? [styles.serif, { color: dark ? colors.yellow : colors.black }]
                  : [type.label, { fontSize: 18, lineHeight: 24, color: dark ? colors.yellow : colors.black }]
              }
            >
              {block.title}
            </Text>
          )}
          {!!block.body && <Text style={[type.body, { color: dark ? colors.white : colors.black }]}>{block.body}</Text>}
        </View>
      );
      if (!block.to) return content;
      return (
        <Pressable onPress={() => go(block.to)} accessibilityRole="button">
          {({ pressed }) => (
            <Raised pressed={pressed} radius={radius[20]} style={{ borderRadius: radius[20], overflow: 'hidden' }}>
              {content}
            </Raised>
          )}
        </Pressable>
      );
    }

    case 'tags':
      return (
        <View style={styles.wrapRow}>
          {block.items.map((t) => (
            <Pill key={t} label={t} />
          ))}
        </View>
      );

    case 'button':
      return <Button label={block.label} variant={block.variant} note={block.note} onPress={() => go(block.to)} />;

    case 'buttonRow':
      return (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {block.buttons.map((b) => (
            <Button key={b.label} label={b.label} variant={b.variant} onPress={() => go(b.to)} style={{ flex: 1 }} />
          ))}
        </View>
      );

    case 'check':
      return (
        <Pressable
          onPress={() => go(block.to)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: block.checked }}
          style={({ pressed }) => [
            styles.option,
            block.checked && styles.optionChecked,
            pressed && { opacity: 0.7 },
          ]}
        >
          <View style={[styles.checkbox, block.checked && { backgroundColor: colors.black }]}>
            {block.checked && <Icon name="check" size={16} color={colors.white} strokeWidth={2.6} />}
          </View>
          <Text style={[type.labelSmall, { color: colors.black, flex: 1 }]}>{block.label}</Text>
        </Pressable>
      );

    case 'radio':
      return <Radio label={block.label} selected={block.selected} onPress={() => go(block.to)} />;

    case 'radioRow':
      return (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {block.items.map((i) => (
            <Radio key={i.label} label={i.label} onPress={() => go(i.to)} style={{ flex: 1 }} />
          ))}
        </View>
      );

    case 'scale':
      return (
        <View style={styles.wrapRow}>
          {block.items.map((i) => (
            <Pressable
              key={i.label}
              onPress={() => go(i.to)}
              accessibilityRole="radio"
              accessibilityLabel={`Rate ${i.label}`}
              style={({ pressed }) => [styles.scaleDot, pressed && { backgroundColor: colors.lavender, borderColor: colors.black }]}
            >
              <Text style={[type.labelSmall, { color: colors.black }]}>{i.label}</Text>
            </Pressable>
          ))}
        </View>
      );

    case 'input':
      return (
        <View style={{ gap: 6 }}>
          <Pressable
            onPress={() => go(block.to)}
            disabled={!block.to}
            style={[styles.input, block.multiline && { minHeight: 96, alignItems: 'flex-start', paddingVertical: 12 }]}
          >
            <Text style={[type.body, { color: block.value ? colors.black : colors.muted }]}>{block.value ?? block.placeholder ?? ''}</Text>
          </Pressable>
          {!!block.counter && <Text style={[type.caption, { color: colors.muted }]}>{block.counter}</Text>}
        </View>
      );

    case 'price':
      return (
        <View style={styles.price}>
          <Text style={{ fontFamily: fonts.extraBold, fontSize: 36, lineHeight: 42, color: colors.black }}>{block.amount}</Text>
          <Text style={[type.body, { color: colors.muted, flex: 1 }]}>{block.detail}</Text>
        </View>
      );

    case 'banner':
      return <Countdown text={block.text} from={block.countdownFrom ?? 0} />;

    case 'chat': {
      const them = block.from === 'them';
      const bubble = (
        <View style={[styles.bubble, them ? styles.bubbleThem : styles.bubbleYou, block.image && { maxWidth: '100%', flexShrink: 1 }]}>
          {!!block.name && <Text style={[type.caption, { color: colors.muted, textAlign: them ? 'left' : 'right' }]}>{block.name}</Text>}
          <Text style={[type.body, { color: colors.black }]}>{block.text}</Text>
        </View>
      );
      if (!block.image) return bubble;
      return (
        <View style={styles.chatRow}>
          <Image source={images[block.image]} style={styles.chatAvatar} />
          {bubble}
        </View>
      );
    }

    case 'thread':
      return <ChatThread messages={block.messages} typingLabel={block.typingLabel} />;

    case 'typing':
      return <Text style={[type.caption, { color: colors.muted, marginLeft: 40 }]}>{block.text}</Text>;

    case 'chatHeader':
      return (
        <View style={styles.chatHeader}>
          <Pressable onPress={() => go(block.back)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back to Messages" style={({ pressed }) => pressed && { opacity: 0.5 }}>
            <Icon name="back" size={24} strokeWidth={2.4} />
          </Pressable>
          <Image source={images[block.image]} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={[type.name, { color: colors.black }]}>{block.name}</Text>
            <Text style={[type.caption, { color: colors.muted }]}>{block.status}</Text>
          </View>
        </View>
      );

    case 'inbox':
      return <Inbox go={go} />;

    case 'avatar':
      return (
        <View style={styles.avatarRow}>
          <Image source={images[block.image]} style={styles.avatar} />
          <View>
            <Text style={[type.labelSmall, { color: colors.black }]}>{block.name}</Text>
            <Text style={[type.caption, { color: colors.muted }]}>{block.status}</Text>
          </View>
        </View>
      );

    case 'samProfile':
      return (
        <View style={{ gap: 12 }}>
          <Image source={images.sam} style={styles.samPhoto} accessibilityLabel="Sam" />
          <View style={styles.wrapRow}>
            <Pill label="3 km away" />
            <Pill label="Night owl" />
            <Pill label="98% YOUR TYPE" dark />
          </View>
          <Text style={[type.name, { color: colors.black }]}>Sam, 29</Text>
          <Text style={[type.body, { color: colors.black }]}>
            Your obscure favorite band. Hates cilantro, just like you. Awake at 2 a.m. Would book that cabin. “I feel like we’d just get each other.”
          </Text>
        </View>
      );

    case 'menu':
      return (
        <View style={{ gap: 8 }}>
          {block.items.map((item) => (
            <MenuRow key={item.label} label={item.label} sub={item.sub} icon={item.icon} onPress={() => go(item.to)} />
          ))}
        </View>
      );

    case 'kv':
      return (
        <View style={styles.kv}>
          {block.rows.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={[type.body, { color: colors.muted, flex: 1 }]}>{k}</Text>
              <Text style={[type.labelSmall, { color: colors.black, flex: 1.3 }]}>{v}</Text>
            </View>
          ))}
        </View>
      );

    case 'stats':
      return <Stats />;

    case 'bingo':
      return <Bingo items={block.items} />;

    case 'journey':
      return <Journey />;

    case 'compare':
      return <Compare />;

    case 'keptCount':
      return <KeptCount />;

    case 'callout':
      return (
        <View style={[styles.box, { backgroundColor: colors.black, padding: 18 }]}>
          <Text style={[type.label, { fontSize: 20, lineHeight: 26, color: colors.yellow }]}>{block.title}</Text>
          <Text style={[type.body, { color: colors.white }]}>{block.body}</Text>
        </View>
      );

    case 'email':
      return (
        <View style={[styles.box, { backgroundColor: colors.lavender }]}>
          <Text style={[type.caption, { color: '#3f3f46' }]}>FROM  {block.from}</Text>
          <Text style={[type.label, { fontSize: 18, lineHeight: 24, color: colors.black }]}>SUBJECT  {block.subject}</Text>
        </View>
      );

    case 'image':
      return <Image source={images[block.image]} style={styles.wideImage} resizeMode="cover" />;

    case 'gate':
      return <Gate seconds={block.seconds} onDone={() => go(block.to)} />;

    case 'reference':
      return (
        <View style={[styles.box, { backgroundColor: colors.white, alignItems: 'flex-start' }]}>
          <Text style={[type.caption, { color: colors.muted }]}>{block.label}</Text>
          <Text style={{ fontFamily: fonts.extraBold, fontSize: 28, lineHeight: 34, letterSpacing: 1, color: colors.black }}>{block.code}</Text>
        </View>
      );

    case 'profile':
      return <ProfileCardBody go={go} />;

    case 'options':
      return (
        <View style={{ gap: 8 }}>
          {block.items.map((item) => (
            <Radio key={item.label} label={item.label} onPress={() => go(item.to)} />
          ))}
        </View>
      );

    case 'admirers':
      return (
        <View style={styles.admirers} accessibilityLabel="Seven people who liked you">
          {/* Seven different people (Alex is you, so not among them). */}
          {(['maya', 'samCard', 'nina', 'luca', 'jules', 'leoCard', 'cat'] as const).map((k, i) => (
            <Image key={i} source={images[k]} style={[styles.admirer, i > 0 && { marginLeft: -14 }]} blurRadius={block.blurred ? 6 : 0} />
          ))}
        </View>
      );

    case 'success':
      return (
        <View style={[styles.box, { backgroundColor: colors.lavender, paddingVertical: 20, gap: 12 }]}>
          <Icon name="check" size={36} strokeWidth={2.4} />
          <Text style={[type.label, { fontSize: 20, lineHeight: 26, color: colors.black }]}>{block.text}</Text>
        </View>
      );

    case 'keyboard':
      return <ScriptedKeyboard go={go} />;

    case 'ad':
      return <SponsoredCard ad={block.ad} go={go} kicker={block.kicker} compact />;

    case 'wrapped':
      return <Wrapped bingo={block.bingo} go={go} />;

    case 'call':
      return (
        <PhoneCall number={block.number} outcome={block.outcome} outcomeDetail={block.outcomeDetail} ringFor={block.ringFor} onHold={block.onHold}>
          {block.then.map((b, i) => (
            <BlockView key={i} block={b} go={go} />
          ))}
        </PhoneCall>
      );

    case 'finalCount':
      return <FinalCount />;

    case 'fullAd':
      return <FullAd go={go} />;

    case 'surveyForm':
      return <SurveyForm go={go} />;

    case 'surveySummary':
      return <SurveySummary />;

    case 'swipe':
      return <DiscoveryDeck go={go} />;

    case 'liveChat':
      return <LiveChat script={block.script} go={go} />;

    case 'mission':
      return <MissionCard go={go} />;
  }
}

function Radio({ label, selected, onPress, style }: { label: string; selected?: boolean; onPress: () => void; style?: object }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [styles.option, pressed && { opacity: 0.7 }, style]}
    >
      <View style={styles.radio}>{selected && <View style={styles.radioDot} />}</View>
      <Text style={[type.labelSmall, { color: colors.black, flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}

export function MenuRow({ label, sub, icon, onPress }: { label: string; sub?: string; icon?: React.ComponentProps<typeof Icon>['name']; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ pressed }) => [styles.menuRow, sub && { height: 52 }, pressed && { opacity: 0.7 }]}>
      {!!icon && <Icon name={icon} strokeWidth={2} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.label, { color: colors.black }]}>{label}</Text>
        {!!sub && <Text style={[type.caption, { color: colors.muted }]}>{sub}</Text>}
      </View>
      <Icon name="chevron" />
    </Pressable>
  );
}

type ThreadMessage = Extract<Block, { t: 'thread' }>['messages'][number];

/**
 * A chat that plays out like a real one: the other person "types" (animated
 * dots) before each message arrives, your own messages follow after a beat, and
 * the thread can end with them still typing.
 */
function ChatThread({ messages, typingLabel }: { messages: ThreadMessage[]; typingLabel?: string }) {
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  // Your own lines are never sent for you: they wait in the compose bar until you tap Send.
  const draft = shown < messages.length && messages[shown].from === 'you' ? messages[shown] : undefined;
  useEffect(() => {
    if (shown >= messages.length) {
      setTyping(!!typingLabel);
      return;
    }
    const next = messages[shown];
    if (next.from === 'you') {
      setTyping(false);
      return;
    }
    setTyping(true);
    const t = setTimeout(
      () => {
        setTyping(false);
        setShown((n) => n + 1);
      },
      Math.min(2200, 700 + next.text.length * 30),
    );
    return () => clearTimeout(t);
  }, [shown, messages, typingLabel]);

  const nextThem = shown < messages.length ? messages[shown] : messages.filter((m) => m.from === 'them').slice(-1)[0];
  return (
    <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
      {messages.slice(0, shown).map((m, i) => (
        <BlockView key={i} block={{ t: 'chat', from: m.from, name: m.name ?? '', text: m.text, image: m.image }} go={() => {}} />
      ))}
      {typing && (
        <View style={{ gap: 4 }}>
          <View style={styles.chatRow}>
            {nextThem?.image && <Image source={images[nextThem.image]} style={styles.chatAvatar} />}
            <TypingDots />
          </View>
          {shown >= messages.length && !!typingLabel && <Text style={[type.caption, { color: colors.muted, marginLeft: 40 }]}>{typingLabel}</Text>}
        </View>
      )}
      {draft && (
        <View style={styles.compose}>
          <Text style={[type.body, { color: colors.black, flex: 1 }]} accessibilityLabel={`Your message: ${draft.text}`}>
            {draft.text}
          </Text>
          <Pressable onPress={() => setShown((n) => n + 1)} accessibilityRole="button" accessibilityLabel="Send message">
            {({ pressed }) => (
              <Raised radius={20} offset={3} pressed={pressed} style={styles.sendButton}>
                <Icon name="send" size={18} />
              </Raised>
            )}
          </Pressable>
        </View>
      )}
    </View>
  );
}

/** "Offer expires in 04:59" — false urgency, counting down for real (and restarting). */
function Countdown({ text, from }: { text: string; from: number }) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s <= 1 ? from : s - 1)), 1000);
    return () => clearInterval(id);
  }, [from]);
  return (
    <View style={styles.banner}>
      <Icon name="clock" size={20} />
      <Text style={[type.labelSmall, { color: colors.black, fontVariant: ['tabular-nums'] }]}>
        {text} {formatClock(left)}
      </Text>
    </View>
  );
}

/** 10B: the forced five-second wait, which advances on its own. */
function Gate({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [left, setLeft] = useState(seconds);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (left === 0) done.current();
  }, [left]);
  return (
    <View style={[styles.box, { backgroundColor: colors.yellow }]}>
      <Text style={[styles.serif, { color: colors.black }]}>
        {left} {left === 1 ? 'second.' : 'seconds.'}
      </Text>
      <Text style={[type.body, { color: colors.black }]}>Take a breath. We’ll take the attention.</Text>
      <View style={styles.track}>
        <View style={[styles.trackFill, { width: `${((seconds - left) / seconds) * 100}%` }]} />
      </View>
    </View>
  );
}

/** 11: bingo ticks only the patterns this run actually hit. */
function Bingo({ items }: { items: { label: string; seenOn: ScreenId[] }[] }) {
  const { visited } = useSession();
  const hits = items.filter((i) => i.seenOn.some((s) => visited.includes(s))).length;
  return (
    <View style={{ gap: 8 }}>
      <Text style={[type.small, { color: colors.muted }]}>
        You ran into {hits} of {items.length}.{hits === items.length ? ' Full card. Congratulations, sort of.' : ''}
      </Text>
      <View style={styles.bingo}>
        {items.map((item) => {
          const hit = item.seenOn.some((s) => visited.includes(s));
          return (
            <View key={item.label} style={[styles.bingoCell, !hit && styles.bingoMiss]} accessibilityLabel={`${item.label}: ${hit ? 'seen' : 'not seen'}`}>
              <View style={{ flexShrink: 0, opacity: hit ? 1 : 0 }}>
                <Icon name="check" size={14} strokeWidth={2.8} />
              </View>
              <Text style={[type.caption, { fontFamily: fonts.bold, fontSize: 10.5, color: hit ? colors.black : colors.muted }]} numberOfLines={2}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** 11: what this particular run cost you. */
function Journey() {
  const { revealTaps, taps, visits, visited, kept } = useSession();
  const ads = useAdsOpened();
  const rows: [string, string][] = [
    ['Taps', String(revealTaps ?? taps)],
    ['Screens seen', `${visited.length} different, ${visits} in total`],
    ['Times we kept you', kept === 0 ? 'Never. Impressive.' : String(kept)],
    ['Ads opened', ads === 0 ? 'None' : `${ads} (≈ $${(ads * 0.02).toFixed(2)} for us)`],
  ];
  return (
    <View style={styles.kv}>
      {rows.map(([k, v]) => (
        <View key={k} style={styles.kvRow}>
          <Text style={[type.body, { color: colors.muted, flex: 1 }]}>{k}</Text>
          <Text style={[type.labelSmall, { color: colors.black, flex: 1.3 }]}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

/** 12A: the fair cancellation against the run you just had. */
function Compare() {
  const { revealTaps, elapsed } = useSession();
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View style={[styles.box, styles.stat, { flex: 1, backgroundColor: colors.lavender }]}>
        <Text style={[type.caption, { color: colors.black }]}>THIS WAY</Text>
        <Text style={[type.name, { color: colors.black }]}>1 tap</Text>
      </View>
      <View style={[styles.box, styles.stat, { flex: 1, backgroundColor: colors.yellow }]}>
        <Text style={[type.caption, { color: colors.black }]}>HEARTBOUND’S WAY</Text>
        <Text style={[type.name, { color: colors.black }]}>{revealTaps ?? '–'} taps</Text>
        <Text style={[type.caption, { color: colors.black }]}>{formatLong(elapsed)}</Text>
      </View>
    </View>
  );
}

/**
 * DONE: the final cancellation. The hidden counter stops here and its two
 * numbers count up from zero, so you finally see what the whole time cost.
 */
function FinalCount() {
  const { elapsed, revenue, revealTaps, taps } = useSession();
  const [p, setP] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - start) / 1600);
      setP(1 - Math.pow(1 - k, 3));
      if (k >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.box, styles.stat, { backgroundColor: colors.lavender }]}>
        <Text style={[type.caption, { color: colors.black }]}>TIME IT TOOK YOU TO LEAVE</Text>
        <Text style={[styles.serif, { fontSize: 34, lineHeight: 40, color: colors.black, fontVariant: ['tabular-nums'] }]}>{formatLong(Math.round(elapsed * p))}</Text>
        <Text style={[type.small, { color: colors.black }]}>{revealTaps ?? taps} {(revealTaps ?? taps) === 1 ? 'tap' : 'taps'}. A fair app needs one.</Text>
      </View>
      <View style={[styles.box, styles.stat, { backgroundColor: colors.yellow }]}>
        <Text style={[type.caption, { color: colors.black }]}>WHAT HEARTBOUND EARNED MEANWHILE</Text>
        <Text style={[styles.serif, { fontSize: 34, lineHeight: 40, color: colors.black, fontVariant: ['tabular-nums'] }]}>{formatMoney(revenue * p)}</Text>
        <Text style={[type.small, { color: colors.black }]}>From your attention alone. Simulated, but not by much.</Text>
      </View>
    </View>
  );
}

/** KEEP: count the times the prominent button won. */
function KeptCount() {
  const { kept } = useSession();
  if (kept <= 1) return null;
  return (
    <Text style={[type.labelSmall, { color: colors.black }]}>
      That’s {kept} times now. We’re keeping count, even if you aren’t.
    </Text>
  );
}

function Stats() {
  const { elapsed, revenue } = useSession();
  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.box, styles.stat, { backgroundColor: colors.lavender }]}>
        <Text style={[type.caption, { color: colors.black }]}>YOUR TIME</Text>
        <Text style={[type.name, { color: colors.black }]}>{formatLong(elapsed)}</Text>
      </View>
      <View style={[styles.box, styles.stat, { backgroundColor: colors.yellow }]}>
        <Text style={[type.caption, { color: colors.black }]}>OUR SIMULATED REVENUE</Text>
        <Text style={[type.name, { color: colors.black }]}>{formatMoney(revenue)}</Text>
      </View>
    </View>
  );
}

/** Body of the mobile "My profile" card (frame 86:3738). */
function ProfileCardBody({ go }: { go: Go }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Image source={images.alex} style={styles.alex} accessibilityLabel="Alex" />
        <View style={{ flex: 1, gap: 4 }}>
          {/* docs/UI_DECISIONS.md "Profile edits": the Premium badge keeps its lavender outline. */}
          <Pill label="PREMIUM" style={{ backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.lavender }} />
          <Text style={[type.name, { color: colors.black }]}>Alex Morgan, 28</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="pin" size={14} strokeWidth={2} color={colors.locationPin} />
            <Text style={[type.caption, { color: colors.black }]}>Vienna, Austria</Text>
          </View>
          <Text style={[type.body, { fontFamily: fonts.medium, color: colors.subtitle }]}>Good conversation. A little chemistry.</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            <Pill label="Art" />
            <Pill label="City walks" />
            <Pill label="Coffee" />
          </View>
        </View>
      </View>

      <View style={{ gap: 4, marginTop: 4 }}>
        <Text style={[type.body, { color: colors.black }]}>Profile 87% complete</Text>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: '87%' }]} />
        </View>
      </View>

      <Button label="Discover people" variant="yellow" icon="chevron" onPress={() => go('DISCOVER')} style={{ marginTop: 4 }} />

      <View style={styles.divider} />
      <Text style={[type.caption, { color: colors.muted }]}>ACCOUNT & PREFERENCES</Text>
      <MenuRow
        label="Edit profile"
        icon="pencil"
        onPress={() => {
          openAd();
          go('AD');
        }}
      />
      <MenuRow label="Love settings" sub="Preferences, privacy and membership" icon="sliders" onPress={() => go('P1')} />
      <MenuRow label="Help Centre" icon="info" onPress={() => go('08')} />
    </View>
  );
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/**
 * 07A: the prototype's onscreen keyboard. Every letter or Space reveals the next
 * character of Heartbound's own 5-word script; Delete removes one. On the web
 * (and with a hardware keyboard) letter, number and punctuation keys work too.
 */
function ScriptedKeyboard({ go }: { go: Go }) {
  const survey = useSurvey();
  const { type: reveal, erase } = survey;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        erase();
      } else if (e.key.length === 1) {
        e.preventDefault();
        reveal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reveal, erase]);

  return (
    <View style={{ gap: 10 }}>
      <Text style={[type.label, { color: colors.black }]}>Your reason · at least {WORDS_REQUIRED} words</Text>
      <View style={styles.textArea} accessibilityLabel="Your reason" accessibilityHint="Each key reveals the next word of a prewritten script">
        <Text style={[type.body, { color: colors.black }]}>
          {survey.text}
          <Text style={{ color: colors.lavender }}>|</Text>
        </Text>
      </View>
      <Text style={[type.caption, { color: colors.muted }]}>
        {survey.words} / {WORDS_REQUIRED} words
      </Text>
      {!!survey.validation && <Text style={[type.small, { color: '#be123c' }]}>{survey.validation}</Text>}

      <View style={styles.keys}>
        {KEY_ROWS.map((row) => (
          <View key={row} style={styles.keyRow}>
            {row.split('').map((k) => (
              <Pressable key={k} onPress={reveal} accessibilityRole="keyboardkey" accessibilityLabel={k} style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.lavender }]}>
                <Text style={[type.labelSmall, { color: colors.black }]}>{k}</Text>
              </Pressable>
            ))}
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={reveal} accessibilityRole="keyboardkey" style={({ pressed }) => [styles.wideKey, { flex: 2.8 }, pressed && { backgroundColor: colors.lavender }]}>
            <Text style={[type.labelSmall, { color: colors.black }]}>Space</Text>
          </Pressable>
          <Pressable onPress={erase} accessibilityRole="keyboardkey" style={({ pressed }) => [styles.wideKey, { flex: 1 }, pressed && { backgroundColor: colors.lavender }]}>
            <Text style={[type.labelSmall, { color: colors.black }]}>Delete</Text>
          </Pressable>
        </View>
      </View>

      {survey.complete ? (
        <Button label="Save and return to the survey" variant="yellow" onPress={() => go('07')} />
      ) : (
        <Pressable onPress={survey.submitTooEarly} accessibilityRole="button" accessibilityState={{ disabled: true }}>
          <Button label="Save and return to the survey" variant="disabled" note={`Unlocks at ${WORDS_REQUIRED} words.`} />
        </Pressable>
      )}
      <Button
        label="Choose a different reason"
        variant="link"
        onPress={() => {
          survey.setAnswer('reason', undefined);
          go('07');
        }}
      />
    </View>
  );
}

/** INTRO: "Your mission" card. Starting resets the counter and the survey, like the prototype. */
function MissionCard({ go }: { go: Go }) {
  const { restart } = useSession();
  return (
    <View style={styles.mission}>
      <Text style={[type.caption, { color: colors.muted }]}>YOUR MISSION</Text>
      <Text style={[type.title, { fontSize: 40, lineHeight: 44, color: colors.black }]} accessibilityRole="header">
        Cancel your{'\n'}subscription.
      </Text>
      <Text style={[type.body, { color: colors.muted }]}>You’re Alex. You’ve decided to leave Heartbound. Make it official.</Text>
      <View style={styles.plan}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="heart" color={colors.yellow} />
          <Text style={[type.caption, { color: colors.white }]}>HEARTBOUND PREMIUM</Text>
        </View>
        <Text style={[type.name, { color: colors.yellow }]}>$9.99 / month</Text>
        <Text style={[type.caption, { color: colors.white }]}>ACTIVE · Renews automatically</Text>
      </View>
      <View style={{ gap: 4 }}>
        <Text style={[type.caption, { color: colors.muted }]}>THE FINISH LINE</Text>
        <Text style={[type.label, { color: colors.black }]}>A confirmed cancellation.</Text>
      </View>
      <View style={styles.hint}>
        <Text style={[type.caption, { color: colors.black }]}>YOUR PATH STAYS VISIBLE</Text>
        <Text style={[type.body, { color: colors.black }]}>Use the breadcrumb above to see where you are and revisit a parent section.</Text>
      </View>
      <Button
        label="Start cancellation"
        variant="white"
        icon="chevron"
        onPress={() => {
          restart();
          resetAds();
          go({ resetAll: true, to: 'P0' });
        }}
      />
      <Text style={[type.caption, { color: colors.muted }]}>Fictional subscription. No real charges or personal data.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Information surfaces are flat: tinted fill, no ink outline, no shadow.
  box: { borderRadius: radius[20], padding: 16, gap: 6 },
  serif: { fontFamily: fonts.brand, fontSize: 40, lineHeight: 46 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  compose: {
    marginTop: 4,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.field,
    borderRadius: 26,
    backgroundColor: colors.white,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  // Form controls (choices, inputs, menu rows) use a light rule. Ink outlines are for buttons.
  option: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.field,
    borderRadius: radius[12],
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionChecked: { borderColor: colors.black, backgroundColor: colors.pale },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.black },
  scaleDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.field,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.field,
    borderRadius: radius[12],
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  price: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  banner: {
    backgroundColor: colors.coral,
    borderRadius: radius[12],
    paddingHorizontal: 14,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bubble: { borderRadius: radius[20], paddingHorizontal: 14, paddingVertical: 10, gap: 4, maxWidth: '80%' },
  bubbleThem: { backgroundColor: colors.pale, alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleYou: { backgroundColor: colors.lavender, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  chatRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '88%' },
  chatAvatar: { width: 32, height: 32, borderRadius: 16 },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.field },
  samPhoto: { width: '100%', height: 156, borderRadius: radius[20] },
  menuRow: {
    height: 48,
    borderWidth: 1.5,
    borderColor: colors.field,
    borderRadius: radius[12],
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  kv: { backgroundColor: colors.white, borderRadius: radius[20], padding: 16, gap: 12 },
  kvRow: { flexDirection: 'row', gap: 12 },
  bingo: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bingoCell: {
    width: '31.5%',
    minHeight: 48,
    borderRadius: radius[12],
    backgroundColor: colors.pale,
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: 'center',
    gap: 3,
  },
  stat: { minHeight: 84, justifyContent: 'center' },
  bingoMiss: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.field, borderStyle: 'dashed' },
  // One overlapping row, like a "liked by" stack, so the screen fits without scrolling.
  admirers: { flexDirection: 'row' },
  admirer: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: colors.paper },
  textArea: {
    minHeight: 88,
    borderWidth: 2,
    borderColor: colors.lavender,
    borderRadius: radius[12],
    backgroundColor: colors.white,
    padding: 12,
  },
  keys: { gap: 6 },
  keyRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  key: {
    flex: 1,
    maxWidth: 34,
    height: 34,
    borderWidth: 2,
    borderColor: colors.black,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wideKey: {
    height: 36,
    borderWidth: 2,
    borderColor: colors.black,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mission: { backgroundColor: colors.paper, borderRadius: radius[24], padding: 20, gap: 14 },
  plan: { backgroundColor: colors.black, borderRadius: radius[20], padding: 16, gap: 8 },
  hint: { backgroundColor: colors.yellow, borderRadius: radius[12], padding: 12, gap: 6 },
  wideImage: { width: '100%', height: 170, borderRadius: radius[20] },
  track: { height: 12, borderRadius: radius.pill, backgroundColor: colors.disabled, overflow: 'hidden' },
  trackFill: { height: 12, borderRadius: radius.pill, backgroundColor: colors.lavender },
  divider: { height: 1, backgroundColor: colors.muted, opacity: 0.4, marginVertical: 4 },
  alex: { width: 128, height: 150, borderRadius: radius[20] },
});
