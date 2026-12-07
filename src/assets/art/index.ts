import type { SceneId } from '../../data/stories';

import bgHome from './bg-home.webp';
import bgGarden from './bg-garden.webp';
import bgSea from './bg-sea.webp';
import bgRoom from './bg-room.webp';
import bgSchool from './bg-school.webp';
import bgForest from './bg-forest.webp';
import bgNight from './bg-night.webp';
import bgRain from './bg-rain.webp';
import bgMoon from './bg-moon.webp';
import bgPrizes from './bg-prizes.webp';

import charGirl from './char-girl.webp';
import charBoy from './char-boy.webp';
import charElephant from './char-elephant.webp';
import charTurtle from './char-turtle.webp';
import charDad from './char-dad.webp';
import charMom from './char-mom.webp';
import charGrandpa from './char-grandpa.webp';
import charGrandma from './char-grandma.webp';
import charTeacher from './char-teacher.webp';
import charMonkey from './char-monkey.webp';
import charDog from './char-dog.webp';
import charCat from './char-cat.webp';
import charHedgehog from './char-hedgehog.webp';
import charRabbit from './char-rabbit.webp';
import charMouse from './char-mouse.webp';
import charBird from './char-bird.webp';
import charHorse from './char-horse.webp';
import charCamel from './char-camel.webp';
import charCow from './char-cow.webp';
import charFish from './char-fish.webp';
import charButterfly from './char-butterfly.webp';
import charAlien from './char-alien.webp';
import charOwl from './char-owl.webp';
import mascotLulu from '../mascot-lulu.webp';

export { bgHome, bgGarden, bgSea, bgRoom, bgSchool, bgForest, bgNight, bgRain, bgMoon, bgPrizes };
export { charGirl, charBoy };

export const ART_SCENES: Record<SceneId, string> = {
  garden: bgGarden,
  park: bgGarden,
  farm: bgGarden,
  party: bgPrizes,
  sea: bgSea,
  home: bgRoom,
  school: bgSchool,
  forest: bgForest,
  night: bgNight,
  rain: bgRain,
  moon: bgMoon,
  space: bgMoon,
  sky: bgGarden,
  desert: bgGarden,
};

export const ART_CHARS: Record<string, string> = {
  girl: charGirl,
  boy: charBoy,
  dad: charDad,
  mom: charMom,
  grandpa: charGrandpa,
  grandma: charGrandma,
  teacher: charTeacher,
  turtle: charTurtle,
  elephant: charElephant,
  monkey: charMonkey,
  dog: charDog,
  cat: charCat,
  owl: charOwl,
  fox: mascotLulu,
  hedgehog: charHedgehog,
  rabbit: charRabbit,
  horse: charHorse,
  camel: charCamel,
  cow: charCow,
  fish: charFish,
  butterfly: charButterfly,
  bird: charBird,
  alien: charAlien,
  mouse: charMouse,
};
