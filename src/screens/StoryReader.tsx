import { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { STORY_ENTRIES } from '../lib/content';
import { speak, stopSpeaking } from '../audio/speech';
import { actions } from '../state/store';
import { STARS_PER_STORY } from '../config';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay } from '../state/owl';
import { PHRASES } from '../data/phrases';
import { pick } from '../lib/hebrew';
import { navigate } from '../lib/router';
import { Mascot } from '../components/Mascot';

export function StoryReader({ id }: { id: string }) {
  const story = STORY_ENTRIES.find((s) => s.id === id) ?? STORY_ENTRIES[0];
  const [page, setPage] = useState(0);
  const [hl, setHl] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const [finished, setFinished] = useState(false);
  const cancel = useRef(false);
  const p = story.pages[page];
  const words = p.text.split(/\s+/);

  useEffect(() => {
    cancel.current = true;
    stopSpeaking();
    setHl(null);
    setReading(false);
  }, [page, id]);
  useEffect(() => () => stopSpeaking(), []);

  const readAll = async () => {
    cancel.current = false;
    setReading(true);
    for (let i = 0; i < words.length; i++) {
      if (cancel.current) break;
      setHl(i);
      await speak(words[i], { interrupt: false });
      await new Promise((r) => setTimeout(r, 120));
    }
    setHl(null);
    setReading(false);
  };

  const next = () => {
    sfx.flip();
    if (page < story.pages.length - 1) setPage(page + 1);
    else {
      setFinished(true);
      actions.markStory(story.id);
      actions.addStars(STARS_PER_STORY);
      actions.addNikudXp(story.vowels, 2);
      celebrate();
      sfx.win();
      owlSay(pick(PHRASES.storyDone), 'happy');
    }
  };

  if (finished)
    return (
      <div className="screen">
        <TopBar title={<span className="nikud">{story.title}</span>} back="stories" />
        <div className="round-complete pop-in" data-testid="story-done">
          <Mascot mood="happy" size={170} animKey={2} />
          <div className="big-stars">{'⭐'.repeat(STARS_PER_STORY)}</div>
          <div className="row">
            <button className="big-btn green" onClick={() => { setFinished(false); setPage(0); }}>
              🔄
            </button>
            <button className="big-btn" onClick={() => navigate('stories')}>📚</button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="screen story-screen">
      <TopBar title={<span className="nikud">{story.title}</span>} back="stories" />
      <div className="story-page pop-in" key={page}>
        <div className="story-illu">{p.emoji}</div>
        <p className="story-text nikud" data-testid="story-text">
          {words.map((w, i) => (
            <button
              key={i}
              className={`word ${hl === i ? 'hl' : ''}`}
              onClick={() => {
                cancel.current = true;
                setHl(i);
                sfx.tap();
                void speak(w).then(() => setHl((h) => (h === i ? null : h)));
              }}
              data-testid="story-word"
            >
              {w}
            </button>
          ))}
        </p>
      </div>
      <div className="story-controls">
        <button className="icon-btn" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="הקודם">
          ➜
        </button>
        <button className="big-btn" onClick={readAll} disabled={reading} data-testid="read-along">
          ▶️ 🔊
        </button>
        <span className="page-dots">
          {story.pages.map((_, i) => (
            <span key={i} className={`dot ${i === page ? 'on' : ''}`} />
          ))}
        </span>
        <button className="icon-btn green" onClick={next} aria-label="הבא" data-testid="story-next">
          ⬅
        </button>
      </div>
    </div>
  );
}
