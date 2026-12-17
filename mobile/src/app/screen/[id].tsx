import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScreenView } from '../../components/ScreenView';
import { isScreenId, screens } from '../../data/screens';

export default function ScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!isScreenId(id)) return <Redirect href="/" />;
  return <ScreenView screen={screens[id]} />;
}
