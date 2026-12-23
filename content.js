/* Fills the page from the files in /content. If a file can't be loaded,
   the text already in index.html stays in place. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const lines = s => esc(s).replace(/\r?\n/g, '<br>');
  const $ = s => document.querySelector(s);
  const img = (src, alt) => src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : '';

  const renderers = {
    'hero': d => {
      if (d.words?.length) window.heroWords = d.words;
      $('.hero-title').firstChild.textContent = d.headline;
      $('.hero-tagline').textContent = d.tagline;
      $('.hero-right').innerHTML = img(d.image, 'The Art Company studio');
    },
    'services': d => {
      $('#services .container').innerHTML = d.services.map((s, i) => `
        <div class="service-row ${i % 2 ? 'reverse' : ''} fade-up">
          <div><h2 class="service-name">${esc(s.heading)}<span class="dot">.</span></h2></div>
          <div>
            <p class="service-body">${lines(s.text)}</p>
            <div class="service-pills">${(s.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
          </div>
          <div class="service-image">${img(s.image, s.heading)}</div>
        </div>`).join('');
    },
    'how-it-works': d => {
      $('.steps-grid').innerHTML = d.steps.map((s, i) => `
        <div class="step-item">
          <div class="step-num">${i + 1}</div>
          <p class="step-title">${esc(s.title)}</p>
          <p class="step-desc">${lines(s.text)}</p>
        </div>`).join('');
    },
    'our-work': d => {
      const photos = (d.photos || []).filter(p => p.image).slice(0, 5);
      if (photos.length) $('.work-grid').innerHTML = photos.map(p =>
  `<a class="work-item" href="${esc(p.link || 'https://instagram.com/the_art_company_uk')}" target="_blank" rel="noopener">${img(p.image, p.alt)}</a>`).join('');
    },
    'contact': d => {
      $('footer address').innerHTML = lines(d.address);
      $('.footer-hours').innerHTML = lines(d.hours);
      $('.footer-contact').innerHTML = `
        <p class="footer-col-title">Get in touch</p>
        <a href="mailto:${esc(d.email)}">${esc(d.email)}</a>
        <a href="tel:${esc(String(d.phone).replace(/[^\d+]/g, ''))}" class="tel">${esc(d.phone)}</a>
        <a href="https://instagram.com/${esc(d.instagram)}" target="_blank" rel="noopener">@${esc(d.instagram)}</a>`;
    }
  };

  window.contentReady = Promise.all(Object.entries(renderers).map(async ([name, render]) => {
    try {
      const res = await fetch(`content/${name}.json`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      render(await res.json());
    } catch (e) {
      console.warn(`Could not load content/${name}.json`, e);
    }
  })).then(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
})();
