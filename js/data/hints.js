/* CodeLearn hints. Each line is: friendly nudge ~~ example answer.  \n inside the answer means a new line. */
(function(){
const H={html:`Think of a sandwich: an opening tag <h1>, your words in the middle, then the closing tag </h1> with a slash. Type your words inside it! ~~ <h1>Hello World</h1>
Your h1 is already there. On a new line below it, open a paragraph with <p>, write a sentence, and close it with </p>. ~~ <h1>My Page</h1>\\n<p>Welcome to my page!</p>
It works just like the h1, only the number is bigger. Add <h2>some words</h2> below the h1. ~~ <h1>My Page</h1>\\n<h2>About me</h2>
A link needs an a tag with an href setting that holds the address. The words people click go between the tags. ~~ <a href="https://example.com">Visit</a>
Pictures have no closing tag. Write <img> and give it two settings: src for the file name and alt for words that describe the picture. ~~ <img src="cat.jpg" alt="A sleeping cat">
Each fruit goes between <li> and </li>. Put three of them between the <ul> and </ul> that are already there. ~~ <ul>\\n  <li>Mango</li>\\n  <li>Banana</li>\\n  <li>Papaya</li>\\n</ul>
It is the same as a bullet list, but you start with <ol> (ordered list). Add three <li> steps inside it. ~~ <ol>\\n  <li>Boil water</li>\\n  <li>Add noodles</li>\\n  <li>Drain and eat</li>\\n</ol>
Wrap one word with <strong>...</strong> and another word with <em>...</em>. Both go inside the paragraph. ~~ <p>Learn <strong>HTML</strong> and <em>CSS</em></p>
These two are lonely tags with no closing tag. Put <br> in the middle of a line and <hr> between the paragraphs. ~~ <p>Line one<br>still line one</p>\\n<hr>\\n<p>Line two</p>
Think of a house: html is the whole house, head holds the title, and body holds what people see. Close each one. ~~ <html>\\n<head>\\n  <title>My Page</title>\\n</head>\\n<body>\\n  <h1>Hello</h1>\\n  <p>Welcome!</p>\\n</body>\\n</html>
A button is <button>, your words, then </button>. The words must be Click Me. ~~ <button>Click Me</button>
A div is an invisible box. Put the h2 and the p between <div> and </div>. ~~ <div>\\n  <h2>Title</h2>\\n  <p>Some text</p>\\n</div>
Wrap only the word red with <span> and </span>. Keep it inside the paragraph. ~~ <p>The apple is <span>red</span>.</p>
A comment starts with <!-- and ends with -->. Browsers hide it, so only coders see it. Then add your h1. ~~ <!-- this is my note -->\\n<h1>Hello</h1>
It is just like a normal link, but the href is a file name instead of a website. ~~ <a href="about.html">About</a>
Input is a lonely tag with no closing. Add type="text" inside it. ~~ <input type="text">
The label's for and the input's id must have the same word. That is how the browser connects them. ~~ <label for="name">Name</label>\\n<input id="name">
Use all three sizes, from the biggest to the smallest. ~~ <h1>Title</h1>\\n<h2>Section</h2>\\n<h3>Part</h3>
Put a whole new <ul> inside one of the <li> items, with its own <li> inside. ~~ <ul>\\n  <li>Fruits\\n    <ul>\\n      <li>Mango</li>\\n    </ul>\\n  </li>\\n</ul>
Build it piece by piece: html, then head with a title, then body with h1, p, img (with alt) and a ul with 3 li. Take it slowly! ~~ <html>\\n<head><title>About me</title></head>\\n<body>\\n  <h1>Ana</h1>\\n  <p>I love coding.</p>\\n  <img src="me.jpg" alt="Photo of Ana">\\n  <ul>\\n    <li>Reading</li>\\n    <li>Chess</li>\\n    <li>Hiking</li>\\n  </ul>\\n</body>\\n</html>
Each tr is a row. Inside a row, each td is a cell. Make two rows with two cells each. ~~ <table>\\n  <tr><td>A</td><td>B</td></tr>\\n  <tr><td>C</td><td>D</td></tr>\\n</table>
th is for the title cells at the top, and td is for normal cells. Make one row of th and one row of td. ~~ <table>\\n  <tr><th>Name</th><th>Age</th></tr>\\n  <tr><td>Ana</td><td>12</td></tr>\\n</table>
thead wraps the title row and tbody wraps all the other rows. ~~ <table>\\n  <thead><tr><th>Name</th></tr></thead>\\n  <tbody><tr><td>Ana</td></tr></tbody>\\n</table>
A form is a wrapper. Put an <input> and a <button> between <form> and </form>. ~~ <form>\\n  <input type="text">\\n  <button>Send</button>\\n</form>
Add placeholder="some words" inside the input tag. The words show faintly until someone types. ~~ <input placeholder="Type your name">
Both radio buttons need type="radio" and the same name="color". The same name is what makes only one pickable. ~~ <input type="radio" name="color" value="red"> Red\\n<input type="radio" name="color" value="blue"> Blue
Give each checkbox its own label so people know what they are choosing. ~~ <label><input type="checkbox"> Pizza</label>\\n<label><input type="checkbox"> Pasta</label>
select is the dropdown box and every choice is an option inside it. Add three options. ~~ <select>\\n  <option>Red</option>\\n  <option>Green</option>\\n  <option>Blue</option>\\n</select>
textarea has a closing tag. Add a label above it so people know what to write. ~~ <label for="msg">Message</label>\\n<textarea id="msg"></textarea>
Put four things inside the form: a text input, an input with type="email", a textarea, and a button that says Send. ~~ <form>\\n  <input type="text">\\n  <input type="email">\\n  <textarea></textarea>\\n  <button>Send</button>\\n</form>
These three are boxes with meaning: header goes on top, main in the middle, footer at the bottom. ~~ <header>Top</header>\\n<main>Middle</main>\\n<footer>Bottom</footer>
Put three a links between <nav> and </nav>. ~~ <nav>\\n  <a href="#">Home</a>\\n  <a href="#">About</a>\\n  <a href="#">Contact</a>\\n</nav>
Make a section, put an article inside it, and give the article an h2 heading. ~~ <section>\\n  <article>\\n    <h2>News</h2>\\n  </article>\\n</section>
Both settings go in the div's opening tag, like <div id="..." class="...">. ~~ <div id="top" class="box">Hi</div>
Put the img and the figcaption together inside figure. ~~ <figure>\\n  <img src="cat.jpg" alt="A cat">\\n  <figcaption>My cat</figcaption>\\n</figure>
It is a normal link with one extra setting: target="_blank" (do not forget the underscore). ~~ <a href="https://example.com" target="_blank">Open</a>
Inside the h1's opening tag, add style="color: red". ~~ <h1 style="color: red">Colorful</h1>
summary is the part people see. Everything else hides inside details until they click. ~~ <details>\\n  <summary>Click me</summary>\\n  <p>Surprise!</p>\\n</details>
Add the word controls to the audio tag and the play buttons appear. ~~ <audio controls src="song.mp3"></audio>
Nest like a Russian doll: header holds a nav with 3 links, main holds a section and an article, then a footer. ~~ <header>\\n  <nav><a href="#">A</a><a href="#">B</a><a href="#">C</a></nav>\\n</header>\\n<main>\\n  <section>Topic</section>\\n  <article>Story</article>\\n</main>\\n<footer>The end</footer>
Add lang="en" inside the opening html tag, then put an h1 inside body. ~~ <html lang="en">\\n<body><h1>Hello</h1></body>\\n</html>
meta charset goes inside head, next to the title. ~~ <html>\\n<head>\\n  <meta charset="utf-8">\\n  <title>My page</title>\\n</head>\\n</html>
blockquote holds the quote and cite names who said it. ~~ <blockquote>Practice makes progress.</blockquote>\\n<cite>A teacher</cite>
Put a code tag inside a pre tag, so your spacing is kept. ~~ <pre><code>let a = 1;\\nlet b = 2;</code></pre>
The short form goes between the tags and the long meaning goes in title="...". ~~ <abbr title="HyperText Markup Language">HTML</abbr>
dt is the word and dd is its meaning. Make two pairs inside dl. ~~ <dl>\\n  <dt>HTML</dt><dd>Structure</dd>\\n  <dt>CSS</dt><dd>Style</dd>\\n</dl>
Inside the form: fieldset is the wrapper, legend is its title, then add an input. ~~ <form>\\n  <fieldset>\\n    <legend>Info</legend>\\n    <input>\\n  </fieldset>\\n</form>
An iframe is a little window to another page. It needs src and title. ~~ <iframe src="https://example.com" title="Example site"></iframe>
Write three inputs. Each one gets a different type: number, date and password. ~~ <input type="number">\\n<input type="date">\\n<input type="password">
Final boss! Go top to bottom: html with lang, head (meta + title), then header with nav, main with h1, figure, table and form, then footer. One piece at a time! ~~ <html lang="en">\\n<head>\\n  <meta charset="utf-8">\\n  <title>My Site</title>\\n</head>\\n<body>\\n  <header>\\n    <nav><a href="#">Home</a><a href="#">About</a><a href="#">Contact</a></nav>\\n  </header>\\n  <main>\\n    <h1>Welcome</h1>\\n    <figure>\\n      <img src="pic.jpg" alt="A picture">\\n      <figcaption>My picture</figcaption>\\n    </figure>\\n    <table>\\n      <tr><td>1</td></tr>\\n      <tr><td>2</td></tr>\\n    </table>\\n    <form>\\n      <label for="n">Name</label>\\n      <input id="n">\\n      <button>Go</button>\\n    </form>\\n  </main>\\n  <footer>The end</footer>\\n</body>\\n</html>`,
css:`CSS goes inside a style tag. A rule looks like: selector { property: value; }. The selector is the tag you want to change. ~~ <style>\\n  h1 { color: red; }\\n</style>
Write body { background-color: some color; } inside the style tag. Try lightyellow! ~~ body { background-color: lightyellow; }
The rule is p { font-size: 24px; }. px means pixels. ~~ p { font-size: 24px; }
text-align takes the words left, center or right. ~~ h1 { text-align: center; }
Fonts are written as font-family: then a name. The word after the comma is a backup font. ~~ p { font-family: Georgia, serif; }
font-weight: bold; makes letters thick. ~~ p { font-weight: bold; }
A class selector starts with a dot, like .note. It styles everything with class="note". ~~ .note { color: green; }
An id selector starts with a hash, like #title. It styles the one element with id="title". ~~ #title { color: purple; }
A border needs three things in one line: the thickness, the style and the color. ~~ .box { border: 2px solid black; }
Fill in all four properties for .card. Colors can be names like red or codes like #eeeeee. ~~ .card {\\n  background: #eeeeee;\\n  padding: 10px;\\n  border-radius: 8px;\\n  color: #333333;\\n}
Padding is the cushion inside the box. Try padding: 20px; ~~ .box { padding: 20px; }
Margin is the empty space outside the box. Try margin: 30px; ~~ .box { margin: 30px; }
Set both width and height. Remember the px after each number. ~~ .box {\\n  width: 200px;\\n  height: 100px;\\n}
50% radius turns a square into a circle. Make the box a square first with equal width and height. ~~ .dot {\\n  width: 50px;\\n  height: 50px;\\n  border-radius: 50%;\\n}
Links have an underline by default. text-decoration: none; removes it. ~~ a { text-decoration: none; }
line-height is the space between lines. A number like 1.8 means 1.8 times the text size. ~~ p { line-height: 1.8; }
text-transform: uppercase; turns all letters into capitals. ~~ h2 { text-transform: uppercase; }
list-style: none; removes the bullet dots. ~~ ul { list-style: none; }
Put a comma between selectors to give them the same style. Write h1, h2 { color: teal; } ~~ h1, h2 { color: teal; }
Style the .card with width, padding, border, border-radius and text-align. Then use a second rule .card h2 for the heading color. ~~ .card {\\n  width: 200px;\\n  padding: 10px;\\n  border: 1px solid black;\\n  border-radius: 8px;\\n  text-align: center;\\n}\\n.card h2 { color: navy; }
inline-block lets boxes sit next to each other AND have padding. Add display, padding and background. ~~ .tag {\\n  display: inline-block;\\n  padding: 4px;\\n  background: #ccddee;\\n}
box-shadow needs: sideways, down, blur, color. ~~ .card { box-shadow: 0 4px 12px gray; }
Opacity goes from 0 (invisible) to 1 (solid). 0.4 is see-through. ~~ .ghost { opacity: 0.4; }
cursor: pointer; shows the little hand over the button. ~~ button { cursor: pointer; }
Put :hover right after the selector. The rule applies only while the mouse is on it. ~~ a:hover { color: red; }
You need two rules: button with the transition, and button:hover with a new background. ~~ button { transition: 0.3s; }\\nbutton:hover { background: orange; }
A space between two selectors means inside. Write .card p { ... } ~~ .card p { color: navy; }
The > sign picks only direct children. Write ul > li { ... } ~~ ul > li { color: green; }
:first-child picks the first item of a group. Write li:first-child { ... } ~~ li:first-child { font-weight: bold; }
Make two rules: button with background, color, padding, border-radius and transition, then button:hover with a different background. ~~ button {\\n  background: teal;\\n  color: white;\\n  padding: 10px;\\n  border-radius: 6px;\\n  transition: 0.3s;\\n}\\nbutton:hover { background: orange; }
Flexbox is turned on the parent, not the children. Write display: flex; on .row. ~~ .row { display: flex; }
justify-content moves items along the row. Use the word center. ~~ .row { justify-content: center; }
align-items moves items up and down. Use the word center. ~~ .row { align-items: center; }
gap adds space between the items. ~~ .row { gap: 20px; }
flex-direction: column; stacks the items on top of each other. ~~ .row { flex-direction: column; }
flex-wrap: wrap; lets items go to the next line when there is no room. ~~ .row { flex-wrap: wrap; }
flex: 1; makes every item grow equally. ~~ .item { flex: 1; }
Two steps: the parent gets position: relative, then the child gets position: absolute with top and right. ~~ .parent { position: relative; }\\n.badge {\\n  position: absolute;\\n  top: 0;\\n  right: 0;\\n}
Give the box a small height. overflow: hidden; cuts off the extra text. ~~ .box {\\n  height: 50px;\\n  overflow: hidden;\\n}
Make a rule for nav and another one for nav a (the links inside). ~~ nav {\\n  display: flex;\\n  justify-content: space-between;\\n  align-items: center;\\n  padding: 10px;\\n  background: #333333;\\n}\\nnav a {\\n  color: white;\\n  text-decoration: none;\\n}
Names that start with two dashes are variables. Define one in :root, then use it with var(). ~~ :root { --main: teal; }\\nh1 { color: var(--main); }
Turn on grid on the parent, then say how many columns. repeat(3, 1fr) means 3 equal columns. ~~ .grid {\\n  display: grid;\\n  grid-template-columns: repeat(3, 1fr);\\n}
Grid also has gap. Make 2 columns with grid-template-columns, then add a gap. ~~ .grid {\\n  display: grid;\\n  grid-template-columns: 1fr 1fr;\\n  gap: 10px;\\n}
A media query is a rule that only works on small screens. Put the h1 rule inside the curly brackets of @media. ~~ @media (max-width: 600px) {\\n  h1 { font-size: 20px; }\\n}
Gradients are backgrounds, so write background: linear-gradient(color1, color2); ~~ body { background: linear-gradient(red, blue); }
Two parts: @keyframes name { ... } says what changes, and animation: name 1s says to play it. ~~ @keyframes grow {\\n  to { transform: scale(1.3); }\\n}\\n.pulse { animation: grow 1s infinite alternate; }
Use a :hover rule on .card and put transform: scale(1.1) inside. ~~ .card:hover { transform: scale(1.1); }
::before adds a little extra content before the element. It needs the content property, even if it is just a star. ~~ .tag::before { content: "*"; }
sticky needs a place to stick, so also write top: 0; ~~ header {\\n  position: sticky;\\n  top: 0;\\n}
Final boss! Combine what you learned: a :root variable, a .grid with 3 columns and a gap, a .card with radius and shadow, a hover transform, and an @media rule. One rule at a time! ~~ :root { --c: teal; }\\n.grid {\\n  display: grid;\\n  grid-template-columns: repeat(3, 1fr);\\n  gap: 10px;\\n}\\n.card {\\n  border-radius: 8px;\\n  box-shadow: 0 2px 6px gray;\\n  background: var(--c);\\n}\\n.card:hover { transform: scale(1.05); }\\n@media (max-width: 600px) {\\n  .grid { grid-template-columns: 1fr; }\\n}`,
js:`console.log(...) writes to the Console. Put your words in quotes inside the brackets. ~~ console.log("Hello World");
let makes a box with a name. Write let name = "Ana"; then show it with console.log(name); ~~ let name = "Ana";\\nconsole.log(name);
const works like let, but the value never changes. Give it the number 3.14. ~~ const pi = 3.14;\\nconsole.log(pi);
Use a plus sign to glue pieces of text together. ~~ console.log("Hello, " + name);
JavaScript is a calculator. console.log(5 + 3); shows 8. ~~ console.log(5 + 3);
Find the element with document.getElementById("out") and set its textContent to the words you want. ~~ document.getElementById("out").textContent = "Hello";
Backticks (the key under Esc) let you put a variable inside text with dollar and curly brackets. ~~ console.log(\`Hi \${name}\`);
% gives what is left over after dividing. 10 divided by 3 leaves 1. ~~ console.log(10 % 3);
A comparison answers true or false. Log 10 > 5. ~~ console.log(10 > 5);
Make two variables, then join them into a sentence and put it in #out. ~~ let name = "Ana";\\nlet age = 12;\\ndocument.getElementById("out").textContent = name + " is " + age;
if (condition) { ...code... } only runs when the condition is true. ~~ if (age >= 18) {\\n  console.log("Adult");\\n}
Add else { ... } after the if block. It runs when the if is false. ~~ if (age >= 18) {\\n  console.log("Adult");\\n} else {\\n  console.log("Minor");\\n}
Chain choices: if, then else if, then else. JavaScript stops at the first true one. ~~ if (score >= 90) {\\n  console.log("A");\\n} else if (score >= 70) {\\n  console.log("B");\\n} else {\\n  console.log("C");\\n}
&& means AND: both sides must be true. ~~ if (age >= 18 && hasId) {\\n  console.log("Enter");\\n}
|| means OR: only one side needs to be true. ~~ if (day === "Sat" || day === "Sun") {\\n  console.log("Weekend");\\n}
Define with function sayHi() { ... }, then actually run it by writing sayHi(); ~~ function sayHi() {\\n  console.log("Hi");\\n}\\nsayHi();
Put a word in the brackets of the function, then use it inside. When you call it, give it a real value. ~~ function greet(name) {\\n  console.log("Hi, " + name);\\n}\\ngreet("Ben");
return hands a value back so you can use it outside. ~~ function add(a, b) {\\n  return a + b;\\n}\\nconsole.log(add(2, 3));
An arrow function is a short function: n => n * 2 ~~ const double = n => n * 2;\\nconsole.log(double(6));
Write the function with return w * h, then use it in two places: show it in #out and use it in an if. ~~ function area(w, h) {\\n  return w * h;\\n}\\ndocument.getElementById("out").textContent = area(4, 5);\\nif (area(4, 5) > 10) {\\n  console.log("Big");\\n}
Counting in arrays starts at 0, so the first item is fruits[0]. ~~ console.log(fruits[0]);
Every array knows how many items it has: fruits.length ~~ console.log(fruits.length);
push adds to the end of an array. Do it before you log the length. ~~ fruits.push("kiwi");\\nconsole.log(fruits.length);
A for loop has three parts: start, keep going while, step. Inside the curly brackets, log i. ~~ for (let i = 1; i <= 5; i++) {\\n  console.log(i);\\n}
Loop with i from 0 up to (but not including) fruits.length, and log fruits[i]. ~~ for (let i = 0; i < fruits.length; i++) {\\n  console.log(fruits[i]);\\n}
A while loop repeats while the condition is true. Do not forget n++ or it never stops! ~~ while (n <= 3) {\\n  console.log(n);\\n  n++;\\n}
forEach runs a small function for each item. ~~ fruits.forEach(f => console.log(f));
map makes a new array. For each n it returns n * 2. ~~ console.log(nums.map(n => n * 2));
filter keeps only the items where your test is true. Even numbers have n % 2 === 0. ~~ console.log(nums.filter(n => n % 2 === 0));
Use a loop. In each round add "<li>" + fruit + "</li>" to the innerHTML of the list. ~~ for (let i = 0; i < fruits.length; i++) {\\n  document.getElementById("list").innerHTML += "<li>" + fruits[i] + "</li>";\\n}
Use a dot to get a value out of an object. ~~ console.log(person.name);
Assign a new value with =, then log it. ~~ person.age = 13;\\nconsole.log(person.age);
Every element has a style. Try el.style.color = "red". ~~ document.getElementById("out").style.color = "red";
CSS names with a dash become camelCase in JavaScript: background-color becomes backgroundColor. ~~ document.getElementById("box").style.backgroundColor = "red";
classList.add("active") gives the element a new class. ~~ document.getElementById("box").classList.add("active");
Three steps: create the li, give it text, append it into the ul. ~~ const li = document.createElement("li");\\nli.textContent = "Item";\\ndocument.getElementById("list").appendChild(li);
addEventListener takes the event name and a function to run. ~~ document.getElementById("btn").addEventListener("click", () => {\\n  document.getElementById("out").textContent = "Clicked!";\\n});
Keep a number outside the click function, add 1 each click, and show it in #count. ~~ let c = 0;\\ndocument.getElementById("btn").addEventListener("click", () => {\\n  c++;\\n  document.getElementById("count").textContent = c;\\n});
Inside the click function, read the input with .value, then use it in your sentence. ~~ document.getElementById("go").addEventListener("click", () => {\\n  const name = document.getElementById("name").value;\\n  document.getElementById("out").textContent = "Hello " + name;\\n});
On click: read the input's value, create an li, set its text, and append it to the ul. ~~ document.getElementById("add").addEventListener("click", () => {\\n  const li = document.createElement("li");\\n  li.textContent = document.getElementById("task").value;\\n  document.getElementById("list").appendChild(li);\\n});
Strings have built-in tools. Add .toUpperCase() after the word. ~~ console.log(word.toUpperCase());
Math.floor(7.8) rounds down to 7. ~~ console.log(Math.floor(7.8));
join glues array items together with whatever is in the quotes. ~~ console.log(letters.join("-"));
setTimeout(function, milliseconds) runs the function later. ~~ setTimeout(() => {\\n  document.getElementById("out").textContent = "Done";\\n}, 50);
JSON.stringify(object) turns an object into text. ~~ console.log(JSON.stringify(person));
try runs risky code. If it fails, catch runs instead of crashing. ~~ try {\\n  JSON.parse("{bad");\\n} catch (e) {\\n  console.log("Caught");\\n}
reduce keeps a running total. Start at 0 and add each number. ~~ console.log(nums.reduce((sum, n) => sum + n, 0));
sort needs a helper for numbers: (a, b) => a - b. ~~ console.log(nums.sort((a, b) => a - b));
Make a class with a constructor, create one with new, then log a property of it. ~~ class Dog {\\n  constructor(name) {\\n    this.name = name;\\n  }\\n}\\nconst d = new Dog("Rex");\\nconsole.log(d.name);
Final boss! Do it in three small steps: 1) put the question in #q, 2) write a function that reads #ans and uses an if, 3) call it when #check is clicked. ~~ document.getElementById("q").textContent = "2 + 2?";\\nfunction check() {\\n  if (document.getElementById("ans").value === "4") {\\n    document.getElementById("result").textContent = "Correct!";\\n  }\\n}\\ndocument.getElementById("check").addEventListener("click", check);`};
window.HINTS={};
for(const k in H){window.HINTS[k]=H[k].split("\n").map(l=>{const i=l.indexOf(" ~~ ");return[l.slice(0,i),l.slice(i+4).replace(/\\n/g,"\n")]})}
})();
