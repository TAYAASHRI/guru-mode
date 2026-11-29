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
