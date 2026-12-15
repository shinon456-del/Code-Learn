# CodeLearn

Static website (no build step). Open `index.html` or host the folder on GitHub Pages.

Pages: Home, Pre-test, Lessons (15 parts: HTML, CSS, JavaScript), Code Quest (3 towers x 50 floors), Assessment.

Code Quest is a pixel battle: write the code, press Attack, and your Soldier fights a monster. A wrong answer lets the monster strike back. Hints are a 3-step ladder. Sprites live in `assets/sprites` (credits in `assets/CREDITS.txt`).

Folders: `css/` (style, fx, learner-tools, quest), `js/` (script, parts, towers, hints, quest, learner-tools, fx), `apps-script/` (Google Sheets receiver, see `SHEET-SETUP.md`).

Progress is saved in the browser. The offline cache is in `service-worker.js`: bump `CACHE` when you change files.

