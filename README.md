# Hyperallergic Smart Catalog

An independent student-project concept for an AI-assisted art image catalog. It is not an official Hyperallergic product. The sample artwork records and visual descriptions are illustrative and are not intended as verified attribution or publication metadata.

## Run locally

Open `index.html` in a browser. The prototype uses only HTML, CSS, and vanilla JavaScript; no build step or package installation is required.

## Explore

- Search artwork records by medium, dominant color, title, descriptive visual clues, or tags.
- Filter by Painting, Sculpture, Photography, or Film, then narrow by color.
- Try a suggested query, save a card locally in the current page view, or reset the filters.

The gallery loads the supplied JPG files from the project root.


I’ll remove the added on-page steps, then fix search so matching pictures remain visible as results instead of being reduced to one card or opened automatically. I’ll check the current search code and layout first, then validate the three affected files.

Read , lines 1 to 165
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/app.js",
  "view_range": [
    1,
    165
  ]
}

Read , lines 24 to 95
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/index.html",
  "view_range": [
    24,
    95
  ]
}

Read , lines 285 to 355
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/style.css",
  "view_range": [
    285,
    355
  ]
}

Read , lines 255 to 285
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/index.html",
  "view_range": [
    255,
    285
  ]
}

Read , lines 190 to 250
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/style.css",
  "view_range": [
    190,
    250
  ]
}

Ran terminal command: git status --short && ls -1

Read , lines 165 to 250
Completed with input: {
  "path": "/workspaces/hyperallergic-demo/app.js",
  "view_range": [
    165,
    250
  ]
}

Edit 

Edit 

Edit 

Edit 

Edit 

The unwanted step strip and title changes are removed. Search now keeps all ranked matches in the normal gallery and leaves opening a picture to the reader; I’m checking that behavior and the three-file diff now.

Search for `slice\(0, 1\)|is-search-result|openPreview\(visibleWorks|discovery-steps|disc...`

Ran terminal command: node --check app.js && git diff --check

Ran terminal command: python - <<'PY'
from html.parser import HTMLParser
from pathlib import Path
class Parser(HTMLParser):
    pass
parser = Parser()
parser.feed(Path('index.html').read_text())
parser.close()
text = Path('index.html').read_text()
assert 'discovery-steps' not in text
assert 'Search titles, subjects, colors, materials, or mediums' in text
assert 'app.js?v=4' in text
print('HTML parsed; search copy and cache version verified')
PY

Ran terminal command: command -v chromium || command -v chromium-browser || command -v google-chrome || command -v firefox || true; node -e "for (const name of ['jsdom','playwright','puppeteer']) { try { console.log(name + ': ' + require.resolve(name)); } catch {} }"

Edit 

Ran terminal command: node <<'NODE'
const fs = require('fs');
const vm = require('vm');
class Element {
  constructor(text = '') { this.textContent = text; this.dataset = {}; this.listeners = {}; this.hidden = false; this.children = []; this.attributes = {}; this.classList = { toggle() {}, add() {}, remove() {} }; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  replaceChildren(...children) { this.children = children; }
  scrollIntoView() {}
  focus() {}
}
function artwork({title, medium, color, clues, alt, src}) {
  const card = new Element();
  card.dataset = {medium, color, visualClues: clues};
  const image = new Element(); image.alt = alt; image.getAttribute = (name) => name === 'src' ? src : null;
  const parts = {
    '.card-image': image,
    '.card-color': new Element(color),
    '.card-title': new Element(title),
    '.card-open': new Element(),
    '.card-save': new Element(),
  };
  card.querySelector = (selector) => parts[selector];
  card.querySelectorAll = () => [];
  return card;
}
const cards = [
  artwork({title:'Night sky, twice', medium:'Painting', color:'Deep blue', clues:'blue diptych night sky ocean', alt:'Two deep-blue panels scattered with white specks.', src:'img_58451.jpg'}),
  artwork({title:'Portrait with a keepsake', medium:'Photography', color:'Rust & cream', clues:'portrait woman orange family', alt:'A woman in a burnt-orange dress holds a family portrait.', src:'IMG_0670--1--2.jpg'}),
  artwork({title:'A room in six quiet frames', medium:'Film', color:'Blue & timber', clues:'blue timber quiet room gallery sequence', alt:'Six small blue-toned images hang in sequence inside a quiet room.', src:'img_5859.jpg'}),
];
const elements = new Map();
for (const id of ['#artwork-grid','#search-form','#search-input','#result-count','#active-search','#active-query','#empty-state','#artwork-preview','#preview-image','#preview-medium','#preview-color','#preview-title','#preview-description','#preview-tags','.preview-close','#clear-search','#reset-filters']) elements.set(id, new Element());
elements.get('#artwork-grid').querySelectorAll = () => cards;
elements.get('#artwork-grid').replaceChildren = (...children) => { elements.get('#artwork-grid').children = children; };
elements.get('#artwork-preview').showModal = () => { elements.get('#artwork-preview').opened = true; };
elements.get('#artwork-preview').close = () => {};
elements.get('#search-input').value = '';
const document = {querySelector: (selector) => elements.get(selector) ?? new Element(), querySelectorAll: () => [], createElement: () => new Element()};
vm.runInNewContext(fs.readFileSync('app.js', 'utf8'), {document});
const input = elements.get('#search-input');
input.value = 'quiet room';
input.listeners.input();
if (elements.get('#artwork-grid').children.map((card) => card.querySelector('.card-title').textContent).join() !== 'A room in six quiet frames') throw new Error('quiet room query did not find the matching artwork');
input.value = 'blue photograph';
input.listeners.input();
if (elements.get('#artwork-grid').children.length !== 3) throw new Error('multi-term search did not preserve all relevant matches');
elements.get('#search-form').listeners.submit({preventDefault() {}});
if (elements.get('#artwork-preview').opened) throw new Error('submitting search unexpectedly opened a preview');
console.log('Search interaction checks passed');
NODE
node --check app.js && git diff --check && ! rg -n 'discovery-steps|discovery-step|is-search-result|slice\(0, 1\)' index.html app.js style.css

Removed the added step text. Fixed search across `app.js`, `index.html`, and `style.css`: searches now show all relevant matches in the gallery, and submitting a query no longer opens a preview automatically. The search prompt now explains what readers can look for.

Verified searches for a specific phrase and a broader multi-term query, plus JavaScript syntax and diff formatting.

This is part of the conversation. The conversation before is deleted since I have to restart the codespace once. I pulled 10 pictures from Hyperallergic, ask the AI tool to extract information that could use to search for the website and run the command. The layout turned out pretty nicely, as I attached one image as an example of the layout for it to follow. Those 10 pictures after a while of fixing are looking good on the layout so far. However, there is a problem that I could not fix. The keywords are listed pretty nicely and accurate to the pictures, but there is no interaction in the website. Readers cannot actually search for the keywords then the correct image will popped up. I tried to explain to the model that make it discoverable and searchable. An image will pop uup when the readers type the keywords that match. however, there is no interaction at all, and I don't know why. At this time, I am pretty nervous for the individual project, since coding like this is not my strength. I can explain and analyze my choice and the process, but actually put it to the test and making it as a page that working is challenging. I will start exploring what I can do with it