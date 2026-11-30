// Lesson notes and every line Golu says. These notes are the only source of facts.
(function (root) {
  const STEPS = ['intro', 'materials', 'testing', 'poles', 'metals', 'recap'];
  const IDEAS = ['materials', 'testing', 'poles', 'metals'];

  const en = {
    speech: 'en-IN',
    ui: {
      tagline: 'You are the teacher. Golu is your student.',
      langLabel: 'Choose your language',
      consent: 'I am the parent or guardian and I agree. This app does not save audio. The browser’s speech service turns the voice into text.',
      start: 'Teach Golu',
      resume: 'Continue lesson',
      next: 'Start next session',
      seeReport: 'See the last report',
      erase: 'Delete saved progress',
      erased: 'Saved progress deleted.',
      tap: 'Tap and speak',
      listening: 'Listening… tap to stop',
      hearAgain: 'Hear Golu again',
      type: 'Type instead',
      typeLabel: 'Type your answer',
      send: 'Send answer',
      heard: 'You said',
      confirm: 'Is this what you said?',
      yes: 'Yes',
      sayAgain: 'Say again',
      hint: 'Give me a hint',
      choose: 'Or tap an answer',
      home: 'Back to start',
      reportTitle: 'Report for parents',
      play: 'Play report',
      explained: 'Explained well',
      practise: 'Practise again',
      pending: 'Not checked yet',
      inRecap: 'Repeated in the final recap: {list}',
      noRecap: 'No idea was repeated in the final recap.',
      offline: 'Connection lost. Progress is saved.',
      blocked: 'Microphone is blocked. Tap the icon beside the web address, allow the microphone and reload. You can type for now.',
      unsupported: 'This browser cannot listen. Open the app in Chrome, or type your answers.',
      voiceFail: 'Voice input did not work. Try again or type your answer.',
      progress: 'Lesson progress'
    },
    ideas: { materials: 'magnetic materials', testing: 'testing', poles: 'poles', metals: 'which metals stick' },
    ask: {
      intro: 'Hi, I’m Golu! What will you teach me today?',
      materials: 'Yay! What do magnets do?',
      testing: 'How can I check if my spoon is magnetic?',
      poles: 'What happens if two north poles come close?',
      metals: 'So all metals stick to magnets, right?',
      recap: 'Now teach me the whole thing once more.'
    },
    fact: {
      intro: 'Magnets! I want to learn.',
      materials: 'Correct. Magnets attract iron, nickel and cobalt.',
      testing: 'Yes! Bring a magnet near it. If it is attracted, it is magnetic.',
      poles: 'Right. Two north poles push each other away.',
      metals: 'Oh! So not every metal. Thank you, teacher. Iron, nickel and cobalt are attracted. Aluminium is not.'
    },
    hint: {
      materials: 'Think about an iron nail near a magnet.',
      testing: 'What can you bring near the spoon? Then watch what happens.',
      poles: 'North and north are the same. Do same poles come closer or move apart?',
      metals: 'Think about aluminium foil and a magnet.'
    },
    follow: {
      what: 'Which things do magnets pull?',
      do: 'What do magnets do to them?',
      observe: 'And what will tell you it is magnetic?',
      magnet: 'What will you bring near it?',
      then: 'Right, they do not stick. So what do they do?',
      which: 'Which metal will not stick?',
      stick: 'Does that one stick to a magnet or not?',
      metal: 'That is not a metal. Which metal will not stick?'
    },
    say: {
      introAgain: 'Let’s start with magnets. Say: I’ll teach you magnets.',
      sayBack: 'Can you say that back to me?',
      thanks: 'Thank you, teacher!',
      noisy: 'It’s a bit noisy. Please say that again, closer to the phone.',
      unclear: 'I did not catch that. Please say it again.',
      offtopic: 'Fun! Let’s finish magnets first.',
      question: 'I’m not sure. Let’s ask your teacher.',
      silent: 'Take your time. Would you like a hint?',
      recapAgain: 'Tell me what magnets pull, how to test them, and what two poles do.',
      recapDone: 'You are a good teacher.',
      review: 'Last time this was tricky: {idea}. Can you teach me again?',
      revisit: 'Welcome back, teacher! Let’s check one idea again.'
    },
    // Two answer buttons, offered after two failed tries: [right, wrong]
    choices: {
      intro: ['I will teach you magnets'],
      materials: ['Magnets attract iron', 'Magnets do not attract iron'],
      testing: ['Bring a magnet near and see if it sticks', 'Check its colour'],
      poles: ['They push away', 'They stick together'],
      metals: ['No, aluminium does not stick', 'Yes, all metals stick'],
      recap: ['Magnets attract iron, test by bringing a magnet near, like poles repel, aluminium does not stick', 'I need help']
    },
    report: {
      all: 'Your child explained all four ideas well.',
      some: 'Your child explained {list} well.',
      none: 'Your child kept trying and listened to the hints.',
      weak: 'Practise next: {list}.',
      and: ' and ',
      ask: {
        materials: 'Ask: Which things does a magnet pull?',
        testing: 'Ask: How can you test a spoon?',
        poles: 'Ask: What happens when two north poles meet?',
        metals: 'Ask: Do all metals stick to magnets?'
      }
    }
  };

  const hi = {
    speech: 'hi-IN',
    ui: {
      tagline: 'आप शिक्षक हैं। गोलू आपका छात्र है।',
      langLabel: 'अपनी भाषा चुनें',
      consent: 'मैं माता-पिता या अभिभावक हूँ और सहमत हूँ। यह ऐप आवाज़ सेव नहीं करता। ब्राउज़र की स्पीच सेवा आवाज़ को लिखे शब्दों में बदलती है।',
      start: 'गोलू को सिखाओ',
      resume: 'पाठ जारी रखें',
      next: 'अगला सत्र शुरू करें',
      seeReport: 'पिछली रिपोर्ट देखें',
      erase: 'सेव की गई प्रगति मिटाएँ',
      erased: 'सेव की गई प्रगति मिटा दी गई।',
      tap: 'दबाकर बोलें',
      listening: 'सुन रहा हूँ… रोकने के लिए दबाएँ',
      hearAgain: 'गोलू को फिर सुनें',
      type: 'लिखकर बताएँ',
      typeLabel: 'अपना जवाब लिखें',
      send: 'जवाब भेजें',
      heard: 'आपने कहा',
      confirm: 'क्या आपने यही कहा?',
      yes: 'हाँ',
      sayAgain: 'फिर से बोलें',
      hint: 'मुझे इशारा दो',
      choose: 'या कोई जवाब चुनें',
      home: 'शुरुआत पर जाएँ',
      reportTitle: 'माता-पिता के लिए रिपोर्ट',
      play: 'रिपोर्ट सुनें',
      explained: 'अच्छे से समझाया',
      practise: 'फिर अभ्यास करें',
      pending: 'अभी जाँचा नहीं',
      inRecap: 'आखिर में दोहराई गई बातें: {list}',
      noRecap: 'आखिर में कोई बात दोहराई नहीं गई।',
      offline: 'इंटरनेट कट गया। प्रगति सेव है।',
      blocked: 'माइक्रोफ़ोन बंद है। वेब पते के पास वाले निशान को दबाएँ, माइक्रोफ़ोन की अनुमति दें और पेज दोबारा खोलें। अभी आप लिख सकते हैं।',
      unsupported: 'यह ब्राउज़र सुन नहीं सकता। ऐप को Chrome में खोलें या जवाब लिखें।',
      voiceFail: 'आवाज़ से जवाब नहीं मिला। फिर कोशिश करें या लिखें।',
      progress: 'पाठ की प्रगति'
    },
    ideas: { materials: 'चुंबकीय पदार्थ', testing: 'जाँच का तरीका', poles: 'ध्रुव', metals: 'कौन सी धातु चिपकती है' },
    ask: {
      intro: 'नमस्ते, मैं गोलू हूँ! आज आप मुझे क्या सिखाओगे?',
      materials: 'वाह! चुंबक क्या करता है?',
      testing: 'मैं कैसे पता करूँ कि मेरी चम्मच चुंबकीय है?',
      poles: 'दो उत्तरी ध्रुव पास आएँ तो क्या होगा?',
      metals: 'तो सारी धातुएँ चुंबक से चिपकती हैं, है ना?',
      recap: 'अब मुझे पूरा पाठ एक बार फिर सिखाओ।'
    },
    fact: {
      intro: 'चुंबक! मुझे सीखना है।',
      materials: 'सही। चुंबक लोहा, निकल और कोबाल्ट को खींचता है।',
      testing: 'हाँ! चुंबक पास ले जाओ। अगर चम्मच खिंचे, तो वह चुंबकीय है।',
      poles: 'सही। दो उत्तरी ध्रुव एक-दूसरे को दूर धकेलते हैं।',
      metals: 'अच्छा! तो हर धातु नहीं। धन्यवाद, गुरुजी। लोहा, निकल और कोबाल्ट खिंचते हैं। एल्युमिनियम नहीं।'
    },
    hint: {
      materials: 'सोचो, लोहे की कील चुंबक के पास हो तो?',
      testing: 'चम्मच के पास क्या ले जाओगे? फिर देखो क्या होता है।',
      poles: 'दोनों ध्रुव एक जैसे हैं। एक जैसे ध्रुव पास आते हैं या दूर जाते हैं?',
      metals: 'एल्युमिनियम की पन्नी और चुंबक के बारे में सोचो।'
    },
    follow: {
      what: 'चुंबक किन चीज़ों को खींचता है?',
      do: 'चुंबक उनके साथ क्या करता है?',
      observe: 'और कैसे पता चलेगा कि वह चुंबकीय है?',
      magnet: 'तुम उसके पास क्या ले जाओगे?',
      then: 'सही, वे चिपकते नहीं। तो वे क्या करते हैं?',
      which: 'कौन सी धातु नहीं चिपकेगी?',
      stick: 'वह चुंबक से चिपकती है या नहीं?',
      metal: 'वह धातु नहीं है। कौन सी धातु नहीं चिपकेगी?'
    },
    say: {
      introAgain: 'चलो चुंबक से शुरू करें। बोलो: मैं तुम्हें चुंबक सिखाऊँगा।',
      sayBack: 'क्या तुम यह मुझे बोलकर बताओगे?',
      thanks: 'धन्यवाद, गुरुजी!',
      noisy: 'थोड़ा शोर है। फ़ोन के पास आकर फिर से बोलो।',
      unclear: 'मैं समझ नहीं पाया। फिर से बोलो।',
      offtopic: 'मज़ेदार! पहले चुंबक का पाठ पूरा करें।',
      question: 'मुझे पक्का नहीं पता। चलो अपने शिक्षक से पूछें।',
      silent: 'आराम से सोचो। क्या इशारा चाहिए?',
      recapAgain: 'बताओ चुंबक क्या खींचता है, जाँच कैसे करें और दो ध्रुव क्या करते हैं।',
      recapDone: 'आप अच्छे शिक्षक हैं।',
      review: 'पिछली बार यह मुश्किल था: {idea}। क्या आप मुझे फिर सिखाओगे?',
      revisit: 'फिर से स्वागत है, गुरुजी! चलो एक बात दोबारा देखें।'
    },
    choices: {
      intro: ['मैं तुम्हें चुंबक सिखाऊँगा'],
      materials: ['चुंबक लोहे को खींचता है', 'चुंबक लोहे को नहीं खींचता'],
      testing: ['चुंबक पास ले जाकर देखो कि चिपकता है या नहीं', 'उसका रंग देखो'],
      poles: ['वे दूर धकेलते हैं', 'वे चिपक जाते हैं'],
      metals: ['नहीं, एल्युमिनियम नहीं चिपकता', 'हाँ, सारी धातुएँ चिपकती हैं'],
      recap: ['चुंबक लोहा खींचता है, चुंबक पास ले जाकर जाँचो, एक जैसे ध्रुव दूर धकेलते हैं, एल्युमिनियम नहीं चिपकता', 'मुझे मदद चाहिए']
    },
    report: {
      all: 'आपके बच्चे ने चारों बातें अच्छे से समझाईं।',
      some: 'आपके बच्चे ने ये बातें अच्छे से समझाईं: {list}।',
      none: 'आपके बच्चे ने कोशिश जारी रखी और इशारे सुने।',
      weak: 'आगे अभ्यास करें: {list}।',
      and: ' और ',
      ask: {
        materials: 'पूछें: चुंबक किन चीज़ों को खींचता है?',
        testing: 'पूछें: चम्मच की जाँच कैसे करोगे?',
        poles: 'पूछें: दो उत्तरी ध्रुव मिलें तो क्या होगा?',
        metals: 'पूछें: क्या सारी धातुएँ चुंबक से चिपकती हैं?'
      }
    }
  };

  const ta = {
    speech: 'ta-IN',
    ui: {
      tagline: 'நீங்கள்தான் ஆசிரியர். கோலு உங்கள் மாணவன்.',
      langLabel: 'உங்கள் மொழியைத் தேர்வு செய்யுங்கள்',
      consent: 'நான் பெற்றோர் அல்லது பாதுகாவலர், ஒப்புக்கொள்கிறேன். இந்தச் செயலி குரல் பதிவைச் சேமிக்காது. உலாவியின் பேச்சுச் சேவை குரலை எழுத்தாக மாற்றும்.',
      start: 'கோலுவுக்குக் கற்றுக்கொடு',
      resume: 'பாடத்தைத் தொடரவும்',
      next: 'அடுத்த அமர்வைத் தொடங்கு',
      seeReport: 'கடைசி அறிக்கையைப் பார்',
      erase: 'சேமித்த முன்னேற்றத்தை அழி',
      erased: 'சேமித்த முன்னேற்றம் அழிக்கப்பட்டது.',
      tap: 'தட்டிப் பேசு',
      listening: 'கேட்கிறேன்… நிறுத்தத் தட்டு',
      hearAgain: 'கோலுவை மீண்டும் கேள்',
      type: 'தட்டச்சு செய்',
      typeLabel: 'உன் பதிலை எழுது',
      send: 'அனுப்பு',
      heard: 'நீ சொன்னது',
      confirm: 'நீ சொன்னது இதுதானா?',
      yes: 'ஆம்',
      sayAgain: 'மீண்டும் சொல்',
      hint: 'ஒரு குறிப்பு கொடு',
      choose: 'அல்லது ஒரு பதிலைத் தட்டு',
      home: 'முகப்புக்குச் செல்',
      reportTitle: 'பெற்றோருக்கான அறிக்கை',
      play: 'அறிக்கையைக் கேள்',
      explained: 'நன்றாக விளக்கினார்',
      practise: 'மீண்டும் பயிற்சி',
      pending: 'இன்னும் பார்க்கவில்லை',
      inRecap: 'கடைசியில் மீண்டும் சொன்னவை: {list}',
      noRecap: 'கடைசியில் எந்தக் கருத்தும் மீண்டும் சொல்லப்படவில்லை.',
      offline: 'இணைய இணைப்பு துண்டிக்கப்பட்டது. முன்னேற்றம் சேமிக்கப்பட்டுள்ளது.',
      blocked: 'மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. இணைய முகவரிக்கு அருகிலுள்ள குறியைத் தட்டி, மைக்ரோஃபோனை அனுமதித்து, பக்கத்தை மீண்டும் திறக்கவும். இப்போது தட்டச்சு செய்யலாம்.',
      unsupported: 'இந்த உலாவியால் கேட்க முடியாது. Chrome-இல் திறக்கவும் அல்லது பதிலைத் தட்டச்சு செய்யவும்.',
      voiceFail: 'குரல் பதிவு வேலை செய்யவில்லை. மீண்டும் முயலவும் அல்லது தட்டச்சு செய்யவும்.',
      progress: 'பாட முன்னேற்றம்'
    },
    ideas: { materials: 'காந்தப் பொருட்கள்', testing: 'சோதிக்கும் முறை', poles: 'துருவங்கள்', metals: 'ஒட்டும் உலோகங்கள்' },
    ask: {
      intro: 'வணக்கம், நான் கோலு! இன்று எனக்கு என்ன கற்றுத் தருவாய்?',
      materials: 'ஆஹா! காந்தம் என்ன செய்யும்?',
      testing: 'என் கரண்டிக்குக் காந்தத்தன்மை உள்ளதா என்று எப்படிக் கண்டுபிடிப்பது?',
      poles: 'இரண்டு வட துருவங்கள் அருகில் வந்தால் என்ன ஆகும்?',
      metals: 'அப்படியானால் எல்லா உலோகங்களும் காந்தத்தில் ஒட்டும், சரிதானே?',
      recap: 'இப்போது முழுப் பாடத்தையும் இன்னொரு முறை சொல்லிக்கொடு.'
    },
    fact: {
      intro: 'காந்தமா! எனக்குக் கற்றுக்கொள்ள ஆசை.',
      materials: 'சரி. காந்தம் இரும்பு, நிக்கல், கோபால்ட் ஆகியவற்றை ஈர்க்கும்.',
      testing: 'ஆம்! காந்தத்தை அருகில் கொண்டு வா. பொருள் ஈர்க்கப்பட்டால், அதற்குக் காந்தத்தன்மை உண்டு.',
      poles: 'சரி. இரண்டு வட துருவங்கள் ஒன்றையொன்று விலக்கும்.',
      metals: 'ஓ! அப்போ எல்லா உலோகமும் இல்லை. நன்றி ஆசிரியரே. இரும்பு, நிக்கல், கோபால்ட் ஒட்டும். அலுமினியம் ஒட்டாது.'
    },
    hint: {
      materials: 'ஒரு இரும்பு ஆணியைக் காந்தத்தின் அருகில் வைத்தால் என்ன ஆகும் என்று யோசி.',
      testing: 'கரண்டியின் அருகில் எதைக் கொண்டு வரலாம்? பிறகு என்ன நடக்கிறது என்று பார்.',
      poles: 'இரண்டும் ஒரே துருவம். ஒரே துருவங்கள் அருகில் வருமா, விலகுமா?',
      metals: 'அலுமினியத் தாளையும் காந்தத்தையும் நினைத்துப் பார்.'
    },
    follow: {
      what: 'காந்தம் எந்தப் பொருட்களை ஈர்க்கும்?',
      do: 'காந்தம் அவற்றை என்ன செய்யும்?',
      observe: 'அதற்குக் காந்தத்தன்மை உண்டு என்று எப்படித் தெரியும்?',
      magnet: 'அதன் அருகில் எதைக் கொண்டு வருவாய்?',
      then: 'சரி, அவை ஒட்டாது. அப்போ என்ன செய்யும்?',
      which: 'எந்த உலோகம் ஒட்டாது?',
      stick: 'அது காந்தத்தில் ஒட்டுமா, ஒட்டாதா?',
      metal: 'அது உலோகம் இல்லை. எந்த உலோகம் ஒட்டாது?'
    },
    say: {
      introAgain: 'காந்தத்தில் இருந்து தொடங்கலாம். சொல்: நான் உனக்குக் காந்தம் கற்றுத் தருகிறேன்.',
      sayBack: 'இதை எனக்கு மீண்டும் சொல்ல முடியுமா?',
      thanks: 'நன்றி ஆசிரியரே!',
      noisy: 'கொஞ்சம் சத்தமாக இருக்கிறது. தொலைபேசிக்கு அருகில் வந்து மீண்டும் சொல்.',
      unclear: 'எனக்குப் புரியவில்லை. மீண்டும் சொல்.',
      offtopic: 'சுவாரஸ்யம்! முதலில் காந்தப் பாடத்தை முடிப்போம்.',
      question: 'எனக்கு உறுதியாகத் தெரியவில்லை. உன் ஆசிரியரிடம் கேட்போம்.',
      silent: 'நிதானமாக யோசி. ஒரு குறிப்பு வேண்டுமா?',
      recapAgain: 'காந்தம் எதை ஈர்க்கும், எப்படிச் சோதிப்பது, இரண்டு துருவங்கள் என்ன செய்யும் என்று சொல்.',
      recapDone: 'நீ ஒரு நல்ல ஆசிரியர்.',
      review: 'சென்ற முறை இது கடினமாக இருந்தது: {idea}. மீண்டும் எனக்குக் கற்றுத் தருவாயா?',
      revisit: 'மீண்டும் வருக ஆசிரியரே! ஒரு கருத்தை மறுபடியும் பார்ப்போம்.'
    },
    choices: {
      intro: ['நான் உனக்குக் காந்தம் கற்றுத் தருகிறேன்'],
      materials: ['காந்தம் இரும்பை ஈர்க்கும்', 'காந்தம் இரும்பை ஈர்க்காது'],
      testing: ['காந்தத்தை அருகில் கொண்டு வந்து ஒட்டுகிறதா என்று பார்', 'அதன் நிறத்தைப் பார்'],
      poles: ['அவை விலகும்', 'அவை ஒட்டிக்கொள்ளும்'],
      metals: ['இல்லை, அலுமினியம் ஒட்டாது', 'ஆம், எல்லா உலோகங்களும் ஒட்டும்'],
      recap: ['காந்தம் இரும்பை ஈர்க்கும், காந்தத்தை அருகில் கொண்டு வந்து சோதிக்கலாம், ஒரே துருவங்கள் விலகும், அலுமினியம் ஒட்டாது', 'எனக்கு உதவி வேண்டும்']
    },
    report: {
      all: 'உங்கள் குழந்தை நான்கு கருத்துகளையும் நன்றாக விளக்கினார்.',
      some: 'உங்கள் குழந்தை நன்றாக விளக்கியவை: {list}.',
      none: 'உங்கள் குழந்தை தொடர்ந்து முயன்று, குறிப்புகளைக் கேட்டார்.',
      weak: 'அடுத்து பயிற்சி செய்ய: {list}.',
      and: ' மற்றும் ',
      ask: {
        materials: 'கேளுங்கள்: காந்தம் எந்தப் பொருட்களை ஈர்க்கும்?',
        testing: 'கேளுங்கள்: ஒரு கரண்டியை எப்படிச் சோதிப்பாய்?',
        poles: 'கேளுங்கள்: இரண்டு வட துருவங்கள் சேர்ந்தால் என்ன ஆகும்?',
        metals: 'கேளுங்கள்: எல்லா உலோகங்களும் காந்தத்தில் ஒட்டுமா?'
      }
    }
  };

  // Words for the notebook, Magnet Lab, history, slow voice and sharing.
  Object.assign(en.ui, {
    slow: 'Slow voice', lab: 'Open the Magnet Lab', notebook: 'Golu’s notebook', share: 'Share report',
    copied: 'Report copied. Paste it in a message.', shareFail: 'Sharing is not available. Press and hold the report to copy it.',
    history: 'Past sessions', historyLine: '{date}: {n} of {total} ideas explained well',
    learned: 'Golu has learned {n} of {total} ideas', notYet: 'Golu has not learned this yet.', back: 'Back'
  });
  en.note = {
    materials: 'Magnets attract iron, nickel and cobalt.',
    testing: 'Bring a magnet near. If the object is attracted, it is magnetic.',
    poles: 'Like poles repel. Unlike poles attract.',
    metals: 'Not every metal sticks. Aluminium and copper are not attracted.'
  };
  en.lab = {
    title: 'Magnet Lab', intro: 'Pick a thing. Guess first, then watch.', ask: 'Will the {name} stick?',
    will: 'It will stick', wont: 'It will not stick', right: 'You guessed it!', look: 'Look what happened!',
    sticks: 'The {name} sticks to the magnet.', stays: 'The {name} does not stick.',
    polesTitle: 'Two magnets', same: 'North near north', opposite: 'North near south',
    repel: 'Two north poles push each other away.', attract: 'North and south poles pull together.',
    names: { nail: 'iron nail', key: 'iron key', foil: 'aluminium foil', wire: 'copper wire', stick: 'wooden stick', button: 'plastic button' }
  };

  Object.assign(hi.ui, {
    slow: 'धीमी आवाज़', lab: 'चुंबक प्रयोगशाला खोलें', notebook: 'गोलू की कॉपी', share: 'रिपोर्ट भेजें',
    copied: 'रिपोर्ट कॉपी हो गई। इसे संदेश में चिपकाएँ।', shareFail: 'यहाँ भेजना उपलब्ध नहीं है। कॉपी करने के लिए रिपोर्ट को दबाकर रखें।',
    history: 'पिछले सत्र', historyLine: '{date}: {total} में से {n} बातें अच्छे से समझाईं',
    learned: 'गोलू ने {total} में से {n} बातें सीखीं', notYet: 'गोलू ने यह अभी नहीं सीखा।', back: 'वापस'
  });
  hi.note = {
    materials: 'चुंबक लोहा, निकल और कोबाल्ट को खींचता है।',
    testing: 'चुंबक पास ले जाओ। चीज़ खिंचे तो वह चुंबकीय है।',
    poles: 'एक जैसे ध्रुव दूर धकेलते हैं। अलग ध्रुव खींचते हैं।',
    metals: 'हर धातु नहीं चिपकती। एल्युमिनियम और तांबा नहीं खिंचते।'
  };
  hi.lab = {
    title: 'चुंबक प्रयोगशाला', intro: 'एक चीज़ चुनो। पहले अंदाज़ा लगाओ, फिर देखो।', ask: 'क्या यह चिपकेगा: {name}?',
    will: 'चिपकेगा', wont: 'नहीं चिपकेगा', right: 'सही अंदाज़ा!', look: 'देखो क्या हुआ!',
    sticks: 'चुंबक से चिपकता है: {name}।', stays: 'चुंबक से नहीं चिपकता: {name}।',
    polesTitle: 'दो चुंबक', same: 'उत्तर के पास उत्तर', opposite: 'उत्तर के पास दक्षिण',
    repel: 'दो उत्तरी ध्रुव एक-दूसरे को दूर धकेलते हैं।', attract: 'उत्तरी और दक्षिणी ध्रुव पास खिंचते हैं।',
    names: { nail: 'लोहे की कील', key: 'लोहे की चाबी', foil: 'एल्युमिनियम की पन्नी', wire: 'तांबे का तार', stick: 'लकड़ी की डंडी', button: 'प्लास्टिक का बटन' }
  };

  Object.assign(ta.ui, {
    slow: 'மெதுவான குரல்', lab: 'காந்த ஆய்வகத்தைத் திற', notebook: 'கோலுவின் குறிப்பேடு', share: 'அறிக்கையைப் பகிர்',
    copied: 'அறிக்கை நகலெடுக்கப்பட்டது. செய்தியில் ஒட்டவும்.', shareFail: 'பகிர்வு வசதி இல்லை. நகலெடுக்க அறிக்கையை அழுத்திப் பிடிக்கவும்.',
    history: 'முந்தைய அமர்வுகள்', historyLine: '{date}: {total} கருத்துகளில் {n} நன்றாக விளக்கப்பட்டன',
    learned: '{total} கருத்துகளில் {n} கருத்துகளைக் கோலு கற்றுக்கொண்டான்', notYet: 'கோலு இதை இன்னும் கற்கவில்லை.', back: 'பின்செல்'
  });
  ta.note = {
    materials: 'காந்தம் இரும்பு, நிக்கல், கோபால்ட் ஆகியவற்றை ஈர்க்கும்.',
    testing: 'காந்தத்தை அருகில் கொண்டு வா. பொருள் ஈர்க்கப்பட்டால் அதற்குக் காந்தத்தன்மை உண்டு.',
    poles: 'ஒத்த துருவங்கள் விலக்கும். எதிர் துருவங்கள் ஈர்க்கும்.',
    metals: 'எல்லா உலோகமும் ஒட்டாது. அலுமினியமும் செம்பும் ஈர்க்கப்படாது.'
  };
  ta.lab = {
    title: 'காந்த ஆய்வகம்', intro: 'ஒரு பொருளைத் தேர்வு செய். முதலில் ஊகி, பிறகு பார்.', ask: 'இது ஒட்டுமா: {name}?',
    will: 'ஒட்டும்', wont: 'ஒட்டாது', right: 'சரியாக ஊகித்தாய்!', look: 'என்ன நடந்தது என்று பார்!',
    sticks: 'காந்தத்தில் ஒட்டுகிறது: {name}.', stays: 'காந்தத்தில் ஒட்டவில்லை: {name}.',
    polesTitle: 'இரண்டு காந்தங்கள்', same: 'வடக்கின் அருகில் வடக்கு', opposite: 'வடக்கின் அருகில் தெற்கு',
    repel: 'இரண்டு வட துருவங்கள் ஒன்றையொன்று விலக்கும்.', attract: 'வட துருவமும் தென் துருவமும் ஈர்த்துக்கொள்ளும்.',
    names: { nail: 'இரும்பு ஆணி', key: 'இரும்புச் சாவி', foil: 'அலுமினியத் தாள்', wire: 'செம்புக் கம்பி', stick: 'மரக் குச்சி', button: 'பிளாஸ்டிக் பொத்தான்' }
  };

  // Words for choosing a subject, the Catch Golu game, voice commands and gifts.
  Object.assign(en.ui, {
    subjectLabel: 'What will you teach?', game: 'Play Catch Golu', gameTitle: 'Catch Golu',
    gameIntro: 'Golu says five things. Some are wrong. Say “right” or “wrong”.',
    right: 'Right', wrong: 'Wrong', nextClaim: 'Next', playAgain: 'Play again',
    caught: 'You caught me!', agreed: 'Yes, that one was true.', missed: 'Look again.',
    score: 'You judged {n} of {total} correctly.', sayVerdict: 'Say “right” or “wrong”.',
    voiceTip: 'You can also say “repeat”, “hint” or “slower”.', gift: 'Golu got a gift from this lesson: {gift}!'
  });
  Object.assign(hi.ui, {
    subjectLabel: 'आप क्या सिखाओगे?', game: 'गोलू को पकड़ो खेलें', gameTitle: 'गोलू को पकड़ो',
    gameIntro: 'गोलू पाँच बातें कहेगा। कुछ गलत हैं। "सही" या "गलत" बोलो।',
    right: 'सही', wrong: 'गलत', nextClaim: 'आगे', playAgain: 'फिर खेलें',
    caught: 'आपने मुझे पकड़ लिया!', agreed: 'हाँ, यह बात सच थी।', missed: 'फिर से सोचो।',
    score: 'आपने {total} में से {n} सही पहचानीं।', sayVerdict: '"सही" या "गलत" बोलो।',
    voiceTip: 'आप "फिर से बोलो", "इशारा दो" या "धीरे बोलो" भी कह सकते हैं।', gift: 'इस पाठ से गोलू को तोहफ़ा मिला: {gift}!'
  });
  Object.assign(ta.ui, {
    subjectLabel: 'என்ன கற்றுத் தருவாய்?', game: 'கோலுவைப் பிடி விளையாடு', gameTitle: 'கோலுவைப் பிடி',
    gameIntro: 'கோலு ஐந்து கருத்துகளைச் சொல்வான். சில தவறு. "சரி" அல்லது "தவறு" என்று சொல்.',
    right: 'சரி', wrong: 'தவறு', nextClaim: 'அடுத்தது', playAgain: 'மீண்டும் விளையாடு',
    caught: 'என்னைப் பிடித்துவிட்டாய்!', agreed: 'ஆம், அது உண்மைதான்.', missed: 'மீண்டும் யோசி.',
    score: '{total} இல் {n} சரியாகக் கண்டுபிடித்தாய்.', sayVerdict: '"சரி" அல்லது "தவறு" என்று சொல்.',
    voiceTip: '"மீண்டும் சொல்", "குறிப்பு கொடு", "மெதுவாக பேசு" என்றும் சொல்லலாம்.', gift: 'இந்தப் பாடத்தில் கோலுவுக்கு ஒரு பரிசு: {gift}!'
  });
  Object.assign(en, {
    title: 'Magnets', area: 'Science', gift: 'a magnet crown',
    game: [
      ['Magnets attract iron.', true, 'Iron is attracted to a magnet.'],
      ['A plastic button sticks to a magnet.', false, 'Plastic is not attracted.'],
      ['Two north poles pull each other close.', false, 'Like poles push each other away.'],
      ['Aluminium foil sticks to a magnet.', false, 'Aluminium is not attracted.'],
      ['A north pole and a south pole attract each other.', true, 'Unlike poles attract.']
    ]
  });
  Object.assign(hi, {
    title: 'चुंबक', area: 'विज्ञान', gift: 'चुंबक का मुकुट',
    game: [
      ['चुंबक लोहे को खींचता है।', true, 'लोहा चुंबक से खिंचता है।'],
      ['प्लास्टिक का बटन चुंबक से चिपकता है।', false, 'प्लास्टिक नहीं खिंचता।'],
      ['दो उत्तरी ध्रुव एक-दूसरे को पास खींचते हैं।', false, 'एक जैसे ध्रुव दूर धकेलते हैं।'],
      ['एल्युमिनियम की पन्नी चुंबक से चिपकती है।', false, 'एल्युमिनियम नहीं खिंचता।'],
      ['उत्तरी और दक्षिणी ध्रुव एक-दूसरे को खींचते हैं।', true, 'अलग ध्रुव पास खिंचते हैं।']
    ]
  });
  Object.assign(ta, {
    title: 'காந்தம்', area: 'அறிவியல்', gift: 'காந்தக் கிரீடம்',
    game: [
      ['காந்தம் இரும்பை ஈர்க்கும்.', true, 'இரும்பு காந்தத்தால் ஈர்க்கப்படும்.'],
      ['பிளாஸ்டிக் பொத்தான் காந்தத்தில் ஒட்டும்.', false, 'பிளாஸ்டிக் ஈர்க்கப்படாது.'],
      ['இரண்டு வட துருவங்கள் ஒன்றையொன்று ஈர்க்கும்.', false, 'ஒத்த துருவங்கள் விலக்கும்.'],
      ['அலுமினியத் தாள் காந்தத்தில் ஒட்டும்.', false, 'அலுமினியம் ஈர்க்கப்படாது.'],
      ['வட துருவமும் தென் துருவமும் ஈர்த்துக்கொள்ளும்.', true, 'எதிர் துருவங்கள் ஈர்க்கும்.']
    ]
  });

  // Parent update, next-day challenge and clues.
  Object.assign(en.ui, {
    next: 'Tomorrow’s Challenge', parent: 'Play Parent Update', clue: 'Psst! Here is a clue.', later: 'Later',
    challengeTitle: 'Welcome back, teacher!', needConsent: 'Parent: please tick the consent box first.',
    updateGood: 'Taught well: {list}.', updatePractise: 'Practise tomorrow: {list}.',
    updateAll: 'Nothing needs extra practice. Great work!', updateNone: 'No ideas taught yet.'
  });
  Object.assign(hi.ui, {
    next: 'कल की चुनौती', parent: 'माता-पिता के लिए अपडेट सुनें', clue: 'सुनो! एक इशारा।', later: 'बाद में',
    challengeTitle: 'फिर से स्वागत है, गुरुजी!', needConsent: 'माता-पिता: पहले सहमति वाले बॉक्स पर निशान लगाएँ।',
    updateGood: 'अच्छे से सिखाया: {list}।', updatePractise: 'कल अभ्यास करें: {list}।',
    updateAll: 'अलग से अभ्यास की ज़रूरत नहीं। शाबाश!', updateNone: 'अभी कोई बात नहीं सिखाई गई।'
  });
  Object.assign(ta.ui, {
    next: 'நாளைய சவால்', parent: 'பெற்றோர் செய்தியைக் கேள்', clue: 'ஷ்ஷ்! ஒரு குறிப்பு.', later: 'பிறகு',
    challengeTitle: 'மீண்டும் வருக ஆசிரியரே!', needConsent: 'பெற்றோர்: முதலில் ஒப்புதல் பெட்டியைத் தேர்வு செய்யவும்.',
    updateGood: 'நன்றாகக் கற்பித்தவை: {list}.', updatePractise: 'நாளை பயிற்சி செய்ய: {list}.',
    updateAll: 'கூடுதல் பயிற்சி தேவையில்லை. அருமை!', updateNone: 'இன்னும் எந்தக் கருத்தும் கற்பிக்கப்படவில்லை.'
  });

  const packs = { en, hi, ta };
  // Magnets is built into the language packs above. Other subjects are added by their own files.
  const subjects = { magnets: { ideas: IDEAS, trap: 'metals' } };
  function addSubject(id, subject) {
    subjects[id] = subject;
  }

  // All the words for one language and one subject.
  function pack(lang, subject = 'magnets') {
    const base = packs[lang] || en;
    const extra = subjects[subject][lang];
    if (!extra) return base;
    return { ...base, ...extra, say: { ...base.say, ...extra.say }, report: { ...base.report, ask: extra.reportAsk } };
  }

  // The questions of a lesson: introduction, four ideas, final explanation.
  const steps = (subject) => ['intro', ...subjects[subject].ideas, 'recap'];

  // "a, b and c"
  function joinIdeas(words, ids) {
    const names = ids.map((id) => words.ideas[id]);
    const last = names.pop();
    return names.length ? names.join(', ') + words.report.and + last : last;
  }

  // About ten seconds of speech: what was taught well and what to practise tomorrow.
  function buildUpdate(lang, results, subject = 'magnets') {
    const words = pack(lang, subject);
    const list = (quality) => subjects[subject].ideas.filter((id) => results[id] === quality);
    const strong = list('strong');
    const weak = list('practice');
    if (!strong.length && !weak.length) return words.ui.updateNone;
    const parts = [];
    if (strong.length) parts.push(words.ui.updateGood.replace('{list}', joinIdeas(words, strong)));
    parts.push(weak.length ? words.ui.updatePractise.replace('{list}', joinIdeas(words, weak)) : words.ui.updateAll);
    return parts.join(' ');
  }

  // Builds the short spoken report from the result of each idea.
  function buildReport(lang, results, subject = 'magnets') {
    const words = pack(lang, subject);
    const { ideas, trap } = subjects[subject];
    const strong = ideas.filter((id) => results[id] === 'strong');
    const weak = ideas.filter((id) => results[id] === 'practice');
    const parts = [];
    if (strong.length === ideas.length) parts.push(words.report.all);
    else if (strong.length) parts.push(words.report.some.replace('{list}', joinIdeas(words, strong)));
    else parts.push(words.report.none);
    if (weak.length) parts.push(words.report.weak.replace('{list}', joinIdeas(words, weak)));
    parts.push(words.report.ask[weak[0] || trap]);
    return parts.join(' ');
  }

  const api = { STEPS, IDEAS, en, hi, ta, subjects, addSubject, pack, steps, buildReport, buildUpdate };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Lesson = api;
})(this);
