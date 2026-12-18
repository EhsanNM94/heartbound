import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, DMSans_800ExtraBold } from '@expo-google-fonts/dm-sans';
import { Fraunces_900Black_Italic } from '@expo-google-fonts/fraunces';
import { ScreenView } from '../components/ScreenView';
import { screens, START_SCREEN } from '../data/screens';
import type { ScreenId } from '../data/types';
import { NavProvider, type Navigator } from '../navigation';
import { SessionProvider } from '../session';
import { SurveyProvider } from '../survey';
import { colors } from '../theme';

/**
 * Single-file web build: the same screens, with an in-memory navigation stack
 * instead of URL routes, so the page works when opened straight from disk.
 */
export default function StandaloneApp() {
  const [loaded, error] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, DMSans_800ExtraBold, Fraunces_900Black_Italic });
  const [stack, setStack] = useState<ScreenId[]>([START_SCREEN]);
  const nav = useMemo<Navigator>(
    () => ({
      push: (id) => setStack((s) => [...s, id]),
      back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : [START_SCREEN])),
    }),
    [],
  );
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  const top = stack[stack.length - 1];
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <SurveyProvider>
          <NavProvider value={nav}>
            <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.canvas }}>
              <ScreenView key={`${stack.length}-${top}`} screen={screens[top]} />
            </View>
          </NavProvider>
        </SurveyProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
