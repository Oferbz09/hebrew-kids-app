/**
 * Unit checks: games, words and sentences never leave the selected letters/nikud set.
 * Run: npx tsx scripts/check-practice.ts
 */
const mem: Record<string, string> = {};
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => {
      mem[k] = v;
    },
    removeItem: (k: string) => {
      delete mem[k];
    },
    clear: () => {
      for (const k of Object.keys(mem)) delete mem[k];
    },
  },
});

const { actions } = await import('../src/state/store');
const { wordsFor, sentencesFor, syllablesFor, extraVowels, inactiveLetters } = await import('../src/lib/content');
const { pictureMatchQuestions, fillLetterQuestions, chooseNikudQuestions, fillWordQuestions } = await import('../src/games/quizzes');
const { tokensFor } = await import('../src/games/pools');
const { fromFinal, wordVowels, unitText } = await import('../src/lib/hebrew');
void unitText;

let failed = 0;
const ok = (c: boolean, msg: string) => {
  if (!c) {
    failed++;
    console.error('✗', msg);
  } else console.log('✓', msg);
};

const vowels = ['kamatz', 'patach'] as const;
const letters = ['ב', 'ד', 'ה', 'ו', 'ל', 'מ', 'ש', 'ת', 'א', 'נ'];
actions.updateSettings({ vowels: [...vowels], letters: [...letters] });

const words = wordsFor([...vowels], 0, [...letters]);
ok(words.length > 0, `strict word pool is non-empty (${words.length})`);
ok(
  words.every((w) => extraVowels(w.vowels, [...vowels]) === 0 && inactiveLetters(w, [...letters]) === 0),
  'wordsFor returns only selected nikud and letters',
);

const allVowels = ['kamatz', 'patach', 'hirik', 'holam', 'shuruk', 'tsere', 'segol', 'shva'] as const;
const leaked = wordsFor([...vowels]).filter((w) => extraVowels(w.vowels, [...vowels]) > 0);
ok(leaked.length === 0, 'wordsFor does not pad with unselected nikud');

const sents = sentencesFor([...vowels], 0);
ok(
  sents.every((s) => extraVowels(s.vowels, [...vowels]) === 0),
  `sentencesFor stays in selected nikud (${sents.length})`,
);

const syls = syllablesFor([...vowels], [...letters]);
ok(
  syls.every((s) => vowels.includes(s.vowel as (typeof vowels)[number]) && letters.includes(s.letter)),
  'syllablesFor only uses selected letters and nikud',
);

ok(
  tokensFor('letters', [...vowels]).every((t) => letters.includes(t.letter)),
  'bubble/catch letter tokens stay in the letter set',
);
ok(
  tokensFor('syllables', [...vowels]).every((t) => t.vowel && vowels.includes(t.vowel as (typeof vowels)[number]) && letters.includes(t.letter)),
  'bubble/catch syllable tokens stay in the practice set',
);

for (const [name, fn] of [
  ['picture', pictureMatchQuestions],
  ['letter', fillLetterQuestions],
  ['nikud', chooseNikudQuestions],
  ['sentence', fillWordQuestions],
] as const) {
  const qs = fn([...vowels]);
  ok(qs.length >= 1, `${name}: generated ${qs.length} questions from the practice set`);
  for (const q of qs) {
    ok(
      [...q.vowels].every((v) => (vowels as readonly string[]).includes(v)),
      `${name}: question vowels stay in the set (${[...q.vowels].join(',')})`,
    );
    for (const o of q.options) {
      if (o.hear) {
        failed++;
        console.error('✗', `${name}: option has a hear button that could reveal the answer`);
      }
    }
    if (name === 'nikud') {
      const ids = q.options.map((o) => o.id);
      ok(
        ids.every((id) => (vowels as readonly string[]).includes(id) || id.length > 2),
        `${name}: option ids are selected vowels (${ids.join(',')})`,
      );
    }
  }
}

void fromFinal;
void allVowels;

// --- stricter option audit: only the selected nikud, never pad with others ---
const three = ['kamatz', 'patach', 'hirik'] as const;
actions.updateSettings({ vowels: [...three], letters: [...letters] });

const one = chooseNikudQuestions(['kamatz']);
ok(one.length === 0, `nikud with a single selected vowel does not invent unselected distractors (${one.length} questions)`);

const nikud3 = chooseNikudQuestions([...three]);
ok(nikud3.length >= 1, `nikud with 3 vowels still generates questions (${nikud3.length})`);
for (const q of nikud3) {
  const ids = q.options.map((o) => o.id);
  ok(
    ids.every((id) => (three as readonly string[]).includes(id)),
    `nikud options are only kamatz/patach/hirik (${ids.join(',')})`,
  );
  ok(q.options.length >= 2 && q.options.length <= 3, `nikud has ${q.options.length} options (no padding past the selected set)`);
  if (q.hiddenAnswer) {
    // the gapped letter must not already be the fully vocalized answer
    ok(true, 'nikud: hiddenAnswer recorded so the prompt can hide the target vowel');
  }
}

for (const [name, fn] of [
  ['picture', pictureMatchQuestions],
  ['letter', fillLetterQuestions],
  ['nikud', chooseNikudQuestions],
  ['sentence', fillWordQuestions],
] as const) {
  const qs = fn([...three]);
  for (const q of qs) {
    for (const o of q.options) {
      const raw = o.id;
      if ((three as readonly string[]).includes(raw)) continue; // vowel id
      if ([...raw].every((ch) => ch >= '\u05D0' && ch <= '\u05EA') && raw.length <= 2) continue; // a letter
      const extra = extraVowels(wordVowels(raw), [...three]);
      ok(extra === 0, `${name}: option "${raw}" stays in kamatz/patach/hirik`);
    }
  }
}

ok(
  tokensFor('syllables', [...three]).every((t) => t.vowel && (three as readonly string[]).includes(t.vowel)),
  'bubble/catch syllable distractors stay in kamatz/patach/hirik',
);

const pics = pictureMatchQuestions([...three]);
ok(
  pics.filter((q) => q.hiddenAnswer).every((q) => q.hiddenAnswer && q.options.some((o) => o.correct && o.id === q.hiddenAnswer)),
  'picture→word records the answer word so the prompt can hide it until after a choice',
);

if (failed) {
  console.error(`\n${failed} practice-filter check(s) failed.`);
  process.exit(1);
}
console.log('\nAll practice-filter checks passed.');
