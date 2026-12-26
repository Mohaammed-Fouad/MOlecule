# MOlecule

Learn cheminformatics by solving it by hand. A free puzzle adventure that runs in the browser.

- **World 1:** formulas, SMILES, stereochemistry, molecular graphs, molfiles, fingerprints and 3D structures
- **World 2:** descriptors, drug-likeness, topological indexes, SMARTS, similarity and PCA

Each world has nine levels and ends with an exam. Passing the World 1 exam opens World 2.

Teachers and reviewers can open both worlds at once by adding `#preview` to the address of the game.

## Run it on your computer

Open `index.html` in a browser. There is nothing to install.

## Change something

| What | Where |
|---|---|
| Name and slogan | `js/brand.js` |
| Colours | the top of `css/style.css` |
| World 1 puzzles | `js/content.js` |
| World 2 puzzles | `js/content2.js` |
| Portrait on the About page | `js/portrait.js`, with a still copy in `img/portrait.webp` |
| Pass mark and exam length | `PASS` and `EXAM` in `js/app.js` |
| About page | `about.html` |

If you add a puzzle with a new molecule, run `python tools/make_molecules.py` to draw it. `python tools/check_answers.py` recalculates the World 2 answers.

Keep `KEY` in `js/app.js` as it is. Changing it would erase players' saved stars.

## Credits

Molecule drawings made with [RDKit](https://www.rdkit.org). Fonts: Rubik and JetBrains Mono (SIL Open Font License, see `fonts/`). Built with Claude, an AI assistant.
