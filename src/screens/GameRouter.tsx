import { BubblePop } from '../games/BubblePop';
import { Memory } from '../games/Memory';
import { Catch } from '../games/Catch';
import { Quiz } from '../games/Quiz';
import { chooseNikudQuestions, fillLetterQuestions, fillWordQuestions, pictureMatchQuestions } from '../games/quizzes';
import { Games } from './Games';

export function GameRouter({ id }: { id?: string }) {
  switch (id) {
    case 'bubbles':
      return <BubblePop />;
    case 'memory':
      return <Memory />;
    case 'catch':
      return <Catch />;
    case 'picture':
      return <Quiz key="picture" gameId="picture" title="🖼️" generate={pictureMatchQuestions} />;
    case 'letter':
      return <Quiz key="letter" gameId="letter" title="✏️" generate={fillLetterQuestions} />;
    case 'nikud':
      return <Quiz key="nikud" gameId="nikud" title="🎯" generate={chooseNikudQuestions} />;
    case 'sentence':
      return <Quiz key="sentence" gameId="sentence" title="📝" generate={fillWordQuestions} />;
    default:
      return <Games />;
  }
}
