import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { START_SCREEN } from './data/screens';
import type { ScreenId, Target } from './data/types';
import { useSession } from './session';
import { useSurvey } from './survey';

/** Direction of the last navigation, so a screen can slide in from the right side. */
export let navDirection: 'forward' | 'back' = 'forward';

export const hrefFor = (id: ScreenId) => `/screen/${id}` as const;

/** The navigator the screens use: Expo Router in the app, an in-memory stack in the single-file web build. */
export type Navigator = {
  push: (id: ScreenId) => void;
  back: () => void;
};

const NavContext = createContext<Navigator | null>(null);

export const NavProvider = NavContext.Provider;

/** Expo Router–backed navigator for the app. */
export function RouterNavProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const nav = useMemo<Navigator>(
    () => ({
      push: (id) => router.push(hrefFor(id)),
      back: () => {
        if (router.canGoBack()) router.back();
        else router.replace(hrefFor(START_SCREEN));
      },
    }),
    [router],
  );
  return <NavContext.Provider value={nav}>{children}</NavContext.Provider>;
}

/**
 * Navigate like the Figma prototype: every tap pushes the next screen, and
 * "Previous screen (native Back)" pops the stack (same as the Android back
 * button or the iOS swipe-back gesture). Conditional and reset targets read
 * and clear the exit-survey explanation, like the prototype's variables.
 */
export function useGo(currentId?: ScreenId) {
  const nav = useContext(NavContext);
  if (!nav) throw new Error('useGo must be used inside a NavProvider');
  const survey = useSurvey();
  const { tap } = useSession();
  return useCallback(
    (to: Target | undefined) => {
      if (!to) return;
      tap();
      navDirection = to === 'back' ? 'back' : 'forward';
      if (to === 'back') {
        nav.back();
        return;
      }
      let id: ScreenId;
      if (typeof to === 'string') id = to;
      else if ('resetAll' in to) {
        survey.resetAll();
        id = to.to;
      } else if ('reset' in to) {
        survey.reset();
        id = to.to;
      } else id = survey.complete ? to.ifComplete : to.otherwise;
      if (id === currentId) return; // "Current navigation item / No transition"
      nav.push(id);
    },
    [nav, currentId, survey, tap],
  );
}
