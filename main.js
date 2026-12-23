document.getElementById('copy-year').textContent = new Date().getFullYear();

const nav = document.querySelector('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.querySelector('.nav-mobile-toggle').addEventListener('click', () => {
  const ul = document.querySelector('nav ul');
  const cta = document.querySelector('nav .nav-cta');
  if (ul.style.display === 'flex') {
    ul.style.display = ''; cta.style.display = '';
  } else {
    ul.style.cssText = 'display:flex;flex-direction:column;position:absolute;top:72px;left:0;right:0;background:#fff;padding:24px 32px;gap:20px;border-bottom:1px solid #e8e5df;z-index:99';
    cta.style.cssText = 'display:block;position:absolute;top:calc(72px + 170px);left:32px;z-index:99';
  }
});

/* Animations start once the markdown content is in place */
window.contentReady.then(() => {
  const words = window.heroWords || ['framing.', 'printing.', 'expertise.'];
  const el = document.getElementById('typewriter');
  let w = 0, c = 0, deleting = false;
  (function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);
    let delay = deleting ? 55 : 90;
    if (!deleting && c === word.length) { deleting = true; delay = 1800; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
    setTimeout(tick, delay);
  })();

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-up').forEach(e => observer.observe(e));
  document.querySelectorAll('.work-grid, .steps-grid').forEach(grid => {
    [...grid.children].forEach((child, i) => {
      child.style.transitionDelay = (i * 0.08) + 's';
      child.classList.add('fade-up');
      observer.observe(child);
    });
  });
});
