(() => {
  document.body.classList.add('premium-edition');
  const cards = document.querySelectorAll('.preview-card, .urn-card, .comic-card');
  cards.forEach((card, i) => card.style.setProperty('--premium-index', i));

  const hero = document.querySelector('.home-visual');
  if (hero && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      hero.style.transform = `perspective(1200px) rotateY(${x * 2.2}deg) rotateX(${y * -2.2}deg)`;
    });
    hero.addEventListener('pointerleave', () => { hero.style.transform = ''; });
  }
})();
