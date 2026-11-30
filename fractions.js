// Maths lesson: Fractions. Notes, Golu's lines and the rules that check answers.
(function (Lesson, Matcher) {
  const { lexicon, AGREE, DISAGREE, isNegated, stripAnswer, result } = Matcher;

  const HALF_SOURCE = 'half|halves|halfs|hafs|one by two|one upon two|(?<![0-9])1 2(?![0-9])|aadh[a-z]*|adha|paa?[dt]h?i|arai|आध[^ ]*|பாதி[^ ]*|அரை[^ ]*';
  const QUARTER_SOURCE = 'quarters?|(?:one )?fourths?|one by four|one upon four|(?<![0-9])1 4(?![0-9])|(?<![0-9])1 by 4|one (?:out )?of four|chau?thai|paav|kaal|चौथा[^ ]*|चार (?:[^ ]+ )*में से एक|கால(?:்|ை)[^ ]*|நான்கில் ஒ[^ ]*|நாலில் ஒ[^ ]*';
  const regex = (source, flags) => new RegExp(source.normalize('NFD'), flags);
  const HALF = regex(HALF_SOURCE);
  const QUARTER = regex(QUARTER_SOURCE);
  const EQUAL = lexicon('equal\\w*|same|barabar|saman|samam\\w*', 'बराबर|समान|एक जैसे|சமம|சமமா|ஒரே அளவ');
  const TWO = lexicon('two|2|rendu|irandu|do(?= (?:tukde|hisse|aadhe|half|halves))|^do', 'दो|இரண்டு|ரெண்டு');
  const OTHER_NUMBER = lexicon('one|three|four|five|six|eight|1|3|4|5|6|8|ek|teen|cha+r|onnu|moonu|naalu|nangu',
    'एक|तीन|चार|पांच|ஒன்று|ஒரு|மூன்று|நான்கு|நாலு');
  const FOUR = lexicon('four|4|cha+r|naalu|nangu', 'चार|நான்கு|நாலு');
  const WHOLE = lexicon('whole|full|poora|pura|muzhu\\w*', 'पूरा|पूरी|முழு');
  const BIG = lexicon('big\\w*|large\\w*|greater|more|bada|badi|bade|[zj]yada|periy\\w*|perusu|adhigam', 'बड|ज्यादा|பெரி|அதிகம');
  const SMALL = lexicon('small\\w*|less\\w*|lesser|ch?hot\\w*|chinna\\w*|siriy\\w*', 'छोट|कम|சிறி|சின்ன');

  // Is a half or a quarter being called the bigger one? Returns true, false or null (not said).
  function halfIsBigger(text) {
    const t = text
      .replace(regex(QUARTER_SOURCE, 'g'), ' QUARTER ')
      .replace(regex(HALF_SOURCE, 'g'), ' HALF ')
      .replace(/\s+/g, ' ');
    // "than a quarter", "quarter se", "quarter ai vida": the one being compared against.
    const than = t.match(/than (?:a |the |one |ek )?(HALF|QUARTER)/) ||
      t.match(regex('(HALF|QUARTER)(?: (?:भाग|हिस्से))? (?:se|से)(?: |$)')) ||
      t.match(regex('(HALF|QUARTER)(?: பங்க[^ ]*)? (?:ஐ )?(?:விட|vida)'));
    const first = t.match(/HALF|QUARTER/);
    if (!first) return null;
    const subject = than ? (than[1] === 'HALF' ? 'QUARTER' : 'HALF') : first[0];
    const small = SMALL.test(t);
    if (!small && !BIG.test(t)) return null;
    const bigger = small === isNegated(t);
    return bigger === (subject === 'HALF');
  }

  const checks = {
    equal(t, memory) {
      const rest = stripAnswer(t);
      const disagrees = isNegated(t) || DISAGREE.test(t);
      if (AGREE.test(rest) && !disagrees) return result('wrong', memory);
      if (EQUAL.test(t) && (disagrees || !AGREE.test(t))) return result('correct', memory);
      if (disagrees) return result('partial', { ...memory, disagreed: true }, 'why');
      return AGREE.test(t) ? result('wrong', memory) : null;
    },
    quarter(t, memory) {
      if (QUARTER.test(t)) return result(isNegated(t) ? 'wrong' : 'correct', memory);
      if (HALF.test(t) || /third|तिहाई/.test(t)) return result('wrong', memory);
      return FOUR.test(t) ? result('partial', memory, 'outof') : null;
    },
    whole(t, memory) {
      if (TWO.test(t)) return result(isNegated(t) ? 'wrong' : 'correct', memory);
      return OTHER_NUMBER.test(t) ? result('wrong', memory) : null;
    },
    compare(t, memory) {
      // "No, half is bigger": the first "no" answers Golu, it does not cancel "bigger".
      const rest = stripAnswer(t);
      const compared = halfIsBigger(rest);
      if (compared !== null) return result(compared ? 'correct' : 'wrong', memory);
      if (HALF.test(rest) && !QUARTER.test(rest)) return result(isNegated(rest) ? 'wrong' : 'correct', memory);
      if (QUARTER.test(rest) && !HALF.test(rest)) return result(isNegated(rest) ? 'correct' : 'wrong', memory);
      if (isNegated(t) || DISAGREE.test(t)) return result('partial', { ...memory, disagreed: true }, 'which');
      return AGREE.test(t) ? result('wrong', memory) : null;
    }
  };

  // Which of the four ideas appear in the child's final explanation.
  function coverage(t) {
    const ideas = [];
    if (EQUAL.test(t)) ideas.push('equal');
    if (QUARTER.test(t)) ideas.push('quarter');
    if (TWO.test(t) && WHOLE.test(t)) ideas.push('whole');
    if (HALF.test(t) && QUARTER.test(t) && (BIG.test(t) || SMALL.test(t))) ideas.push('compare');
    return ideas;
  }

  Matcher.register('fractions', {
    topic: lexicon('fractions?|frac\\w*|bhinn?|pinnam\\w*|half|halves|roti|maths?', 'भिन्न|रोटी|பின்ன'),
    words: [HALF, QUARTER, EQUAL, TWO, WHOLE, BIG, SMALL, OTHER_NUMBER],
    checks,
    coverage
  });

  Lesson.addSubject('fractions', {
    ideas: ['equal', 'quarter', 'whole', 'compare'],
    trap: 'compare',
    en: {
      title: 'Fractions', area: 'Maths', gift: 'smart glasses',
      ideas: { equal: 'equal parts', quarter: 'quarters', whole: 'making a whole', compare: 'comparing fractions' },
      ask: {
        intro: 'Hi, I’m Golu! I have a roti to share. What will you teach me today?',
        equal: 'I broke my roti into a big piece and a small piece. Is each piece a half?',
        quarter: 'Now I cut a roti into four equal parts and eat one. What fraction did I eat?',
        whole: 'How many halves make one whole roti?',
        compare: 'Four is bigger than two. So one quarter is bigger than one half, right?',
        recap: 'Now teach me fractions once more.'
      },
      fact: {
        intro: 'Fractions! I want to learn.',
        equal: 'Correct. Halves are two equal parts.',
        quarter: 'Yes! One of four equal parts is one quarter.',
        whole: 'Right. Two halves make one whole.',
        compare: 'Oh! More pieces means smaller pieces. One half is bigger than one quarter. Thank you, teacher.'
      },
      hint: {
        equal: 'Look at the two pieces. Are they the same size?',
        quarter: 'There are four equal parts. The name of one part starts with Q.',
        whole: 'Join one half with another half to get one roti. Count the halves.',
        compare: 'Cut one roti into two and another into four. Which piece is bigger?'
      },
      follow: { why: 'Why not? What must the two pieces be?', outof: 'What do we call one part out of four?', which: 'So which one is bigger?' },
      say: {
        introAgain: 'Let’s start with fractions. Say: I’ll teach you fractions.',
        offtopic: 'Fun! Let’s finish fractions first.',
        recapAgain: 'Tell me about equal parts, quarters and which piece is bigger.'
      },
      choices: {
        intro: ['I will teach you fractions'],
        equal: ['No, the pieces must be equal', 'Yes, each piece is a half'],
        quarter: ['One quarter', 'One half'],
        whole: ['Two halves', 'Four halves'],
        compare: ['No, one half is bigger', 'Yes, one quarter is bigger'],
        recap: ['Halves are equal parts, one of four parts is a quarter, two halves make a whole, a half is bigger than a quarter', 'I need help']
      },
      note: {
        equal: 'Halves are two equal parts of a whole.', quarter: 'One of four equal parts is one quarter.',
        whole: 'Two halves make one whole.', compare: 'One half is bigger than one quarter.'
      },
      reportAsk: {
        equal: 'Ask: Are any two pieces halves?', quarter: 'Ask: What is one of four equal parts?',
        whole: 'Ask: How many halves make a whole?', compare: 'Ask: Which is bigger, half or quarter?'
      },
      game: [
        ['Two halves make one whole roti.', true, 'Two halves make a whole.'],
        ['One quarter is bigger than one half.', false, 'A half is bigger than a quarter.'],
        ['Any two pieces of a roti are halves.', false, 'Halves must be two equal parts.'],
        ['Four quarters make one whole.', true, 'Four quarters make a whole.'],
        ['Cutting a mango into more pieces makes each piece bigger.', false, 'More pieces means smaller pieces.']
      ]
    },
    hi: {
      title: 'भिन्न', area: 'गणित', gift: 'समझदार चश्मा',
      ideas: { equal: 'बराबर हिस्से', quarter: 'चौथाई', whole: 'पूरा बनाना', compare: 'भिन्नों की तुलना' },
      ask: {
        intro: 'नमस्ते, मैं गोलू हूँ! मेरे पास बाँटने के लिए एक रोटी है। आज आप मुझे क्या सिखाओगे?',
        equal: 'मैंने रोटी का एक बड़ा और एक छोटा टुकड़ा किया। क्या हर टुकड़ा आधा है?',
        quarter: 'अब मैंने रोटी के चार बराबर हिस्से किए और एक खा लिया। मैंने कितना हिस्सा खाया?',
        whole: 'एक पूरी रोटी में कितने आधे होते हैं?',
        compare: 'चार, दो से बड़ा है। तो एक चौथाई, आधे से बड़ा है, है ना?',
        recap: 'अब मुझे भिन्न एक बार फिर सिखाओ।'
      },
      fact: {
        intro: 'भिन्न! मुझे सीखना है।',
        equal: 'सही। आधा मतलब दो बराबर हिस्सों में से एक।',
        quarter: 'हाँ! चार बराबर हिस्सों में से एक को एक चौथाई कहते हैं।',
        whole: 'सही। दो आधे मिलकर एक पूरा बनता है।',
        compare: 'अच्छा! ज़्यादा टुकड़े मतलब छोटे टुकड़े। आधा, चौथाई से बड़ा है। धन्यवाद, गुरुजी।'
      },
      hint: {
        equal: 'दोनों टुकड़ों को देखो। क्या वे एक ही नाप के हैं?',
        quarter: 'चार बराबर हिस्से हैं। एक हिस्से का नाम "चौ" से शुरू होता है।',
        whole: 'एक आधा और दूसरा आधा जोड़ो तो एक रोटी बनती है। आधे गिनो।',
        compare: 'एक रोटी के दो टुकड़े करो और दूसरी के चार। कौन सा टुकड़ा बड़ा है?'
      },
      follow: { why: 'क्यों नहीं? दोनों टुकड़े कैसे होने चाहिए?', outof: 'चार में से एक हिस्से को क्या कहते हैं?', which: 'तो कौन सा बड़ा है?' },
      say: {
        introAgain: 'चलो भिन्न से शुरू करें। बोलो: मैं तुम्हें भिन्न सिखाऊँगा।',
        offtopic: 'मज़ेदार! पहले भिन्न का पाठ पूरा करें।',
        recapAgain: 'बराबर हिस्से, चौथाई और कौन सा टुकड़ा बड़ा है, ये बताओ।'
      },
      choices: {
        intro: ['मैं तुम्हें भिन्न सिखाऊँगा'],
        equal: ['नहीं, टुकड़े बराबर होने चाहिए', 'हाँ, हर टुकड़ा आधा है'],
        quarter: ['एक चौथाई', 'आधा'],
        whole: ['दो आधे', 'चार आधे'],
        compare: ['नहीं, आधा बड़ा है', 'हाँ, चौथाई बड़ा है'],
        recap: ['आधे में हिस्से बराबर होते हैं, चार में से एक हिस्सा चौथाई है, दो आधे एक पूरा बनाते हैं, आधा चौथाई से बड़ा है', 'मुझे मदद चाहिए']
      },
      note: {
        equal: 'आधे मतलब पूरे के दो बराबर हिस्से।', quarter: 'चार बराबर हिस्सों में से एक, एक चौथाई है।',
        whole: 'दो आधे एक पूरा बनाते हैं।', compare: 'आधा, चौथाई से बड़ा होता है।'
      },
      reportAsk: {
        equal: 'पूछें: क्या कोई भी दो टुकड़े आधे होते हैं?', quarter: 'पूछें: चार बराबर हिस्सों में से एक क्या है?',
        whole: 'पूछें: एक पूरे में कितने आधे?', compare: 'पूछें: आधा बड़ा या चौथाई?'
      },
      game: [
        ['दो आधे मिलकर एक पूरी रोटी बनाते हैं।', true, 'दो आधे एक पूरा बनाते हैं।'],
        ['एक चौथाई, आधे से बड़ा होता है।', false, 'आधा, चौथाई से बड़ा होता है।'],
        ['रोटी के कोई भी दो टुकड़े आधे होते हैं।', false, 'आधे दो बराबर हिस्से होते हैं।'],
        ['चार चौथाई मिलकर एक पूरा बनाते हैं।', true, 'चार चौथाई से पूरा बनता है।'],
        ['आम के ज़्यादा टुकड़े करने से हर टुकड़ा बड़ा होता है।', false, 'ज़्यादा टुकड़े मतलब छोटे टुकड़े।']
      ]
    },
    ta: {
      title: 'பின்னங்கள்', area: 'கணிதம்', gift: 'அறிவுக் கண்ணாடி',
      ideas: { equal: 'சம பங்குகள்', quarter: 'கால் பங்கு', whole: 'முழுமை', compare: 'பின்னங்களை ஒப்பிடுதல்' },
      ask: {
        intro: 'வணக்கம், நான் கோலு! பகிர்ந்துகொள்ள என்னிடம் ஒரு ரொட்டி இருக்கிறது. இன்று எனக்கு என்ன கற்றுத் தருவாய்?',
        equal: 'என் ரொட்டியை ஒரு பெரிய துண்டாகவும் ஒரு சிறிய துண்டாகவும் பிரித்தேன். ஒவ்வொன்றும் பாதியா?',
        quarter: 'இப்போது ரொட்டியை நான்கு சம பங்குகளாக வெட்டி ஒன்றைச் சாப்பிட்டேன். எவ்வளவு பங்கு சாப்பிட்டேன்?',
        whole: 'ஒரு முழு ரொட்டியில் எத்தனை பாதிகள் உள்ளன?',
        compare: 'இரண்டை விட நான்கு பெரியது. அப்போ பாதியை விடக் கால் பங்கு பெரியது, சரிதானே?',
        recap: 'இப்போது பின்னங்களை இன்னொரு முறை சொல்லிக்கொடு.'
      },
      fact: {
        intro: 'பின்னங்களா! எனக்குக் கற்றுக்கொள்ள ஆசை.',
        equal: 'சரி. பாதி என்றால் இரண்டு சம பங்குகளில் ஒன்று.',
        quarter: 'ஆம்! நான்கு சம பங்குகளில் ஒன்று கால் பங்கு.',
        whole: 'சரி. இரண்டு பாதிகள் சேர்ந்தால் ஒரு முழுமை.',
        compare: 'ஓ! துண்டுகள் அதிகமானால் ஒவ்வொன்றும் சிறியதாகும். கால் பங்கை விடப் பாதி பெரியது. நன்றி ஆசிரியரே.'
      },
      hint: {
        equal: 'இரண்டு துண்டுகளையும் பார். அவை ஒரே அளவா?',
        quarter: 'நான்கு சம பங்குகள் உள்ளன. ஒரு பங்கின் பெயர் "கா" என்று தொடங்கும்.',
        whole: 'ஒரு பாதியுடன் இன்னொரு பாதியைச் சேர்த்தால் ஒரு ரொட்டி. பாதிகளை எண்ணு.',
        compare: 'ஒரு ரொட்டியை இரண்டாகவும் இன்னொன்றை நான்காகவும் வெட்டு. எந்தத் துண்டு பெரியது?'
      },
      follow: { why: 'ஏன் இல்லை? இரண்டு துண்டுகளும் எப்படி இருக்க வேண்டும்?', outof: 'நான்கில் ஒரு பங்கை என்ன சொல்வோம்?', which: 'அப்போ எது பெரியது?' },
      say: {
        introAgain: 'பின்னங்களில் இருந்து தொடங்கலாம். சொல்: நான் உனக்குப் பின்னங்கள் கற்றுத் தருகிறேன்.',
        offtopic: 'சுவாரஸ்யம்! முதலில் பின்னப் பாடத்தை முடிப்போம்.',
        recapAgain: 'சம பங்குகள், கால் பங்கு, எந்தத் துண்டு பெரியது என்று சொல்.'
      },
      choices: {
        intro: ['நான் உனக்குப் பின்னங்கள் கற்றுத் தருகிறேன்'],
        equal: ['இல்லை, துண்டுகள் சமமாக இருக்க வேண்டும்', 'ஆம், ஒவ்வொரு துண்டும் பாதி'],
        quarter: ['கால் பங்கு', 'பாதி'],
        whole: ['இரண்டு பாதிகள்', 'நான்கு பாதிகள்'],
        compare: ['இல்லை, பாதி பெரியது', 'ஆம், கால் பங்கு பெரியது'],
        recap: ['பாதியில் பங்குகள் சமமாக இருக்கும், நான்கில் ஒன்று கால் பங்கு, இரண்டு பாதிகள் ஒரு முழுமை, கால் பங்கை விடப் பாதி பெரியது', 'எனக்கு உதவி வேண்டும்']
      },
      note: {
        equal: 'பாதி என்பது முழுமையின் இரண்டு சம பங்குகளில் ஒன்று.', quarter: 'நான்கு சம பங்குகளில் ஒன்று கால் பங்கு.',
        whole: 'இரண்டு பாதிகள் ஒரு முழுமை.', compare: 'கால் பங்கை விடப் பாதி பெரியது.'
      },
      reportAsk: {
        equal: 'கேளுங்கள்: எந்த இரண்டு துண்டுகளும் பாதியா?', quarter: 'கேளுங்கள்: நான்கில் ஒரு பங்கு எது?',
        whole: 'கேளுங்கள்: ஒரு முழுமையில் எத்தனை பாதிகள்?', compare: 'கேளுங்கள்: பாதியா, காலா, எது பெரியது?'
      },
      game: [
        ['இரண்டு பாதிகள் சேர்ந்தால் ஒரு முழு ரொட்டி.', true, 'இரண்டு பாதிகள் ஒரு முழுமை.'],
        ['பாதியை விடக் கால் பங்கு பெரியது.', false, 'கால் பங்கை விடப் பாதி பெரியது.'],
        ['ரொட்டியின் எந்த இரண்டு துண்டுகளும் பாதிகள்.', false, 'பாதிகள் சமமாக இருக்க வேண்டும்.'],
        ['நான்கு கால் பங்குகள் சேர்ந்தால் ஒரு முழுமை.', true, 'நான்கு கால் பங்குகள் ஒரு முழுமை.'],
        ['மாம்பழத்தை அதிகத் துண்டுகளாக வெட்டினால் ஒவ்வொரு துண்டும் பெரிதாகும்.', false, 'துண்டுகள் அதிகமானால் அவை சிறியதாகும்.']
      ]
    }
  });
})(typeof require === 'function' ? require('./lesson.js') : this.Lesson,
  typeof require === 'function' ? require('./matcher.js') : this.Matcher);
