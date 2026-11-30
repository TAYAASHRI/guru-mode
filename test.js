// Run with: node test.js
const assert = require('assert');
const Matcher = require('./matcher.js');
const Lesson = require('./lesson.js');

let passed = 0;
function check(step, said, verdict, memory) {
  const out = Matcher.evaluate(step, said, memory);
  assert.strictEqual(out.verdict, verdict, `${step}: "${said}" gave ${out.verdict}, expected ${verdict}`);
  passed += 1;
  return out;
}

check('intro', "I'll teach you magnets", 'correct');
check('intro', 'मैं तुम्हें चुंबक सिखाऊँगा', 'correct');

check('materials', 'They pull iron things', 'correct');
check('materials', 'Magnet iron ko kheenchta hai', 'correct');
check('materials', 'चुंबक लोहे को खींचता है', 'correct');
check('materials', 'Magnets do not attract iron', 'wrong');
check('materials', 'They attract all metals', 'wrong');
const first = check('materials', 'They attract things', 'partial');
check('materials', 'iron', 'correct', first.memory);

check('testing', 'Bring a magnet near and see if it sticks', 'correct');
check('testing', 'चुंबक पास ले जाकर देखो कि चिपकता है या नहीं', 'correct');
check('testing', 'Check its colour', 'wrong');
const half = check('testing', 'I will use a magnet', 'partial');
check('testing', 'it will stick', 'correct', half.memory);

check('poles', 'They push away', 'correct');
check('poles', 'They push each other away', 'correct');
check('poles', 'They attract no wait they repel', 'correct');
check('poles', 'They attract, no, repel', 'correct');
check('poles', "They don't stick, they move apart", 'correct');
check('poles', 'chipakte nahi door jaate hain', 'correct');
check('poles', 'वे दूर धकेलते हैं', 'correct');
check('poles', 'वे चिपक जाते हैं', 'wrong');
check('poles', 'They stick together', 'wrong');
check('poles', "They don't repel, they attract", 'wrong');
check('poles', "They won't stick", 'partial');

check('metals', "No, aluminium doesn't", 'correct');
check('metals', 'नहीं, एल्युमिनियम नहीं चिपकता', 'correct');
check('metals', 'No only iron nickel and cobalt', 'correct');
check('metals', 'Yes all metals stick', 'wrong');
check('metals', 'हाँ, सारी धातुएँ चिपकती हैं', 'wrong');
check('metals', 'aluminium sticks', 'wrong');
check('metals', 'iron does not stick', 'wrong');
const no = check('metals', 'No', 'partial');
check('metals', 'copper', 'correct', no.memory);

check('poles', "I don't know", 'dontknow');
check('poles', 'What is electricity', 'question');
check('poles', 'I played cricket yesterday', 'offtopic');
check('poles', '', 'unclear');

assert.deepStrictEqual(
  Matcher.coverage('Magnets attract iron, bring a magnet near to test, like poles repel and aluminium does not stick'),
  ['materials', 'testing', 'poles', 'metals']);

// Tamil script and Tanglish
check('intro', 'நான் உனக்கு காந்தம் கற்றுத் தருகிறேன்', 'correct');
check('materials', 'காந்தம் இரும்பை ஈர்க்கிறது', 'correct');
check('materials', 'kaantham irumbai izhukkum', 'correct');
check('materials', 'magnet iron ah ottum', 'correct');
check('materials', 'காந்தம் இரும்பை ஈர்க்காது', 'wrong');
check('testing', 'காந்தத்தை அருகில் வைத்து ஒட்டுமா என்று பார்க்கலாம்', 'correct');
check('testing', 'magnet kitta kondu poi ottudha nu paakanum', 'correct');
check('poles', 'அவை ஒன்றையொன்று விலக்கும்', 'correct');
check('poles', 'ஒட்டாமல் விலகிப் போகும்', 'correct');
check('poles', 'ஒட்ட மாட்டாது விலகும்', 'correct');
check('poles', 'ottaadhu vilagum', 'correct');
check('poles', 'அவை விலகும்போது தள்ளும்', 'correct');
check('poles', 'அவை ஒட்டிக்கொள்ளும்', 'wrong');
check('poles', 'rendum ottikkum', 'wrong');
check('poles', 'அவை விலகாது', 'wrong');
check('poles', 'ஒட்டாது', 'partial');
check('metals', 'இல்லை, அலுமினியம் ஒட்டாது', 'correct');
check('metals', 'illai aluminium ottaadhu', 'correct');
check('metals', 'இரும்பு மட்டும் ஒட்டும்', 'correct');
check('metals', 'aamaa ellaa metals um ottum', 'wrong');
check('metals', 'அலுமினியம் ஒட்டும்', 'wrong');
check('poles', 'எனக்குத் தெரியாது', 'dontknow');

// Every answer button must be judged the way it is labelled.
['en', 'hi', 'ta'].forEach((lang) => {
  Lesson.STEPS.forEach((step) => {
    const [right, wrong] = Lesson[lang].choices[step];
    check(step, right, 'correct');
    if (wrong && step !== 'recap') check(step, wrong, 'wrong');
  });
});

// Parent reports must stay under 40 words for every possible result.
const states = ['strong', 'practice', undefined];
['en', 'hi', 'ta'].forEach((lang) => {
  for (let n = 0; n < 81; n += 1) {
    const results = {};
    Lesson.IDEAS.forEach((id, i) => { results[id] = states[Math.floor(n / 3 ** i) % 3]; });
    const words = Lesson.buildReport(lang, results).split(/\s+/).length;
    assert.ok(words < 40, `${lang} report has ${words} words`);
    passed += 1;
  }
});

console.log(`All ${passed} checks passed.`);

// Every language must have the same set of words, so no screen shows "undefined".
const shape = (value) => (typeof value === 'object' && !Array.isArray(value)
  ? Object.keys(value).sort().map((key) => [key, shape(value[key])]) : typeof value);
['hi', 'ta'].forEach((lang) => assert.deepStrictEqual(shape(Lesson[lang]), shape(Lesson.en), `${lang} is missing words`));
console.log('All three languages are complete.');

require('./fractions.js');
require('./water.js');

function say(subject, step, said, verdict, memory) {
  const out = Matcher.evaluate(step, said, memory, subject);
  assert.strictEqual(out.verdict, verdict, `${subject} ${step}: "${said}" gave ${out.verdict}, expected ${verdict}`);
  passed += 1;
  return out;
}

say('fractions', 'intro', 'I will teach you fractions', 'correct');
say('fractions', 'equal', 'No, they are not equal', 'correct');
say('fractions', 'equal', 'nahi barabar hona chahiye', 'correct');
say('fractions', 'equal', 'Yes', 'wrong');
const unsure = say('fractions', 'equal', 'No', 'partial');
say('fractions', 'equal', 'the parts should be equal', 'correct', unsure.memory);
say('fractions', 'quarter', '1/4', 'correct');
say('fractions', 'quarter', 'you ate a quarter', 'correct');
say('fractions', 'quarter', 'one out of four', 'correct');
say('fractions', 'quarter', '1/2', 'wrong');
say('fractions', 'whole', '2', 'correct');
say('fractions', 'whole', 'two halves make one whole', 'correct');
say('fractions', 'whole', 'four', 'wrong');
say('fractions', 'compare', 'No, half is bigger than a quarter', 'correct');
say('fractions', 'compare', 'quarter is smaller', 'correct');
say('fractions', 'compare', 'No, the quarter is not bigger', 'correct');
say('fractions', 'compare', 'one fourth is bigger than half', 'wrong');
say('fractions', 'compare', 'half is smaller than quarter', 'wrong');
say('fractions', 'compare', 'आधा चौथाई से बड़ा है', 'correct');
say('fractions', 'compare', 'चौथाई से आधा बड़ा है', 'correct');
say('fractions', 'compare', 'आधे से चौथाई छोटा है', 'correct');
say('fractions', 'compare', 'கால் பங்கை விட பாதி பெரியது', 'correct');
say('fractions', 'compare', 'பாதியை விட கால் பெரியது', 'wrong');
say('fractions', 'compare', 'yes', 'wrong');
say('water', 'intro', 'I will teach you about water', 'correct');
say('water', 'vapour', 'it evaporated', 'correct');
say('water', 'vapour', 'bhaap ban gaya', 'correct');
say('water', 'vapour', 'it went into the air', 'partial');
say('water', 'vapour', 'a bird drank it', 'wrong');
say('water', 'clouds', 'it makes clouds', 'correct');
say('water', 'rain', 'as rain', 'correct');
say('water', 'rain', 'mazhai', 'correct');
say('water', 'same', 'No, it comes from the sea', 'correct');
say('water', 'same', 'yes', 'wrong');
say('water', 'same', 'no', 'partial');
say('water', 'same', 'நீங்கள் சொல்வது தவறு, கடலில் இருந்து வருகிறது', 'correct');

assert.strictEqual(Matcher.command('Give me a hint'), 'hint');
assert.strictEqual(Matcher.command('फिर से बोलो'), 'repeat');
assert.strictEqual(Matcher.command('மெதுவாக பேசு'), 'slower');
assert.strictEqual(Matcher.command('magnets pull iron'), null);
['right', "that's true", 'सही', 'சரி'].forEach((t) => assert.strictEqual(Matcher.judge(t), 'right', t));
['wrong', 'that is not right', 'गलत', 'सही नहीं', 'தவறு', 'illa'].forEach((t) => assert.strictEqual(Matcher.judge(t), 'wrong', t));
assert.strictEqual(Matcher.judge('banana'), null);
passed += 15;

// New subjects: every answer button, every report and every language.
['fractions', 'water'].forEach((subject) => {
  const { ideas } = Lesson.subjects[subject];
  ['en', 'hi', 'ta'].forEach((lang) => {
    const words = Lesson.pack(lang, subject);
    Lesson.steps(subject).forEach((step) => {
      const [right, wrong] = words.choices[step];
      say(subject, step, right, 'correct');
      if (wrong && step !== 'recap') say(subject, step, wrong, 'wrong');
      if (step === 'recap') {
        assert.deepStrictEqual(Matcher.coverage(right, subject), ideas, `${subject} ${lang} recap`);
      }
    });
    for (let n = 0; n < 81; n += 1) {
      const results = {};
      ideas.forEach((id, i) => { results[id] = states[Math.floor(n / 3 ** i) % 3]; });
      const report = Lesson.buildReport(lang, results, subject);
      assert.ok(report.split(/\s+/).length < 40 && !report.includes('undefined'), `${subject} ${lang}: ${report}`);
      passed += 1;
    }
    assert.deepStrictEqual(shape(Lesson.subjects[subject][lang]), shape(Lesson.subjects[subject].en), `${subject} ${lang}`);
    assert.strictEqual(words.game.length, 5);
  });
});
console.log(`All ${passed} checks passed, including Fractions and the Water cycle.`);

// Hearing: common mishearings and the speech service's other guesses.
check('materials', 'they pull I run', 'correct');
check('materials', 'magnets attract ion', 'correct');
check('poles', 'they rebel', 'correct');
say('fractions', 'quarter', 'one quota', 'correct');
assert.strictEqual(Matcher.choose('materials', ['they pull hire on', 'they pull iron'], {}, 'magnets'), 'they pull iron');
assert.strictEqual(Matcher.choose('materials', ['mmm', 'magnets pull iron'], {}, 'magnets'), 'magnets pull iron');
// A clearly understood wrong answer is never swapped for a better guess.
assert.strictEqual(Matcher.choose('poles', ['they attract', 'they repel'], {}, 'magnets'), 'they attract');
assert.strictEqual(Matcher.choose('poles', ['in', 'hint'], {}, 'magnets'), 'hint');
['hint', 'give me a clue', 'हिंट'].forEach((t) => assert.strictEqual(Matcher.command(t), 'hint', t));

// The parent update stays short enough to speak in about ten seconds.
['magnets', 'fractions', 'water'].forEach((subject) => {
  ['en', 'hi', 'ta'].forEach((lang) => {
    const { ideas } = Lesson.subjects[subject];
    for (let n = 0; n < 81; n += 1) {
      const results = {};
      ideas.forEach((id, i) => { results[id] = states[Math.floor(n / 3 ** i) % 3]; });
      const update = Lesson.buildUpdate(lang, results, subject);
      assert.ok(update.split(/\s+/).length <= 25 && !update.includes('undefined'), update);
      passed += 1;
    }
  });
});
['can I get a hint', 'hint hint', 'hind', 'मुझे एक हिंट चाहिए'].forEach((t) => assert.strictEqual(Matcher.command(t), 'hint', t));
check('materials', 'चुंबक आयन को खींचता है', 'correct');
check('materials', 'magnet அயர்ன் ah ottum', 'correct');
check('poles', 'they pull apart', 'correct');
console.log(`All ${passed} checks passed, including hearing and parent updates.`);
