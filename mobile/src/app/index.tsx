import { ScreenView } from '../components/ScreenView';
import { screens, START_SCREEN } from '../data/screens';

/** The journey starts on the introduction, "Your mission". */
export default function Index() {
  return <ScreenView screen={screens[START_SCREEN]} />;
}
