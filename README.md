# Chase Type 🦖

A typing game where a big red yeti chases a tiny baby dino. Type fast to stay ahead. What happens if he catches you? Only one way to find out.

**[Play it here](https://aakriti-yadav.github.io/chase-type/)**

![Chase Type gameplay](assets/demo.gif)

## What's in it

- Three levels: single words on Easy, short sentences on Medium and long ones on Hard
- Live time, WPM and best score, with accuracy at the end of each round
- A pink warning glow when the yeti gets close
- A surprise ending
- Gentle sounds, plus a mute button
- A phone friendly layout
- No login and no tracking

## How to play

1. Pick a level.
2. Start typing. The chase begins with your first letter.
3. Correct letters push the dino further ahead.
4. Try to beat your best time.

## Run it on your computer

```bash
git clone https://github.com/aakriti-yadav/chase-type.git
```

Then open `index.html` in your browser. It runs without internet.

## Changing the words

All the text lives in `data/typing_dataset.json`,and covers seven topics. After editing it, run:

```bash
python tools/make_words.py
```

## Built with

HTML, CSS, JavaScript and SVG, with a small Python script for the word list. No frameworks or libraries. Sounds are generated in the browser with the Web Audio API.

## Credits

- [Fredoka](https://fonts.google.com/specimen/Fredoka) font, under the SIL Open Font License