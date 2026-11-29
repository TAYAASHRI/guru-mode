// The lesson flow: ask, listen, check, help, report and come back next session.
(function () {
  const { STEPS, IDEAS, buildReport } = window.Lesson;
  const SAVE_KEY = 'guruMode.v1';
  const $ = (id) => document.getElementById(id);

  let state = load() || fresh('en');
  let turn = freshTurn();
  let silenceTimer = null;
  let speakId = 0;
  let listenFailures = 0;
  let micUnavailable = !Voice.supported;

  function fresh(lang) {
    return { lang, queue: [], index: 0, results: {}, review: false, active: false, finished: false };
  }
  // Everything that resets when Golu asks a new question.
  function freshTurn() {
    return { memory: {}, tries: 0, hinted: false, partials: 0, unclear: 0, sayBack: false, pending: null, nudged: false };
  }

  // Only lesson progress is saved on this device. Never audio, never what was said.
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      return saved && Array.isArray(saved.queue) ? saved : null;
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

  const pack = () => window.Lesson[state.lang];
  const step = () => state.queue[state.index];

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-t]').forEach((el) => {
      el.textContent = pack().ui[el.dataset.t];
    });
    document.querySelector(`input[name="lang"][value="${state.lang}"]`).checked = true;
    $('mic').setAttribute('aria-label', pack().ui.tap);
    $('micLabel').textContent = pack().ui.tap;
    $('progress').setAttribute('aria-label', pack().ui.progress);
  }

  function show(screen) {
    ['start', 'lesson', 'report'].forEach((id) => { $(id).hidden = id !== screen; });
    document.body.classList.toggle('on-report', screen === 'report');
    $('home').hidden = screen === 'start';
    window.scrollTo(0, 0);
  }

  function mood(name) {
    $('golu').dataset.mood = name;
  }

  function quiet() {
    speakId += 1;
    clearTimeout(silenceTimer);
    Voice.cancel();
    Voice.stopSpeaking();
    setListening(false);
    mood('idle');
  }

  // Golu shows and speaks a line, then waits for the child.
  async function say(text, waitForChild = true) {
    clearTimeout(silenceTimer);
    $('line').textContent = text;
    speakId += 1;
    const mine = speakId;
    mood('speaking');
    await Voice.speak(text, pack().speech);
    if (mine !== speakId) return;
    mood('idle');
    if (waitForChild) startSilenceTimer();
  }

  function startSilenceTimer() {
    clearTimeout(silenceTimer);
    if (turn.nudged || $('lesson').hidden || !$('typeForm').hidden) return;
    silenceTimer = setTimeout(nudge, 8000);
  }

  function nudge() {
    if (turn.nudged || $('lesson').hidden) return;
    turn.nudged = true;
    $('hintButton').hidden = !pack().hint[step()] || turn.hinted;
    say(pack().say.silent, false);
  }

  function drawProgress() {
    $('progress').replaceChildren(...state.queue.map((id, i) => {
      const li = document.createElement('li');
      li.className = i < state.index ? 'done' : i === state.index ? 'now' : '';
      return li;
    }));
  }

  function resetPanels() {
    ['confirm', 'choices', 'hintButton', 'transcript'].forEach((id) => { $(id).hidden = true; });
    $('problem').textContent = '';
    $('typed').value = '';
    // Keep typing open only when the microphone cannot be used.
    $('typeForm').hidden = !micUnavailable;
    $('typeToggle').setAttribute('aria-expanded', String(micUnavailable));
  }

  function ask(prefix) {
    turn = freshTurn();
    listenFailures = 0;
    resetPanels();
    drawProgress();
    save();
    let question = pack().ask[step()];
    if (state.review) {
      const intro = IDEAS.includes(step()) && state.results[step()] === 'practice'
        ? pack().say.review.replace('{idea}', pack().ideas[step()])
        : pack().say.revisit;
      question = `${intro} ${question}`;
    }
    say(prefix ? `${prefix} ${question}` : question);
  }

  function advance(prefix) {
    state.index += 1;
    if (state.index < state.queue.length) ask(prefix);
    else finish(prefix);
  }

  function record(id, quality) {
    if (IDEAS.includes(id)) state.results[id] = quality;
  }

  function accept(outcome) {
    const id = step();
    turn.memory = outcome.memory;
    record(id, turn.hinted || turn.tries > 0 ? 'practice' : 'strong');
    mood('happy');
    advance(pack().fact[id]);
  }

  // A confirmed wrong answer, or "I don't know": hint first, then explain.
  function help() {
    const id = step();
    turn.tries += 1;
    $('hintButton').hidden = true;
    if (!turn.hinted) {
      turn.hinted = true;
      say(pack().hint[id]);
      return;
    }
    turn.sayBack = true;
    record(id, 'practice');
    say(`${pack().fact[id]} ${pack().say.sayBack}`);
  }

  // Counts failed attempts and offers buttons and typing after two.
  function struggle(message) {
    turn.unclear += 1;
    if (turn.unclear >= 2) offerChoices();
    say(message);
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
  function answerWith(text, { confidence = 0, sure = false } = {}) {
    quiet();
    $('problem').textContent = '';
    $('confirm').hidden = true;
    $('hintButton').hidden = true;
    $('heardText').textContent = text;
    $('transcript').hidden = false;

    if (!sure && confidence > 0 && confidence < 0.35) {
      struggle(pack().say.noisy);
      return;
    }

    if (turn.sayBack) {
      advance(pack().say.thanks);
      return;
    }

    if (step() === 'recap') {
      finishRecap(text, sure);
      return;
    }

    const outcome = Matcher.evaluate(step(), text, turn.memory);
    const doubtful = confidence > 0 && confidence < 0.6;
    // Never mark an answer wrong until the child agrees with what was heard.
    if (!sure && (outcome.verdict === 'wrong' || (doubtful && outcome.verdict === 'correct'))) {
      turn.pending = text;
      $('confirm').hidden = false;
      Voice.speak(pack().ui.confirm, pack().speech);
      return;
    }
    handle(outcome);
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
      say(`${lines.question} ${pack().ask[id]}`);
    } else if (outcome.verdict === 'offtopic') {
      struggle(`${lines.offtopic} ${pack().ask[id]}`);
    } else {
      struggle(lines.unclear);
    }
  }

  function finishRecap(text, sure) {
    const covered = Matcher.coverage(text);
    if (!covered.length && turn.tries === 0) {
      turn.tries = 1;
      if (sure) offerChoices();
      say(pack().say.recapAgain);
      return;
    }
    state.covered = covered;
    advance(`${pack().say.recapDone} ${recapSummary()}`);
  }

  // Tells the child and parent which ideas came up in the final explanation.
  function recapSummary() {
    if (!state.covered) return '';
    if (!state.covered.length) return pack().ui.noRecap;
    return pack().ui.inRecap.replace('{list}', state.covered.map((id) => pack().ideas[id]).join(', '));
  }

  function finish(prefix) {
    state.active = false;
    state.finished = true;
    save();
    showReport(prefix);
  }

  function showReport(prefix) {
    quiet();
    const text = buildReport(state.lang, state.results);
    $('reportText').textContent = text;
    $('ideaList').replaceChildren(...IDEAS.map((id) => {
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
    show('report');
    document.querySelector('#report h2').focus();
    Voice.speak(prefix ? `${prefix} ${text}` : text, pack().speech);
  }

  function startLesson() {
    state = { ...fresh(state.lang), queue: [...STEPS], active: true };
    show('lesson');
    ask();
  }

  // The next session starts with whatever was difficult last time.
  function startReview() {
    if (!$('consent').checked) {
      goHome();
      return;
    }
    const weak = IDEAS.filter((id) => state.results[id] === 'practice');
    state = { ...state, queue: weak.length ? weak : ['metals'], index: 0, review: true, active: true, finished: false };
    show('lesson');
    ask();
  }

  function goHome() {
    quiet();
    show('start');
    $('resume').hidden = !state.active;
    $('review').hidden = !state.finished;
    $('lastReport').hidden = !state.finished;
    $('erase').hidden = !(state.active || state.finished);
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
    mood('listening');
    Voice.listen(pack().speech, {
      onPartial(text) {
        $('heardText').textContent = text;
        $('transcript').hidden = false;
      },
      onResult(text, confidence) {
        listenFailures = 0;
        micUnavailable = false;
        setListening(false);
        mood('thinking');
        const mine = speakId;
        setTimeout(() => {
          if (mine === speakId) answerWith(text, { confidence });
        }, 400);
      },
      onError: voiceProblem,
      onEnd() {
        setListening(false);
        if ($('golu').dataset.mood === 'listening') mood('idle');
      }
    });
  }

  function voiceProblem(code) {
    setListening(false);
    mood('idle');
    const ui = pack().ui;
    if (code === 'no-speech') {
      if (!turn.nudged) nudge();
      else struggle(pack().say.noisy);
      return;
    }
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
  $('consent').addEventListener('change', goHome);
  $('begin').addEventListener('click', startLesson);
  $('resume').addEventListener('click', () => { show('lesson'); ask(); });
  $('review').addEventListener('click', startReview);
  $('nextSession').addEventListener('click', startReview);
  $('lastReport').addEventListener('click', () => showReport());
  $('play').addEventListener('click', () => Voice.speak($('reportText').textContent, pack().speech));
  $('home').addEventListener('click', goHome);
  $('erase').addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (error) { /* nothing saved */ }
    state = fresh(state.lang);
    goHome();
    $('note').textContent = pack().ui.erased;
  });

  $('mic').addEventListener('click', startListening);
  $('hear').addEventListener('click', () => { quiet(); say($('line').textContent); });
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
  $('hintButton').addEventListener('click', () => {
    quiet();
    $('hintButton').hidden = true;
    turn.hinted = true;
    say(pack().hint[step()]);
  });

  window.addEventListener('offline', () => {
    Voice.cancel();
    setListening(false);
    $('offline').hidden = false;
    $('mic').disabled = true;
    save();
  });
  window.addEventListener('online', () => {
    $('offline').hidden = true;
    $('mic').disabled = false;
    $('problem').textContent = '';
  });

  applyLanguage();
  goHome();
  if (!Voice.supported) $('note').textContent = pack().ui.unsupported;
  if (!navigator.onLine) $('offline').hidden = false;
})();
