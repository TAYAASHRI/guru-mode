// Environment lesson: the water cycle. Notes, Golu's lines and the rules that check answers.
(function (Lesson, Matcher) {
  const { lexicon, AGREE, DISAGREE, isNegated, stripAnswer, result } = Matcher;

  const VAPOUR = lexicon('evapo\\w*|vapou?r\\w*|steam\\w*|bhaa?p|aavi\\w*|neeraavi\\w*|vashp\\w*', 'भाप|वाष्प|ஆவி|நீராவி');
  const UP = lexicon('air|sky|up|hawa|aa?smaa?n|kaa?tru|vaa?nam', 'हवा|आसमान|காற்ற|வான');
  const CLOUD = lexicon('clouds?|baa?dal\\w*|megh?am\\w*', 'बादल|மேக');
  const DROP = lexicon('drops?|droplets?|condens\\w*|boo?nd\\w*|thuli\\w*', 'बूंद|संघनन|துளி');
  const RAIN = lexicon('rain\\w*|snow\\w*|baa?rish|varsha|baras\\w*|ma(?:zh|l)ai\\w*', 'बारिश|वर्षा|बरस|மழை');
  const SOURCE = lexicon('seas?|oceans?|rivers?|lakes?|ponds?|same|samudra\\w*|saagar|nad[iy]\\w*|talab|wahi|kadal\\w*|aa?ru\\w*|kulam|adh?e',
    'समुद्र|सागर|नदी|नदि|तालाब|वही|கடல|ஆறு|ஆற்ற|ஆறுக|குளம|ஏரி|அதே');
  const WRONG = lexicon('drank|drinks?|drunk|stones?|forever|pee liya|pi liya|patthar|hamesha',
    'पी लि|पी गय|पत्थर|हमेशा|குடித்த|கல்லா|எப்போதும்');

  const checks = {
    vapour(t, memory) {
      if (WRONG.test(t)) return result('wrong', memory);
      if (VAPOUR.test(t)) return result(isNegated(t) ? 'wrong' : 'correct', memory);
      return UP.test(t) ? result('partial', memory, 'turn') : null;
    },
    clouds(t, memory) {
      if (WRONG.test(t)) return result('wrong', memory);
      return CLOUD.test(t) || DROP.test(t) ? result(isNegated(t) ? 'wrong' : 'correct', memory) : null;
    },
    rain(t, memory) {
      if (WRONG.test(t)) return result('wrong', memory);
      return RAIN.test(t) ? result(isNegated(t) ? 'wrong' : 'correct', memory) : null;
    },
    same(t, memory) {
      const disagrees = isNegated(t) || DISAGREE.test(t);
      if (AGREE.test(stripAnswer(t)) && !disagrees) return result('wrong', memory);
      if (SOURCE.test(t) || VAPOUR.test(t)) {
        return result(AGREE.test(t) && !disagrees ? 'wrong' : 'correct', memory);
      }
      if (disagrees) return result('partial', { ...memory, disagreed: true }, 'where');
      return AGREE.test(t) ? result('wrong', memory) : null;
    }
  };

  // Which of the four ideas appear in the child's final explanation.
  function coverage(t) {
    const ideas = [];
    if (VAPOUR.test(t)) ideas.push('vapour');
    if (CLOUD.test(t) || DROP.test(t)) ideas.push('clouds');
    if (RAIN.test(t)) ideas.push('rain');
    if (SOURCE.test(t)) ideas.push('same');
    return ideas;
  }

  Matcher.register('water', {
    topic: lexicon('water\\w*|paa?ni|thann?eer|neer|rain\\w*|jal', 'पानी|जल|தண்ணீர|நீர'),
    words: [VAPOUR, UP, CLOUD, DROP, RAIN, SOURCE, WRONG],
    checks,
    coverage
  });

  Lesson.addSubject('water', {
    ideas: ['vapour', 'clouds', 'rain', 'same'],
    trap: 'same',
    en: {
      title: 'Water cycle', area: 'Environment', gift: 'a rain umbrella',
      ideas: { vapour: 'evaporation', clouds: 'cloud formation', rain: 'rain', same: 'where cloud water comes from' },
      ask: {
        intro: 'Hi, I’m Golu! My puddle has disappeared. What will you teach me today?',
        vapour: 'I left water on a plate in the sun and it vanished. Where did it go?',
        clouds: 'What happens to that water vapour when it cools high up in the sky?',
        rain: 'How does the water in the clouds come back to us?',
        same: 'So clouds make brand new water every time, right?',
        recap: 'Now teach me the water cycle once more.'
      },
      fact: {
        intro: 'The water cycle! I want to learn.',
        vapour: 'Correct. The sun’s heat turns water into vapour. This is evaporation.',
        clouds: 'Yes! Cool vapour turns into tiny drops that form clouds.',
        rain: 'Right. The drops join, grow heavy and fall as rain.',
        same: 'Oh! The same water goes round, from seas and rivers to clouds and back. Thank you, teacher.'
      },
      hint: {
        vapour: 'Think of what rises from hot water. What did the water become?',
        clouds: 'Think of drops on a cold glass. What forms high in the sky?',
        rain: 'When cloud drops get big and heavy, what do you see?',
        same: 'Think about where sea water goes on a hot day.'
      },
      follow: { turn: 'That is where it went. What did the water turn into?', where: 'Then where does the water in clouds come from?' },
      say: {
        introAgain: 'Let’s start with water. Say: I’ll teach you the water cycle.',
        offtopic: 'Fun! Let’s finish the water cycle first.',
        recapAgain: 'Tell me how vapour, clouds and rain are made.'
      },
      choices: {
        intro: ['I will teach you the water cycle'],
        vapour: ['It became water vapour', 'The plate drank it'],
        clouds: ['It turns into drops and makes clouds', 'It turns into stones'],
        rain: ['It falls as rain', 'It stays there forever'],
        same: ['No, it is the same water from seas and rivers', 'Yes, clouds make new water'],
        recap: ['The sun turns water into vapour, it cools into clouds, rain falls, and the same water goes round', 'I need help']
      },
      note: {
        vapour: 'Heat turns water into vapour. This is evaporation.', clouds: 'Cool vapour turns into tiny drops that form clouds.',
        rain: 'Heavy drops fall as rain.', same: 'The same water goes round again and again.'
      },
      reportAsk: {
        vapour: 'Ask: Where does water in the sun go?', clouds: 'Ask: How are clouds formed?',
        rain: 'Ask: How does water come back?', same: 'Ask: Do clouds make new water?'
      },
      game: [
        ['The sun’s heat turns water into vapour.', true, 'This is called evaporation.'],
        ['Clouds are made of cotton.', false, 'Clouds are tiny drops of water or bits of ice.'],
        ['Rain water can flow into rivers and the sea.', true, 'Then it goes round again.'],
        ['Water vapour turns into drops when it cools.', true, 'This is called condensation.'],
        ['Wet clothes dry because the cloth drinks the water.', false, 'The water evaporates into the air.']
      ]
    },
    hi: {
      title: 'जल चक्र', area: 'पर्यावरण', gift: 'बारिश वाला छाता',
      ideas: { vapour: 'वाष्पीकरण', clouds: 'बादल बनना', rain: 'बारिश', same: 'बादलों का पानी' },
      ask: {
        intro: 'नमस्ते, मैं गोलू हूँ! मेरा पानी का गड्ढा गायब हो गया। आज आप मुझे क्या सिखाओगे?',
        vapour: 'मैंने धूप में थाली में पानी रखा और वह गायब हो गया। वह कहाँ गया?',
        clouds: 'आसमान में ऊपर ठंडा होने पर उस भाप का क्या होता है?',
        rain: 'बादलों का पानी हमारे पास वापस कैसे आता है?',
        same: 'तो बादल हर बार बिल्कुल नया पानी बनाते हैं, है ना?',
        recap: 'अब मुझे जल चक्र एक बार फिर सिखाओ।'
      },
      fact: {
        intro: 'जल चक्र! मुझे सीखना है।',
        vapour: 'सही। सूरज की गर्मी पानी को भाप बनाती है। इसे वाष्पीकरण कहते हैं।',
        clouds: 'हाँ! ठंडी भाप छोटी बूँदें बनती है और उनसे बादल बनते हैं।',
        rain: 'सही। बूँदें जुड़कर भारी होती हैं और बारिश बनकर गिरती हैं।',
        same: 'अच्छा! वही पानी घूमता रहता है, समुद्र और नदियों से बादल और फिर वापस। धन्यवाद, गुरुजी।'
      },
      hint: {
        vapour: 'सोचो, गरम पानी से ऊपर क्या उठता है। पानी क्या बन गया?',
        clouds: 'ठंडे गिलास पर बूँदों के बारे में सोचो। आसमान में क्या बनता है?',
        rain: 'जब बादल की बूँदें बड़ी और भारी हों, तो क्या दिखता है?',
        same: 'गर्म दिन में समुद्र का पानी कहाँ जाता है?'
      },
      follow: { turn: 'वह वहीं गया। पर पानी क्या बन गया?', where: 'तो बादलों का पानी कहाँ से आता है?' },
      say: {
        introAgain: 'चलो पानी से शुरू करें। बोलो: मैं तुम्हें जल चक्र सिखाऊँगा।',
        offtopic: 'मज़ेदार! पहले पानी का पाठ पूरा करें।',
        recapAgain: 'बताओ भाप, बादल और बारिश कैसे बनते हैं।'
      },
      choices: {
        intro: ['मैं तुम्हें जल चक्र सिखाऊँगा'],
        vapour: ['वह भाप बन गया', 'थाली ने उसे पी लिया'],
        clouds: ['वह बूँदें बनकर बादल बनाता है', 'वह पत्थर बन जाता है'],
        rain: ['वह बारिश बनकर गिरता है', 'वह हमेशा वहीं रहता है'],
        same: ['नहीं, यह समुद्र और नदियों का वही पानी है', 'हाँ, बादल नया पानी बनाते हैं'],
        recap: ['सूरज पानी को भाप बनाता है, ठंडी होकर बादल बनते हैं, बारिश होती है और वही पानी घूमता है', 'मुझे मदद चाहिए']
      },
      note: {
        vapour: 'गर्मी पानी को भाप बनाती है। यह वाष्पीकरण है।', clouds: 'ठंडी भाप छोटी बूँदें बनकर बादल बनाती है।',
        rain: 'भारी बूँदें बारिश बनकर गिरती हैं।', same: 'वही पानी बार-बार घूमता है।'
      },
      reportAsk: {
        vapour: 'पूछें: धूप में पानी कहाँ जाता है?', clouds: 'पूछें: बादल कैसे बनते हैं?',
        rain: 'पूछें: पानी वापस कैसे आता है?', same: 'पूछें: क्या बादल नया पानी बनाते हैं?'
      },
      game: [
        ['सूरज की गर्मी पानी को भाप बनाती है।', true, 'इसे वाष्पीकरण कहते हैं।'],
        ['बादल रूई से बने होते हैं।', false, 'बादल पानी की छोटी बूँदों या बर्फ से बनते हैं।'],
        ['बारिश का पानी नदियों और समुद्र में जा सकता है।', true, 'फिर वह दोबारा घूमता है।'],
        ['भाप ठंडी होने पर बूँदें बन जाती है।', true, 'इसे संघनन कहते हैं।'],
        ['गीले कपड़े सूखते हैं क्योंकि कपड़ा पानी पी जाता है।', false, 'पानी भाप बनकर हवा में चला जाता है।']
      ]
    },
    ta: {
      title: 'நீர் சுழற்சி', area: 'சுற்றுச்சூழல்', gift: 'மழைக் குடை',
      ideas: { vapour: 'ஆவியாதல்', clouds: 'மேகம் உருவாதல்', rain: 'மழை', same: 'மேக நீரின் மூலம்' },
      ask: {
        intro: 'வணக்கம், நான் கோலு! என் தண்ணீர்க் குட்டை காணாமல் போய்விட்டது. இன்று எனக்கு என்ன கற்றுத் தருவாய்?',
        vapour: 'ஒரு தட்டில் தண்ணீரை வெயிலில் வைத்தேன், அது காணாமல் போனது. அது எங்கே போனது?',
        clouds: 'வானத்தில் மேலே குளிரும்போது அந்த நீராவிக்கு என்ன ஆகும்?',
        rain: 'மேகத்தில் உள்ள தண்ணீர் நம்மிடம் எப்படித் திரும்ப வருகிறது?',
        same: 'அப்போ மேகங்கள் ஒவ்வொரு முறையும் புதிய தண்ணீரை உருவாக்கும், சரிதானே?',
        recap: 'இப்போது நீர் சுழற்சியை இன்னொரு முறை சொல்லிக்கொடு.'
      },
      fact: {
        intro: 'நீர் சுழற்சியா! எனக்குக் கற்றுக்கொள்ள ஆசை.',
        vapour: 'சரி. வெயிலின் வெப்பம் தண்ணீரை நீராவியாக மாற்றும். இதுவே ஆவியாதல்.',
        clouds: 'ஆம்! குளிர்ந்த நீராவி சிறு துளிகளாகி மேகங்கள் உருவாகும்.',
        rain: 'சரி. துளிகள் சேர்ந்து கனமாகி மழையாகப் பெய்யும்.',
        same: 'ஓ! அதே தண்ணீர்தான் கடல், ஆறுகளில் இருந்து மேகத்துக்குச் சென்று திரும்புகிறது. நன்றி ஆசிரியரே.'
      },
      hint: {
        vapour: 'சூடான தண்ணீரின் மேல் எழுவதை நினைத்துப் பார். தண்ணீர் என்னவாக மாறியது?',
        clouds: 'குளிர்ந்த டம்ளரின் மேல் தோன்றும் துளிகளை நினை. வானத்தில் என்ன உருவாகும்?',
        rain: 'மேகத் துளிகள் பெரிதாகிக் கனமானால் என்ன பார்ப்போம்?',
        same: 'வெயில் நாளில் கடல் தண்ணீர் எங்கே போகிறது?'
      },
      follow: { turn: 'போன இடம் சரி. தண்ணீர் என்னவாக மாறியது?', where: 'அப்போ மேகத்தில் உள்ள தண்ணீர் எங்கிருந்து வருகிறது?' },
      say: {
        introAgain: 'தண்ணீரில் இருந்து தொடங்கலாம். சொல்: நான் உனக்கு நீர் சுழற்சி கற்றுத் தருகிறேன்.',
        offtopic: 'சுவாரஸ்யம்! முதலில் தண்ணீர்ப் பாடத்தை முடிப்போம்.',
        recapAgain: 'நீராவி, மேகம், மழை எப்படி உருவாகும் என்று சொல்.'
      },
      choices: {
        intro: ['நான் உனக்கு நீர் சுழற்சி கற்றுத் தருகிறேன்'],
        vapour: ['அது நீராவியாக மாறியது', 'தட்டு அதைக் குடித்துவிட்டது'],
        clouds: ['அது துளிகளாகி மேகம் உருவாகும்', 'அது கல்லாக மாறும்'],
        rain: ['அது மழையாகப் பெய்யும்', 'அது எப்போதும் அங்கேயே இருக்கும்'],
        same: ['இல்லை, அது கடல் மற்றும் ஆறுகளில் இருந்து வரும் அதே தண்ணீர்', 'ஆம், மேகங்கள் புதிய தண்ணீரை உருவாக்கும்'],
        recap: ['வெயில் தண்ணீரை நீராவியாக்கும், குளிர்ந்து மேகம் உருவாகும், மழை பெய்யும், அதே தண்ணீர் சுற்றி வரும்', 'எனக்கு உதவி வேண்டும்']
      },
      note: {
        vapour: 'வெப்பம் தண்ணீரை நீராவியாக்கும். இதுவே ஆவியாதல்.', clouds: 'குளிர்ந்த நீராவி சிறு துளிகளாகி மேகம் ஆகும்.',
        rain: 'கனமான துளிகள் மழையாகப் பெய்யும்.', same: 'அதே தண்ணீர் மீண்டும் மீண்டும் சுற்றி வரும்.'
      },
      reportAsk: {
        vapour: 'கேளுங்கள்: வெயிலில் தண்ணீர் எங்கே போகிறது?', clouds: 'கேளுங்கள்: மேகம் எப்படி உருவாகிறது?',
        rain: 'கேளுங்கள்: தண்ணீர் எப்படித் திரும்புகிறது?', same: 'கேளுங்கள்: மேகம் புதிய தண்ணீர் உருவாக்குமா?'
      },
      game: [
        ['வெயிலின் வெப்பம் தண்ணீரை நீராவியாக்கும்.', true, 'இதுவே ஆவியாதல்.'],
        ['மேகங்கள் பஞ்சால் ஆனவை.', false, 'மேகங்கள் சிறு நீர்த்துளிகள் அல்லது பனித்துகள்களால் ஆனவை.'],
        ['மழைநீர் ஆறுகளுக்கும் கடலுக்கும் செல்லலாம்.', true, 'பிறகு அது மீண்டும் சுற்றி வரும்.'],
        ['நீராவி குளிர்ந்தால் துளிகளாகும்.', true, 'இதைக் குளிர்ந்து சுருங்குதல் என்போம்.'],
        ['துணி தண்ணீரைக் குடிப்பதால் ஈரத்துணி காய்கிறது.', false, 'தண்ணீர் ஆவியாகிக் காற்றில் செல்கிறது.']
      ]
    }
  });
})(typeof require === 'function' ? require('./lesson.js') : this.Lesson,
  typeof require === 'function' ? require('./matcher.js') : this.Matcher);
