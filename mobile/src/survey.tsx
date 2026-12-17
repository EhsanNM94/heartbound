import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * The scripted "Other (specify)" explanation on 07A.
 *
 * In the prototype the player "types" on an on-screen keyboard, but every
 * letter or Space only reveals the next character of this fixed 40-word text.
 * Delete removes one character. Submitting is blocked until all 40 words are
 * revealed. Going back to edit keeps the progress; choosing "Other" again
 * starts fresh. (Figma variables `feedback/*`.)
 */
export const SCRIPT =
  'I’m not completely sure what I want right now. Maybe leaving Heartbound will make things easier, or maybe I’m just avoiding another chance to connect. Still, I’m choosing to leave, even though Heartbound clearly knows what is best for me.';

export const WORDS_REQUIRED = 40;

/** Words whose last character has been revealed. */
export function completedWords(revealed: number) {
  let words = 0;
  for (let i = 0; i < Math.min(revealed, SCRIPT.length); i++) {
    if (SCRIPT[i] !== ' ' && (i + 1 === SCRIPT.length || SCRIPT[i + 1] === ' ')) words++;
  }
  return words;
}

type Survey = {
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

  const value = useMemo<Survey>(() => {
    const words = completedWords(revealed);
    return {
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
  }, [revealed, validation, type, erase, submitTooEarly, reset]);

  return <SurveyContext.Provider value={value}>{children}</SurveyContext.Provider>;
}

export function useSurvey() {
  const ctx = useContext(SurveyContext);
  if (!ctx) throw new Error('useSurvey must be used inside SurveyProvider');
  return ctx;
}
