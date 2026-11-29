// Magnet Lab: the child guesses first, then watches what the magnet does.
(function (root) {
  const $ = (id) => document.getElementById(id);

  // Each thing has a simple chalk drawing.
  const THINGS = {
    nail: { sticks: true, art: '<path d="M12 18h8v24h-8zM20 26h44l10 4-10 4H20z" fill="#b9c2c9"/>' },
    key: { sticks: true, art: '<circle cx="22" cy="30" r="13" fill="none" stroke="#b9c2c9" stroke-width="7"/><path d="M35 26h36v8h-6v9h-8v-9h-6v7h-7v-7h-9z" fill="#b9c2c9"/>' },
    foil: { sticks: false, art: '<path d="M14 16l18 5 14-8 20 10 4 20-17 5-15-6-22 6-5-18z" fill="#e6ecef" stroke="#9aa6ad" stroke-width="2"/>' },
    wire: { sticks: false, art: '<path d="M6 34c10-22 18 18 28-2s18 18 28-2 10 4 12 6" fill="none" stroke="#e08a4a" stroke-width="6" stroke-linecap="round"/>' },
    stick: { sticks: false, art: '<rect x="8" y="23" width="64" height="14" rx="7" fill="#b58352"/><path d="M18 28h24M48 33h14" stroke="#7c5430" stroke-width="2"/>' },
    button: { sticks: false, art: '<circle cx="40" cy="30" r="22" fill="#5fb39a"/><circle cx="33" cy="25" r="3.5"/><circle cx="47" cy="25" r="3.5"/><circle cx="33" cy="37" r="3.5"/><circle cx="47" cy="37" r="3.5"/>' }
  };

  let app = null; // { pack, tell(text, face) }
  let chosen = null;
  let settle = null;

  const named = (line, id) => line.replace('{name}', app.pack().lab.names[id]);

  function pick(id) {
    const words = app.pack().lab;
    clearTimeout(settle);
    chosen = id;
    $('specimen').className = 'specimen';
    $('specimen').innerHTML = `<svg viewBox="0 0 80 60">${THINGS[id].art}</svg>`;
    $('objects').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    $('guess').hidden = false;
    show(named(words.ask, id), 'curious');
  }

  function show(text, face) {
    $('labResult').textContent = text;
    $('labResult').hidden = false;
    app.tell(text, face);
  }

  function guess(saysItSticks) {
    if (!chosen) return;
    const words = app.pack().lab;
    const id = chosen;
    const { sticks } = THINGS[id];
    $('guess').hidden = true;
    $('specimen').className = `specimen ${sticks ? 'sticks' : 'stays'}`;
    const opening = saysItSticks === sticks ? words.right : words.look;
    // Let the child see the movement before Golu talks about it.
    settle = setTimeout(() => {
      show(`${opening} ${named(sticks ? words.sticks : words.stays, id)}`, saysItSticks === sticks ? 'happy' : 'surprised');
    }, 650);
  }

  function poles(same) {
    const words = app.pack().lab;
    $('nearPole').textContent = same ? 'N' : 'S';
    $('farPole').textContent = same ? 'S' : 'N';
    $('nearPole').className = same ? 'north' : 'south';
    $('farPole').className = same ? 'south' : 'north';
    $('bars').className = 'bars';
    void $('bars').offsetWidth; // restart the movement
    $('bars').className = `bars ${same ? 'repel' : 'attract'}`;
    const text = same ? words.repel : words.attract;
    $('poleResult').textContent = text;
    app.tell(text, same ? 'surprised' : 'happy');
  }

  // Clears the bench and writes the labels in the chosen language.
  function open() {
    const words = app.pack().lab;
    clearTimeout(settle);
    chosen = null;
    $('labTitle').textContent = words.title;
    $('labIntro').textContent = words.intro;
    $('guessYes').textContent = words.will;
    $('guessNo').textContent = words.wont;
    $('polesTitle').textContent = words.polesTitle;
    $('samePoles').textContent = words.same;
    $('oppositePoles').textContent = words.opposite;
    $('labResult').hidden = true;
    $('guess').hidden = true;
    $('poleResult').textContent = '';
    $('bars').className = 'bars';
    $('nearPole').className = 'north';
    $('farPole').className = 'south';
    $('specimen').className = 'specimen';
    $('specimen').innerHTML = '';
    $('objects').replaceChildren(...Object.keys(THINGS).map((id) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.id = id;
      button.textContent = words.names[id];
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => pick(id));
      return button;
    }));
    app.tell(words.intro, 'happy');
  }

  function init(connection) {
    app = connection;
    $('guessYes').addEventListener('click', () => guess(true));
    $('guessNo').addEventListener('click', () => guess(false));
    $('samePoles').addEventListener('click', () => poles(true));
    $('oppositePoles').addEventListener('click', () => poles(false));
  }

  root.Lab = { init, open, close: () => clearTimeout(settle) };
})(this);
