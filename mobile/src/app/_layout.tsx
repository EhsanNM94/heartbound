import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, DMSans_800ExtraBold } from '@expo-google-fonts/dm-sans';
import { Fraunces_900Black_Italic } from '@expo-google-fonts/fraunces';
import { SessionProvider } from '../session';
import { SurveyProvider } from '../survey';
import { RouterNavProvider } from '../navigation';
import { colors } from '../theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
    DMSans_800ExtraBold,
    Fraunces_900Black_Italic,
  });

  if (!loaded && !error) return null;

  return (
    <SessionProvider>
      <SurveyProvider>
        <RouterNavProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: colors.canvas },
            }}
          />
        </RouterNavProvider>
      </SurveyProvider>
    </SessionProvider>
  );
}
