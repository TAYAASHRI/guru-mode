// Catch Golu: he says five things, the child calls each one right or wrong, by voice or tap.
(function (root) {
  const $ = (id) => document.getElementById(id);
  let app = null; // { pack, tell(text, face), quiet, face(name) }
  let claims = [];
  let index = 0;
  let score = 0;
  let answered = false;

  function setMic(on) {
    $('gameMic').classList.toggle('live', on);
    $('gameMicLabel').textContent = app.pack().ui[on ? 'listening' : 'tap'];
  }

  function controls(playing) {
    $('verdicts').hidden = !playing;
    $('gameVoice').hidden = !playing;
    $('gameNext').hidden = playing;
  }

  function ask() {
    answered = false;
    $('claim').textContent = claims[index][0];
    $('count').textContent = `${index + 1} / ${claims.length}`;
    $('outcome').textContent = '';
    $('gameHeard').textContent = '';
    controls(true);
    setMic(false);
    app.tell(claims[index][0], 'cheeky');
  }

  function answer(saysRight) {
    if (answered) return;
    answered = true;
    const words = app.pack().ui;
    const [, truth, why] = claims[index];
    const correct = saysRight === truth;
    if (correct) score += 1;
    const opening = correct ? words[truth ? 'agreed' : 'caught'] : words.missed;
    $('outcome').textContent = `${opening} ${why}`;
    controls(false);
    $('gameNext').textContent = words.nextClaim;
    app.tell(`${opening} ${why}`, correct ? (truth ? 'happy' : 'surprised') : 'gentle');
  }

  function next() {
    if (index >= claims.length) {
      open();
      return;
    }
    index += 1;
    if (index < claims.length) {
      ask();
      return;
    }
    const words = app.pack().ui;
    const text = words.score.replace('{n}', score).replace('{total}', claims.length);
    $('claim').textContent = text;
    $('outcome').textContent = '★'.repeat(score) + '☆'.repeat(claims.length - score);
    $('gameNext').textContent = words.playAgain;
    app.tell(text, 'proud');
  }

  function listen() {
    if (Voice.isListening()) {
      Voice.stop();
      return;
    }
    app.quiet();
    app.face('curious');
    setMic(true);
    Voice.listen(app.pack().speech, {
      onPartial: (text) => { $('gameHeard').textContent = text; },
      onResult(text, confidence, guesses = []) {
        const heard = [text, ...guesses].find((guess) => Matcher.judge(guess)) || text;
        $('gameHeard').textContent = heard;
        const verdict = Matcher.judge(heard);
        if (verdict) answer(verdict === 'right');
        else app.tell(app.pack().ui.sayVerdict, 'puzzled');
      },
      onError(code) {
        const words = app.pack().ui;
        $('outcome').textContent = words[code === 'not-allowed' ? 'blocked' : 'voiceFail'];
        app.face('worried');
      },
      onEnd: () => setMic(false)
    });
  }

  // Starts a new round with the statements in a mixed order.
  function open() {
    claims = [...app.pack().game].sort(() => Math.random() - 0.5);
    index = 0;
    score = 0;
    ask();
  }

  function init(connection) {
    app = connection;
    $('saysRight').addEventListener('click', () => answer(true));
    $('saysWrong').addEventListener('click', () => answer(false));
    $('gameNext').addEventListener('click', next);
    $('gameMic').addEventListener('click', listen);
  }

  root.Game = { init, open, stop: () => setMic(false) };
})(this);
