import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { Home } from './screens/Home';
import { Letters } from './screens/Letters';
import { LetterDetail } from './screens/LetterDetail';
import { Nikud } from './screens/Nikud';
import { NikudLesson } from './screens/NikudLesson';
import { Stories, SeriesScreen } from './screens/Stories';
import { StoryReader } from './screens/StoryReader';
import { GameRouter } from './screens/GameRouter';
import { Rewards } from './screens/Rewards';
import { MapScreen } from './screens/MapScreen';
import { Parent } from './screens/Parent';
import { Practice } from './screens/Practice';
import { Onboarding } from './screens/Onboarding';
import { OwlDock } from './components/OwlDock';
import { RewardLayer } from './components/RewardLayer';
import { useAppState } from './state/store';
import { configureSpeech, loadAudioManifest, stopSpeaking } from './audio/speech';
import { setSfxEnabled } from './audio/sfx';
import { owlClear } from './state/owl';
import { resetConfetti } from './lib/confetti';
import { UpdateBanner } from './components/UpdateBanner';
import { TeachLulu } from './screens/TeachLulu';

export default function App() {
  const route = useRoute();
  const { settings, profile } = useAppState();
  const [section, param] = route;

  useEffect(() => {
    configureSpeech({ rate: settings.speechRate, enabled: settings.voice });
    setSfxEnabled(settings.sfx);
  }, [settings.speechRate, settings.sfx, settings.voice]);
  useEffect(() => void loadAudioManifest(), []);
  useEffect(() => {
    stopSpeaking();
    owlClear();
    resetConfetti();
    window.scrollTo(0, 0);
  }, [route.join('/')]); // eslint-disable-line react-hooks/exhaustive-deps

  let screen;
  switch (section) {
    case 'letters':
      screen = param ? <LetterDetail id={param} /> : <Letters />;
      break;
    case 'nikud':
      screen = param ? <NikudLesson id={param} /> : <Nikud />;
      break;
    case 'stories':
      screen = !param ? <Stories /> : param.startsWith('series-') ? <SeriesScreen id={param.slice(7)} /> : <StoryReader key={param} id={param} />;
      break;
    case 'games':
      screen = <GameRouter id={param} />;
      break;
    case 'rewards':
      screen = <Rewards />;
      break;
    case 'map':
      screen = <MapScreen />;
      break;
    case 'parent':
      screen = <Parent />;
      break;
    case 'practice':
      screen = <Practice />;
      break;
    case 'teach':
      screen = <TeachLulu />;
      break;
    default:
      screen = <Home />;
  }
  if (!profile.onboarded) screen = <Onboarding />;
  const showDock = profile.onboarded && section && !['parent', 'practice', 'teach'].includes(section);
  return (
    <div className="app" dir="rtl">
      <UpdateBanner />
      {screen}
      {showDock && <OwlDock />}
      <RewardLayer />
    </div>
  );
}
