// Fills template.html with the text in /content and writes the finished site to /dist
const fs = require('fs');

const read = name => JSON.parse(fs.readFileSync(`content/${name}.json`, 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lines = s => esc(s).replace(/\r?\n/g, '<br>');
const img = (src, alt) => src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : '';

const hero = read('hero'), contact = read('contact');
const photos = (read('our-work').photos || []).filter(p => p.image).slice(0, 5);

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
    ? photos.map(p => `<a class="work-item" href="${esc(p.link || 'https://instagram.com/theartco')}" target="_blank" rel="noopener">${img(p.image, p.alt)}</a>`).join('')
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

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
fs.writeFileSync('dist/index.html', page);
for (const item of ['styles.css', 'main.js', 'img']) fs.cpSync(item, `dist/${item}`, { recursive: true });
console.log('Site built into dist/');
