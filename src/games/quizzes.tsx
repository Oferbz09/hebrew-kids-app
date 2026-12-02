import React from 'react';
/** Question generators for the quiz-style games. All respect the selected nikud. */
import type { Question } from './Quiz';
import type { VowelId } from '../data/nikud';
import { VOWEL_BY_ID } from '../data/nikud';
import { BASE_LETTERS, LETTER_BY_ID } from '../data/letters';
import { wordsFor, sentencesFor, type WordEntry } from '../lib/content';
import { DIFFICULTY } from '../config';
import { childLevel } from '../state/store';
import { activeLetters } from '../lib/content';

const roundLength = () => DIFFICULTY[childLevel()].quizLength;
import {
  clusters, fromFinal, isHebLetter, pick, sample, shuffle, stripNikud, toFinal, unitText, unitWithVowel, units, wordVowels,
  type Unit,
} from '../lib/hebrew';

const MATRES = new Set(['א', 'ה', 'ו', 'י']);
const HOMOPHONES: string[][] = [['א', 'ע'], ['ט', 'ת'], ['כ', 'ק'], ['ס', 'ש'], ['ח', 'כ'], ['ו', 'ב'], ['ה', 'א']];
const soundsLike = (a: string, b: string) => HOMOPHONES.some((g) => g.includes(a) && g.includes(b));
const HATAF = /[\u05B1-\u05B3]/;

/** Render a word, replacing the unit at `u` with custom content. */
function WordWithGap({ word, u, gap }: { word: string; u: Unit; gap: React.ReactNode }) {
  const cs = clusters(word);
  const skip = new Set([u.index, ...(u.mater ? [cs.indexOf(u.mater)] : [])]);
  return (
    <span className="quiz-word nikud">
      {cs.map((c, i) =>
        i === u.index ? (
          <span key={i} className="gap">{gap}</span>
        ) : skip.has(i) ? null : (
          <span key={i}>{c.text}</span>
        ),
      )}
    </span>
  );
}

function pickWords(vowels: VowelId[], n: number, filter: (w: WordEntry) => boolean = () => true): WordEntry[] {
  const pool = wordsFor(vowels).filter(filter);
  if (!pool.length) return [];
  const chosen = shuffle(pool).slice(0, Math.min(n, pool.length));
  return chosen;
}

// ---------------------------------------------------------------- missing letter
export function fillLetterQuestions(vowels: VowelId[]): Question[] {
  return pickWords(vowels, roundLength(), (w) => stripNikud(w.word).length >= 2).flatMap((w, qi) => {
    const q = (() => {
    const us = units(w.word);
    const cands = us.filter((u, k) => u.vowel !== null || (k === us.length - 1 && !MATRES.has(u.cluster.base)));
    const preferred = cands.filter((u) => u.vowel && vowels.includes(u.vowel));
    const u = pick(preferred.length ? preferred : cands);
    const isLast = u === us[us.length - 1] && !u.mater;
    const correct = u.cluster.base;
    const act = activeLetters();
    const base = act.length ? act : BASE_LETTERS.map((l) => l.id);
    const pool = base.filter((l) => l !== correct && !soundsLike(l, correct) && toFinal(l) !== correct);
    const letters = [correct, ...sample(pool, Math.min(3, pool.length)).map((l) => (isLast ? toFinal(l) : l))];
    if (letters.length < 2) return null;
    const vowelMarks = [...u.cluster.marks].filter((m) => /[\u05B0-\u05BB\u05C7]/.test(m)).join('');
    return {
      key: `fl${qi}${w.word}`,
      prompt: (
        <>
          <span className="quiz-emoji">{w.emoji}</span>
          <WordWithGap word={w.word} u={u} gap={<span className="gap-box">{'\u25CC' + vowelMarks}{u.mater?.text}</span>} />
        </>
      ),
      promptSay: w.word,
      solved: (
        <>
          <span className="quiz-emoji">{w.emoji}</span>
          <WordWithGap word={w.word} u={u} gap={<span className="gap-filled">{unitText(u)}</span>} />
        </>
      ),
      solvedSay: w.word,
      options: shuffle(letters).map((l) => ({ id: l, content: <span className="opt-letter">{l}</span>, correct: l === correct, say: LETTER_BY_ID[fromFinal(l)]?.name ?? l })),
      vowels: wordVowels(w.word),
      optionClass: 'letters',
    };
    })();
    return q ? [q] : [];
  });
}

// ---------------------------------------------------------------- choose the nikud
export function chooseNikudQuestions(vowels: VowelId[]): Question[] {
  const ok = (u: Unit) => u.vowel !== null && !HATAF.test(u.cluster.marks) && isHebLetter(u.cluster.base) && !(u.vowel === 'shuruk' && !u.mater);
  return pickWords(vowels, roundLength(), (w) => units(w.word).some((u, k, a) => ok(u) && !(u.vowel === 'shva' && k === a.length - 1))).flatMap((w, qi) => {
    const q = (() => {
    const us = units(w.word);
    const cands = us.filter((u, k) => ok(u) && !(u.vowel === 'shva' && k === us.length - 1));
    const preferred = cands.filter((u) => vowels.includes(u.vowel!));
    const u = pick(preferred.length ? preferred : cands);
    const right = u.vowel!;
    const sound = VOWEL_BY_ID[right].sound;
    // prefer distractors that SOUND different, but stay inside the selected nikud
    // (if the child only practices kamatz+patach, those two are a visual pair)
    const different = vowels.filter((v) => v !== right && v !== 'shva' && VOWEL_BY_ID[v].sound !== sound);
    const sameSound = vowels.filter((v) => v !== right && v !== 'shva' && VOWEL_BY_ID[v].sound === sound);
    const pool = different.length ? different : sameSound;
    const distract = sample(pool, Math.min(2, pool.length));
    if (!distract.length) return null;
    const opts = shuffle([
      { id: right, text: unitText(u), correct: true },
      ...distract.map((v) => ({ id: v, text: unitWithVowel(u, v), correct: false })),
    ]);
    return {
      key: `cn${qi}${w.word}`,
      prompt: (
        <>
          <span className="quiz-emoji">{w.emoji}</span>
          <WordWithGap word={w.word} u={u} gap={<span className="gap-box" data-testid="quiz-gap">{unitWithVowel(u, null)}</span>} />
        </>
      ),
      promptSay: w.word,
      solved: (
        <>
          <span className="quiz-emoji">{w.emoji}</span>
          <WordWithGap word={w.word} u={u} gap={<span className="gap-filled">{unitText(u)}</span>} />
        </>
      ),
      solvedSay: w.word,
      options: opts.map((o) => ({ id: o.id, content: <span className="opt-syl nikud">{o.text}</span>, correct: o.correct })),
      vowels: [right],
      optionClass: 'letters',
      hiddenAnswer: unitText(u),
    };
    })();
    return q ? [q] : [];
  });
}

// ---------------------------------------------------------------- picture ↔ word
export function pictureMatchQuestions(vowels: VowelId[]): Question[] {
  return pickWords(vowels, roundLength()).flatMap((w, qi) => {
    const q = (() => {
    const pool = wordsFor(vowels).filter((x) => x.emoji !== w.emoji && x.plain !== w.plain);
    const distract = sample(pool, Math.min(2, pool.length));
    if (!distract.length) return null;
    const opts = shuffle([w, ...distract]);
    const pictureToWord = qi % 2 === 0;
    return pictureToWord
      ? {
          key: `pm${qi}`,
          prompt: <span className="quiz-emoji huge" data-testid="picture-prompt">{w.emoji}</span>,
          hearSay: w.word,
          solved: (
            <>
              <span className="quiz-emoji">{w.emoji}</span>
              <span className="quiz-word nikud">{w.word}</span>
            </>
          ),
          solvedSay: w.word,
          options: opts.map((o) => ({ id: o.word, content: <span className="opt-word nikud">{o.word}</span>, correct: o === w })),
          vowels: w.vowels,
          hiddenAnswer: w.word,
        }
      : {
          key: `pm${qi}`,
          prompt: <span className="quiz-word nikud">{w.word}</span>,
          promptSay: w.word,
          solvedSay: w.word,
          options: opts.map((o) => ({ id: o.word, content: <span className="opt-emoji">{o.emoji}</span>, correct: o === w })),
          vowels: w.vowels,
          optionClass: 'emojis',
        };
    })();
    return q ? [q] : [];
  });
}

// ---------------------------------------------------------------- missing word in a sentence
export function fillWordQuestions(vowels: VowelId[]): Question[] {
  const sentences = shuffle(sentencesFor(vowels, 0)).slice(0, roundLength());
  const wordPool = wordsFor(vowels);
  return sentences.map((s, qi) => {
    const tokens = s.text.split(/\s+/);
    const idxs = tokens.map((t, k) => ({ t, k })).filter(({ t }) => stripNikud(t).replace(/[^\u05D0-\u05EA]/g, '').length >= 2);
    const { k } = pick(idxs);
    const tok = tokens[k];
    const m = tok.match(/^(.*?)([.,!?:]*)$/)!;
    const answer = m[1];
    const punct = m[2];
    const distract = sample(
      wordPool.map((x) => x.word).filter((x) => stripNikud(x) !== stripNikud(answer)),
      2,
    );
    const render = (fill: React.ReactNode) => (
      <span className="quiz-sentence nikud">
        {tokens.map((t, j) =>
          j === k ? (
            <span key={j}>
              {fill}
              {punct}{' '}
            </span>
          ) : (
            <span key={j}>{t} </span>
          ),
        )}
      </span>
    );
    return {
      key: `fw${qi}`,
      hearSay: s.text,
      prompt: (
        <>
          <span className="quiz-emoji">{s.emoji}</span>
          {render(<span className="gap-line">____</span>)}
        </>
      ),
      solved: (
        <>
          <span className="quiz-emoji">{s.emoji}</span>
          {render(<span className="gap-filled">{answer}</span>)}
        </>
      ),
      solvedSay: s.text,
      options: shuffle([answer, ...distract]).map((o) => ({ id: o, content: <span className="opt-word nikud">{o}</span>, correct: o === answer })),
      vowels: s.vowels,
    };
  });
}
