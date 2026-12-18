import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * The scripted "Other (specify)" explanation on 07A.
 *
 * The player "types" on an on-screen keyboard, but every letter or Space only
 * reveals the next character of this fixed 5-word text, which says the opposite
 * of a reason to leave (Anastasia, 2026-12-18; the Figma prototype used a
 * 40-word script). Delete removes one character. Submitting is blocked until
 * all 5 words are revealed. Going back to edit keeps the progress; choosing "Other" again
 * starts fresh. (Figma variables `feedback/*`.)
 */
export const SCRIPT = 'Please keep charging me. Forever.';

export const WORDS_REQUIRED = 5;

/** Words whose last character has been revealed. */
export function completedWords(revealed: number) {
  let words = 0;
  for (let i = 0; i < Math.min(revealed, SCRIPT.length); i++) {
    if (SCRIPT[i] !== ' ' && (i + 1 === SCRIPT.length || SCRIPT[i + 1] === ' ')) words++;
  }
  return words;
}

export type Reason = 'cost' | 'unused' | 'better' | 'other';
export type Feature = 'likes' | 'boosts' | 'none';
export type Offers = 'yes' | 'good' | 'less';

/** The 07 exit-survey form. Kept here because each screen remounts on navigation. */
export type Answers = {
  reason?: Reason;
  rating?: number;
  feature?: Feature;
  joined: string;
  confirm: string;
  offers?: Offers;
};

const EMPTY: Answers = { joined: '', confirm: '' };

type Survey = {
  answers: Answers;
  setAnswer: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  /** Submit was pressed at least once: unanswered questions now show an error. */
  attempted: boolean;
  setAttempted: (v: boolean) => void;
  /** Clears the whole form and the explanation. */
  resetAll: () => void;
  /** Which question (0-5) the one-question-per-screen form shows. */
  page: number;
  setPage: (n: number) => void;
  revealed: number;
  text: string;
  words: number;
  complete: boolean;
  /** Shown after pressing Submit too early. */
  validation: string;
  type: () => void;
  erase: () => void;
  submitTooEarly: () => void;
  reset: () => void;
};

const SurveyContext = createContext<Survey | null>(null);

export function SurveyProvider({ children }: { children: React.ReactNode }) {
  const [revealed, setRevealed] = useState(0);
  const [validation, setValidation] = useState('');
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [attempted, setAttempted] = useState(false);
  const [page, setPage] = useState(0);
  const setAnswer = useCallback(<K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value })), []);

  const type = useCallback(() => {
    setRevealed((n) => Math.min(SCRIPT.length, n + 1));
    setValidation('');
  }, []);
  const erase = useCallback(() => setRevealed((n) => Math.max(0, n - 1)), []);
  const submitTooEarly = useCallback(() => setValidation(`Please write all ${WORDS_REQUIRED} words before continuing.`), []);
  const reset = useCallback(() => {
    setRevealed(0);
    setValidation('');
  }, []);

  const resetAll = useCallback(() => {
    setRevealed(0);
    setValidation('');
    setAnswers(EMPTY);
    setAttempted(false);
    setPage(0);
  }, []);

  const value = useMemo<Survey>(() => {
    const words = completedWords(revealed);
    return {
      answers,
      setAnswer,
      attempted,
      setAttempted,
      resetAll,
      page,
      setPage,
      revealed,
      text: SCRIPT.slice(0, revealed),
      words,
      complete: revealed >= SCRIPT.length,
      validation,
      type,
      erase,
      submitTooEarly,
      reset,
    };
  }, [answers, setAnswer, attempted, resetAll, page, revealed, validation, type, erase, submitTooEarly, reset]);

  return <SurveyContext.Provider value={value}>{children}</SurveyContext.Provider>;
}

export function useSurvey() {
  const ctx = useContext(SurveyContext);
  if (!ctx) throw new Error('useSurvey must be used inside SurveyProvider');
  return ctx;
}
