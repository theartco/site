// Fills template.html with the text in /content and writes the finished site to /dist
const fs = require('fs');

const read = name => JSON.parse(fs.readFileSync(`content/${name}.json`, 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lines = s => esc(s).replace(/\r?\n/g, '<br>');
const img = (src, alt) => src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : '';

const hero = read('hero'), contact = read('contact');
// The home page shows the first five gallery photos
const photos = (read('gallery').photos || []).filter(p => p.image).slice(0, 5);

const values = {
  headline: esc(hero.headline),
  words: esc(JSON.stringify(hero.words || [])),
  tagline: esc(hero.tagline),
  heroImage: img(hero.image, 'The Art Company studio'),

  services: read('services').services.map((s, i) => `
    <div class="service-row ${i % 2 ? 'reverse' : ''} fade-up">
      <div><h2 class="service-name">${esc(s.heading)}<span class="dot">.</span></h2></div>
      <div>
        <p class="service-body">${lines(s.text)}</p>
        <div class="service-pills">${(s.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="service-image">${img(s.image, s.heading)}</div>
    </div>`).join(''),

  steps: read('how-it-works').steps.map((s, i) => `
    <div class="step-item">
      <div class="step-num">${i + 1}</div>
      <p class="step-title">${esc(s.title)}</p>
      <p class="step-desc">${lines(s.text)}</p>
    </div>`).join(''),

  work: photos.length
    ? photos.map(p => `<a class="work-item" href="/gallery.html">${img(p.image, p.alt)}</a>`).join('')
    : [1, 2, 3, 4, 5].map(n => `<div class="work-item wc${n}"></div>`).join(''),

  address: lines(contact.address),
  vat: contact.vat ? `<p class="footer-vat">VAT no: ${esc(contact.vat)}</p>` : '',
  hours: lines(contact.hours),
  email: esc(contact.email),
  phone: esc(contact.phone),
  phoneLink: esc(String(contact.phone).replace(/[^\d+]/g, '')),
  instagram: esc(contact.instagram)
};

const page = fs.readFileSync('template.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (match, key) => {
  if (!(key in values)) throw new Error(`Unknown placeholder ${match}`);
  return values[key];
});

// Gallery page: same head, header and footer as the home page
const shots = (read('gallery').photos || []).filter(p => p.image);
const tiles = shots.length
  ? shots.map(p => `<figure class="gallery-item">${img(p.image, p.alt)}${/^https:\/\/(www\.)?instagram\.com\//.test(p.link || '')
      ? `<figcaption><a href="${esc(p.link.trim())}" target="_blank" rel="noopener">view on Instagram →</a></figcaption>` : ''}</figure>`)
  : [260, 180, 320, 220, 200, 300, 240, 340, 190, 280, 230, 210].map((h, i) =>
      `<figure class="gallery-item wc${i % 5 + 1}" style="height:${h}px"></figure>`);

const part = pattern => {
  const found = page.match(pattern);
  if (!found) throw new Error(`Gallery: could not find ${pattern} in template.html`);
  return found[0];
};
// Links to home page sections need to point back to the home page
const homeLinks = html => html.replace(/href="#(services|how|work)"/g, 'href="/#$1"').replace(/href="#"/g, 'href="/"');

const galleryPage = `<!DOCTYPE html>
<html lang="en">
${part(/<head>[\s\S]*?<\/head>/)
  .replace(/<title>.*?<\/title>/, '<title>Gallery | the art company</title>')
  .replace('</head>', '<link rel="stylesheet" href="gallery.css">\n</head>')}
<body>
${homeLinks(part(/<nav>[\s\S]*?<\/nav>/))}
${fs.readFileSync('gallery.template.html', 'utf8').replace('{{gallery}}', () => tiles.join(''))}
${homeLinks(part(/<footer[\s\S]*?(?=<script)/))}
<script src="main.js"></script>
<script src="gallery.js"></script>
</body>
</html>`;

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
fs.writeFileSync('dist/index.html', page);
fs.writeFileSync('dist/gallery.html', galleryPage);
for (const item of ['styles.css', 'main.js', 'gallery.css', 'gallery.js', 'img']) fs.cpSync(item, `dist/${item}`, { recursive: true });
console.log('Site built into dist/');