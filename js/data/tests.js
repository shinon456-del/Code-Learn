/* Pre-test and assessment questions.
   q  question     o  answer options     a  index of the correct option
   ilo  what it measures: 1 HTML, "c" CSS, "j" JavaScript, 3 planning a page
   why  shown after the assessment (the pre-test gives no feedback) */
window.PRETEST = [
  {"q": "Which statement about HTML is true?", "o": ["It describes the structure and content of a page","It edits photos","It only changes fonts"], "a": 0, "ilo": 1},
  {"q": "Which tag shows a picture?", "o": ["<p>","<img>","<h1>"], "a": 1, "ilo": 1},
  {"q": "Where does the visible content of a page go?", "o": ["Inside <head>","Inside <title>","Inside <body>"], "a": 2, "ilo": 1},
  {"q": "Which element makes a numbered list?", "o": ["<ol>","<ul>","<nl>"], "a": 0, "ilo": 1},
  {"q": "Which CSS property changes the area behind text?", "o": ["color", "background-color", "text-fill"], "a": 1, "ilo": "c"},
  {"q": "Which property adds space outside an element's border?", "o": ["padding", "gap-out", "margin"], "a": 2, "ilo": "c"},
  {"q": "With Flexbox, which property centers items along the main axis?", "o": ["justify-content", "text-position", "align-text"], "a": 0, "ilo": "c"},
  {"q": "Which keyword declares a variable that can change?", "o": ["const", "let", "fixed"], "a": 1, "ilo": "j"},
  {"q": "Which shows a message in the console?", "o": ["print.page()", "echo()", "console.log()"], "a": 2, "ilo": "j"},
  {"q": "Which repeats code several times?", "o": ["for", "if", "let"], "a": 0, "ilo": "j"},
  {"q": "Before coding a webpage, what should you do first?", "o": ["Decide what it needs and how it is organized","Choose colors","Upload it"], "a": 0, "ilo": 3},
  {"q": "Why decide a page's structure before adding extras?", "o": ["It always makes code shorter","It keeps content organized and avoids rewriting","The browser requires it"], "a": 1, "ilo": 3}
];

window.ASSESSMENT = [
  {"q": "What does HTML mainly define?", "o": ["The structure and content of a page","Only the page colors","The operating system"], "a": 0, "ilo": 1, "why": "HTML gives structure and content."},
  {"q": "Which tag makes the largest heading?", "o": ["<p>","<h1>","<img>"], "a": 1, "ilo": 1, "why": "h1 is the top-level heading."},
  {"q": "Which element creates a link?", "o": ["<link>","<url>","<a>"], "a": 2, "ilo": 1, "why": "The a element with href makes a link."},
  {"q": "Which element holds one item in a list?", "o": ["<li>","<list>","<item>"], "a": 0, "ilo": 1, "why": "li means list item."},
  {"q": "Which CSS property changes text color?", "o": ["font-color", "color", "text-style"], "a": 1, "ilo": "c", "why": "color sets the text color."},
  {"q": "Which property adds space inside an element's border?", "o": ["margin", "spacing", "padding"], "a": 2, "ilo": "c", "why": "Padding is inside the border; margin is outside."},
  {"q": "Which rule lays out child elements with Flexbox?", "o": ["display: flex;", "position: flex;", "flex: on;"], "a": 0, "ilo": "c", "why": "display: flex turns on Flexbox."},
  {"q": "Which keyword declares a value that is not reassigned?", "o": ["fixed", "const", "static"], "a": 1, "ilo": "j", "why": "const cannot be reassigned."},
  {"q": "Which one runs code when a button is clicked?", "o": ["onload", "onchange", "onclick"], "a": 2, "ilo": "j", "why": "onclick handles clicks."},
  {"q": "Which statement runs code only when a condition is true?", "o": ["if", "for", "const"], "a": 0, "ilo": "j", "why": "if makes a decision."},
  {"q": "You must build a page for a task. What comes first?", "o": ["Type random code","Plan the purpose and structure","Add animations"], "a": 1, "ilo": 3, "why": "Planning first prevents rework."},
  {"q": "Why plan the structure before adding colors?", "o": ["Colors cannot be added later","Pages then always load faster","It keeps content organized and avoids rework"], "a": 2, "ilo": 3, "why": "A clear plan avoids rewriting."}
];
