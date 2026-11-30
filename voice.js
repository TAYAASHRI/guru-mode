// Speech in and speech out, using only what the browser already provides.
(function (root) {
  const Recognition = root.SpeechRecognition || root.webkitSpeechRecognition;
  const synth = root.speechSynthesis;
  let active = null;
  let finishSpeaking = null;
  let rate = 0.92;

  function stopSpeaking() {
    if (finishSpeaking) finishSpeaking();
    if (synth) synth.cancel();
  }

  // Resolves when Golu has finished, even if the browser never reports the end.
  function speak(text, lang) {
    stopSpeaking();
    return new Promise((resolve) => {
      if (!synth || !root.SpeechSynthesisUtterance) {
        resolve();
        return;
      }
      const line = new root.SpeechSynthesisUtterance(text);
      line.lang = lang;
      line.rate = rate;
      line.pitch = 1.2;
      const voice = synth.getVoices().find((v) => v.lang.replace('_', '-') === lang);
      if (voice) line.voice = voice;
      const timer = setTimeout(done, 2500 + (text.length * 110) / rate);
      function done() {
        clearTimeout(timer);
        finishSpeaking = null;
        resolve();
      }
      finishSpeaking = done;
      line.onend = done;
      line.onerror = done;
      synth.speak(line);
    });
  }

  // Listens for one answer. Calls exactly one of onResult or onError, then onEnd.
  function listen(lang, { onPartial, onResult, onError, onEnd }) {
    if (!Recognition) {
      onError('unsupported');
      onEnd();
      return;
    }
    cancel();
    const rec = new Recognition();
    let settled = false;
    let latest = '';
    let guesses = [];
    let waiting = null;
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5; // other guesses help when a word like "iron" is misheard

    // Stop if the child has said nothing for eight seconds.
    const restartWait = () => {
      clearTimeout(waiting);
      waiting = setTimeout(() => rec.stop(), 8000);
    };

    rec.onresult = (event) => {
      if (active !== rec) return;
      restartWait();
      const parts = Array.from(event.results);
      latest = parts.map((r) => r[0].transcript).join(' ').trim();
      onPartial(latest);
      const last = parts[parts.length - 1];
      const before = parts.slice(0, -1).map((r) => r[0].transcript);
      guesses = Array.from(last).slice(1).map((guess) => [...before, guess.transcript].join(' ').trim());
      // Some Android phones mark half sentences as final with no confidence score,
      // so in that case wait until listening ends.
      if (last.isFinal && last[0].confidence > 0 && !settled) {
        settled = true;
        onResult(latest, last[0].confidence, guesses);
      }
    };
    rec.onerror = (event) => {
      if (active !== rec || settled || event.error === 'aborted') return;
      settled = true;
      onError(event.error);
    };
    rec.onend = () => {
      clearTimeout(waiting);
      if (active !== rec) return;
      active = null;
      if (!settled) {
        // Some phones end without marking the result final.
        if (latest) onResult(latest, 0, guesses);
        else onError('no-speech');
      }
      onEnd();
    };

    active = rec;
    restartWait();
    try {
      rec.start();
    } catch (error) {
      active = null;
      clearTimeout(waiting);
      onError('start-failed');
      onEnd();
    }
  }

  function stop() {
    if (active) active.stop();
  }

  function cancel() {
    const rec = active;
    active = null;
    if (rec) rec.abort();
  }

  root.Voice = {
    supported: Boolean(Recognition),
    isListening: () => active !== null,
    speak,
    setSlow: (on) => { rate = on ? 0.68 : 0.92; },
    stopSpeaking,
    listen,
    stop,
    cancel
  };
})(this);
