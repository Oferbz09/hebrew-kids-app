import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { Home } from './screens/Home';
import { Letters } from './screens/Letters';
import { LetterDetail } from './screens/LetterDetail';
import { Nikud } from './screens/Nikud';
import { Stories } from './screens/Stories';
import { StoryReader } from './screens/StoryReader';
import { GameRouter } from './screens/GameRouter';
import { Rewards } from './screens/Rewards';
import { MapScreen } from './screens/MapScreen';
import { Parent } from './screens/Parent';
import { OwlDock } from './components/OwlDock';
import { RewardLayer } from './components/RewardLayer';
import { useAppState } from './state/store';
import { configureSpeech, loadAudioManifest, stopSpeaking } from './audio/speech';
import { setSfxEnabled } from './audio/sfx';
import { owlClear } from './state/owl';
import confetti from 'canvas-confetti';

export default function App() {
  const route = useRoute();
  const { settings } = useAppState();
  const [section, param] = route;

  useEffect(() => {
    configureSpeech({ rate: settings.speechRate });
    setSfxEnabled(settings.sfx);
  }, [settings.speechRate, settings.sfx]);
  useEffect(() => void loadAudioManifest(), []);
  useEffect(() => {
    stopSpeaking();
    owlClear();
    confetti.reset();
    window.scrollTo(0, 0);
  }, [route.join('/')]); // eslint-disable-line react-hooks/exhaustive-deps

  let screen;
  switch (section) {
    case 'letters':
      screen = param ? <LetterDetail id={param} /> : <Letters />;
      break;
    case 'nikud':
      screen = <Nikud />;
      break;
    case 'stories':
      screen = param ? <StoryReader id={param} /> : <Stories />;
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
    default:
      screen = <Home />;
  }
  const showDock = section && section !== 'parent';
  return (
    <div className="app" dir="rtl">
      {screen}
      {showDock && <OwlDock />}
      <RewardLayer />
    </div>
  );
}
