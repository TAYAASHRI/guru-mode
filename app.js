// The lesson flow: ask, listen, check, help, report and come back next session.
(function () {
  const { buildReport, subjects } = window.Lesson;
  const SAVE_KEY = 'guruMode.v1';
  const $ = (id) => document.getElementById(id);

  let state;

  let turn = freshTurn();
  let silenceTimer = null;
  let speakId = 0;
  let listenFailures = 0;
  let micUnavailable = !Voice.supported;

  const emptySession = () => ({ queue: [], index: 0, results: {}, review: false, active: false, finished: false, covered: null });

  // A new lesson keeps the settings, gifts, history and the other subjects' progress.
  function fresh(lang, keep = {}) {
    return {
      lang, subject: keep.subject || 'magnets', slow: keep.slow || false, history: keep.history || [],
      earned: keep.earned || [], saved: keep.saved || {}, ...emptySession()
    };
  }

  // Each subject keeps its own lesson, so switching never loses progress.
  function switchSubject(id) {
    const current = Object.fromEntries(Object.keys(emptySession()).map((key) => [key, state[key]]));
    state.saved = { ...state.saved, [state.subject]: current };
    Object.assign(state, emptySession(), state.saved[id], { subject: id });
    save();
    applyLanguage();
    goHome();
    document.querySelector(`input[name="subject"][value="${id}"]`).focus();
  }

  // Everything that resets when Golu asks a new question.
  function freshTurn() {
    return { memory: {}, tries: 0, hinted: false, partials: 0, unclear: 0, sayBack: false, pending: null, nudged: false };
  }

  // Only lesson progress is saved on this device. Never audio, never what was said.
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      // Older saves have no subject, so fill in anything that is missing.
      return saved && Array.isArray(saved.queue) ? { ...fresh(saved.lang, saved), ...saved } : null;
    } catch (error) {
      return null;
    }
  }
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      // Private browsing can block storage; the lesson still works.
    }
  }

  state = load() || fresh('en');

  const pack = () => window.Lesson.pack(state.lang, state.subject);
  const ideas = () => subjects[state.subject].ideas;
  const trap = () => subjects[state.subject].trap;
  const step = () => state.queue[state.index];

  // The subject buttons, named in the chosen language.
  function drawSubjects() {
    $('subjects').replaceChildren(...Object.keys(subjects).map((id) => {
      const words = window.Lesson.pack(state.lang, id);
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'subject';
      radio.value = id;
      radio.checked = id === state.subject;
      radio.addEventListener('change', () => switchSubject(id));
      const text = document.createElement('span');
      text.textContent = words.title;
      const area = document.createElement('small');
      area.textContent = words.area;
      text.append(area);
      label.append(radio, text);
      return label;
    }));
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-t]').forEach((el) => {
      el.textContent = pack().ui[el.dataset.t];
    });
    document.querySelector(`input[name="lang"][value="${state.lang}"]`).checked = true;
    document.querySelectorAll('input.slow').forEach((box) => { box.checked = Boolean(state.slow); });
    Voice.setSlow(state.slow);
    $('golu').dataset.wear = state.earned.join(' ');
    drawSubjects();
    $('mic').setAttribute('aria-label', pack().ui.tap);
    $('micLabel').textContent = pack().ui.tap;
    $('progress').setAttribute('aria-label', pack().ui.progress);
  }

  function show(screen) {
    ['start', 'lesson', 'report', 'notebook', 'lab', 'game'].forEach((id) => { $(id).hidden = id !== screen; });
    document.body.classList.toggle('small-golu', ['report', 'lab', 'game', 'notebook'].includes(screen));
    $('home').hidden = screen === 'start';
    window.scrollTo(0, 0);
  }

  // Golu's expression, and whether he is listening or speaking.
  function face(name) {
    $('golu').dataset.face = name;
  }
  function act(name) {
    $('golu').dataset.act = name;
  }

  function quiet() {
    speakId += 1;
    clearTimeout(silenceTimer);
    Voice.cancel();
    Voice.stopSpeaking();
    setListening(false);
    Game.stop();
    act('none');
  }

  // Speaks each part with its own expression. Stops if something else happens.
  async function voiceParts(parts) {
    speakId += 1;
    const mine = speakId;
    for (const [text, look] of parts) {
      face(look);
      act('speaking');
      await Voice.speak(text, pack().speech);
      if (mine !== speakId) return false;
    }
    act('none');
    return true;
  }

  // Golu shows and says a line (after an optional reaction), then waits for the child.
  async function say(text, { look = 'curious', before = null, wait = true } = {}) {
    clearTimeout(silenceTimer);
    $('line').textContent = before ? `${before.text} ${text}` : text;
    const parts = before ? [[before.text, before.look], [text, look]] : [[text, look]];
    if (await voiceParts(parts) && wait) startSilenceTimer();
  }

  function startSilenceTimer() {
    clearTimeout(silenceTimer);
    if (turn.nudged || $('lesson').hidden || !$('typeForm').hidden) return;
    silenceTimer = setTimeout(nudge, 8000);
  }

  function nudge() {
    if (turn.nudged || $('lesson').hidden) return;
    turn.nudged = true;
    say(pack().say.silent, { look: 'sleepy', wait: false });
  }

  function drawProgress() {
    $('progress').replaceChildren(...state.queue.map((id, i) => {
      const li = document.createElement('li');
      li.className = i < state.index ? 'done' : i === state.index ? 'now' : '';
      return li;
    }));
    $('lessonStars').textContent = starLine();
  }

  // "Golu has learned 2 of 4 ideas", with one star for each.
  function starLine() {
    const n = ideas().filter((id) => state.results[id]).length;
    const stars = '\u2605'.repeat(n) + '\u2606'.repeat(ideas().length - n);
    return `${stars} ${pack().ui.learned.replace('{n}', n).replace('{total}', ideas().length)}`;
  }

  function resetPanels() {
    ['confirm', 'choices', 'hintButton', 'transcript'].forEach((id) => { $(id).hidden = true; });
    $('problem').textContent = '';
    $('typed').value = '';
    // Keep typing open only when the microphone cannot be used.
    $('typeForm').hidden = !micUnavailable;
    $('typeToggle').setAttribute('aria-expanded', String(micUnavailable));
  }

  function ask(before) {
    turn = freshTurn();
    listenFailures = 0;
    resetPanels();
    drawProgress();
    save();
    let question = pack().ask[step()];
    if (state.review) {
      const intro = ideas().includes(step()) && state.results[step()] === 'practice'
        ? pack().say.review.replace('{idea}', pack().ideas[step()])
        : pack().say.revisit;
      question = `${intro} ${question}`;
    }
    const look = step() === trap() ? 'cheeky' : step() === 'intro' ? 'happy' : 'curious';
    $('hintButton').hidden = !pack().hint[step()];
    say(question, { look, before });
  }

  // "reaction" is what Golu says about the last answer, and how he looks saying it.
  function advance(text, look) {
    state.index += 1;
    if (state.index < state.queue.length) ask({ text, look });
    else finish({ text, look });
  }

  function record(id, quality) {
    if (ideas().includes(id)) state.results[id] = quality;
  }

  function accept(outcome) {
    const id = step();
    turn.memory = outcome.memory;
    record(id, turn.hinted || turn.tries > 0 ? 'practice' : 'strong');
    // Golu is surprised when the child catches his mistake.
    advance(pack().fact[id], id === trap() ? 'surprised' : 'happy');
  }

  // A confirmed wrong answer, or "I don't know": hint first, then explain.
  function help() {
    const id = step();
    turn.tries += 1;
    if (!turn.hinted) {
      turn.hinted = true;
      say(pack().hint[id], { look: 'gentle' });
      return;
    }
    turn.sayBack = true;
    record(id, 'practice');
    say(`${pack().fact[id]} ${pack().say.sayBack}`, { look: 'gentle' });
  }

  // After two failed tries Golu gives a clue and opens typing. Answer buttons come only after that.
  function struggle(message, look = 'puzzled') {
    turn.unclear += 1;
    if (turn.unclear === 2 && pack().hint[step()] && !turn.hinted) {
      openTyping(false);
      giveHint();
      return;
    }
    if (turn.unclear >= 2) offerChoices();
    say(message, { look });
  }

  function offerChoices() {
    const answers = [...pack().choices[step()]];
    if (Math.random() < 0.5) answers.reverse();
    $('choiceList').replaceChildren(...answers.map((answer) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = answer;
      button.addEventListener('click', () => answerWith(answer, { sure: true }));
      return button;
    }));
    $('choices').hidden = false;
    openTyping(false);
  }

  // Every answer (voice, typed or tapped) comes through here.
  function answerWith(text, { confidence = 0, sure = false, guessed = false } = {}) {
    quiet();
    $('problem').textContent = '';
    $('confirm').hidden = true;
    $('heardText').textContent = text;
    $('transcript').hidden = false;

    // Commands are exact phrases, so they are safe even when confidence is low.
    const command = Matcher.command(text);
    if (command) {
      obey(command);
      return;
    }

    if (!sure && confidence > 0 && confidence < 0.35) {
      struggle(pack().say.noisy);
      return;
    }

    if (turn.sayBack) {
      advance(pack().say.thanks, 'happy');
      return;
    }

    if (step() === 'recap') {
      finishRecap(text, sure);
      return;
    }

    const outcome = Matcher.evaluate(step(), text, turn.memory, state.subject);
    const doubtful = guessed || (confidence > 0 && confidence < 0.6);
    // Never mark an answer wrong, or accept a second guess, until the child agrees with what was heard.
    if (!sure && (outcome.verdict === 'wrong' || (doubtful && outcome.verdict === 'correct'))) {
      turn.pending = text;
      $('confirm').hidden = false;
      voiceParts([[pack().ui.confirm, 'curious']]);
      return;
    }
    handle(outcome);
  }

  // Hands-free: "repeat", "hint" and "slower" can be spoken at any question.
  function obey(command) {
    if (command === 'hint' && pack().hint[step()]) {
      giveHint();
      return;
    }
    if (command === 'slower') {
      state.slow = true;
      save();
      applyLanguage();
    }
    say($('line').textContent, { look: 'happy' });
  }

  // A playful clue, asked for by voice or tap.
  function giveHint() {
    quiet();
    turn.hinted = true;
    say(pack().hint[step()], { look: 'gentle', before: { text: pack().ui.clue, look: 'cheeky' } });
  }

  function handle(outcome) {
    const id = step();
    const lines = pack().say;
    if (outcome.verdict === 'correct') {
      accept(outcome);
    } else if (id === 'intro') {
      struggle(lines.introAgain);
    } else if (outcome.verdict === 'partial') {
      turn.memory = outcome.memory;
      turn.partials += 1;
      if (turn.partials > 2) help();
      else say(pack().follow[outcome.need]);
    } else if (outcome.verdict === 'wrong' || outcome.verdict === 'dontknow') {
      help();
    } else if (outcome.verdict === 'question') {
      say(pack().ask[id], { before: { text: lines.question, look: 'puzzled' } });
    } else if (outcome.verdict === 'offtopic') {
      struggle(`${lines.offtopic} ${pack().ask[id]}`, 'cheeky');
    } else {
      struggle(lines.unclear);
    }
  }

  function finishRecap(text, sure) {
    const covered = Matcher.coverage(text, state.subject);
    if (!covered.length && turn.tries === 0) {
      turn.tries = 1;
      if (sure) offerChoices();
      say(pack().say.recapAgain, { look: 'gentle' });
      return;
    }
    state.covered = covered;
    advance(`${pack().say.recapDone} ${recapSummary()}`, 'proud');
  }

  // Tells the child and parent which ideas came up in the final explanation.
  function recapSummary() {
    if (!state.covered) return '';
    if (!state.covered.length) return pack().ui.noRecap;
    return pack().ui.inRecap.replace('{list}', state.covered.map((id) => pack().ideas[id]).join(', '));
  }

  function finish(reaction) {
    state.active = false;
    state.finished = true;
    const strong = ideas().filter((id) => state.results[id] === 'strong').length;
    // Keep a short history of the last five sessions.
    state.history = [...state.history, { at: Date.now(), strong, subject: state.subject }].slice(-5);
    // Golu wears a gift for every subject taught to the end.
    if (!state.earned.includes(state.subject)) state.earned = [...state.earned, state.subject];
    $('golu').dataset.wear = state.earned.join(' ');
    save();
    showReport(reaction);
  }

  function drawHistory() {
    const past = state.history;
    $('historyBox').hidden = !past.length;
    $('historyList').replaceChildren(...[...past].reverse().map((entry) => {
      const li = document.createElement('li');
      const date = new Date(entry.at).toLocaleDateString(pack().speech, { day: 'numeric', month: 'short' });
      const subject = entry.subject || 'magnets';
      const line = pack().ui.historyLine
        .replace('{date}', date).replace('{n}', entry.strong).replace('{total}', subjects[subject].ideas.length);
      li.textContent = `${window.Lesson.pack(state.lang, subject).title}, ${line}`;
      return li;
    }));
  }

  function showReport(reaction) {
    quiet();
    const text = buildReport(state.lang, state.results, state.subject);
    $('reportText').textContent = text;
    $('giftLine').textContent = pack().ui.gift.replace('{gift}', pack().gift);
    $('giftLine').hidden = !state.earned.includes(state.subject);
    $('reportLab').hidden = state.subject !== 'magnets';
    $('ideaList').replaceChildren(...ideas().map((id) => {
      const li = document.createElement('li');
      const result = state.results[id];
      li.className = result || 'pending';
      const name = document.createElement('span');
      name.textContent = pack().ideas[id];
      const status = document.createElement('b');
      status.textContent = pack().ui[result === 'strong' ? 'explained' : result ? 'practise' : 'pending'];
      li.append(name, status);
      return li;
    }));
    $('recapText').textContent = state.review ? '' : recapSummary();
    $('shareNote').textContent = '';
    drawHistory();
    show('report');
    document.querySelector('#report h2').focus();
    voiceParts([[reaction ? `${reaction.text} ${text}` : text, 'proud']]);
  }

  // Golu's notebook: what the child has taught him so far.
  function showNotebook(from) {
    quiet();
    $('notebook').dataset.from = from;
    $('learned').textContent = starLine();
    $('pages').replaceChildren(...ideas().map((id) => {
      const result = state.results[id];
      const li = document.createElement('li');
      li.className = result ? '' : 'empty';
      const title = document.createElement('strong');
      const name = document.createElement('span');
      name.textContent = pack().ideas[id];
      const stars = document.createElement('span');
      // Two stars when explained well at once, one after help.
      stars.textContent = result === 'strong' ? '\u2605\u2605' : result ? '\u2605\u2606' : '\u2606\u2606';
      title.append(name, stars);
      const body = document.createElement('p');
      body.textContent = result ? pack().note[id] : pack().ui.notYet;
      li.append(title, body);
      return li;
    }));
    $('updateText').textContent = '';
    $('notebookChallenge').hidden = !state.finished;
    face('curious');
    show('notebook');
    document.querySelector('#notebook h2').focus();
  }

  function openLab(from) {
    quiet();
    $('lab').dataset.from = from;
    show('lab');
    Lab.open();
    $('labTitle').focus();
  }

  function openGame(from) {
    // The game uses the microphone, so it needs consent too.
    if (!$('consent').checked) {
      goHome();
      $('note').textContent = pack().ui.needConsent;
      return;
    }
    quiet();
    $('game').dataset.from = from;
    show('game');
    Game.open();
    document.querySelector('#game h2').focus();
  }

  function leave(screen) {
    quiet();
    Lab.close();
    if ($(screen).dataset.from === 'report') showReport();
    else goHome();
  }

  // Uses the phone's share menu, or copies the report if there is none.
  async function shareReport() {
    const text = `Guru Mode: ${$('reportText').textContent}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      $('shareNote').textContent = pack().ui.copied;
    } catch (error) {
      if (error.name !== 'AbortError') $('shareNote').textContent = pack().ui.shareFail;
    }
  }

  // The ideas to revise. The one Golu got wrong on purpose comes first.
  const weakIdeas = () => ideas()
    .filter((id) => state.results[id] === 'practice')
    .sort((first, second) => (second === trap()) - (first === trap()));

  // On a later day, remind the child about the idea that was difficult.
  function offerRevision() {
    const last = [...state.history].reverse().find((entry) => entry.subject === state.subject);
    const [weak] = weakIdeas();
    const today = new Date().toDateString();
    if (!state.finished || !weak || !last || new Date(last.at).toDateString() === today) return;
    $('popupText').textContent = pack().say.review.replace('{idea}', pack().ideas[weak]);
    $('popup').showModal();
    voiceParts([[$('popupText').textContent, 'curious']]);
  }

  // A ten-second spoken update for parents.
  function playParentUpdate() {
    const text = window.Lesson.buildUpdate(state.lang, state.results, state.subject);
    $('updateText').textContent = text;
    voiceParts([[text, 'proud']]);
  }

  function startLesson() {
    state = { ...fresh(state.lang, state), queue: window.Lesson.steps(state.subject), active: true };
    show('lesson');
    ask();
  }

  // The next session starts with whatever was difficult last time.
  function startReview() {
    if (!$('consent').checked) {
      goHome();
      $('note').textContent = pack().ui.needConsent;
      return;
    }
    const weak = weakIdeas();
    state = { ...state, queue: weak.length ? weak : [trap()], index: 0, review: true, active: true, finished: false };
    show('lesson');
    ask();
  }

  function goHome() {
    quiet();
    Lab.close();
    face('happy');
    show('start');
    $('openNotebook').hidden = !ideas().some((id) => state.results[id]);
    $('openLab').hidden = state.subject !== 'magnets';
    $('openGame').disabled = !$('consent').checked;
    $('resume').hidden = !state.active;
    $('review').hidden = !state.finished;
    $('lastReport').hidden = !state.finished;
    $('erase').hidden = !(state.active || state.finished || state.history.length || Object.keys(state.saved).length);
    // Consent is asked again on every visit before the microphone can be used.
    ['begin', 'resume', 'review'].forEach((id) => { $(id).disabled = !$('consent').checked; });
  }

  function setListening(on) {
    $('mic').classList.toggle('live', on);
    const label = on ? pack().ui.listening : pack().ui.tap;
    $('micLabel').textContent = label;
    $('mic').setAttribute('aria-label', label);
  }

  function openTyping(focus) {
    $('typeForm').hidden = false;
    $('typeToggle').setAttribute('aria-expanded', 'true');
    clearTimeout(silenceTimer);
    if (focus) $('typed').focus();
  }

  function startListening() {
    if (Voice.isListening()) {
      Voice.stop();
      return;
    }
    if (!navigator.onLine) {
      $('problem').textContent = pack().ui.offline;
      return;
    }
    quiet();
    $('confirm').hidden = true;
    $('problem').textContent = '';
    setListening(true);
    face('curious');
    act('listening');
    Voice.listen(pack().speech, {
      onPartial(text) {
        $('heardText').textContent = text;
        $('transcript').hidden = false;
      },
      onResult(text, confidence, guesses = []) {
        const best = Matcher.choose(step(), [text, ...guesses], turn.memory, state.subject);
        listenFailures = 0;
        micUnavailable = false;
        setListening(false);
        act('none');
        face('thinking');
        const mine = speakId;
        setTimeout(() => {
          if (mine === speakId) answerWith(best, { confidence, guessed: best !== text });
        }, 400);
      },
      onError: voiceProblem,
      onEnd() {
        setListening(false);
        if ($('golu').dataset.act === 'listening') act('none');
      }
    });
  }

  function voiceProblem(code) {
    setListening(false);
    act('none');
    const ui = pack().ui;
    if (code === 'no-speech') {
      if (!turn.nudged) nudge();
      else struggle(pack().say.noisy);
      return;
    }
    face('worried');
    if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
      $('problem').textContent = ui.blocked;
      micUnavailable = true;
    } else if (code === 'unsupported') {
      $('problem').textContent = ui.unsupported;
    } else if (code === 'network') {
      $('problem').textContent = ui.offline;
    } else {
      $('problem').textContent = ui.voiceFail;
      listenFailures += 1;
      if (listenFailures < 2) return;
    }
    openTyping(false);
  }

  document.querySelectorAll('input[name="lang"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.lang = radio.value;
      save();
      applyLanguage();
      $('note').textContent = '';
    });
  });
  $('consent').addEventListener('change', () => {
    $('note').textContent = '';
    goHome();
    if ($('consent').checked) offerRevision();
  });
  $('parentUpdate').addEventListener('click', playParentUpdate);
  $('notebookChallenge').addEventListener('click', startReview);
  $('popupStart').addEventListener('click', () => { $('popup').close(); startReview(); });
  $('popupLater').addEventListener('click', () => { $('popup').close(); quiet(); });
  $('begin').addEventListener('click', startLesson);
  $('resume').addEventListener('click', () => { show('lesson'); ask(); });
  $('review').addEventListener('click', startReview);
  $('nextSession').addEventListener('click', startReview);
  $('lastReport').addEventListener('click', () => showReport());
  $('play').addEventListener('click', () => voiceParts([[$('reportText').textContent, 'proud']]));
  $('share').addEventListener('click', shareReport);
  $('openNotebook').addEventListener('click', () => showNotebook('start'));
  $('reportNotebook').addEventListener('click', () => showNotebook('report'));
  $('openLab').addEventListener('click', () => openLab('start'));
  $('reportLab').addEventListener('click', () => openLab('report'));
  $('openGame').addEventListener('click', () => openGame('start'));
  $('reportGame').addEventListener('click', () => openGame('report'));
  $('gameBack').addEventListener('click', () => leave('game'));
  $('notebookBack').addEventListener('click', () => leave('notebook'));
  $('labBack').addEventListener('click', () => leave('lab'));
  document.querySelectorAll('input.slow').forEach((box) => {
    box.addEventListener('change', () => {
      state.slow = box.checked;
      save();
      applyLanguage();
      setListening(Voice.isListening());
    });
  });
  $('home').addEventListener('click', goHome);
  $('erase').addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (error) { /* nothing saved */ }
    state = fresh(state.lang);
    applyLanguage();
    goHome();
    $('note').textContent = pack().ui.erased;
  });

  $('mic').addEventListener('click', startListening);
  $('hear').addEventListener('click', () => { quiet(); say($('line').textContent, { look: 'happy' }); });
  $('typeToggle').addEventListener('click', () => { quiet(); openTyping(true); });
  $('typed').addEventListener('input', () => clearTimeout(silenceTimer));
  $('typeForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = $('typed').value.trim();
    if (!text) return;
    $('typed').value = '';
    answerWith(text, { sure: true });
  });
  $('confirmYes').addEventListener('click', () => answerWith(turn.pending, { sure: true }));
  $('confirmNo').addEventListener('click', () => {
    $('transcript').hidden = true;
    $('confirm').hidden = true;
    startListening();
  });
  $('hintButton').addEventListener('click', giveHint);

  window.addEventListener('offline', () => {
    Voice.cancel();
    setListening(false);
    $('offline').hidden = false;
    $('mic').disabled = true;
    face('worried');
    save();
  });
  window.addEventListener('online', () => {
    $('offline').hidden = true;
    $('mic').disabled = false;
    $('problem').textContent = '';
    face('curious');
  });

  const tell = (text, look) => { quiet(); voiceParts([[text, look]]); };
  Lab.init({ pack, tell });
  Game.init({ pack, tell, quiet, face });
  applyLanguage();
  goHome();
  if (!Voice.supported) $('note').textContent = pack().ui.unsupported;
  if (!navigator.onLine) $('offline').hidden = false;
})();
