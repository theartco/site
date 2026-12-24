const gallery = document.querySelector('.gallery');

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gallery.classList.add('falling');
  const watcher = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.transitionDelay = `${i * 0.08}s`;
      e.target.classList.add('landed');
      watcher.unobserve(e.target);
    });
  }, { threshold: 0.1 });

  gallery.querySelectorAll('.gallery-item').forEach(item => {
    const photo = item.querySelector('img');
    const watch = () => watcher.observe(item);
    // Wait for each photo so it has its real height before it falls
    if (!photo || photo.complete) watch();
    else ['load', 'error'].forEach(type => photo.addEventListener(type, watch, { once: true }));
  });
}
