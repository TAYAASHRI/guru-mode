// Checks a child's answer by meaning (English, Hindi, Tamil or mixed), not by exact words.
// Everything runs in the browser, so no AI service or secret key is needed.
(function (root) {
  // Make spelling differences disappear: case, apostrophes, punctuation, nukta, chandrabindu.
  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/़/g, '')
      .replace(/ँ/g, 'ं')
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9ऀ-ॣ\u0b80-\u0bff\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // One word list per concept. Latin words match whole words; Hindi and Tamil match inside words.
  function lexicon(latin, native) {
    const parts = [];
    if (latin) parts.push('(?<![a-z])(?:' + latin + ')(?![a-z])');
    if (native) parts.push(native.normalize('NFD').replace(/़/g, '').replace(/ँ/g, 'ं'));
    return new RegExp(parts.join('|'));
  }

  const MAGNET = lexicon('magnets?|magnat|magnit|chumbak|chumbuk|kaa?n[dt]ham\\w*',
    'चुंबक|चुम्बक|मैग्नेट|मेगनेट|मैगनेट|காந்த');
  const ATTRACT = lexicon('a?ttract\\w*|atract\\w*|pull\\w*|stick\\w*|sticky|stuck|catch\\w*|join\\w*|chipa?k\\w*|khee?n?ch\\w*|khin?ch\\w*|akarsh\\w*|aakarsh\\w*|pakad\\w*|ott\\w*|izhu\\w*|ilu\\w*|kavar\\w*|eerk\\w*',
    'चिपक|खींच|खिंच|खीच|आकर्षित|आकर्षण|पकड|ஒட்ட|ஈர்|இழு|கவர');
  const REPEL = lexicon('rep[ea]l\\w*|ripel\\w*|repuls\\w*|push\\w*|apart|away|door|dur|dhakel\\w*|dhakk?a|vikarshan|pratikarshan|vilag\\w*|vilak\\w*|thall\\w*|viratt\\w*|[dt]hooram\\w*',
    'दूर|धकेल|धक्का|विकर्ष|प्रतिकर्ष|விலக|தள்ள|விரட்ட|தூர');
  const IRON = lexicon('iron|aayan|loha|lohe|lohey|nickel|cobalt|steel|irumb\\w*',
    'लोह|लोहा|आयरन|आइरन|निकेल|कोबाल्ट|இரும்ப|நிக்கல்|கோபால்ட்');
  const OTHER_METAL = lexicon('alumi\\w*|alumu\\w*|aluma\\w*|alumee\\w*|copper|kopar|tamba|tambe|gold|sona|silver|chandi|brass|pital|peetal|chemb\\w*|thangam|velli|pithalai',
    '[एऐअ]ल्?य?[ुू]म[िी]नियम|कॉपर|तांब|सोना|सोने|चांदी|पीतल|அலுமினிய|செம்ப|தாமிர|தங்க|வெள்ளி|பித்தளை');
  const NOT_METAL = lexicon('wood|plastic|rubber|glass|paper|lakdi|kagaz|maram|kannadi',
    'लकडी|प्लास्टिक|रबर|कांच|कागज|மரம்|பிளாஸ்டிக்|ரப்பர்|கண்ணாடி|காகித');
  const METAL_WORD = lexicon('metals?|dhatu|ulo[gk]am\\w*', 'धातु|உலோக');
  const ACTION = lexicon('bring|near|close|touch\\w*|put|place|hold|take|use|test|pas|paas|lagao|laga\\w*|lekar|le ?jao|le ?ja\\w*|chhu\\w*|rakh\\w*|kitta|pakkam|arugil|thodu|vachu|vaithu|kondu',
    'पास|लगा|छू|रख|ले जा|लेकर|ले कर|அருகில்|அருகே|பக்கத்த|கிட்ட|தொடு|தொட்டு|வைத்து|வைக்க|வச்சு|கொண்டு');
  const WRONG_TEST = lexicon('colou?r|water|taste|smell|shin[ey]\\w*|rang|pani|paani|niram|than+i|thanneer|suvai',
    'रंग|पानी|स्वाद|चमक|நிறம்|நிறத்த|தண்ணீர்|தண்ணி|சுவை');
  const POLE = lexicon('poles?|north|south|dhruv|uttar\\w*|dakshin\\w*|[dt]huruva\\w*', 'ध्रुव|उत्तर|दक्षिण|துருவ');
  const ALL = lexicon('all|every|sab|sabhi|saare|sari|saari|har|ellaa?|anaithu', 'सब|सभी|सारी|सारे|हर|எல்லா|அனைத்து');
  const ONLY = lexicon('only|some|sirf|keval|kuch|mattum|sila', 'सिर्फ|केवल|कुछ|மட்டும்|சில');
  // English and Hindi negators come near the verb on either side.
  const NEG = lexicon('not|dont|doesnt|wont|cannot|cant|never|isnt|arent|nahi|nahin|nhi', 'नहीं|नही');
  const HINDI_NEG = lexicon('nahi|nahin|nhi', 'नहीं|नही');
  // Tamil negates after the verb ("otta maattaadhu") or inside it ("ottaadhu").
  const TAMIL_NEG = lexicon('illa|illai|maat+\\w*', 'இல்ல|மாட்ட');
  const TAMIL_NEG_ENDING = new RegExp('(?<!r)(?:aa?thu|aa?dhu|alai?|aamal|aama|villai)$|' +
    '(?:(?<![\\u0bc6\\u0bc7])\\u0bbe\\u0ba4\\u0bc1|\\u0bbe\\u0bae\\u0bb2\\u0bcd|' + 'வில்லை|தில்லை'.normalize('NFD') + ')$');
  const DISAGREE = lexicon('no|nope|wrong|false|incorrect|galat|thappu', 'गलत|தவறு');
  const AGREE = lexicon('yes|yeah|yep|yup|right|correct|true|haan|han|haa|sahi|aamaa?|aam|sari', 'हां|सही|ஆமா|ஆம்|சரி');
  const DONT_KNOW = lexicon('i dont know|dont know|do not know|not sure|no idea|pata nahi|nahi pata|malum nahi|help|hint|theriya\\w*|therila|udhavi',
    'पता नहीं|नहीं पता|मालूम नहीं|मदद|தெரியாது|தெரியல|தெரியவில்லை|உதவி');
  const QUESTION = new RegExp('^(what|why|how|who|when|where|can you|kya|kyu|kyun|kaise|kaun|enna|yen|yaen|eppadi|yaar|क्या|क्यों|कैसे|कौन|' +
    'என்ன|ஏன்|எப்படி|யார்'.normalize('NFD') + ')(\\s|$)');
  const CORRECTION = new RegExp('(?:no wait|wait no|sorry|i mean|actually|nahi nahi|illa illa|illai illai|' +
    'नहीं नहीं|मतलब|இல்லை இல்லை|இல்ல இல்ல|மன்னிக்கவும்'.normalize('NFD') + ')');

  // A Tamil verb that carries its own "not", such as "ottaadhu".
  const negativeVerb = (word) => (ATTRACT.test(word) || REPEL.test(word)) && TAMIL_NEG_ENDING.test(word);
  const isNegated = (text) => text.split(' ').some((w) => NEG.test(w) || TAMIL_NEG.test(w) || negativeVerb(w));

  // "They attract, no wait, repel" -> keep only what came after the correction.
  function latestAnswer(text) {
    const parts = text.split(CORRECTION).map((p) => p.trim()).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : text;
  }

  // Finds "attract" and "repel" words and decides which of them were negated.
  function movements(text) {
    const words = text.split(' ');
    const found = [];
    words.forEach((word, i) => {
      const kind = REPEL.test(word) ? 'repel' : ATTRACT.test(word) ? 'attract' : null;
      if (!kind) return;
      const negated = negativeVerb(word);
      const last = found[found.length - 1];
      // "push each other away" is one idea, not two.
      if (last && last.kind === kind && last.negated === negated && i - last.end <= 3) last.end = i;
      else found.push({ kind, start: i, end: i, negated });
    });
    words.forEach((word, i) => {
      if (TAMIL_NEG.test(word) && !ATTRACT.test(word) && !REPEL.test(word)) {
        const verb = found.find((m) => i - m.end === 1);
        if (verb) verb.negated = true;
        return;
      }
      if (!NEG.test(word)) return;
      // Hindi often puts "nahi" after the verb: "chipakte nahi".
      const before = HINDI_NEG.test(word) && found.find((m) => i - m.end === 1);
      const after = found.find((m) => m.start > i && m.start - i <= 3);
      const target = before || after;
      if (target) target.negated = true;
    });
    return found;
  }

  function lastClaim(text) {
    const all = movements(text);
    const positive = all.filter((m) => !m.negated);
    if (positive.length) return positive[positive.length - 1].kind;
    if (all.some((m) => m.kind === 'attract')) return 'not-attract';
    return all.length ? 'not-repel' : null;
  }

  const result = (verdict, memory, need) => ({ verdict, memory, need: need || null });
  const hasLessonWord = (t) => [MAGNET, ATTRACT, REPEL, IRON, OTHER_METAL, NOT_METAL, ACTION, POLE, ONLY, ALL]
    .some((r) => r.test(t));

  const checks = {
    intro(t, memory) {
      return MAGNET.test(t) ? result('correct', memory) : null;
    },
    materials(t, memory) {
      const claim = lastClaim(t);
      if (claim === 'not-attract' || claim === 'repel') return result('wrong', memory);
      if (ALL.test(t) && METAL_WORD.test(t)) return result('wrong', memory);
      const m = { ...memory };
      if (claim === 'attract') m.attract = true;
      if (IRON.test(t)) m.iron = true;
      if (m.attract && m.iron) return result('correct', m);
      if (claim === 'attract') return result('partial', m, 'what');
      if (IRON.test(t)) return result('partial', m, 'do');
      return null;
    },
    testing(t, memory) {
      if (WRONG_TEST.test(t)) return result('wrong', memory);
      const m = { ...memory };
      if (MAGNET.test(t)) m.magnet = true;
      if (ACTION.test(t)) m.action = true;
      if (ATTRACT.test(t) || REPEL.test(t)) m.observe = true;
      if (m.observe && (m.magnet || m.action)) return result('correct', m);
      if (m.magnet || (m.action && ACTION.test(t))) return result('partial', m, 'observe');
      if (m.observe) return result('partial', m, 'magnet');
      return null;
    },
    poles(t, memory) {
      const claim = lastClaim(t);
      if (claim === 'repel') return result('correct', memory);
      if (claim === 'attract' || claim === 'not-repel') return result('wrong', memory);
      if (claim === 'not-attract') return result('partial', memory, 'then');
      if (/nothing|kuch nahi|कुछ नहीं|onnum aaga|ஒன்றும் ஆகாது|ஒண்ணும் ஆகாது/.test(t)) return result('wrong', memory);
      return null;
    },
    metals(t, memory) {
      const negated = isNegated(t);
      const disagrees = negated || DISAGREE.test(t);
      const agrees = AGREE.test(t) && !negated;
      if (OTHER_METAL.test(t)) {
        if (agrees) return result('wrong', memory);
        if (disagrees || (memory.disagreed && !ATTRACT.test(t))) return result('correct', memory);
        return ATTRACT.test(t) ? result('wrong', memory) : result('partial', memory, 'stick');
      }
      if (ONLY.test(t) && (IRON.test(t) || METAL_WORD.test(t)) && !agrees) return result('correct', memory);
      if (IRON.test(t) && negated) return result('wrong', memory);
      if (NOT_METAL.test(t) && disagrees) return result('partial', { ...memory, disagreed: true }, 'metal');
      if (disagrees && !agrees) return result('partial', { ...memory, disagreed: true }, 'which');
      if (agrees || (ALL.test(t) && ATTRACT.test(t))) return result('wrong', memory);
      return null;
    },
    recap(t, memory) {
      return coverage(t).length ? result('correct', memory) : null;
    }
  };

  // Which of the four ideas appear in the child's final explanation.
  function coverage(text) {
    const t = latestAnswer(normalize(text));
    const claims = movements(t).filter((m) => !m.negated).map((m) => m.kind);
    const ideas = [];
    if (claims.includes('attract') && IRON.test(t)) ideas.push('materials');
    if (MAGNET.test(t) && ACTION.test(t)) ideas.push('testing');
    if (claims.includes('repel')) ideas.push('poles');
    if ((OTHER_METAL.test(t) && isNegated(t)) || (ONLY.test(t) && IRON.test(t))) ideas.push('metals');
    return ideas;
  }

  // verdict: correct | partial | wrong | dontknow | question | offtopic | unclear
  function evaluate(step, text, memory) {
    const mem = memory || {};
    const t = latestAnswer(normalize(text));
    if (!t) return result('unclear', mem);
    if (DONT_KNOW.test(t)) return result('dontknow', mem);
    if (QUESTION.test(t) && step !== 'intro') {
      return result('question', mem);
    }
    const checked = checks[step](t, mem);
    if (checked) return checked;
    if (QUESTION.test(t)) return result('question', mem);
    const chatty = t.split(' ').length >= 3 && !hasLessonWord(t);
    return result(chatty ? 'offtopic' : 'unclear', mem);
  }

  const api = { normalize, latestAnswer, movements, coverage, evaluate };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Matcher = api;
})(this);
