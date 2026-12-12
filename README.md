# CodeLearn

Static website (no build step). Open `index.html` or host the folder on GitHub Pages.

Pages: Home, Pre-test, Lessons (15 parts: HTML, CSS, JavaScript), Code Quest (3 towers x 50 floors), Assessment.

Code Quest is a pixel battle: write the code, press Attack, and your Soldier fights a monster. A wrong answer lets the monster strike back. Hints are a 3-step ladder. Sprites live in `assets/sprites` (credits in `assets/CREDITS.txt`).

Folders: `css/` (style, fx, learner-tools, quest), `js/` (script, parts, towers, hints, quest, learner-tools, fx), `apps-script/` (Google Sheets receiver, see `SHEET-SETUP.md`).

Progress is saved in the browser. The offline cache is in `service-worker.js`: bump `CACHE` when you change files.

## Maintenance update (v20)

- Synchronized the top progress meter with the learner dashboard, including the 150 tower floors and practical profile challenge.
- Updated the recommended next step so learners are directed to the practical challenge before returning to tower practice.
- Improved offline handling: missing scripts, stylesheets, and images no longer receive the home page as a fallback response.
- Bumped the service-worker cache name so browsers can install the updated files.
- Checked JavaScript syntax, local HTML references, duplicate HTML IDs, and CSS asset paths.

The project is intentionally kept as a static site with no build step. The Apps Script folder and setup guide are retained because they support the optional teacher Google Sheets integration. All JavaScript and CSS files are referenced by the site pages, so no entire source files were removed as unused.


## v25: student codes and progress sync

- Learners identify with a student code instead of a first name.
- `js/sync.js` sends lesson, mission, tower-floor and assessment progress to a **Progress** tab in the teacher Google Sheet (see `SHEET-SETUP.md`). The Apps Script must be redeployed.
- "Done. Next learner" clears the device for the next student.

## v26: new monsters

- Added Demon_A and Blood Monster_A (Tiny RPG Character Asset Pack 02) as enemies in `assets/sprites` (`d*` = demon, `b*` = blood monster; i/a/h/d = idle/attack/hurt/death).
- Floors rotate orc, soldier, demon, blood monster. Boss floors use the demon (10, 30, 50 = final boss) and the blood monster (20, 40).
- Credits added to `assets/CREDITS.txt`. Check the pack license on itch.io before publishing.

## v27: painted backgrounds

- Each tower has three scenes, one per difficulty zone (floors 1-20, 21-40, 41-50), in `assets/bg/<tower>-<zone>.webp`: HTML = meadow, pine forest, dark forest; CSS = sky meadow, mountain, aurora night; JavaScript = valley, rocks, coast.
- `BY` in `js/quest.js` sets how far down each picture the arena window sits.
- Demon and Blood Monster sprites now match monster names (Imp, Fiend, Gargoyle = demon; Slime, Leech, Kraken, Hydra = blood monster). Other names rotate through orc, soldier, demon and blood monster.
- Credits are in `assets/CREDITS.txt`. The CraftPix and Eder Muniz licenses require credit and do not allow re-distributing the image files, so do not publish the `assets/bg` folder as a download.

## v28: bigger arena

- The Code Quest arena is taller (about 285px on short laptop screens, up to about 470px on tall screens, 300px on phones) so the painted backgrounds show more of the scene.
- Characters scale up with the arena (`sc()` in `js/quest.js`). The Attack bar stays sticky at the bottom, so the controls stay reachable.

## v29: learning support and editor usability

- Added an optional expanded editor mode to the shared learner editor tools; Escape closes it.
- Added contextual learning tips after an incorrect Code Quest attempt, based on common HTML, CSS, and JavaScript error types.
- Existing undo/redo, line numbers, copy/select, practical profile challenge, preferences, achievements, and Google Sheets progress sync remain in place.

## v30

- 12-item pre/post tests (HTML 4, CSS 3, JavaScript 3, Planning 2). Only the first post-test attempt counts.
- v31: pixel-art logo, background and buttons; the "Send to teacher" button was removed.
- New logo, missions at HTML floors 5/10/15, practical check and Next learner fixes.
- Results go to Google Sheets. Redeploy `apps-script/Code.gs` (new Results12 tab).

## v43: final cleanup and validation

- Removed the unused six-frame `assets/wizard.png`; the lesson narrator uses `assets/wizard-single.png`.
- Fixed the animated lesson Pause/Resume control so it pauses/resumes browser speech synthesis as well as MP3 playback.
- Added wizard expression icons to the offline precache and bumped the service-worker cache to `codelearn-v43`.
- Rechecked JavaScript and Apps Script syntax, all five HTML pages, duplicate HTML IDs, local HTML/CSS asset references, and service-worker precache paths.
- CSS selectors that appear more than once were retained where they are intentional cascade, breakpoint, or page-state overrides.

## v44: teacher records and completion certificate

- Added a teacher class-record view for pre-test/post-test results stored in this browser, with CSV export.
- Added a printable CodeLearn completion certificate, unlocked only after all lessons, core quests, tower floors, assessment, and practical challenge are complete.
- The teacher records view clearly identifies its local-only scope; it is not a live Google Sheets report or an authenticated teacher portal.
- Added responsive table and action styling for small screens. Existing student progress, lessons, game assets, and Sheets integration are retained.

## Teacher records access (v45)
- A separate **Teacher records** button appears in the top navigation on the CodeLearn pages.
- Select it and enter the default passcode: `TABANG-TEACHER-2026`.
- Teacher records are currently read from the local browser storage (`codelearn.log`) and can be exported as CSV.
- Change `TEACHER_PASSCODE` near the top of `js/learner-tools.js` before sharing the project.
- Important: this is a front-end passcode gate only. It is not secure authentication because the passcode is present in client-side JavaScript. Do not use it to protect confidential student data on a public deployment. For real protection, connect teacher login and records to a server-side authentication system.
