import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSession } from '../session';
import { useSurvey, WORDS_REQUIRED, type Answers, type Feature, type Offers, type Reason } from '../survey';
import { colors, fonts, radius, type } from '../theme';
import type { ScreenId, Target } from '../data/types';
import { Button } from './ui';

type Go = (to: Target | undefined) => void;

const ERROR = '#be123c';

const REASONS: { key: Reason; label: string; rejectedOn?: ScreenId }[] = [
  { key: 'cost', label: 'It costs too much.', rejectedOn: '07Cost' },
  { key: 'unused', label: 'I never use it.', rejectedOn: '07Unused' },
  { key: 'better', label: 'I found something better.', rejectedOn: '07R' },
  { key: 'other', label: 'Other (specify)' },
];
const FEATURES: { key: Feature; label: string }[] = [
  { key: 'likes', label: 'Unlimited likes' },
  { key: 'boosts', label: 'Profile boosts' },
  { key: 'none', label: 'None of them' },
];
const OFFERS: { key: Offers; label: string }[] = [
  { key: 'yes', label: 'Yes, please' },
  { key: 'good', label: 'Only good ones' },
  { key: 'less', label: 'Less often' },
];

/** What is still missing or "wrong", per question. Low ratings and "None of them" pass here and fail later (07B). */
function missing(a: Answers, scriptDone: boolean) {
  return {
    reason: !a.reason ? 'Choose a reason.' : a.reason === 'other' && !scriptDone ? `Your explanation needs ${WORDS_REQUIRED} words.` : '',
    rating: a.rating === undefined ? 'Rate Premium from 0 to 10.' : '',
    feature: !a.feature ? 'Pick the feature you’ll miss.' : '',
    joined: a.joined.trim().length < 3 ? 'Tell us when you joined.' : '',
    confirm: a.confirm.trim() === '' ? 'Type CANCEL to confirm.' : a.confirm !== 'CANCEL' ? 'Type CANCEL exactly, in capital letters.' : '',
    offers: !a.offers ? 'Choose how often we may contact you.' : '',
  };
}

/**
 * 07: the exit survey as a real form. Answers are kept while you go back and
 * forth; Submit decides where you end up, like the prototype's branches:
 * a rejectable reason → its rejection screen, "Other" → the scripted
 * explanation (07A), a rating below 7 or "None of them" → 07B, else → 07D.
 * Reasons that were already rejected stay greyed out, so only "Other" is left in the end.
 */
export function SurveyForm({ go }: { go: Go }) {
  const s = useSurvey();
  const { visited } = useSession();
  const a = s.answers;
  const errors = missing(a, s.complete);
  const open = Object.values(errors).filter(Boolean).length;
  const show = (key: keyof typeof errors) => (s.attempted ? errors[key] : '');

  const KEYS = ['reason', 'rating', 'feature', 'joined', 'confirm', 'offers'] as const;
  const page = Math.min(s.page, KEYS.length - 1);
  const lastPage = page === KEYS.length - 1;

  const submit = () => {
    s.setAttempted(true);
    if (a.reason && a.reason !== 'other') {
      const r = REASONS.find((x) => x.key === a.reason)!;
      s.setAnswer('reason', undefined);
      s.setPage(0);
      go(r.rejectedOn);
      return;
    }
    const firstOpen = KEYS.findIndex((k) => errors[k]);
    if (firstOpen >= 0) {
      s.setPage(firstOpen);
      return;
    }
    if ((a.rating ?? 0) < 7 || a.feature === 'none') {
      s.setPage((a.rating ?? 0) < 7 ? 1 : 2);
      go('07B');
      return;
    }
    go('07D');
  };

  const questions = [
    <Question key="reason" n="01" text="Why are you leaving?" error={show('reason')}>
      {REASONS.map((r) => {
        const rejected = !!r.rejectedOn && visited.includes(r.rejectedOn);
        return (
          <Choice
            key={r.key}
            label={r.label}
            note={rejected ? 'Not accepted' : r.key === 'other' && a.reason === 'other' ? `${s.words} / ${WORDS_REQUIRED} words · Edit` : undefined}
            selected={a.reason === r.key}
            disabled={rejected}
            onPress={() => {
              s.setAnswer('reason', r.key);
              if (r.key === 'other' && !s.complete) go('07A');
            }}
          />
        );
      })}
      {a.reason === 'other' && !!s.text && <Text style={[type.small, { color: colors.muted }]}>“{s.text}”</Text>}
    </Question>,
    <Question key="rating" n="02" text="How much did you love Premium?" error={show('rating')}>
      <View style={styles.scale}>
        {Array.from({ length: 11 }, (_, i) => (
          <Pressable
            key={i}
            onPress={() => s.setAnswer('rating', i)}
            accessibilityRole="radio"
            accessibilityState={{ selected: a.rating === i }}
            accessibilityLabel={`Rate ${i}`}
            style={[styles.dot, a.rating === i && styles.dotOn]}
          >
            <Text style={[type.labelSmall, { color: colors.black }]}>{i}</Text>
          </Pressable>
        ))}
      </View>
    </Question>,
    <Question key="feature" n="03" text="Which feature will you miss the most?" error={show('feature')}>
      {FEATURES.map((f) => (
        <Choice key={f.key} label={f.label} selected={a.feature === f.key} onPress={() => s.setAnswer('feature', f.key)} />
      ))}
    </Question>,
    <Question key="joined" n="04" text="When did you join?" error={show('joined')}>
      <Field value={a.joined} onChange={(v) => s.setAnswer('joined', v)} placeholder="Month / year" />
    </Question>,
    <Question key="confirm" n="05" text="Type CANCEL to confirm." error={show('confirm')}>
      <Field value={a.confirm} onChange={(v) => s.setAnswer('confirm', v)} placeholder="Type here…" autoCapitalize="none" />
    </Question>,
    <Question key="offers" n="06" text="Would you like future offers?" error={show('offers')}>
      {OFFERS.map((o) => (
        <Choice key={o.key} label={o.label} selected={a.offers === o.key} onPress={() => s.setAnswer('offers', o.key)} />
      ))}
    </Question>,
  ];

  // One question per screen, like a mobile form: no scrolling, and a clear "n of 6".
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.pager} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: KEYS.length, now: page + 1 }}>
        {KEYS.map((k, i) => (
          <Pressable key={k} onPress={() => s.setPage(i)} accessibilityLabel={`Question ${i + 1}`} hitSlop={4} style={{ flex: 1 }}>
            <View style={[styles.pagerDot, i <= page && { backgroundColor: colors.black }, s.attempted && errors[k] && { backgroundColor: ERROR }]} />
          </Pressable>
        ))}
      </View>
      <Text style={[type.caption, { color: colors.muted }]}>
        QUESTION {page + 1} OF {KEYS.length} · {open ? `${KEYS.length - open} answered` : 'all answered'}
      </Text>
      {questions[page]}
      {lastPage ? (
        <Button label="Submit my cancellation request" variant="yellow" onPress={submit} />
      ) : (
        <Button label="Next question" variant="white" onPress={() => s.setPage(page + 1)} />
      )}
      {page > 0 && <Button label="Previous question" variant="link" onPress={() => s.setPage(page - 1)} />}
      {s.attempted && open > 0 && lastPage && (
        <Text style={[type.small, { color: ERROR }]}>
          {open === 1 ? '1 question still needs' : `${open} questions still need`} an answer.
        </Text>
      )}
    </View>
  );
}

/** 07D: the answers you actually gave, read back. */
export function SurveySummary() {
  const s = useSurvey();
  const a = s.answers;
  const label = <T extends string>(list: { key: T; label: string }[], k?: T) => list.find((x) => x.key === k)?.label ?? '—';
  const rows = [
    `1. ${label(REASONS, a.reason)}`,
    `2. Premium rating: ${a.rating ?? '—'} / 10.`,
    `3. Feature missed: ${label(FEATURES, a.feature).toLowerCase()}.`,
    `4. Joined: ${a.joined.trim() || '—'}.`,
    `5. Confirmation: ${a.confirm || '—'}.`,
    `6. Future offers: ${label(OFFERS, a.offers).toLowerCase()}.`,
    `7. Explanation: ${s.words} / ${WORDS_REQUIRED} words.`,
  ];
  return (
    <View style={styles.summary}>
      <Text style={[type.labelSmall, { color: colors.black }]}>YOUR REQUIRED ANSWERS</Text>
      <Text style={[type.body, { color: colors.black }]}>{rows.join('\n')}</Text>
    </View>
  );
}

function Question({ n, text, error, children }: { n: string; text: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={[type.labelSmall, { color: colors.black, marginTop: 6 }]}>
        {n}  {text}
      </Text>
      {children}
      {!!error && <Text style={[type.small, { color: ERROR }]}>{error}</Text>}
    </View>
  );
}

function Choice({ label, note, selected, disabled, onPress }: { label: string; note?: string; selected?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      style={({ pressed }) => [styles.option, selected && styles.optionOn, disabled && styles.optionOff, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.radio, disabled && { borderColor: colors.disabledText }]}>{selected && <View style={styles.radioDot} />}</View>
      <Text style={[type.labelSmall, { flex: 1, color: disabled ? colors.disabledText : colors.black }, disabled && { textDecorationLine: 'line-through' }]}>{label}</Text>
      {!!note && <Text style={[type.caption, { color: disabled ? ERROR : colors.muted }]}>{note}</Text>}
    </Pressable>
  );
}

function Field({ value, onChange, placeholder, autoCapitalize }: { value: string; onChange: (v: string) => void; placeholder: string; autoCapitalize?: 'none' }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      autoCapitalize={autoCapitalize}
      autoCorrect={false}
      style={[styles.input, type.body, { color: colors.black }]}
    />
  );
}

const styles = StyleSheet.create({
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
  optionOn: { borderColor: colors.black, backgroundColor: colors.pale },
  optionOff: { backgroundColor: '#f4f4f5' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.black },
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dot: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: colors.field, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: colors.lavender, borderColor: colors.black },
  input: { minHeight: 48, borderWidth: 1.5, borderColor: colors.field, borderRadius: radius[12], backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: fonts.regular },
  pager: { flexDirection: 'row', gap: 4 },
  pagerDot: { height: 4, borderRadius: 2, backgroundColor: colors.field },
  summary: { borderRadius: radius[20], padding: 16, gap: 6, backgroundColor: colors.white },
});
