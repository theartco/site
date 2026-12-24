document.getElementById('copy-year').textContent = new Date().getFullYear();

const nav = document.querySelector('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
const toggle = document.querySelector('.nav-mobile-toggle');
const setMenu = open => {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
// Close on a menu link, a tap on the dark layer, Escape, or a wider screen
nav.addEventListener('click', e => { if (e.target === nav || e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
window.matchMedia('(min-width: 769px)').addEventListener('change', () => setMenu(false));

/* Animations */
{
  const el = document.getElementById('typewriter');
  const words = el ? JSON.parse(el.dataset.words) : [];
  let w = 0, c = 0, deleting = false;
  function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);
    let delay = deleting ? 55 : 90;
    if (!deleting && c === word.length) { deleting = true; delay = 1800; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
    setTimeout(tick, delay);
  }
  if (el && words.length) tick();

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
}

/* Back to top: shows when scrolling down, hides when scrolling up */
const toTop = document.querySelector('.to-top');
if (toTop) {
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y !== lastY) toTop.classList.toggle('show', y > lastY && y > 300);
    lastY = y;
  }, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
