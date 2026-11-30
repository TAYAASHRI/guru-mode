# Guru Mode: Learn by Teaching Golu

A voice-first lesson where the child is the teacher and Golu, a curious character, is the student.
Built by **Team NEXORA** (Tayaa Shri G P, Sujithra Sivakumar, Lathika) for the Scaler x Wispr Flow hackathon, Education track.

## The problem

A child can memorise a lesson and still struggle to explain or use it. Guru Mode asks the child to explain it aloud, answer "why" and "how" questions, and catch a mistake.

## Run it

```bash
docker compose up --build
```

Open **http://localhost:3000** in Google Chrome.

- No secret keys, no `.env` file and no packages to install.
- Without Docker: `node server.js` (Node 18 or newer).
- The microphone works on `localhost` or an `https` address.
- No microphone? Use **Type instead**. The whole lesson works by typing.

## Try the core flow (about 3 minutes)

1. Choose English, Hindi or Tamil, tick the parent consent box and tap **Teach Golu**.
2. Tap the microphone and answer:

| Golu asks | Sample answer |
|---|---|
| What will you teach me? | I'll teach you magnets |
| What do magnets do? | They pull iron things |
| How can I check my spoon? | Bring a magnet near and see if it sticks |
| Two north poles come close? | They push away |
| All metals stick, right? | Say **yes** and tap **Yes** to get a hint, then: No, aluminium doesn't |
| Teach me once more | Magnets attract iron, like poles repel |

3. Hear the parent report, then tap **Tomorrow's Challenge**. Golu returns to the difficult idea.
4. Open **Golu's notebook** and tap **Play Parent Update**.

Mixed language also works: *"Magnet iron ko kheenchta hai"* or *"Magnet iron ah ottum"*. A Tamil spoken voice depends on the device; every line is also shown on screen.

## Also in the app

| Feature | What it does |
|---|---|
| Golu's faces | He looks curious, thinks, cheers, is surprised when the child catches his mistake, gets sleepy during silence and shows a gentle face with hints |
| Magnet Lab | The child guesses whether six everyday things stick, watches what happens, and sees two magnets push or pull |
| Golu's notebook | Stars for each idea taught: two when explained well, one when it needed help |
| Slow voice | Golu speaks more slowly |
| Share report | Sends the parent report through the phone's share menu, or copies it |
| Past sessions | Subject, date and score of the last five sessions |
| Three subjects | Magnets (Science), Fractions (Maths) and the Water cycle (Environment), each in English, Hindi and Tamil |
| Catch Golu | Golu says five statements. The child calls each one right or wrong, by voice or tap |
| Hints | Say **hint** or tap **Give me a hint**. After two unclear answers Golu offers a clue before showing answer buttons |
| Voice commands | **repeat**, **hint** and **slower** |
| Play Parent Update | On Golu's notebook: a short spoken summary of what was taught well and what to practise tomorrow |
| Tomorrow's Challenge | Golu asks again about the difficult idea. A reminder also appears when the app is opened on a later day |
| Gifts | Golu wears a new item for each subject finished |

## When things go wrong

| Situation | What the app does |
|---|---|
| Noise or very low confidence | Asks to repeat. The second time Golu gives a clue and opens typing; after that, answer buttons appear |
| A word is heard wrongly (such as "iron") | Checks common sound-alike spellings and the browser's other guesses, and asks the child to confirm before accepting another guess |
| Doubtful or wrong-sounding answer | Shows what it heard and asks the child to confirm before judging |
| Self-correction ("attract, no, repel") | Uses the latest claim |
| Eight seconds of silence | Asks whether the child would like a hint |
| Off-topic speech or outside question | Returns to the lesson, or says to ask the teacher |
| Microphone blocked or unsupported browser | Explains the fix and opens typing |
| Internet lost | Shows a message and keeps the current step |

## How it works

| File | Job |
|---|---|
| `app.js` | Lesson flow, screens, Golu's expressions, saved progress |
| `lab.js` | Magnet Lab |
| `game.js` | Catch Golu game |
| `fractions.js`, `water.js` | Notes, Golu's lines and answer rules for each added subject |
| `matcher.js` | Judges answers by meaning in English, Hindi, Tamil and mixed speech |
| `lesson.js` | Lesson notes, Golu's lines, screen words and the parent report |
| `voice.js` | Speech recognition and speech output |
| `server.js` | Small web server on port 3000 |
| `test.js` | Answer and report checks: `node test.js` |

## What it depends on

| Service | If it gets costly or stops |
|---|---|
| Browser speech recognition (Web Speech API; Chrome uses an online Google service) | Typing and answer buttons still work. `voice.js` is the only file to change for another speech service. |
| Browser text-to-speech | Every line is also shown on screen. Hindi and Tamil voices depend on the device. |
| Google Fonts (looks only) | The app falls back to the device font. |

No paid AI model is used. Answers are checked with word and meaning rules inside the browser.

## Privacy

The app does not record or store audio, and does not save what the child said. Only lesson progress and the date and score of recent sessions are kept in the browser, and they can be deleted from the start screen. The report leaves the device only if someone taps **Share report**. The browser's speech service processes the voice to turn it into text.

## Current limits

- Three short lessons with four ideas each, in English, Hindi and Tamil.
- Speech recognition accuracy depends on the browser, the device and background noise.
- Rule-based checking can miss unusual wording. This is why the child confirms before an answer is marked wrong.
- Not yet tested with children. A five-child pilot with parental consent is planned.
