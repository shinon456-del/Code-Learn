# CodeLearn

Learn HTML, CSS and JavaScript by writing them. A Curriculum Development and Evaluation project for BTLED-ICT.

A static website with no build step: open `index.html`, or host the folder on GitHub Pages, Vercel or any web server.

| Page | What it does |
| --- | --- |
| `index.html` | Next step, progress on each stage, and a live code demo |
| `pretest.html` | 12-question pre-test, taken once |
| `lessons.html` | 15 lessons with worked examples, practice editor, quick check and a narrated version |
| `lab.html` | Code Quest: three 50-floor towers checked against the learner's real code |
| `assessment.html` | 12-question assessment, pre/post comparison and a practical webpage |
| `teacher.html` | Course evaluation notes, feedback form, improvement plan and class records (not linked from learner pages) |

## Settings

The three values at the top of `js/core.js`:

- `SHEET_URL`: the Google Apps Script web app that receives results ([setup](docs/SHEET-SETUP.md)). `""` keeps data on the device.
- `SHEET_VIEW_URL`: optional link to the sheet, shown on the teacher page.
- `TEACHER_PASSCODE`: opens the class records. It is visible in the page source, so treat it as a casual barrier only.

## Where things are

```
css/site.css          one design system for every page
css/quest.css         Code Quest only
js/core.js            settings, saved data, progress, Google Sheet sync
js/layout.js          header, footer, Progress and Display dialogs
js/editor.js          the code editor used everywhere
js/home.js  lessons.js  episode.js  tests.js  teacher.js      one per feature
js/quest.js  quest-stage.js  quest-audio.js                   game rules, drawing, sound
js/data/              content: lessons, test questions, floors, hints, monsters
apps-script/Code.gs   the Google Sheet receiver
```

The header and footer are written by `js/layout.js`, so a menu change is made in one place.

## Changing content

- Lessons: `js/data/parts.js`
- Pre-test and assessment questions: `js/data/tests.js`
- Code Quest floors (task, starter code, checks): `js/data/towers.js`, with hints in `js/data/hints.js`

## Offline use

`service-worker.js` saves the site after the first visit. Pages and code are fetched fresh when there is a connection, so a new deploy needs no version bump. If you add a new script or stylesheet, add it to the list in that file so it works offline.

## Credits

Art packs and licences are listed in `assets/CREDITS.txt`. Fonts: Jersey 15 and Atkinson Hyperlegible (SIL Open Font License, texts in `assets/fonts`). Check the art licences before publishing the site widely.
